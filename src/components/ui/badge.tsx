import type { HTMLAttributes } from "react";

type Tom = "ambar" | "verde" | "azul";

const TONS: Record<Tom, string> = {
  ambar: "bg-carimbo-ambar/10 text-carimbo-ambar",
  verde: "bg-carimbo-verde/10 text-carimbo-verde",
  azul: "bg-azul-lavado text-azul-profundo",
};

type BadgeProps = HTMLAttributes<HTMLSpanElement> & {
  tom?: Tom;
};

export function Badge({ tom = "azul", className = "", ...props }: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${TONS[tom]} ${className}`}
      {...props}
    />
  );
}
