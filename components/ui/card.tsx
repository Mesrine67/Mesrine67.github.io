import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

export function Card({ className, ...props }: ComponentProps<"article">) {
  return <article data-slot="card" className={cn("rounded-lg border border-border bg-card text-xs/relaxed text-card-foreground", className)} {...props} />;
}
