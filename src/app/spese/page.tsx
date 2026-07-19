import { Banknote, ReceiptText, Wallet } from "lucide-react";
import { getMovimentiCassa, getSaldoCassa, getSituazioneSpese, getSpese } from "@/lib/actions/spese";
import { MovimentoCassaForm, NuovaSpesaForm } from "@/components/spese/spesa-forms";
import { SaldaSpesaButton } from "@/components/spese/salda-spesa-button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { formatCurrency, formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function SpesePage() {
  const [{ data: spese }, { data: situazione }, { data: saldoCassa }, { data: movimenti }] =
    await Promise.all([getSpese(), getSituazioneSpese(), getSaldoCassa(), getMovimentiCassa()]);

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-semibold">Spese e cassa</h1>
        <p className="text-sm text-muted-foreground">Anticipi vostri e cassa fisica gestita manualmente</p>
      </div>

      <div className="grid gap-3 sm:grid-cols-4">
        <Card>
          <CardContent className="flex items-center gap-3 p-4">
            <Wallet className="h-5 w-5 text-muted-foreground" />
            <div>
              <p className="text-xs text-muted-foreground">Cassa fisica</p>
              <p className="text-lg font-semibold">{formatCurrency(Number(saldoCassa?.saldo ?? 0))}</p>
            </div>
          </CardContent>
        </Card>
        {(situazione ?? []).map((s) => (
          <Card key={s.pagato_da}>
            <CardContent className="p-4">
              <p className="text-xs text-muted-foreground">{s.pagato_da} deve prendere</p>
              <p className="text-lg font-semibold">{formatCurrency(Number(s.da_prendere))}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="p-4">
          <div className="mb-3 flex items-center gap-2">
            <ReceiptText className="h-5 w-5 text-muted-foreground" />
            <h2 className="font-semibold">Nuova spesa</h2>
          </div>
          <NuovaSpesaForm />
        </Card>

        <Card className="p-4">
          <div className="mb-3 flex items-center gap-2">
            <Banknote className="h-5 w-5 text-muted-foreground" />
            <h2 className="font-semibold">Movimento cassa</h2>
          </div>
          <MovimentoCassaForm />
        </Card>
      </div>

      <div>
        <h2 className="mb-2 text-base font-semibold">Spese</h2>
        {(spese ?? []).length === 0 ? (
          <Card className="p-8 text-center text-sm text-muted-foreground">Nessuna spesa registrata.</Card>
        ) : (
          <div className="space-y-2">
            {(spese ?? []).map((s) => (
              <Card key={s.id} className="flex flex-wrap items-center justify-between gap-3 p-3">
                <div>
                  <div className="flex items-center gap-2">
                    <p className="font-medium">{s.pagato_da}</p>
                    <Badge variant={s.saldata ? "success" : "destructive"}>
                      {s.saldata ? "Saldata" : "Da saldare"}
                    </Badge>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {formatDate(s.data)} {s.descrizione ? `· ${s.descrizione}` : ""}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="font-semibold">{formatCurrency(Number(s.importo))}</span>
                  {!s.saldata && <SaldaSpesaButton id={s.id} />}
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>

      <div>
        <h2 className="mb-2 text-base font-semibold">Movimenti cassa</h2>
        {(movimenti ?? []).length === 0 ? (
          <Card className="p-8 text-center text-sm text-muted-foreground">Nessun movimento di cassa.</Card>
        ) : (
          <div className="space-y-2">
            {(movimenti ?? []).map((m) => (
              <Card key={m.id} className="flex items-center justify-between gap-3 p-3">
                <div className="min-w-0">
                  <p className="font-medium">{m.tipo === "entrata" ? "Entrata" : "Uscita"}</p>
                  <p className="truncate text-xs text-muted-foreground">
                    {formatDate(m.data)} {m.persona ? `· ${m.persona}` : ""} {m.descrizione ? `· ${m.descrizione}` : ""}
                  </p>
                </div>
                <span className={m.tipo === "entrata" ? "font-semibold text-success" : "font-semibold text-destructive"}>
                  {m.tipo === "entrata" ? "+" : "-"}{formatCurrency(Number(m.importo))}
                </span>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
