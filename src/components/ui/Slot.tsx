"use client";

import * as React from "react";

/**
 * A minimal `Slot`: renders its single child while merging the props given to the slot.
 *
 * This replaces `@radix-ui/react-slot`, which was used only by `Button`'s `asChild`. The merge
 * rules are the ones that matter for that use: the child's props win, except that `className`
 * and `style` combine and event handlers run child-first then slot. Refs are composed too.
 */

function setRef<T>(ref: React.Ref<T> | undefined, value: T | null) {
  if (typeof ref === "function") ref(value);
  else if (ref) (ref as React.MutableRefObject<T | null>).current = value;
}

function composeRefs<T>(...refs: Array<React.Ref<T> | undefined>): React.RefCallback<T> {
  return (node) => {
    for (const ref of refs) setRef(ref, node);
  };
}

const isHandler = (name: string) => /^on[A-Z]/.test(name);

function mergeProps(
  slotProps: Record<string, unknown>,
  childProps: Record<string, unknown>
): Record<string, unknown> {
  const merged: Record<string, unknown> = { ...childProps };

  for (const [name, slotValue] of Object.entries(slotProps)) {
    const childValue = childProps[name];
    if (isHandler(name) && typeof slotValue === "function" && typeof childValue === "function") {
      merged[name] = (...args: unknown[]) => {
        (childValue as (...a: unknown[]) => void)(...args);
        (slotValue as (...a: unknown[]) => void)(...args);
      };
    } else if (name === "style") {
      merged[name] = { ...(slotValue as object), ...(childValue as object) };
    } else if (name === "className") {
      merged[name] = [slotValue, childValue].filter(Boolean).join(" ");
    } else if (childValue === undefined) {
      merged[name] = slotValue;
    }
  }

  return merged;
}

export const Slot = React.forwardRef<HTMLElement, React.HTMLAttributes<HTMLElement>>(
  ({ children, ...slotProps }, ref) => {
    if (!React.isValidElement(children)) return null;

    const child = children as React.ReactElement<Record<string, unknown>>;
    const childRef = (child as unknown as { ref?: React.Ref<unknown> }).ref;

    return React.cloneElement(child, {
      ...mergeProps(slotProps, (child.props ?? {}) as Record<string, unknown>),
      ref: composeRefs(ref, childRef),
    });
  }
);
Slot.displayName = "Slot";
