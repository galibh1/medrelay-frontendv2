"use client";
import { Button as Base } from "@base-ui/react/button";
import { cva } from "class-variance-authority";
import { cn } from "@/lib/utils";

const style = cva("btn", { variants: { secondary: { true: "secondary" } } });
export function Button({
  secondary,
  className,
  ...props
}: Base.Props & { secondary?: boolean; className?: string }) {
  return <Base type="button" className={cn(style({ secondary }), className)} {...props} />;
}
