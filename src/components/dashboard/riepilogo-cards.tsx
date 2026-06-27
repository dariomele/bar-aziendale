import { Wallet, Users, TrendingUp } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { formatCurrency } from "@/lib/utils";
import { getRiepilogoGenerale } from "@/lib/actions/statistiche";

export async function RiepilogoCards() {
  const { data, error } = await getRiepilogoGenerale();

  if (error || !data) {
    return null;
  }

  const items = [
    {
      label: "Debito totale",
      value: formatCurrency(data.debitoTotale),
      icon: Wallet,
      accent: data.debitoTotale > 0 ? "text-destructive" : "text-success",
    },
    {
      label: "Persone",
      value: String(data.numeroPersone),
      icon: Users,
      accent: "text-foreground",
    },
    {
      label: "Totale consumi registrati",
      value: formatCurrency(data.totaleConsumi),
      icon: TrendingUp,
      accent: "text-foreground",
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
      {items.map((item) => (
        <Card key={item.label}>
          <CardContent className="flex items-center gap-3 p-4">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-muted">
              <item.icon className="h-5 w-5 text-muted-foreground" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">{item.label}</p>
              <p className={`text-lg font-semibold ${item.accent}`}>{item.value}</p>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
