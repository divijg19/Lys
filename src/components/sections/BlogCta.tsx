import { Feather } from "lucide-react";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/Button";
import { ROUTES } from "@/lib/routes";

/**
 * What is left of the blog section on the home page.
 *
 * The posts moved out, but the entry point stays so the page still leads to the writing hub.
 * Temporary until the blog lives on Exegesis.
 */
export function BlogCta() {
  return (
    <section className="mx-auto flex w-full max-w-7xl flex-col items-center gap-4 px-4 py-10 text-center">
      <h2 className="font-bold text-2xl">Writing</h2>
      <p className="max-w-md text-muted-foreground">
        The blog is moving to Exegesis. The blog page has the latest.
      </p>
      {/*
        `buttonVariants` on the Link rather than `<Button asChild>`: this is a server component,
        and the child of an asChild slot crossing the server/client boundary arrives as a lazy
        client reference during hydration, which the slot cannot merge props into.
      */}
      <Link
        href={ROUTES.blog}
        className={buttonVariants({ variant: "outline", size: "lg" })}
      >
        <Feather
          aria-hidden="true"
          focusable="false"
          className="mr-2 h-4 w-4"
        />
        Visit the Blog
      </Link>
    </section>
  );
}
