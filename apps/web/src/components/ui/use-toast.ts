"use client";

import { useCallback } from "react";

import { toastManager } from "~/components/ui/toast";

interface ToastOptions {
  title?: string;
  description?: string;
  variant?: "default" | "destructive";
}

export function useToast() {
  const toast = useCallback(({ title, description, variant }: ToastOptions) => {
    toastManager.add({
      title: title ?? "",
      description,
      type: variant === "destructive" ? "error" : "info",
    });
  }, []);

  return { toast };
}
