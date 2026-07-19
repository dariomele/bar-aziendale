import { z } from "zod";

export const prodottoSchema = z.object({
  nome: z.string().trim().min(1, "Inserisci il nome del prodotto").max(80, "Nome troppo lungo"),
  prezzo: z.coerce
    .number({ invalid_type_error: "Prezzo non valido" })
    .positive("Il prezzo deve essere maggiore di zero")
    .max(10000, "Prezzo troppo elevato")
    .multipleOf(0.01, "Massimo due decimali"),
});

export const prodottoUpdateSchema = prodottoSchema.extend({
  id: z.string().uuid("ID prodotto non valido"),
});

export const prodottoToggleSchema = z.object({
  id: z.string().uuid("ID prodotto non valido"),
  attivo: z.coerce.boolean(),
});
