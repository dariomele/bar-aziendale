import { getPagamenti } from "@/lib/actions/pagamenti";
import { getPersoneConSaldo } from "@/lib/actions/persone";
import { RegistraPagamentoDialog } from "@/components/pagamenti/registra-pagamento-dialog";
import { EliminaPagamentoAlert } from "@/components/pagamenti/elimina-pagamento-alert";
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

export default async function PagamentiPage() {
  const [{ data: pagamenti, error }, { data: personeSaldo }] = await Promise.all([
    getPagamenti(),
    getPersoneConSaldo(),
  ]);

  const totalePagamenti = (pagamenti ?? []).reduce((sum, p) => sum + Number(p.importo), 0);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold">Pagamenti</h1>
          <p className="text-sm text-muted-foreground">
            Storico dei pagamenti registrati
          </p>
        </div>
        <RegistraPagamentoDialog persone={personeSaldo ?? []} />
      </div>

      <Card className="p-4">
        <p className="text-sm text-muted-foreground">Totale pagamenti registrati</p>
        <p className="text-xl font-semibold text-success">{formatCurrency(totalePagamenti)}</p>
      </Card>

      {error ? (
        <p className="text-sm text-destructive">{error}</p>
      ) : (pagamenti ?? []).length === 0 ? (
        <Card className="p-8 text-center text-sm text-muted-foreground">
          Nessun pagamento registrato finora.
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
                  <TableHead>Nota</TableHead>
                  <TableHead className="text-right">Importo</TableHead>
                  <TableHead className="w-12" />
                </TableRow>
              </TableHeader>
              <TableBody>
                {(pagamenti ?? []).map((p) => (
                  <TableRow key={p.id}>
                    <TableCell>{formatDate(p.data)}</TableCell>
                    <TableCell>{p.persona?.nome ?? "—"}</TableCell>
                    <TableCell className="text-muted-foreground">{p.nota || "—"}</TableCell>
                    <TableCell className="text-right font-medium text-success">
                      {formatCurrency(p.importo)}
                    </TableCell>
                    <TableCell>
                      <div className="flex justify-end">
                        <EliminaPagamentoAlert id={p.id} />
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Card>

          {/* Vista card (mobile) */}
          <div className="space-y-2 md:hidden">
            {(pagamenti ?? []).map((p) => (
              <Card key={p.id} className="flex items-center justify-between gap-3 p-3">
                <div className="min-w-0">
                  <p className="truncate font-medium">{p.persona?.nome ?? "—"}</p>
                  <p className="text-xs text-muted-foreground">
                    {formatDate(p.data)} {p.nota ? `· ${p.nota}` : ""}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-1">
                  <span className="font-semibold text-success">{formatCurrency(p.importo)}</span>
                  <EliminaPagamentoAlert id={p.id} />
                </div>
              </Card>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
