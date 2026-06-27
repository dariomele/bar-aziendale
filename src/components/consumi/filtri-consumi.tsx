"use client";

import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { Download, X } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import type { Persona } from "@/types/database";

const TUTTE = "__tutte__";

export function FiltriConsumi({ persone }: { persone: Persona[] }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const personaId = searchParams.get("personaId") ?? "";
  const dataDa = searchParams.get("dataDa") ?? "";
  const dataA = searchParams.get("dataA") ?? "";

  function setParam(key: string, value: string) {
    const params = new URLSearchParams(searchParams.toString());
    if (!value || value === TUTTE) {
      params.delete(key);
    } else {
      params.set(key, value);
    }
    params.delete("pagina");
    router.push(`${pathname}?${params.toString()}`);
  }

  function resetFiltri() {
    router.push(pathname);
  }

  const haFiltri = Boolean(personaId || dataDa || dataA);

  const exportUrl = (() => {
    const params = new URLSearchParams();
    if (personaId) params.set("personaId", personaId);
    if (dataDa) params.set("dataDa", dataDa);
    if (dataA) params.set("dataA", dataA);
    const qs = params.toString();
    return `/api/export${qs ? `?${qs}` : ""}`;
  })();

  return (
    <div className="flex flex-wrap items-end gap-2">
      <div className="w-full sm:w-48">
        <Select value={personaId || TUTTE} onValueChange={(v) => setParam("personaId", v)}>
          <SelectTrigger>
            <SelectValue placeholder="Tutte le persone" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={TUTTE}>Tutte le persone</SelectItem>
            {persone.map((p) => (
              <SelectItem key={p.id} value={p.id}>
                {p.nome}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <Input
        type="date"
        value={dataDa}
        onChange={(e) => setParam("dataDa", e.target.value)}
        className="w-full sm:w-40"
        aria-label="Data da"
      />
      <Input
        type="date"
        value={dataA}
        onChange={(e) => setParam("dataA", e.target.value)}
        className="w-full sm:w-40"
        aria-label="Data a"
      />

      {haFiltri && (
        <Button variant="ghost" size="sm" onClick={resetFiltri}>
          <X className="h-4 w-4" />
          Pulisci
        </Button>
      )}

      <Button variant="outline" size="sm" asChild className="ml-auto">
        <a href={exportUrl} download>
          <Download className="h-4 w-4" />
          Esporta CSV
        </a>
      </Button>
    </div>
  );
}
