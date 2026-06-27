"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Search, ArrowUpDown, ChevronRight } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { ModificaPersonaDialog } from "@/components/persone/modifica-persona-dialog";
import { EliminaPersonaAlert } from "@/components/persone/elimina-persona-alert";
import { formatCurrency, getInitials } from "@/lib/utils";
import type { SaldoPersona } from "@/types/database";

type Ordinamento = "nome" | "debito_desc" | "debito_asc";

export function PersoneList({ persone }: { persone: SaldoPersona[] }) {
  const [ricerca, setRicerca] = useState("");
  const [ordinamento, setOrdinamento] = useState<Ordinamento>("debito_desc");

  const personeFiltrate = useMemo(() => {
    let risultato = persone.filter((p) =>
      p.nome.toLowerCase().includes(ricerca.trim().toLowerCase())
    );

    risultato = risultato.slice().sort((a, b) => {
      if (ordinamento === "nome") return a.nome.localeCompare(b.nome, "it");
      if (ordinamento === "debito_desc") return b.debito - a.debito;
      return a.debito - b.debito;
    });

    return risultato;
  }, [persone, ricerca, ordinamento]);

  function toggleOrdinamento() {
    setOrdinamento((prev) => {
      if (prev === "debito_desc") return "debito_asc";
      if (prev === "debito_asc") return "nome";
      return "debito_desc";
    });
  }

  const labelOrdinamento =
    ordinamento === "nome"
      ? "Alfabetico"
      : ordinamento === "debito_desc"
      ? "Debito ↓"
      : "Debito ↑";

  return (
    <div className="space-y-3">
      <div className="flex gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={ricerca}
            onChange={(e) => setRicerca(e.target.value)}
            placeholder="Cerca per nome..."
            className="pl-9"
          />
        </div>
        <Button variant="outline" onClick={toggleOrdinamento} className="shrink-0">
          <ArrowUpDown className="h-4 w-4" />
          <span className="hidden sm:inline">{labelOrdinamento}</span>
        </Button>
      </div>

      {personeFiltrate.length === 0 ? (
        <Card className="p-8 text-center text-sm text-muted-foreground">
          Nessuna persona trovata.
        </Card>
      ) : (
        <div className="space-y-2">
          {personeFiltrate.map((p) => (
            <Card key={p.persona_id} className="flex items-center gap-3 p-3 sm:p-4">
              <Avatar>
                <AvatarFallback>{getInitials(p.nome)}</AvatarFallback>
              </Avatar>

              <Link
                href={`/persone/${p.persona_id}`}
                className="flex flex-1 items-center justify-between gap-2 min-w-0"
              >
                <div className="min-w-0">
                  <p className="truncate font-medium">{p.nome}</p>
                  <Badge variant={p.debito > 0 ? "destructive" : "success"} className="mt-0.5">
                    {p.debito > 0 ? "Da pagare" : "In regola"}
                  </Badge>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <span
                    className={`font-semibold ${
                      p.debito > 0 ? "text-destructive" : "text-success"
                    }`}
                  >
                    {formatCurrency(p.debito)}
                  </span>
                  <ChevronRight className="h-4 w-4 text-muted-foreground" />
                </div>
              </Link>

              <div className="flex shrink-0 items-center">
                <ModificaPersonaDialog id={p.persona_id} nome={p.nome} />
                <EliminaPersonaAlert id={p.persona_id} nome={p.nome} />
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
