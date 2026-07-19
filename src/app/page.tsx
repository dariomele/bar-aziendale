import { getPersoneConSaldo, getPersone } from "@/lib/actions/persone";
import { getProdotti } from "@/lib/actions/prodotti";
import { RiepilogoCards } from "@/components/dashboard/riepilogo-cards";
import { PersoneList } from "@/components/dashboard/persone-list";
import { NuovaPersonaDialog } from "@/components/dashboard/nuova-persona-dialog";
import { NuovoConsumoDialog } from "@/components/consumi/nuovo-consumo-dialog";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const [{ data: personeSaldo, error: errSaldo }, { data: persone }, { data: prodotti }] = await Promise.all([
    getPersoneConSaldo(),
    getPersone(),
    getProdotti(true),
  ]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold">Dashboard</h1>
          <p className="text-sm text-muted-foreground">Situazione debiti del bar aziendale</p>
        </div>
        <div className="flex gap-2">
          <NuovoConsumoDialog persone={persone ?? []} prodotti={prodotti ?? []} />
          <NuovaPersonaDialog />
        </div>
      </div>

      <RiepilogoCards />

      {errSaldo ? (
        <p className="text-sm text-destructive">{errSaldo}</p>
      ) : (
        <PersoneList persone={personeSaldo ?? []} />
      )}
    </div>
  );
}
