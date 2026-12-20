import { useState, useMemo } from "react";
import { Target, AlertCircle } from "lucide-react";
import UploadPanel from "./components/UploadPanel";
import JobCard from "./components/JobCard";
import LetterModal from "./components/LetterModal";
import { analyze, coverLetter } from "./api";

function Stat({ label, value }) {
  return (
    <div className="min-w-0 rounded-xl border border-white/10 bg-white/5 px-3 py-3 sm:px-4">
      <p className="truncate text-[11px] font-semibold uppercase tracking-wider text-slate-500">
        {label}
      </p>
      <p className="text-2xl font-extrabold text-white">{value}</p>
    </div>
  );
}

export default function App() {
  const [profile, setProfile] = useState(null);
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [minScore, setMinScore] = useState(0);
  const [letters, setLetters] = useState({});
  const [letterBusy, setLetterBusy] = useState(null);
  const [openLetter, setOpenLetter] = useState(null);

  const run = async (file, keyword, maxJobs) => {
    setLoading(true);
    setError("");
    setLetters({});
    try {
      const data = await analyze(file, keyword, maxJobs);
      setProfile(data.profile);
      setJobs(data.jobs);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  const makeLetter = async (job) => {
    if (letters[job.link]) return setOpenLetter(job);
    setLetterBusy(job.link);
    setError("");
    try {
      const { letter } = await coverLetter(profile, job);
      setLetters((l) => ({ ...l, [job.link]: letter }));
      setOpenLetter(job);
    } catch (e) {
      setError(e.message);
    } finally {
      setLetterBusy(null);
    }
  };

  const visible = useMemo(
    () => jobs.filter((j) => j.score >= minScore && j.is_real_job !== false),
    [jobs, minScore]
  );
  const best = visible.length ? Math.max(...visible.map((j) => j.score)) : 0;
  const avg = visible.length
    ? Math.round(visible.reduce((a, j) => a + j.score, 0) / visible.length)
    : 0;

  return (
    <div className="min-h-screen overflow-x-hidden bg-slate-950 text-slate-200">
      <div className="pointer-events-none fixed inset-0 bg-[radial-gradient(ellipse_at_top,rgba(99,102,241,0.18),transparent_60%)]" />

      <div className="relative mx-auto w-full max-w-6xl px-4 py-6 sm:py-8">
        <header className="mb-6 flex items-center gap-3 sm:mb-8">
          <div className="shrink-0 rounded-xl bg-gradient-to-br from-indigo-500 to-fuchsia-500 p-2.5">
            <Target size={24} className="text-white" />
          </div>
          <div className="min-w-0">
            <h1 className="text-xl font-extrabold text-white sm:text-2xl">Job Hunt Agent</h1>
            <p className="text-sm text-slate-400">
              Upload your resume. AI finds jobs, scores the match, and writes your cover letter.
            </p>
          </div>
        </header>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[340px_1fr]">
          <aside className="min-w-0 space-y-4 lg:sticky lg:top-6 lg:self-start">
            <UploadPanel onRun={run} loading={loading} />

            {jobs.length > 0 && (
              <div className="rounded-2xl border border-white/10 bg-white/5 p-5">
                <div className="flex justify-between text-sm">
                  <span className="text-slate-400">Minimum score</span>
                  <span className="font-semibold text-white">{minScore}</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="100"
                  step="5"
                  value={minScore}
                  onChange={(e) => setMinScore(+e.target.value)}
                  className="mt-2 w-full accent-indigo-500"
                />
              </div>
            )}
          </aside>

          <main className="min-w-0">
            {error && (
              <div className="mb-4 flex items-start gap-2 break-words rounded-xl border border-rose-500/30 bg-rose-500/10 p-4 text-sm text-rose-300">
                <AlertCircle size={18} className="mt-0.5 shrink-0" />
                <span className="min-w-0 break-words">{error}</span>
              </div>
            )}

            {loading && (
              <div className="rounded-2xl border border-white/10 bg-white/5 p-8 text-center text-slate-400 sm:p-10">
                Reading your resume, finding jobs and scoring matches... (10-30 seconds)
              </div>
            )}

            {!loading && jobs.length === 0 && !error && (
              <div className="rounded-2xl border border-dashed border-white/15 p-8 text-center sm:p-12">
                <p className="text-lg font-semibold text-white">Let's get started</p>
                <p className="mt-1 text-sm text-slate-400">
                  Upload your resume PDF, enter a keyword and click "Find jobs".
                </p>
              </div>
            )}

            {!loading && jobs.length > 0 && (
              <>
                {profile && (
                  <div className="mb-4 min-w-0 break-words rounded-2xl border border-white/10 bg-white/5 p-5">
                    <p className="font-semibold text-white">{profile.name || "Your profile"}</p>
                    <p className="mt-1 text-sm text-slate-400">{profile.summary}</p>
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {(profile.skills || []).map((s) => (
                        <span
                          key={s}
                          className="rounded-full bg-indigo-500/15 px-2.5 py-0.5 text-xs font-medium text-indigo-300"
                        >
                          {s}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                <div className="mb-4 grid grid-cols-3 gap-2 sm:gap-3">
                  <Stat label="Jobs" value={visible.length} />
                  <Stat label="Best score" value={best} />
                  <Stat label="Average" value={avg} />
                </div>

                <div className="space-y-4">
                  {visible.length === 0 && (
                    <p className="text-sm text-slate-400">
                      No jobs match this filter. Lower the minimum score.
                    </p>
                  )}
                  {visible.map((job) => (
                    <JobCard
                      key={job.link}
                      job={job}
                      onLetter={makeLetter}
                      letterLoading={letterBusy === job.link}
                    />
                  ))}
                </div>
              </>
            )}
          </main>
        </div>
      </div>

      {openLetter && (
        <LetterModal
          letter={letters[openLetter.link]}
          title={openLetter.title}
          onClose={() => setOpenLetter(null)}
        />
      )}
    </div>
  );
}