"use client";

import { Check, ChevronDown } from "lucide-react";
import { useState } from "react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/DropdownMenu";
import { usePortfolioDestination } from "@/hooks/usePortfolioDestination";
import { PORTFOLIOS, type Portfolio } from "@/lib/portfolios";
import { cn } from "@/lib/utils";

const ACTIVE = PORTFOLIOS.find((portfolio) => portfolio.active) ?? PORTFOLIOS[0];
const OTHER_PORTFOLIOS = PORTFOLIOS.filter((portfolio) => !portfolio.active);

function PortfolioMenuItem({
  portfolio,
  onPreview,
}: {
  portfolio: Portfolio;
  onPreview: (portfolio: Portfolio) => void;
}) {
  const { href, onIntent } = usePortfolioDestination(portfolio);

  // Hover and keyboard focus both preview this entry and start the availability probe.
  const activate = () => {
    onPreview(portfolio);
    onIntent();
  };

  return (
    <DropdownMenuItem asChild>
      <a
        href={href}
        onPointerEnter={activate}
        onFocus={activate}
        onTouchStart={onIntent}
        className="block w-full"
      >
        {portfolio.name}
      </a>
    </DropdownMenuItem>
  );
}

/**
 * The portfolio switcher, integrated into the site wordmark.
 *
 * The wordmark is the trigger (the menu's first entry is Lys itself, and Home stays in the
 * navigation), so the menu opens directly beneath it. `modal={false}` is deliberate: a dropdown
 * is not a modal, and Radix's scroll lock is what was compensating for the scrollbar and shifting
 * the page when it opened.
 */
export function PortfolioSwitcher() {
  const [preview, setPreview] = useState<Portfolio>(ACTIVE);

  return (
    <DropdownMenu
      modal={false}
      onOpenChange={(open) => {
        if (open) setPreview(ACTIVE);
      }}
    >
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          aria-label="Lys - switch portfolio"
          aria-current="page"
          className="group flex items-center gap-x-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
        >
          <span className="bg-linear-to-r from-primary to-accent bg-clip-text font-extrabold text-transparent text-xl transition-opacity group-hover:opacity-80">
            Lys
          </span>
          {/* The wordmark is the Lys entry, so the arrow becomes the current-state check. */}
          <ChevronDown
            aria-hidden="true"
            className="h-3.5 w-3.5 text-muted-foreground group-data-[state=open]:hidden"
          />
          <Check
            aria-hidden="true"
            className="hidden h-3.5 w-3.5 text-primary group-data-[state=open]:block"
          />
        </button>
      </DropdownMenuTrigger>

      <DropdownMenuContent
        align="start"
        // The trigger's bottom is 13px above the navbar pill's bottom edge, so anything under
        // 15px tucks the menu inside the pill. 15 keeps a 2px gap.
        sideOffset={15}
        className="w-[26rem] max-w-[calc(100vw-2rem)] p-0"
      >
        <div className="flex">
          <div className="flex w-44 flex-col gap-1 border-border/40 border-r p-2">
            {OTHER_PORTFOLIOS.map((portfolio) => (
              <PortfolioMenuItem
                key={portfolio.name}
                portfolio={portfolio}
                onPreview={setPreview}
              />
            ))}
          </div>
          {/* Decorative: the names and links already carry the information. */}
          <div
            aria-hidden="true"
            className="flex min-h-32 flex-1 flex-col justify-center gap-1 p-4"
          >
            <p className="font-semibold">{preview.name}</p>
            <p className="text-muted-foreground text-sm">{preview.blurb}</p>
          </div>
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

/**
 * The mobile form of the switcher, rendered inside the existing overlay navigation.
 *
 * Same intent probe, same canonical/fallback URLs, but as a compact row of links instead of a
 * menu inside a menu.
 */
export function PortfolioSwitcherLinks() {
  return (
    <div className="flex flex-col items-center gap-3">
      <p className="font-medium text-muted-foreground text-xs uppercase tracking-[0.2em]">
        Portfolios
      </p>
      <ul className="flex items-center gap-6">
        {PORTFOLIOS.map((portfolio) => (
          <li key={portfolio.name}>
            <PortfolioLink portfolio={portfolio} />
          </li>
        ))}
      </ul>
    </div>
  );
}

function PortfolioLink({ portfolio }: { portfolio: Portfolio }) {
  const { href, onIntent } = usePortfolioDestination(portfolio);

  return (
    <a
      href={href}
      onFocus={onIntent}
      onTouchStart={onIntent}
      aria-current={portfolio.active ? "page" : undefined}
      className={cn(
        "font-semibold text-lg transition-colors",
        portfolio.active ? "text-primary" : "text-muted-foreground hover:text-foreground"
      )}
    >
      {portfolio.name}
    </a>
  );
}
