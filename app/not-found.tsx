import Link from "next/link";
import { Wordmark } from "@/components/ui";

export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-[520px] flex-col px-6 py-8">
      <Link href="/">
        <Wordmark />
      </Link>
      <main className="flex flex-1 flex-col justify-center">
        <h1 className="text-[44px] font-medium leading-none">This page is not here.</h1>
        <Link className="btn press mt-10" href="/">
          Go home
        </Link>
      </main>
    </div>
  );
}
