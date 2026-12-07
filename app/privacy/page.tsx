import Link from "next/link";
import { Wordmark } from "@/components/ui";

export const metadata = { title: "Privacy" };

export default function PrivacyPage() {
  return (
    <article className="mx-auto min-h-dvh w-full max-w-[640px] px-6 py-8">
      <Link href="/">
        <Wordmark />
      </Link>
      <h1 className="mt-12 text-[40px] font-medium leading-none">Privacy</h1>
      <div className="mt-8 space-y-6 text-base leading-relaxed">
        <p>This version of Vyro keeps your account, workouts, and health answers in this browser, on this device. They are not sent to a Vyro server.</p>
        <p>Anyone who can unlock this device and open the browser can open the app. Clearing this site&apos;s data removes the account. You can also export a copy or delete it from Profile.</p>
        <p>We ask only what the workout needs: a name, an email, a goal, experience, time, equipment, injuries, a short health check, and how a session felt.</p>
        <p>A hosted version will need to follow India&apos;s DPDP Act and the GDPR: a clear reason for each piece of data, a way to export it, and a way to delete it. This on-device version already lets you export and delete.</p>
        <p>Vyro is not a medical record and it is not medical advice.</p>
      </div>
      <p className="mt-10 text-sm">
        <Link href="/terms">Terms</Link>
      </p>
    </article>
  );
}
