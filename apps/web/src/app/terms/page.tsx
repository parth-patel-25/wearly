import type { Metadata } from "next";
import {
  LegalPage,
  LegalSection,
  SupportContact,
} from "@/features/legal/legal-page";

export const metadata: Metadata = {
  description: "The rules for listing and renting clothes on Wearly.",
  title: "Terms of service",
};

export default function TermsPage() {
  return (
    <LegalPage title="Terms of service" updated="22 December 2026">
      <LegalSection title="What Wearly does">
        <p>
          Wearly helps people list clothes and find pieces to rent from others
          nearby. The rental is an agreement between the lender and the renter.
          Wearly does not own the pieces and does not currently take payments in
          the app.
        </p>
      </LegalSection>

      <LegalSection title="Your account">
        <p>
          You must be 18 or older, give accurate details and keep your sign-in
          secure. You can delete your account at any time once your open rentals
          are finished or cancelled.
        </p>
      </LegalSection>

      <LegalSection title="Listing and renting">
        <ul>
          <li>List only pieces you own or have permission to rent out.</li>
          <li>Use your own photos and describe condition and size honestly.</li>
          <li>Meet in a public place and check the piece together.</li>
          <li>Return pieces on time and in the condition you received them.</li>
        </ul>
      </LegalSection>

      <LegalSection title="What is not allowed">
        <p>
          Counterfeit or illegal goods, sexual or hateful content, harassment,
          scams, impersonation, sharing someone else&apos;s private information,
          and interfering with the service. We may remove content or suspend
          accounts that break these rules. Report a problem using the contact
          below.
        </p>
      </LegalSection>

      <LegalSection title="Your content">
        <p>
          You keep ownership of what you post. You allow Wearly to host and
          display it so the service can work.
        </p>
      </LegalSection>

      <LegalSection title="Responsibility">
        <p>
          The service is provided as is. Nothing in these terms limits rights or
          liability that the law does not allow us to limit.
        </p>
      </LegalSection>

      <LegalSection title="Contact">
        <SupportContact />
      </LegalSection>
    </LegalPage>
  );
}
