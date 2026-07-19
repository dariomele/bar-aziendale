"use client";

import { useTransition } from "react";
import { toast } from "sonner";
import { Check, Loader2 } from "lucide-react";
import { saldaSpesa } from "@/lib/actions/spese";
import { Button } from "@/components/ui/button";

export function SaldaSpesaButton({ id }: { id: string }) {
  const [isPending, startTransition] = useTransition();

  function handleClick() {
    startTransition(async () => {
      const result = await saldaSpesa(id);
      if (result.error) {
        toast.error(result.error);
        return;
      }
      toast.success("Spesa saldata e uscita di cassa registrata.");
    });
  }

  return (
    <Button type="button" size="sm" variant="success" onClick={handleClick} disabled={isPending}>
      {isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />}
      Salda
    </Button>
  );
}
