import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { getPersonaById, getPersone } from "@/lib/actions/persone";
import { getConsumi } from "@/lib/actions/consumi";
import { getPagamenti } from "@/lib/actions/pagamenti";
import { getProdotti } from "@/lib/actions/prodotti";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { NuovoConsumoDialog } from "@/components/consumi/nuovo-consumo-dialog";
import { ModificaConsumoDialog } from "@/components/consumi/modifica-consumo-dialog";
import { EliminaConsumoAlert } from "@/components/consumi/elimina-consumo-alert";
import { RegistraPagamentoDialog } from "@/components/pagamenti/registra-pagamento-dialog";
import { formatCurrency, formatDate, getInitials } from "@/lib/utils";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";

export const dynamic = "force-dynamic";

interface Props {
  params: Promise<{ id: string }>;
}

export default async function PersonaDettaglioPage({ params }: Props) {
  const { id } = await params;

  const [{ data: persona, error }, { data: persone }, { data: prodotti }, { data: storicoConsumi }, { data: pagamenti }] =
    await Promise.all([
      getPersonaById(id),
      getPersone(),
      getProdotti(true),
      getConsumi({ personaId: id, perPagina: 50 }),
      getPagamenti({ personaId: id }),
    ]);

  if (error || !persona) {
    notFound();
  }

  const consumi = storicoConsumi?.consumi ?? [];

  return (
    <div className="space-y-4">
      <Link href="/" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft className="h-4 w-4" />
        Torna alla dashboard
      </Link>

      <Card>
        <CardContent className="flex flex-wrap items-center gap-4 p-5">
          <Avatar className="h-14 w-14">
            <AvatarFallback className="text-lg">{getInitials(persona.nome)}</AvatarFallback>
          </Avatar>
          <div className="flex-1">
            <h1 className="text-xl font-semibold">{persona.nome}</h1>
            <Badge variant={persona.debito > 0 ? "destructive" : "success"} className="mt-1">
              {persona.debito > 0 ? "Da pagare" : "In regola"}
            </Badge>
          </div>
          <div className="text-right">
            <p className="text-xs text-muted-foreground">Debito attuale</p>
            <p
              className={`text-2xl font-bold ${
                persona.debito > 0 ? "text-destructive" : "text-success"
              }`}
            >
              {formatCurrency(persona.debito)}
            </p>
          </div>
        </CardContent>
      </Card>

      <div className="flex gap-2">
        <NuovoConsumoDialog
          persone={persone ?? []}
          prodotti={prodotti ?? []}
          personaIdDefault={persona.persona_id}
          trigger={<Button className="flex-1">Nuovo consumo</Button>}
        />
        <RegistraPagamentoDialog
          persone={[persona]}
          personaIdDefault={persona.persona_id}
          trigger={<Button variant="success" className="flex-1">Registra pagamento</Button>}
        />
      </div>

      <div className="grid gap-2 sm:grid-cols-2">
        <Card className="p-4">
          <p className="text-xs text-muted-foreground">Totale consumi</p>
          <p className="text-lg font-semibold">{formatCurrency(persona.totale_consumi)}</p>
        </Card>
        <Card className="p-4">
          <p className="text-xs text-muted-foreground">Totale pagamenti</p>
          <p className="text-lg font-semibold text-success">
            {formatCurrency(persona.totale_pagamenti)}
          </p>
        </Card>
      </div>

      <div>
        <h2 className="mb-2 text-base font-semibold">Storico consumi</h2>
        {consumi.length === 0 ? (
          <Card className="p-6 text-center text-sm text-muted-foreground">
            Nessun consumo registrato.
          </Card>
        ) : (
          <div className="space-y-2">
            {consumi.map((c) => (
              <Card key={c.id} className="flex items-center justify-between gap-3 p-3">
                <div className="min-w-0">
                  <p className="text-sm">{c.descrizione || "Consumo"}</p>
                  <p className="text-xs text-muted-foreground">{formatDate(c.data)}</p>
                </div>
                <div className="flex shrink-0 items-center gap-1">
                  <span className="font-medium">{formatCurrency(c.importo)}</span>
                  <ModificaConsumoDialog consumo={c} persone={persone ?? []} />
                  <EliminaConsumoAlert id={c.id} />
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>

      <div>
        <h2 className="mb-2 text-base font-semibold">Storico pagamenti</h2>
        {(pagamenti ?? []).length === 0 ? (
          <Card className="p-6 text-center text-sm text-muted-foreground">
            Nessun pagamento registrato.
          </Card>
        ) : (
          <div className="space-y-2">
            {(pagamenti ?? []).map((p) => (
              <Card key={p.id} className="flex items-center justify-between gap-3 p-3">
                <div className="min-w-0">
                  <p className="text-sm">{p.nota || "Pagamento"}</p>
                  <p className="text-xs text-muted-foreground">{formatDate(p.data)}</p>
                </div>
                <span className="font-medium text-success">{formatCurrency(p.importo)}</span>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
