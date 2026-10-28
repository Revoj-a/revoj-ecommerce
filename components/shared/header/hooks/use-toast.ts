"use client";

import * as React from "react";
import { toast as baseToast } from "@/components/ui/toast";

export interface ToastOptions {
  title?: React.ReactNode;
  description?: React.ReactNode;
  action?: React.ReactNode;
  variant?: "default" | "destructive" | string;
  type?: string;
  duration?: number;
}

function toast(props: ToastOptions) {
  const type = props.variant === "destructive" ? "error" : props.type || "info";

  return baseToast.add({
    title: props.title,
    description: props.description,
    type: type,
    ...({ action: props.action } as Record<string, unknown>),
  });
}

function useToast() {
  return {
    toast,
    dismiss: (id?: string) => {
      if (id) {
        baseToast.close(id);
      } else {
        baseToast.close();
      }
    },
    toasts: [],
  };
}

export { useToast, toast };
