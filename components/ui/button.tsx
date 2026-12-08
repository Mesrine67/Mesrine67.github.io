import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

export const buttonVariants = cva(
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-full px-5 text-sm font-semibold transition-colors",
  { variants: { variant: { default: "bg-primary text-primary-foreground hover:bg-[#ffcea9]", outline: "border bg-card text-foreground hover:bg-[#292432]" } }, defaultVariants: { variant: "default" } },
);

export function ButtonLink({ className, variant, ...props }: ComponentProps<"a"> & VariantProps<typeof buttonVariants>) {
  return <a data-slot="button" className={cn(buttonVariants({ variant }), className)} {...props} />;
}
