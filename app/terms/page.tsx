import Link from "next/link";
import { Wordmark } from "@/components/ui";

export const metadata = { title: "Terms" };

export default function TermsPage() {
  return (
    <article className="mx-auto min-h-dvh w-full max-w-[640px] px-6 py-8">
      <Link href="/">
        <Wordmark />
      </Link>
      <h1 className="mt-12 text-[40px] font-medium leading-none">Terms</h1>
      <div className="mt-8 space-y-6 text-base leading-relaxed">
        <p>Vyro gives you one workout for today. It is a fitness tool, not a doctor, a diagnosis, or a treatment.</p>
        <p>Stop if something hurts, feels sharp, or makes you dizzy or unwell. If you are pregnant, in pain, or living with a health condition, talk with a qualified professional before you train.</p>
        <p>You are responsible for choosing a clear space, moving inside a range that feels safe, and deciding whether a session is right for you that day.</p>
        <p>Exercise descriptions are general coaching cues. They are not a promise of a result, and they are not personal medical advice.</p>
        <p>This early version stores your information on your device. If you delete the account, that copy is removed from this browser.</p>
      </div>
      <p className="mt-10 text-sm">
        <Link href="/privacy">Privacy</Link>
      </p>
    </article>
  );
}
