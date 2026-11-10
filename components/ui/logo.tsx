import { cn } from "@/lib/utils";
import { cva, type VariantProps } from "class-variance-authority";
import React from "react";

const logoContainerVariants = cva("flex flex-col items-center w-fit select-none", {
  variants: {
    size: {
      xs: "gap-0.5",
      sm: "gap-0.5",
      md: "gap-1",
      lg: "gap-1",
    },
  },
  defaultVariants: {
    size: "lg",
  },
});

const logoTitleVariants = cva("font-bold text-foreground font-heading tracking-tight", {
  variants: {
    size: {
      xs: "text-lg",
      sm: "text-2xl",
      md: "text-4xl",
      lg: "text-5xl",
    },
  },
  defaultVariants: {
    size: "lg",
  },
});

const logoTaglineVariants = cva("whitespace-nowrap text-muted-foreground", {
  variants: {
    size: {
      xs: "text-[7px]",
      sm: "text-[9px]",
      md: "text-[10px]",
      lg: "text-xs",
    },
  },
  defaultVariants: {
    size: "lg",
  },
});

export interface LogoProps
  extends React.HTMLAttributes<HTMLDivElement>, VariantProps<typeof logoTitleVariants> {
  variant?: "full" | "compact";
  /** Numa página que já tem o seu próprio h1 (a landing), o logo vira texto comum. */
  as?: "h1" | "span";
}

export function Logo({ variant = "full", size = "lg", as: Title = "h1", className, ...props }: LogoProps) {
  return (
    <div className={cn(logoContainerVariants({ size }), className)} {...props}>
      <Title className={logoTitleVariants({ size })}>
        Planejar<span className="text-primary">me</span>
      </Title>

      {variant === "full" && (
        <div className="flex items-center justify-center gap-2 w-full">
          <span className={"h-px bg-muted-foreground flex-1"} />
          <p className={logoTaglineVariants({ size })}>Seu futuro com mais organização</p>
          <span className={"h-px bg-muted-foreground flex-1"} />
        </div>
      )}
    </div>
  );
}
