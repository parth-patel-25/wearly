import type { ReactNode } from "react";

/** Where policy questions go. Unset means unset: never a guessed address. */
export const SUPPORT_EMAIL =
  process.env.NEXT_PUBLIC_SUPPORT_EMAIL?.trim() || null;

interface LegalPageProps {
  children: ReactNode;
  title: string;
  updated: string;
}

export function LegalPage({ children, title, updated }: LegalPageProps) {
  return (
    <main className="mx-auto flex w-full max-w-2xl flex-col gap-8 px-6 py-12">
      <header className="flex flex-col gap-2">
        <p className="text-body-sm text-muted-foreground">Wearly</p>
        <h1 className="text-foreground text-heading-lg">{title}</h1>
        <p className="text-body-sm text-muted-foreground">
          Last updated {updated}
        </p>
      </header>
      {children}
    </main>
  );
}

interface LegalSectionProps {
  children: ReactNode;
  title: string;
}

export function LegalSection({ children, title }: LegalSectionProps) {
  return (
    <section className="flex flex-col gap-3 text-body-md text-foreground [&_li]:ml-5 [&_li]:list-disc [&_ul]:flex [&_ul]:flex-col [&_ul]:gap-2">
      <h2 className="text-foreground text-heading-sm">{title}</h2>
      {children}
    </section>
  );
}

export function SupportContact() {
  if (SUPPORT_EMAIL === null) {
    return <p>Contact us through the developer contact on Google Play.</p>;
  }
  return (
    <p>
      Email{" "}
      <a className="underline" href={`mailto:${SUPPORT_EMAIL}`}>
        {SUPPORT_EMAIL}
      </a>
      .
    </p>
  );
}
