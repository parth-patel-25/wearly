import { Button } from "@wearly/ui/components/ui/button";
import { ArrowLeft } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { SiteFooter } from "@/features/marketing/components/site-footer";
import { SiteHeader } from "@/features/marketing/components/site-header";

export const metadata: Metadata = {
  description:
    "This page has already been handed back. Return to Wearly to rent occasion wear for two days and hand it back in person.",
  title: "Page not found",
};

export default function NotFound() {
  return (
    <div className="flex min-h-dvh flex-col bg-background">
      <a className="skip-link" href="#main-content">
        Skip to content
      </a>
      <SiteHeader />
      <main className="flex flex-1 items-center" id="main-content">
        <div className="mx-auto flex w-full max-w-7xl flex-col items-start gap-6 px-page-inline py-section">
          <p className="font-mono text-caption text-muted-foreground uppercase tracking-wide">
            404 / Nothing to hand over
          </p>
          <h1 className="max-w-4xl text-balance text-editorial-md text-foreground">
            This page has already been handed back.
          </h1>
          <p className="max-w-xl text-body-lg text-muted-foreground">
            The address you followed does not exist. Start again from the
            beginning and find something for the night.
          </p>
          <Button asChild className="group" size="lg">
            <Link href="/">
              <ArrowLeft
                aria-hidden="true"
                className="transition-transform duration-300 ease-out group-hover:-translate-x-0.5 motion-reduce:group-hover:translate-x-0"
              />
              Back to Wearly
            </Link>
          </Button>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
