import { cn } from "@/lib/utils";

interface BadgeProps {
  children: React.ReactNode;
  variant?: "veg" | "nonveg" | "default" | "outline";
  className?: string;
}

export function Badge({ children, variant = "default", className }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium",
        {
          "bg-green-100 text-green-700 border border-green-300": variant === "veg",
          "bg-orange-100 text-orange-700 border border-orange-300": variant === "nonveg",
          "bg-gray-100 text-gray-700": variant === "default",
          "border border-gray-300 text-gray-600 bg-transparent": variant === "outline",
        },
        className
      )}
    >
      {children}
    </span>
  );
}
