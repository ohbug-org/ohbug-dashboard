"use client";

import type { ReactNode } from "react";

import { ToastProvider } from "~/components/ui/toast";

interface ToasterProps {
  children?: ReactNode;
}

export function Toaster({ children }: ToasterProps) {
  return <ToastProvider position="bottom-right">{children}</ToastProvider>;
}
