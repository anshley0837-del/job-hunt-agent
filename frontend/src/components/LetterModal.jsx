import { useState, useEffect } from "react";
import { X, Copy, Download, Check } from "lucide-react";

export default function LetterModal({ letter, title, onClose }) {
  const [text, setText] = useState(letter);
  const [copied, setCopied] = useState(false);

  useEffect(() => setText(letter), [letter]);

  const copy = async () => {
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  const download = () => {
    const url = URL.createObjectURL(new Blob([text], { type: "text/plain" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = "cover_letter.txt";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl rounded-2xl border border-white/10 bg-slate-900 p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex items-start justify-between gap-4">
          <div>
            <h3 className="text-lg font-semibold text-white">Cover letter</h3>
            <p className="text-sm text-slate-400">{title}</p>
          </div>
          <button onClick={onClose} className="rounded-lg p-1 text-slate-400 hover:bg-white/10 hover:text-white">
            <X size={20} />
          </button>
        </div>

        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          rows={14}
          className="w-full resize-none rounded-xl border border-white/10 bg-slate-950 p-4 text-sm leading-relaxed text-slate-200 outline-none focus:border-indigo-400"
        />
        <p className="mt-2 text-xs text-slate-500">
          Review and edit before sending, and add a greeting such as "Dear Hiring Manager".
        </p>

        <div className="mt-4 flex justify-end gap-2">
          <button onClick={copy} className="flex items-center gap-1.5 rounded-lg bg-white/10 px-4 py-2 text-sm text-white hover:bg-white/20">
            {copied ? <Check size={14} /> : <Copy size={14} />} {copied ? "Copied" : "Copy"}
          </button>
          <button onClick={download} className="flex items-center gap-1.5 rounded-lg bg-indigo-500 px-4 py-2 text-sm text-white hover:bg-indigo-400">
            <Download size={14} /> Download
          </button>
        </div>
      </div>
    </div>
  );
}