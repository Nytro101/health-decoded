import { ArrowRight } from "lucide-react";

export const sketchLinkClassName =
  "group inline-flex min-h-11 items-baseline gap-3 py-1.5 text-left font-serif-display text-xl text-[#3f352f] focus-visible:rounded focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring sm:text-[1.4rem]";

export function SketchLinkContent({ title }: { title: string }) {
  return (
    <>
      <span aria-hidden="true" className="shrink-0 text-lg">
        ✶
      </span>
      <span className="underline decoration-[1.5px] underline-offset-[0.3em] transition-colors group-hover:decoration-[var(--accent-warm)]">
        {title}
      </span>
      <ArrowRight
        aria-hidden="true"
        className="size-5 shrink-0 self-center transition-transform group-hover:translate-x-1 motion-reduce:transition-none motion-reduce:group-hover:translate-x-0"
      />
    </>
  );
}
