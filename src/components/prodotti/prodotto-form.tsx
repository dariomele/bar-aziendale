"use client";

import { useTransition } from "react";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";
import { creaProdotto, modificaProdotto } from "@/lib/actions/prodotti";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { Prodotto } from "@/types/database";

export function ProdottoForm({ prodotto }: { prodotto?: Prodotto }) {
  const [isPending, startTransition] = useTransition();

  function handleSubmit(formData: FormData) {
    startTransition(async () => {
      const result = prodotto ? await modificaProdotto(formData) : await creaProdotto(formData);
      if (result.error) {
        toast.error(result.error);
        return;
      }
      toast.success(prodotto ? "Prodotto aggiornato." : "Prodotto aggiunto.");
    });
  }

  return (
    <form action={handleSubmit} className="grid gap-3 sm:grid-cols-[1fr_140px_auto]">
      {prodotto && <input type="hidden" name="id" value={prodotto.id} />}
      <div className="space-y-2">
        <Label htmlFor={`nome-${prodotto?.id ?? "nuovo"}`}>Prodotto</Label>
        <Input id={`nome-${prodotto?.id ?? "nuovo"}`} name="nome" defaultValue={prodotto?.nome} required />
      </div>
      <div className="space-y-2">
        <Label htmlFor={`prezzo-${prodotto?.id ?? "nuovo"}`}>Prezzo</Label>
        <Input
          id={`prezzo-${prodotto?.id ?? "nuovo"}`}
          name="prezzo"
          type="number"
          step="0.01"
          min="0.01"
          defaultValue={prodotto?.prezzo}
          required
          inputMode="decimal"
        />
      </div>
      <Button type="submit" disabled={isPending} className="self-end">
        {isPending && <Loader2 className="h-4 w-4 animate-spin" />}
        {prodotto ? "Salva" : "Aggiungi"}
      </Button>
    </form>
  );
}
