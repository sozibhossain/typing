import * as React from "react";
import { cn } from "@/lib/utils";

type ButtonVariant = "default" | "outline" | "ghost";

type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant;
};

const variants: Record<ButtonVariant, string> = {
  default:
    "bg-[#17201b] text-white shadow-sm hover:bg-[#2e3a32] focus:ring-[#d1a037]/35",
  outline:
    "border border-[#d7c8ae] bg-white text-[#17201b] shadow-sm hover:bg-[#fbfaf6] focus:ring-[#d1a037]/35",
  ghost: "text-[#667067] hover:bg-white focus:ring-[#d1a037]/25",
};

export function Button({
  className,
  variant = "default",
  type = "button",
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={cn(
        "inline-flex h-12 items-center justify-center rounded-lg px-6 text-sm font-bold transition focus:outline-none focus:ring-4 disabled:pointer-events-none disabled:opacity-50",
        variants[variant],
        className,
      )}
      {...props}
    />
  );
}
