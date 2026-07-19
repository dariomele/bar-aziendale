import { z } from "zod";

const consumoBaseSchema = z.object({
    persona_id: z.string().uuid("Seleziona una persona valida"),
    modalita: z.enum(["libero", "prodotto"]).default("libero"),
    prodotto_id: z.string().uuid("Seleziona un prodotto valido").optional().or(z.literal("")),
    quantita: z.coerce
      .number({ invalid_type_error: "Quantità non valida" })
      .int("La quantità deve essere un numero intero")
      .positive("La quantità deve essere maggiore di zero")
      .max(999, "Quantità troppo elevata")
      .optional(),
    data: z
      .string()
      .regex(/^\d{4}-\d{2}-\d{2}$/, "Data non valida")
      .refine((val) => !Number.isNaN(new Date(val).getTime()), "Data non valida"),
    importo: z
      .preprocess((val) => (val === "" || val === null ? undefined : val), z.coerce
        .number({ invalid_type_error: "Importo non valido" })
        .positive("L'importo deve essere maggiore di zero")
        .max(10000, "Importo troppo elevato")
        .multipleOf(0.01, "Massimo due decimali")
        .optional()),
    descrizione: z
      .string()
      .trim()
      .max(255, "La descrizione è troppo lunga (max 255 caratteri)")
      .optional()
      .or(z.literal("")),
});

function validaModalitaConsumo(data: z.infer<typeof consumoBaseSchema>, ctx: z.RefinementCtx) {
    if (data.modalita === "libero" && data.importo === undefined) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["importo"], message: "Inserisci un importo." });
    }
    if (data.modalita === "prodotto" && !data.prodotto_id) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["prodotto_id"], message: "Seleziona un prodotto." });
    }
}

export const consumoSchema = consumoBaseSchema.superRefine(validaModalitaConsumo);

export type ConsumoInput = z.infer<typeof consumoSchema>;

export const consumoUpdateSchema = consumoBaseSchema.extend({
  id: z.string().uuid("ID consumo non valido"),
}).superRefine(validaModalitaConsumo);

export type ConsumoUpdateInput = z.infer<typeof consumoUpdateSchema>;
