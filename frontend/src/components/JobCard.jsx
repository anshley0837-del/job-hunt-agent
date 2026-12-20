import { ExternalLink, Pencil, Loader2, Lightbulb } from "lucide-react";

function scoreTheme(s) {
  if (s >= 70) return "text-emerald-400 border-emerald-500/40 bg-emerald-500/10";
  if (s >= 40) return "text-amber-400 border-amber-500/40 bg-amber-500/10";
  return "text-rose-400 border-rose-500/40 bg-rose-500/10";
}

function Chips({ items, tone }) {
  if (!items?.length) return <span className="text-sm text-slate-500">—</span>;
  return (
    <div className="flex flex-wrap gap-1.5">
      {items.map((x) => (
        <span
          key={x}
          className={`max-w-full break-words rounded-full px-2.5 py-0.5 text-xs font-medium ${tone}`}
        >
          {x}
        </span>
      ))}
    </div>
  );
}

export default function JobCard({ job, onLetter, letterLoading }) {
  const idx = job.title.lastIndexOf(" at ");
  const title = idx > -1 ? job.title.slice(0, idx) : job.title;
  const company = idx > -1 ? job.title.slice(idx + 4) : "";

  return (
    <div className="min-w-0 break-words rounded-2xl border border-white/10 bg-white/5 p-4 transition hover:border-indigo-400/40 sm:p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <h3 className="break-words text-base font-semibold text-white sm:text-lg">{title}</h3>
          <p className="break-words text-sm text-slate-400">{company}</p>
        </div>
        <div className={`shrink-0 rounded-xl border px-3 py-2 text-center ${scoreTheme(job.score)}`}>
          <div className="text-2xl font-extrabold leading-none">{job.score}</div>
          <div className="text-[10px] font-semibold opacity-80">/100</div>
        </div>
      </div>

      <div className="mt-4 space-y-3">
        <div>
          <p className="mb-1 text-[11px] font-bold uppercase tracking-wider text-slate-500">
            Matching skills
          </p>
          <Chips items={job.matching_skills} tone="bg-emerald-500/15 text-emerald-300" />
        </div>
        <div>
          <p className="mb-1 text-[11px] font-bold uppercase tracking-wider text-slate-500">
            Missing skills
          </p>
          <Chips items={job.missing_skills} tone="bg-amber-500/15 text-amber-300" />
        </div>
      </div>

      <p className="mt-4 flex gap-2 text-sm text-slate-400">
        <Lightbulb size={16} className="mt-0.5 shrink-0 text-yellow-400" />
        <span className="min-w-0 break-words">{job.reason}</span>
      </p>

      <div className="mt-5 flex flex-wrap gap-2">
        <a
          href={job.link}
          target="_blank"
          rel="noreferrer"
          className="flex items-center gap-1.5 rounded-lg bg-white/10 px-4 py-2 text-sm font-medium text-white transition hover:bg-white/20"
        >
          Apply now <ExternalLink size={14} />
        </a>
        <button
          onClick={() => onLetter(job)}
          disabled={letterLoading}
          className="flex items-center gap-1.5 rounded-lg bg-indigo-500 px-4 py-2 text-sm font-medium text-white transition hover:bg-indigo-400 disabled:opacity-60"
        >
          {letterLoading ? <Loader2 size={14} className="animate-spin" /> : <Pencil size={14} />}
          Cover letter
        </button>
      </div>
    </div>
  );
}
