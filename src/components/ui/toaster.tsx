"use client";

import { Toaster as SonnerToaster } from "sonner";

/**
 * Toaster globale, da inserire una volta nel layout principale.
 * Usa la libreria `sonner`: per mostrare un toast altrove nell'app,
 * importare `toast` da "sonner", es: toast.success("Operazione riuscita");
 */
export function Toaster() {
  return (
    <SonnerToaster
      position="top-center"
      richColors
      closeButton
      toastOptions={{
        classNames: {
          toast: "rounded-xl border shadow-md",
        },
      }}
    />
  );
}
