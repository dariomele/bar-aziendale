"use client";

import { useTransition } from "react";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";
import { creaSpesa, registraMovimentoCassa } from "@/lib/actions/spese";
import { gestoriSpesa } from "@/lib/validations/spesa";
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

const oggi = () => new Date().toISOString().slice(0, 10);

export function NuovaSpesaForm() {
  const [isPending, startTransition] = useTransition();

  function handleSubmit(formData: FormData) {
    startTransition(async () => {
      const result = await creaSpesa(formData);
      if (result.error) {
        toast.error(result.error);
        return;
      }
      toast.success("Spesa registrata.");
    });
  }

  return (
    <form action={handleSubmit} className="space-y-3">
      <div className="grid gap-3 sm:grid-cols-3">
        <div className="space-y-2">
          <Label>Pagato da</Label>
          <Select name="pagato_da" required>
            <SelectTrigger><SelectValue placeholder="Seleziona" /></SelectTrigger>
            <SelectContent>
              {gestoriSpesa.map((nome) => <SelectItem key={nome} value={nome}>{nome}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label htmlFor="spesa-importo">Importo</Label>
          <Input id="spesa-importo" name="importo" type="number" step="0.01" min="0.01" required />
        </div>
        <div className="space-y-2">
          <Label htmlFor="spesa-data">Data</Label>
          <Input id="spesa-data" name="data" type="date" defaultValue={oggi()} required />
        </div>
      </div>
      <div className="space-y-2">
        <Label htmlFor="spesa-descrizione">Descrizione</Label>
        <Textarea id="spesa-descrizione" name="descrizione" rows={2} />
      </div>
      <Button type="submit" disabled={isPending}>
        {isPending && <Loader2 className="h-4 w-4 animate-spin" />}
        Registra spesa
      </Button>
    </form>
  );
}

export function MovimentoCassaForm() {
  const [isPending, startTransition] = useTransition();

  function handleSubmit(formData: FormData) {
    startTransition(async () => {
      const result = await registraMovimentoCassa(formData);
      if (result.error) {
        toast.error(result.error);
        return;
      }
      toast.success("Movimento di cassa registrato.");
    });
  }

  return (
    <form action={handleSubmit} className="space-y-3">
      <div className="grid gap-3 sm:grid-cols-4">
        <div className="space-y-2">
          <Label>Tipo</Label>
          <Select name="tipo" defaultValue="entrata" required>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="entrata">Entrata</SelectItem>
              <SelectItem value="uscita">Uscita</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label htmlFor="cassa-importo">Importo</Label>
          <Input id="cassa-importo" name="importo" type="number" step="0.01" min="0.01" required />
        </div>
        <div className="space-y-2">
          <Label htmlFor="cassa-data">Data</Label>
          <Input id="cassa-data" name="data" type="date" defaultValue={oggi()} required />
        </div>
        <div className="space-y-2">
          <Label>Persona</Label>
          <Select name="persona">
            <SelectTrigger><SelectValue placeholder="Facoltativa" /></SelectTrigger>
            <SelectContent>
              {gestoriSpesa.map((nome) => <SelectItem key={nome} value={nome}>{nome}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
      </div>
      <div className="space-y-2">
        <Label htmlFor="cassa-descrizione">Descrizione</Label>
        <Textarea id="cassa-descrizione" name="descrizione" rows={2} />
      </div>
      <Button type="submit" disabled={isPending}>
        {isPending && <Loader2 className="h-4 w-4 animate-spin" />}
        Aggiorna cassa
      </Button>
    </form>
  );
}
