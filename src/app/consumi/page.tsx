import { getConsumi } from "@/lib/actions/consumi";
import { getPersone } from "@/lib/actions/persone";
import { getProdotti } from "@/lib/actions/prodotti";
import { FiltriConsumi } from "@/components/consumi/filtri-consumi";
import { NuovoConsumoDialog } from "@/components/consumi/nuovo-consumo-dialog";
import { ModificaConsumoDialog } from "@/components/consumi/modifica-consumo-dialog";
import { EliminaConsumoAlert } from "@/components/consumi/elimina-consumo-alert";
import { Paginazione } from "@/components/shared/paginazione";
import { Card } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatCurrency, formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

interface Props {
  searchParams: Promise<{
    personaId?: string;
    dataDa?: string;
    dataA?: string;
    pagina?: string;
  }>;
}

const PER_PAGINA = 25;

export default async function ConsumiPage({ searchParams }: Props) {
  const sp = await searchParams;
  const pagina = Math.max(1, Number(sp.pagina) || 1);

  const [{ data: persone }, { data: prodotti }, { data: risultato, error }] = await Promise.all([
    getPersone(),
    getProdotti(true),
    getConsumi({
      personaId: sp.personaId,
      dataDa: sp.dataDa,
      dataA: sp.dataA,
      pagina,
      perPagina: PER_PAGINA,
    }),
  ]);

  const consumi = risultato?.consumi ?? [];
  const totale = risultato?.totale ?? 0;
  const totalePagine = Math.max(1, Math.ceil(totale / PER_PAGINA));
  const totaleImporto = consumi.reduce((sum, c) => sum + Number(c.importo), 0);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold">Consumi</h1>
          <p className="text-sm text-muted-foreground">Storico di tutti i consumi registrati</p>
        </div>
        <NuovoConsumoDialog persone={persone ?? []} prodotti={prodotti ?? []} />
      </div>

      <FiltriConsumi persone={persone ?? []} />

      {error ? (
        <p className="text-sm text-destructive">{error}</p>
      ) : consumi.length === 0 ? (
        <Card className="p-8 text-center text-sm text-muted-foreground">
          Nessun consumo trovato con questi filtri.
        </Card>
      ) : (
        <>
          {/* Vista tabella (desktop) */}
          <Card className="hidden overflow-hidden md:block">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Data</TableHead>
                  <TableHead>Persona</TableHead>
                  <TableHead>Descrizione</TableHead>
                  <TableHead className="text-right">Importo</TableHead>
                  <TableHead className="w-20" />
                </TableRow>
              </TableHeader>
              <TableBody>
                {consumi.map((c) => (
                  <TableRow key={c.id}>
                    <TableCell>{formatDate(c.data)}</TableCell>
                    <TableCell>{c.persona?.nome ?? "—"}</TableCell>
                    <TableCell className="text-muted-foreground">{c.descrizione || "—"}</TableCell>
                    <TableCell className="text-right font-medium">
                      {formatCurrency(c.importo)}
                    </TableCell>
                    <TableCell>
                      <div className="flex justify-end">
                        <ModificaConsumoDialog consumo={c} persone={persone ?? []} />
                        <EliminaConsumoAlert id={c.id} />
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Card>

          {/* Vista card (mobile) */}
          <div className="space-y-2 md:hidden">
            {consumi.map((c) => (
              <Card key={c.id} className="flex items-center justify-between gap-3 p-3">
                <div className="min-w-0">
                  <p className="truncate font-medium">{c.persona?.nome ?? "—"}</p>
                  <p className="text-xs text-muted-foreground">
                    {formatDate(c.data)} {c.descrizione ? `· ${c.descrizione}` : ""}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-1">
                  <span className="font-semibold">{formatCurrency(c.importo)}</span>
                  <ModificaConsumoDialog consumo={c} persone={persone ?? []} />
                  <EliminaConsumoAlert id={c.id} />
                </div>
              </Card>
            ))}
          </div>

          <p className="text-right text-sm text-muted-foreground">
            Totale pagina: <span className="font-medium">{formatCurrency(totaleImporto)}</span>
            {" · "}
            {totale} risultati totali
          </p>

          <Paginazione pagina={pagina} totalePagine={totalePagine} />
        </>
      )}
    </div>
  );
}
