"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import { Plus, Loader2 } from "lucide-react";
import { creaConsumo } from "@/lib/actions/consumi";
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
  DialogDescription,
  DialogFooter,
  DialogTrigger,
} from "@/components/ui/dialog";
import type { Persona } from "@/types/database";
import type { Prodotto } from "@/types/database";

interface Props {
  persone: Persona[];
  prodotti?: Prodotto[];
  /** Se passato, precompila e blocca la persona (es. dalla scheda dettaglio) */
  personaIdDefault?: string;
  trigger?: React.ReactNode;
}

const oggi = () => new Date().toISOString().slice(0, 10);

export function NuovoConsumoDialog({ persone, prodotti = [], personaIdDefault, trigger }: Props) {
  const [open, setOpen] = useState(false);
  const [isPending, startTransition] = useTransition();
  const [modalita, setModalita] = useState<"prodotto" | "libero">("prodotto");
  const [prodottoId, setProdottoId] = useState("");
  const [quantita, setQuantita] = useState(1);
  const prodotto = prodotti.find((p) => p.id === prodottoId);
  const totaleProdotto = prodotto ? Number(prodotto.prezzo) * quantita : 0;

  function handleSubmit(formData: FormData) {
    startTransition(async () => {
      const result = await creaConsumo(formData);
      if (result.error) {
        toast.error(result.error);
        return;
      }
      toast.success("Consumo registrato.");
      setOpen(false);
    });
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {trigger ?? (
          <Button>
            <Plus className="h-4 w-4" />
            Nuovo consumo
          </Button>
        )}
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Nuovo consumo</DialogTitle>
          <DialogDescription>Registra una spesa al bar per una persona.</DialogDescription>
        </DialogHeader>
        <form action={handleSubmit} className="space-y-4">
          <input type="hidden" name="modalita" value={modalita} />
          <div className="space-y-2">
            <Label htmlFor="persona_id">Persona</Label>
            <Select name="persona_id" defaultValue={personaIdDefault} required>
              <SelectTrigger id="persona_id">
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

          <div className="grid grid-cols-2 gap-2">
            <Button
              type="button"
              variant={modalita === "prodotto" ? "default" : "outline"}
              onClick={() => setModalita("prodotto")}
            >
              Prodotto
            </Button>
            <Button
              type="button"
              variant={modalita === "libero" ? "default" : "outline"}
              onClick={() => setModalita("libero")}
            >
              Libero
            </Button>
          </div>

          {modalita === "prodotto" ? (
            <div className="grid grid-cols-[1fr_110px] gap-4">
              <div className="space-y-2">
                <Label htmlFor="prodotto_id">Prodotto</Label>
                <Select name="prodotto_id" value={prodottoId} onValueChange={setProdottoId} required>
                  <SelectTrigger id="prodotto_id">
                    <SelectValue placeholder="Seleziona prodotto" />
                  </SelectTrigger>
                  <SelectContent>
                    {prodotti.map((p) => (
                      <SelectItem key={p.id} value={p.id}>
                        {p.nome} · {new Intl.NumberFormat("it-IT", { style: "currency", currency: "EUR" }).format(Number(p.prezzo))}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="quantita">Quantità</Label>
                <Input
                  id="quantita"
                  name="quantita"
                  type="number"
                  min="1"
                  max="999"
                  value={quantita}
                  onChange={(e) => setQuantita(Math.max(1, Number(e.target.value) || 1))}
                  required
                />
              </div>
              <p className="col-span-2 text-sm text-muted-foreground">
                Totale: <span className="font-medium text-foreground">{new Intl.NumberFormat("it-IT", { style: "currency", currency: "EUR" }).format(totaleProdotto)}</span>
              </p>
            </div>
          ) : (
            <div className="space-y-2">
              <Label htmlFor="importo">Importo (€)</Label>
              <Input
                id="importo"
                name="importo"
                type="number"
                step="0.01"
                min="0.01"
                placeholder="0,00"
                required={modalita === "libero"}
                inputMode="decimal"
              />
            </div>
          )}

          <div className="grid grid-cols-1 gap-4">
            <div className="space-y-2">
              <Label htmlFor="data">Data</Label>
              <Input id="data" name="data" type="date" defaultValue={oggi()} required />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="descrizione">Descrizione (facoltativa)</Label>
            <Textarea id="descrizione" name="descrizione" placeholder="es. Caffè e brioche" rows={2} />
          </div>

          <DialogFooter>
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
