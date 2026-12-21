"use client";

import { Button } from "@/components/ui/Button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/DropdownMenu";
import { useTheme } from "@/hooks/useTheme";
import { themes } from "@/lib/themes";

// next-themes sets data-theme before paint, even for a returning visitor.
export function CurrentTheme({ label = false }: { label?: boolean }) {
  return themes.map(({ name, displayName, icon: Icon }) => (
    <span
      key={name}
      data-theme-indicator={name}
      className="items-center gap-2"
    >
      <Icon
        className={label ? "size-4 shrink-0" : "size-5"}
        aria-hidden="true"
      />
      {label && displayName}
    </span>
  ));
}

export function ThemeToggle() {
  const { theme: currentTheme, setTheme } = useTheme();

  return (
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger asChild>
        <Button
          variant="outline"
          className="relative h-9 w-36 justify-start overflow-hidden px-3 font-medium text-sm focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
        >
          <span className="sr-only">Current theme: </span>
          <CurrentTheme label />
        </Button>
      </DropdownMenuTrigger>

      {/* Set width to w-36 to match the button and add sideOffset for spacing */}
      <DropdownMenuContent
        align="end"
        className="w-36"
        sideOffset={4}
      >
        {themes.map((themeOption) => (
          <DropdownMenuItem
            key={themeOption.name}
            // Pass the entire theme object to our custom hook's setter.
            onClick={() => setTheme(themeOption)}
            /*
             * `aria-current`, not `aria-selected`.
             *
             * `DropdownMenuItem` renders `DropdownMenuPrimitive.Item`, which is
             * `role="menuitem"`, and `aria-selected` is not a permitted attribute on that role
             * (axe `aria-allowed-attr`). There is no visual current-theme indicator on these
             * items -- the className is constant -- so this attribute was the only thing
             * conveying the selection to assistive tech. `aria-current` is a global attribute,
             * valid on any role, and carries the same meaning.
             */
            aria-current={currentTheme.name === themeOption.name ? "true" : undefined}
            className="cursor-pointer"
          >
            <themeOption.icon
              className="mr-2 h-4 w-4"
              aria-hidden="true"
            />
            <span>{themeOption.displayName}</span>
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
