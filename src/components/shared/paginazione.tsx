"use client";

import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";

export function Paginazione({ pagina, totalePagine }: { pagina: number; totalePagine: number }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  if (totalePagine <= 1) return null;

  function vaiA(p: number) {
    const params = new URLSearchParams(searchParams.toString());
    params.set("pagina", String(p));
    router.push(`${pathname}?${params.toString()}`);
  }

  return (
    <div className="flex items-center justify-center gap-3 pt-2">
      <Button variant="outline" size="sm" disabled={pagina <= 1} onClick={() => vaiA(pagina - 1)}>
        <ChevronLeft className="h-4 w-4" />
        Prec.
      </Button>
      <span className="text-sm text-muted-foreground">
        Pagina {pagina} di {totalePagine}
      </span>
      <Button
        variant="outline"
        size="sm"
        disabled={pagina >= totalePagine}
        onClick={() => vaiA(pagina + 1)}
      >
        Succ.
        <ChevronRight className="h-4 w-4" />
      </Button>
    </div>
  );
}
