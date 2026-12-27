import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default function NotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-canvas px-5 text-center">
      <p className="eyebrow">404 / Not found</p>
      <h1 className="mt-5 font-display text-[clamp(3.5rem,12vw,8rem)] leading-none font-bold tracking-[-0.07em] text-gradient-violet">
        Lost?
      </h1>
      <p className="mt-5 max-w-md text-sm leading-relaxed text-subtle">
        The page or project you are looking for does not exist, or it has not
        been published yet.
      </p>
      <Link
        href="/"
        className="mt-8 inline-flex h-11 items-center gap-2 rounded-xl bg-[#6D3BCE] px-6 text-sm font-semibold text-white transition hover:bg-[#7E4BE0]"
      >
        <ArrowLeft className="h-4 w-4" /> Back home
      </Link>
    </main>
  );
}
