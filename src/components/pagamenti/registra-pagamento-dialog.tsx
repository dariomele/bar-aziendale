"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import { Wallet, Loader2 } from "lucide-react";
import { creaPagamento, azzeraDebito } from "@/lib/actions/pagamenti";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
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
  DialogDescription,
  DialogFooter,
  DialogTrigger,
} from "@/components/ui/dialog";
import { formatCurrency } from "@/lib/utils";
import type { SaldoPersona } from "@/types/database";

interface Props {
  persone: SaldoPersona[];
  personaIdDefault?: string;
  trigger?: React.ReactNode;
}

const oggi = () => new Date().toISOString().slice(0, 10);

export function RegistraPagamentoDialog({ persone, personaIdDefault, trigger }: Props) {
  const [open, setOpen] = useState(false);
  const [personaId, setPersonaId] = useState(personaIdDefault ?? "");
  const [isPending, startTransition] = useTransition();

  const personaSelezionata = persone.find((p) => p.persona_id === personaId);

  function handleSubmit(formData: FormData) {
    startTransition(async () => {
      const result = await creaPagamento(formData);
      if (result.error) {
        toast.error(result.error);
        return;
      }
      toast.success("Pagamento registrato.");
      setOpen(false);
    });
  }

  function handleAzzera() {
    if (!personaId) {
      toast.error("Seleziona prima una persona.");
      return;
    }
    startTransition(async () => {
      const result = await azzeraDebito(personaId);
      if (result.error) {
        toast.error(result.error);
        return;
      }
      toast.success("Debito azzerato.");
      setOpen(false);
    });
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {trigger ?? (
          <Button variant="success">
            <Wallet className="h-4 w-4" />
            Registra pagamento
          </Button>
        )}
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Registra pagamento</DialogTitle>
          <DialogDescription>
            Il pagamento riduce il debito mantenendo lo storico completo.
          </DialogDescription>
        </DialogHeader>
        <form action={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="persona_id_pag">Persona</Label>
            <Select name="persona_id" value={personaId} onValueChange={setPersonaId} required>
              <SelectTrigger id="persona_id_pag">
                <SelectValue placeholder="Seleziona una persona" />
              </SelectTrigger>
              <SelectContent>
                {persone.map((p) => (
                  <SelectItem key={p.persona_id} value={p.persona_id}>
                    {p.nome} — debito {formatCurrency(p.debito)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="importo_pag">Importo (€)</Label>
              <Input
                id="importo_pag"
                name="importo"
                type="number"
                step="0.01"
                min="0.01"
                placeholder="0,00"
                required
                inputMode="decimal"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="data_pag">Data</Label>
              <Input id="data_pag" name="data" type="date" defaultValue={oggi()} required />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="nota_pag">Nota (facoltativa)</Label>
            <Input id="nota_pag" name="nota" placeholder="es. Pagamento in contanti" />
          </div>

          <DialogFooter className="sm:justify-between">
            <Button
              type="button"
              variant="outline"
              onClick={handleAzzera}
              disabled={isPending || !personaSelezionata || personaSelezionata.debito <= 0}
            >
              Azzera debito intero
            </Button>
            <Button type="submit" disabled={isPending}>
              {isPending && <Loader2 className="h-4 w-4 animate-spin" />}
              Salva
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
