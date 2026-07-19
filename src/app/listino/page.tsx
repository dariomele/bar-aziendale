import { getProdotti } from "@/lib/actions/prodotti";
import { ProdottoForm } from "@/components/prodotti/prodotto-form";
import { StatoProdottoButton } from "@/components/prodotti/stato-prodotto-button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { formatCurrency } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function ListinoPage() {
  const { data: prodotti, error } = await getProdotti();

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-semibold">Listino</h1>
        <p className="text-sm text-muted-foreground">Prodotti selezionabili nei consumi</p>
      </div>

      <Card className="p-4">
        <ProdottoForm />
      </Card>

      {error ? (
        <p className="text-sm text-destructive">{error}</p>
      ) : (prodotti ?? []).length === 0 ? (
        <Card className="p-8 text-center text-sm text-muted-foreground">Nessun prodotto nel listino.</Card>
      ) : (
        <div className="space-y-2">
          {(prodotti ?? []).map((p) => (
            <Card key={p.id} className="space-y-3 p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <div className="flex items-center gap-2">
                    <p className="font-medium">{p.nome}</p>
                    <Badge variant={p.attivo ? "success" : "secondary"}>{p.attivo ? "Attivo" : "Non attivo"}</Badge>
                  </div>
                  <p className="text-sm text-muted-foreground">{formatCurrency(Number(p.prezzo))}</p>
                </div>
                <StatoProdottoButton id={p.id} attivo={p.attivo} />
              </div>
              <ProdottoForm prodotto={p} />
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
