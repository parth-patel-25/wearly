import type { Metadata } from "next";
import {
  LegalPage,
  LegalSection,
  SupportContact,
} from "@/features/legal/legal-page";

export const metadata: Metadata = {
  description: "How to delete your Wearly account and the data linked to it.",
  title: "Delete your account",
};

export default function DeleteAccountPage() {
  return (
    <LegalPage title="Delete your Wearly account" updated="22 December 2026">
      <LegalSection title="In the app">
        <ul>
          <li>Open Wearly and go to Profile.</li>
          <li>Scroll to Account and tap Delete account.</li>
          <li>Confirm. Your account is deleted straight away.</li>
        </ul>
        <p>Finish or cancel any open rentals first.</p>
      </LegalSection>

      <LegalSection title="Without the app">
        <p>
          Ask us to delete it from the email address on your Wearly account.
        </p>
        <SupportContact />
      </LegalSection>

      <LegalSection title="What is deleted">
        <p>
          Your name, email, password, profile photo, listings and their photos,
          stored listing locations, saved pieces, notifications, device tokens
          and sign-in sessions.
        </p>
      </LegalSection>

      <LegalSection title="What is kept">
        <p>
          Records of past rentals stay in the other person&apos;s history,
          including dates, prices, item names, meetup details and any reported
          problem. They no longer show your name, email or photo.
        </p>
      </LegalSection>
    </LegalPage>
  );
}
