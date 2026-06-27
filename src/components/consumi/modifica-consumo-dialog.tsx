"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import { Pencil, Loader2 } from "lucide-react";
import { modificaConsumo } from "@/lib/actions/consumi";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogTrigger,
} from "@/components/ui/dialog";
import type { ConsumoConPersona, Persona } from "@/types/database";

interface Props {
  consumo: ConsumoConPersona;
  persone: Persona[];
}

export function ModificaConsumoDialog({ consumo, persone }: Props) {
  const [open, setOpen] = useState(false);
  const [isPending, startTransition] = useTransition();

  function handleSubmit(formData: FormData) {
    startTransition(async () => {
      const result = await modificaConsumo(formData);
      if (result.error) {
        toast.error(result.error);
        return;
      }
      toast.success("Consumo aggiornato.");
      setOpen(false);
    });
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="ghost" size="icon" aria-label="Modifica">
          <Pencil className="h-4 w-4" />
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Modifica consumo</DialogTitle>
        </DialogHeader>
        <form action={handleSubmit} className="space-y-4">
          <input type="hidden" name="id" value={consumo.id} />

          <div className="space-y-2">
            <Label htmlFor={`persona_id-${consumo.id}`}>Persona</Label>
            <Select name="persona_id" defaultValue={consumo.persona_id} required>
              <SelectTrigger id={`persona_id-${consumo.id}`}>
                <SelectValue placeholder="Seleziona una persona" />
              </SelectTrigger>
              <SelectContent>
                {persone.map((p) => (
                  <SelectItem key={p.id} value={p.id}>
                    {p.nome}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor={`importo-${consumo.id}`}>Importo (€)</Label>
              <Input
                id={`importo-${consumo.id}`}
                name="importo"
                type="number"
                step="0.01"
                min="0.01"
                defaultValue={consumo.importo}
                required
                inputMode="decimal"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor={`data-${consumo.id}`}>Data</Label>
              <Input id={`data-${consumo.id}`} name="data" type="date" defaultValue={consumo.data} required />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor={`descrizione-${consumo.id}`}>Descrizione</Label>
            <Textarea
              id={`descrizione-${consumo.id}`}
              name="descrizione"
              defaultValue={consumo.descrizione ?? ""}
              rows={2}
            />
          </div>

          <DialogFooter>
            <Button type="submit" disabled={isPending}>
              {isPending && <Loader2 className="h-4 w-4 animate-spin" />}
              Salva modifiche
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
