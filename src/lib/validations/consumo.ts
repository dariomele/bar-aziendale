import { z } from "zod";

export const consumoSchema = z.object({
  persona_id: z.string().uuid("Seleziona una persona valida"),
  data: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Data non valida")
    .refine((val) => !Number.isNaN(new Date(val).getTime()), "Data non valida"),
  importo: z.coerce
    .number({ invalid_type_error: "Importo non valido" })
    .positive("L'importo deve essere maggiore di zero")
    .max(10000, "Importo troppo elevato")
    .multipleOf(0.01, "Massimo due decimali"),
  descrizione: z
    .string()
    .trim()
    .max(255, "La descrizione è troppo lunga (max 255 caratteri)")
    .optional()
    .or(z.literal("")),
});

export type ConsumoInput = z.infer<typeof consumoSchema>;

export const consumoUpdateSchema = consumoSchema.extend({
  id: z.string().uuid("ID consumo non valido"),
});

export type ConsumoUpdateInput = z.infer<typeof consumoUpdateSchema>;
