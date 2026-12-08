import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

export const buttonVariants = cva(
  "inline-flex min-h-11 items-center justify-center gap-1.5 rounded-md border border-transparent px-3 text-xs font-medium whitespace-nowrap transition-colors sm:min-h-8",
  { variants: { variant: { default: "bg-primary text-primary-foreground hover:bg-primary/85", outline: "border-border bg-card text-card-foreground hover:bg-accent hover:text-accent-foreground" } }, defaultVariants: { variant: "default" } },
);

export function ButtonLink({ className, variant, ...props }: ComponentProps<"a"> & VariantProps<typeof buttonVariants>) {
  return <a data-slot="button" className={cn(buttonVariants({ variant }), className)} {...props} />;
}
