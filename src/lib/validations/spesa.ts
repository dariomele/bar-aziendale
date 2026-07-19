import { z } from "zod";

export const gestoriSpesa = ["Dario", "Loris", "Nicolò"] as const;

export const spesaSchema = z.object({
  pagato_da: z.enum(gestoriSpesa, { required_error: "Seleziona chi ha pagato" }),
  data: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Data non valida")
    .refine((val) => !Number.isNaN(new Date(val).getTime()), "Data non valida"),
  importo: z.coerce
    .number({ invalid_type_error: "Importo non valido" })
    .positive("L'importo deve essere maggiore di zero")
    .max(10000, "Importo troppo elevato")
    .multipleOf(0.01, "Massimo due decimali"),
  descrizione: z.string().trim().max(255, "Descrizione troppo lunga").optional().or(z.literal("")),
});

export const movimentoCassaSchema = z.object({
  tipo: z.enum(["entrata", "uscita"]),
  data: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Data non valida")
    .refine((val) => !Number.isNaN(new Date(val).getTime()), "Data non valida"),
  importo: z.coerce
    .number({ invalid_type_error: "Importo non valido" })
    .positive("L'importo deve essere maggiore di zero")
    .max(10000, "Importo troppo elevato")
    .multipleOf(0.01, "Massimo due decimali"),
  persona: z.enum(gestoriSpesa).optional().or(z.literal("")),
  descrizione: z.string().trim().max(255, "Descrizione troppo lunga").optional().or(z.literal("")),
});
