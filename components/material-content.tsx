import { Info, Lightbulb, PenLine } from "lucide-react";
import type { ContentBlock } from "@/lib/materials";
import { Formula } from "@/components/formula";
import { MiniSim } from "@/components/mini-sims";
import { getHeadingExtra } from "@/lib/material-extras";
import { slugify } from "@/lib/utils";

const calloutTones = {
  cool: {
    wrapper: "border-blue-200/70 bg-blue-50/70",
    icon: "bg-blue-100 text-blue-600",
    title: "text-blue-900",
    body: "text-blue-900/70",
    Icon: Info,
  },
  warm: {
    wrapper: "border-orange-200/70 bg-orange-50/80",
    icon: "bg-orange-100 text-orange-600",
    title: "text-orange-950",
    body: "text-orange-950/70",
    Icon: Lightbulb,
  },
  neutral: {
    wrapper: "border-slate-200 bg-slate-50/80",
    icon: "bg-slate-200/70 text-slate-600",
    title: "text-slate-900",
    body: "text-slate-600",
    Icon: Info,
  },
} as const;

export function MaterialContent({
  blocks,
  slug,
}: {
  blocks: ContentBlock[];
  slug?: string;
}) {
  return (
    <div className="space-y-5">
      {blocks.map((block, index) => {
        switch (block.type) {
          case "paragraph":
            return (
              <p
                key={index}
                className="text-[15px] leading-[1.9] text-slate-600 sm:text-base"
              >
                {block.text}
              </p>
            );

          case "heading": {
            const extra = slug ? getHeadingExtra(slug, block.text) : undefined;
            return (
              <div key={index} className="space-y-5">
                <h2
                  id={block.id ?? slugify(block.text)}
                  className="scroll-mt-28 pt-6 font-display text-2xl font-bold leading-snug text-slate-900 sm:text-[1.7rem]"
                >
                  {block.text}
                </h2>

                {extra && (
                  <>
                    <aside className="relative overflow-hidden rounded-2xl border border-amber-200/70 bg-amber-50/70 p-4 sm:p-5">
                      <div className="flex gap-3">
                        <span className="mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-amber-100 text-amber-700">
                          <Lightbulb className="h-4 w-4" />
                        </span>
                        <div>
                          <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-amber-700">
                            Analogi sehari-hari
                          </p>
                          <p className="mt-1.5 text-sm leading-relaxed text-slate-700">
                            {extra.analogy}
                          </p>
                        </div>
                      </div>
                    </aside>
                    <MiniSim
                      id={extra.sim}
                      title={extra.simTitle}
                      hint={extra.simHint}
                    />
                  </>
                )}
              </div>
            );
          }

          case "formula":
            return (
              <Formula key={index} latex={block.latex} caption={block.caption} />
            );

          case "list":
            if (block.ordered) {
              return (
                <ol key={index} className="space-y-2.5 pl-1">
                  {block.items.map((item, itemIndex) => (
                    <li key={itemIndex} className="flex gap-3 text-[15px] leading-relaxed text-slate-600">
                      <span className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full bg-slate-900 text-[11px] font-bold text-white">
                        {itemIndex + 1}
                      </span>
                      {item}
                    </li>
                  ))}
                </ol>
              );
            }
            return (
              <ul key={index} className="space-y-2.5">
                {block.items.map((item, itemIndex) => (
                  <li
                    key={itemIndex}
                    className="flex gap-3 text-[15px] leading-relaxed text-slate-600"
                  >
                    <span className="mt-[0.6rem] h-1.5 w-1.5 shrink-0 rounded-full bg-thermal" />
                    {item}
                  </li>
                ))}
              </ul>
            );

          case "callout": {
            const tone = calloutTones[block.tone ?? "neutral"];
            const Icon = tone.Icon;
            return (
              <aside
                key={index}
                className={`rounded-2xl border p-4 sm:p-5 ${tone.wrapper}`}
              >
                <div className="flex gap-3">
                  <span
                    className={`mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-xl ${tone.icon}`}
                  >
                    <Icon className="h-4 w-4" />
                  </span>
                  <div>
                    <p className={`text-sm font-bold ${tone.title}`}>{block.title}</p>
                    <p className={`mt-1 text-sm leading-relaxed ${tone.body}`}>
                      {block.text}
                    </p>
                  </div>
                </div>
              </aside>
            );
          }

          case "table":
            return (
              <figure key={index} className="my-6">
                <div className="overflow-hidden rounded-2xl border border-slate-900/8">
                  <div className="overflow-x-auto thin-scrollbar">
                    <table className="w-full min-w-[520px] border-collapse text-left text-sm">
                      <thead>
                        <tr className="bg-slate-50">
                          {block.headers.map((header) => (
                            <th
                              key={header}
                              scope="col"
                              className="border-b border-slate-900/8 px-4 py-3 text-[11px] font-semibold uppercase tracking-[0.1em] text-slate-500"
                            >
                              {header}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {block.rows.map((row, rowIndex) => (
                          <tr
                            key={rowIndex}
                            className="odd:bg-white even:bg-slate-50/50"
                          >
                            {row.map((cell, cellIndex) => (
                              <td
                                key={cellIndex}
                                className={`border-b border-slate-900/6 px-4 py-3 text-slate-600 ${
                                  cellIndex === 0 ? "font-medium text-slate-900" : ""
                                }`}
                              >
                                {cell}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
                {block.caption && (
                  <figcaption className="mt-2 text-xs leading-relaxed text-slate-500">
                    {block.caption}
                  </figcaption>
                )}
              </figure>
            );

          case "steps":
            return (
              <ol key={index} className="my-6 space-y-3">
                {block.items.map((item, stepIndex) => (
                  <li
                    key={stepIndex}
                    className="flex gap-3 rounded-2xl border border-slate-900/8 bg-white p-4"
                  >
                    <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-thermal text-[11px] font-bold text-white">
                      {stepIndex + 1}
                    </span>
                    <div>
                      <p className="text-sm font-semibold text-slate-900">
                        {item.title}
                      </p>
                      <p className="mt-1 text-sm leading-relaxed text-slate-600">
                        {item.text}
                      </p>
                    </div>
                  </li>
                ))}
              </ol>
            );

          case "example":
            return (
              <div
                key={index}
                className="my-6 overflow-hidden rounded-2xl border border-blue-200/70 bg-gradient-to-br from-blue-50/60 via-white to-white"
              >
                <div className="flex items-center gap-2 border-b border-blue-200/60 bg-blue-50/70 px-4 py-3 sm:px-5">
                  <PenLine className="h-4 w-4 text-blue-600" />
                  <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-blue-700">
                    Contoh soal
                  </p>
                  <span className="ml-auto hidden text-[11px] font-medium text-blue-500 sm:block">
                    {block.title}
                  </span>
                </div>
                <div className="px-4 py-4 sm:px-5 sm:py-5">
                  <p className="text-sm font-semibold text-slate-900 sm:text-[15px]">
                    {block.title}
                  </p>
                  <p className="mt-2 text-[15px] leading-relaxed text-slate-700">
                    {block.question}
                  </p>
                  <p className="mt-3 text-sm leading-relaxed text-slate-500">
                    {block.solution}
                  </p>
                  {block.latex && (
                    <Formula latex={block.latex} className="mb-0 mt-3" />
                  )}
                </div>
              </div>
            );

          default:
            return null;
        }
      })}
    </div>
  );
}
