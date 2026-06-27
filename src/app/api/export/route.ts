import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

/**
 * GET /api/export?personaId=&dataDa=&dataA=
 * Esporta lo storico dei consumi (filtrato) in formato CSV.
 */
export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient();

    // Verifica autenticazione: la route API non passa dal middleware per i dati,
    // quindi controlliamo esplicitamente la sessione.
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      return NextResponse.json({ error: "Non autenticato." }, { status: 401 });
    }

    const searchParams = request.nextUrl.searchParams;
    const personaId = searchParams.get("personaId") || undefined;
    const dataDa = searchParams.get("dataDa") || undefined;
    const dataA = searchParams.get("dataA") || undefined;

    let query = supabase
      .from("consumi")
      .select("data, importo, descrizione, persona:persone(nome)")
      .eq("eliminato", false)
      .order("data", { ascending: false });

    if (personaId) query = query.eq("persona_id", personaId);
    if (dataDa) query = query.gte("data", dataDa);
    if (dataA) query = query.lte("data", dataA);

    const { data, error } = await query;
    if (error) throw error;

    const righe = (data ?? []) as unknown as {
      data: string;
      importo: number;
      descrizione: string | null;
      persona: { nome: string } | null;
    }[];

    const header = ["Data", "Persona", "Importo (EUR)", "Descrizione"];
    const csvRighe = righe.map((r) => [
      r.data,
      escapeCsv(r.persona?.nome ?? ""),
      r.importo.toFixed(2),
      escapeCsv(r.descrizione ?? ""),
    ]);

    const csvContent = [header, ...csvRighe].map((row) => row.join(";")).join("\n");
    // BOM per garantire la corretta apertura in Excel con caratteri accentati
    const csvWithBom = "\uFEFF" + csvContent;

    return new NextResponse(csvWithBom, {
      status: 200,
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="consumi_${new Date().toISOString().slice(0, 10)}.csv"`,
      },
    });
  } catch (e) {
    console.error("GET /api/export:", e);
    return NextResponse.json({ error: "Impossibile generare l'esportazione." }, { status: 500 });
  }
}

function escapeCsv(value: string): string {
  if (value.includes(";") || value.includes('"') || value.includes("\n")) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
}
