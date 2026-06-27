import { z } from "zod";

export const personaSchema = z.object({
  nome: z
    .string()
    .trim()
    .min(2, "Il nome deve avere almeno 2 caratteri")
    .max(100, "Il nome è troppo lungo (max 100 caratteri)"),
});

export type PersonaInput = z.infer<typeof personaSchema>;

export const personaUpdateSchema = personaSchema.extend({
  id: z.string().uuid("ID persona non valido"),
});

export type PersonaUpdateInput = z.infer<typeof personaUpdateSchema>;
