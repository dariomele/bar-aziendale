"use client";

import { useTransition } from "react";
import { toast } from "sonner";
import { cambiaStatoProdotto } from "@/lib/actions/prodotti";
import { Button } from "@/components/ui/button";

export function StatoProdottoButton({ id, attivo }: { id: string; attivo: boolean }) {
  const [isPending, startTransition] = useTransition();

  function handleClick() {
    const formData = new FormData();
    formData.set("id", id);
    formData.set("attivo", String(!attivo));
    startTransition(async () => {
      const result = await cambiaStatoProdotto(formData);
      if (result.error) {
        toast.error(result.error);
        return;
      }
      toast.success(!attivo ? "Prodotto riattivato." : "Prodotto disattivato.");
    });
  }

  return (
    <Button type="button" variant="outline" size="sm" onClick={handleClick} disabled={isPending}>
      {attivo ? "Disattiva" : "Riattiva"}
    </Button>
  );
}
