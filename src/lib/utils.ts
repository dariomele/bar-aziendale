import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/** Formatta un numero come valuta EUR, es. "12,50 €" */
export function formatCurrency(value: number): string {
  return new Intl.NumberFormat("it-IT", {
    style: "currency",
    currency: "EUR",
  }).format(value);
}

/** Formatta una data ISO (YYYY-MM-DD) in formato italiano gg/mm/aaaa */
export function formatDate(value: string | Date): string {
  const date = typeof value === "string" ? new Date(value) : value;
  return new Intl.DateTimeFormat("it-IT", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(date);
}

/** Formatta data + ora, es. per i log */
export function formatDateTime(value: string | Date): string {
  const date = typeof value === "string" ? new Date(value) : value;
  return new Intl.DateTimeFormat("it-IT", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

/** Restituisce le iniziali da un nome completo, per gli avatar */
export function getInitials(nome: string): string {
  return nome
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? "")
    .join("");
}

/** Errore applicativo "tipizzato" per gestione uniforme nelle server actions */
export class AppError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "AppError";
  }
}

/** Wrapper risultato per le server actions: { data } oppure { error } */
export type ActionResult<T> = { data: T; error: null } | { data: null; error: string };

export function ok<T>(data: T): ActionResult<T> {
  return { data, error: null };
}

export function fail<T>(error: string): ActionResult<T> {
  return { data: null, error };
}
