"use client";

import { cva, type VariantProps } from "class-variance-authority";
import * as React from "react";
import { cn } from "@/lib/utils";

const labelVariants = cva(
  "text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
);

const Label = React.forwardRef<
  HTMLLabelElement,
  React.LabelHTMLAttributes<HTMLLabelElement> & VariantProps<typeof labelVariants>
>(({ className, htmlFor, ...props }, ref) => (
  // A native label: `htmlFor` already focuses the control, and the peer-* variants still respond
  // to a disabled sibling input. The Radix wrapper added nothing for our usage.
  // biome-ignore lint/a11y/noLabelWithoutControl: primitive -- the control lives in the consumer
  <label
    ref={ref}
    htmlFor={htmlFor}
    className={cn(labelVariants(), className)}
    {...props}
  />
));
Label.displayName = "Label";

export { Label };
