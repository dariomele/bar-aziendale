import { getStatisticheMensili, getRiepilogoGenerale } from "@/lib/actions/statistiche";
import { GraficoConsumiMensili } from "@/components/statistiche/grafico-consumi-mensili";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatCurrency } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function StatistichePage() {
  const [{ data: statistiche, error }, { data: riepilogo }] = await Promise.all([
    getStatisticheMensili(12),
    getRiepilogoGenerale(),
  ]);

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-semibold">Statistiche</h1>
        <p className="text-sm text-muted-foreground">Andamento mensile dei consumi al bar</p>
      </div>

      {riepilogo?.personaConDebitoMaggiore && riepilogo.personaConDebitoMaggiore.debito > 0 && (
        <Card className="border-destructive/30 bg-destructive/5">
          <CardContent className="p-4 text-sm">
            Il debito più alto è di{" "}
            <span className="font-semibold">{riepilogo.personaConDebitoMaggiore.nome}</span>:{" "}
            <span className="font-semibold text-destructive">
              {formatCurrency(riepilogo.personaConDebitoMaggiore.debito)}
            </span>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Consumi per mese</CardTitle>
        </CardHeader>
        <CardContent>
          {error ? (
            <p className="text-sm text-destructive">{error}</p>
          ) : (
            <GraficoConsumiMensili dati={statistiche ?? []} />
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Dettaglio mensile</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Mese</TableHead>
                <TableHead className="text-right">N. consumi</TableHead>
                <TableHead className="text-right">Totale</TableHead>
                <TableHead className="text-right">Media</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {(statistiche ?? [])
                .slice()
                .reverse()
                .map((s) => (
                  <TableRow key={s.mese}>
                    <TableCell>
                      {new Intl.DateTimeFormat("it-IT", { month: "long", year: "numeric" }).format(
                        new Date(s.mese)
                      )}
                    </TableCell>
                    <TableCell className="text-right">{s.numero_consumi}</TableCell>
                    <TableCell className="text-right font-medium">
                      {formatCurrency(s.totale_importo)}
                    </TableCell>
                    <TableCell className="text-right text-muted-foreground">
                      {formatCurrency(s.importo_medio)}
                    </TableCell>
                  </TableRow>
                ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
