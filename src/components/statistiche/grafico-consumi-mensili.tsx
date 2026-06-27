"use client";

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";
import { formatCurrency } from "@/lib/utils";
import type { StatisticaMensile } from "@/types/database";

function formattaMese(value: string) {
  const d = new Date(value);
  return new Intl.DateTimeFormat("it-IT", { month: "short", year: "2-digit" }).format(d);
}

export function GraficoConsumiMensili({ dati }: { dati: StatisticaMensile[] }) {
  const chartData = dati.map((d) => ({
    mese: formattaMese(d.mese),
    totale: Number(d.totale_importo),
  }));

  if (chartData.length === 0) {
    return (
      <div className="flex h-64 items-center justify-center text-sm text-muted-foreground">
        Nessun dato disponibile.
      </div>
    );
  }

  return (
    <ResponsiveContainer width="100%" height={280}>
      <BarChart data={chartData} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(214 32% 91%)" />
        <XAxis dataKey="mese" tickLine={false} axisLine={false} fontSize={12} />
        <YAxis
          tickLine={false}
          axisLine={false}
          fontSize={12}
          width={56}
          tickFormatter={(v) => `${v}€`}
        />
        <Tooltip
          formatter={(value: number) => formatCurrency(value)}
          contentStyle={{ borderRadius: 8, border: "1px solid hsl(214 32% 91%)" }}
        />
        <Bar dataKey="totale" fill="hsl(222 89% 55%)" radius={[6, 6, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
}
