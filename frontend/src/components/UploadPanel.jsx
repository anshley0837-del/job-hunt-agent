import { useRef, useState } from "react";
import { UploadCloud, FileText, Search, Loader2 } from "lucide-react";

export default function UploadPanel({ onRun, loading }) {
  const inputRef = useRef(null);
  const [file, setFile] = useState(null);
  const [keyword, setKeyword] = useState("python");
  const [maxJobs, setMaxJobs] = useState(12);
  const [drag, setDrag] = useState(false);

  const pick = (f) => {
    if (f && f.name.toLowerCase().endsWith(".pdf")) setFile(f);
  };

  return (
    <div className="min-w-0 rounded-2xl border border-white/10 bg-white/5 p-5 backdrop-blur">
      <h2 className="mb-4 text-sm font-semibold uppercase tracking-wider text-slate-400">
        1. Resume
      </h2>

      <div
        onClick={() => inputRef.current?.click()}
        onDragOver={(e) => {
          e.preventDefault();
          setDrag(true);
        }}
        onDragLeave={() => setDrag(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDrag(false);
          pick(e.dataTransfer.files[0]);
        }}
        className={`flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed p-6 text-center transition ${
          drag ? "border-indigo-400 bg-indigo-500/10" : "border-white/15 hover:border-indigo-400/60"
        }`}
      >
        {file ? (
          <>
            <FileText className="mb-2 text-indigo-400" size={30} />
            <p className="max-w-full break-all text-sm font-medium text-white">{file.name}</p>
            <p className="text-xs text-slate-400">Tap to change</p>
          </>
        ) : (
          <>
            <UploadCloud className="mb-2 text-slate-400" size={30} />
            <p className="text-sm text-slate-300">Tap to choose your PDF resume</p>
          </>
        )}
        <input
          ref={inputRef}
          type="file"
          accept="application/pdf"
          className="hidden"
          onChange={(e) => pick(e.target.files[0])}
        />
      </div>

      <h2 className="mb-2 mt-6 text-sm font-semibold uppercase tracking-wider text-slate-400">
        2. Search
      </h2>
      <input
        value={keyword}
        onChange={(e) => setKeyword(e.target.value)}
        placeholder="python, react, data..."
        className="w-full rounded-lg border border-white/10 bg-slate-900 px-3 py-2 text-sm text-white outline-none focus:border-indigo-400"
      />

      <div className="mt-4 flex items-center justify-between text-xs text-slate-400">
        <span>Jobs to scan</span>
        <span className="font-semibold text-white">{maxJobs}</span>
      </div>
      <input
        type="range"
        min="5"
        max="20"
        value={maxJobs}
        onChange={(e) => setMaxJobs(+e.target.value)}
        className="w-full accent-indigo-500"
      />

      <button
        disabled={!file || !keyword.trim() || loading}
        onClick={() => onRun(file, keyword.trim(), maxJobs)}
        className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-500 to-fuchsia-500 px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-500/20 transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40"
      >
        {loading ? <Loader2 className="animate-spin" size={18} /> : <Search size={18} />}
        {loading ? "Agent is working..." : "Find jobs"}
      </button>
    </div>
  );
}