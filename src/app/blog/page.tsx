import { Feather } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { ROUTES } from "@/lib/routes";

export const metadata: Metadata = {
  // Bare title: the root layout's template appends "| Divij Ganjoo".
  title: "Blog",
  description: "Writing is moving to Exegesis. It is not published here yet.",
};

export default function BlogPage() {
  return (
    // pt-* clears the fixed navbar (top-4 plus its own height); the page then sits low enough
    // to read as its own screen instead of hugging the header.
    <div className="container mx-auto flex max-w-3xl flex-col items-center px-4 pt-32 pb-20 text-center md:pt-40 md:pb-28">
      <Feather
        aria-hidden="true"
        focusable="false"
        className="h-10 w-10 text-primary"
      />
      <h1 className="mt-6 font-extrabold text-4xl tracking-tight md:text-5xl">
        Coming Soon to Exegesis
      </h1>
      <p className="mt-4 max-w-xl text-lg text-muted-foreground">
        The blog is moving to a new home. Nothing is published here in the meantime.
      </p>
      <Link
        href={ROUTES.home}
        className="mt-8 font-medium text-primary text-sm underline-offset-4 hover:underline"
      >
        Back to the portfolio
      </Link>
    </div>
  );
}
