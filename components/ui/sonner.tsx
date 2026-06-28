"use client";

import { Toaster as SonnerToaster } from "sonner";

export function Toaster() {
  return (
    <SonnerToaster
      richColors
      closeButton
      position="top-right"
      toastOptions={{
        style: {
          borderRadius: "8px",
          borderColor: "#d7c8ae",
          fontFamily: "var(--font-poppins)",
        },
      }}
    />
  );
}
