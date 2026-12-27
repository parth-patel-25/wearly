import type { Metadata } from "next";
import {
  LegalPage,
  LegalSection,
  SupportContact,
} from "@/features/legal/legal-page";

export const metadata: Metadata = {
  description: "What Wearly collects, why, who sees it and how to delete it.",
  title: "Privacy policy",
};

export default function PrivacyPage() {
  return (
    <LegalPage title="Privacy policy" updated="22 December 2026">
      <p className="text-body-md">
        Wearly is a clothing rental marketplace. This policy covers the Wearly
        Android app and website.
      </p>

      <LegalSection title="What we collect">
        <ul>
          <li>
            <strong>Account:</strong> your name, email address and, if you use
            one, a password that we store only in hashed form. If you sign in
            with Google or Facebook we receive your name, email and profile
            picture from them.
          </li>
          <li>
            <strong>Photos:</strong> your profile photo and the listing photos
            you choose to upload.
          </li>
          <li>
            <strong>Listings and rentals:</strong> item details, prices, dates,
            requests, notes, meetup places and times, and any problem you
            report.
          </li>
          <li>
            <strong>Location, only if you allow it:</strong> used to show pieces
            near you. When you search nearby, we use your location for that
            search and do not save it to your account. If you add a location to
            a listing, we store it with that listing to rank it in nearby
            results. We never collect location in the background.
          </li>
          <li>
            <strong>Device and security data:</strong> a push notification
            token, platform and time zone if you turn notifications on, and the
            IP address and device type of your sign-in sessions.
          </li>
        </ul>
        <p>
          Your style answers and the pieces you save while signed out stay on
          your device. We do not show ads or sell your data.
        </p>
      </LegalSection>

      <LegalSection title="What other people can see">
        <p>
          Your listings are public. They show your name, profile photo, listing
          photos and a general area. We never show your stored coordinates;
          other people only see an approximate distance. When you request or
          accept a rental, the other person sees the details of that rental,
          including notes and the meetup place you propose.
        </p>
      </LegalSection>

      <LegalSection title="Who processes data for us">
        <ul>
          <li>Vercel hosts the website and API.</li>
          <li>Supabase hosts the database and photos.</li>
          <li>Resend sends sign-in and account emails.</li>
          <li>Expo and Google Firebase deliver push notifications.</li>
          <li>Google and Facebook, only if you sign in with them.</li>
        </ul>
        <p>
          Data travels over encrypted connections. We may also disclose data
          when the law requires it.
        </p>
      </LegalSection>

      <LegalSection title="Keeping and deleting data">
        <p>
          We keep your data while your account exists. You can delete your
          account in the app under Profile, or see{" "}
          <a className="underline" href="/delete-account">
            how to delete your account
          </a>
          . Finished rentals stay in the other person&apos;s history without
          your name, email or photo. Provider backups may hold deleted data for
          a limited time before they expire.
        </p>
      </LegalSection>

      <LegalSection title="Your choices">
        <p>
          You can change your name and photo in the app, turn off location,
          camera and notifications in your device settings, and ask us for a
          copy or correction of your data.
        </p>
      </LegalSection>

      <LegalSection title="Age">
        <p>Wearly is for people aged 18 and over.</p>
      </LegalSection>

      <LegalSection title="Contact">
        <SupportContact />
      </LegalSection>
    </LegalPage>
  );
}
