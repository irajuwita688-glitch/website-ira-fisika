import katex from "katex";
import { cn } from "@/lib/utils";

export function Formula({
  latex,
  caption,
  className,
  display = true,
}: {
  latex: string;
  caption?: string;
  className?: string;
  display?: boolean;
}) {
  const html = katex.renderToString(latex, {
    throwOnError: false,
    displayMode: display,
    strict: false,
    trust: true,
  });

  return (
    <figure
      className={cn(
        "my-6 overflow-hidden rounded-2xl border border-slate-900/8 bg-gradient-to-br from-slate-50 via-white to-blue-50/50",
        className,
      )}
    >
      <div className="flex items-start gap-3 px-4 py-4 sm:px-6">
        <div
          className="min-w-0 flex-1 overflow-x-auto text-[0.98rem] text-slate-800 thin-scrollbar"
          dangerouslySetInnerHTML={{ __html: html }}
        />
      </div>
      {caption && (
        <figcaption className="border-t border-slate-900/6 bg-white/60 px-4 py-2.5 text-xs leading-relaxed text-slate-500 sm:px-6">
          {caption}
        </figcaption>
      )}
    </figure>
  );
}

export function InlineFormula({ latex }: { latex: string }) {
  return (
    <span
      className="inline-block align-middle"
      dangerouslySetInnerHTML={{
        __html: katex.renderToString(latex, {
          throwOnError: false,
          displayMode: false,
          strict: false,
        }),
      }}
    />
  );
}
