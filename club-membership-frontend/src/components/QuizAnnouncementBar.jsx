import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Trophy, Sparkles, Share2, Check } from "lucide-react";

export default function QuizAnnouncementBar() {
  const [copied, setCopied] = useState(false);

  const handleShare = async (e) => {
    e.preventDefault();
    e.stopPropagation();

    const quizUrl = `${window.location.origin}/quiz`;
    const shareData = {
      title: "Vijay Diwas Online Quiz Competition • Kingstar Eriyapady",
      text: "Join the 55th Anniversary Vijay Diwas Online Quiz Competition by Kingstar Eriyapady! Win ₹555 1st Prize.",
      url: quizUrl,
    };

    if (navigator.share) {
      try {
        await navigator.share(shareData);
        return;
      } catch (err) {
        if (err?.name === "AbortError") return;
      }
    }

    try {
      await navigator.clipboard.writeText(quizUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      const textarea = document.createElement("textarea");
      textarea.value = quizUrl;
      textarea.style.position = "fixed";
      textarea.style.opacity = "0";
      document.body.appendChild(textarea);
      textarea.select();
      try {
        document.execCommand("copy");
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      } finally {
        document.body.removeChild(textarea);
      }
    }
  };

  return (
    <div className="group text-left relative overflow-hidden rounded-3xl shadow-xl border border-amber-400/30 bg-gradient-to-br from-[#071121] via-[#0d203d] to-[#0a2a2c] mb-6 hover:shadow-2xl hover:border-amber-400/50 transition-all duration-300">
      {/* Stretched link so the whole card navigates to /quiz without nesting interactive elements */}
      <Link
        to="/quiz"
        aria-label="Participate in Vijay Diwas Online Quiz Competition"
        className="absolute inset-0 z-10"
      />

      {/* Decorative glows */}
      <div className="pointer-events-none absolute -top-12 -right-12 w-44 h-44 rounded-full bg-amber-400/15 blur-2xl" />
      <div className="pointer-events-none absolute -bottom-14 -left-10 w-48 h-48 rounded-full bg-emerald-400/15 blur-2xl" />

      <div className="relative z-10 pointer-events-none p-4 sm:p-5 flex flex-col md:flex-row md:items-center gap-4 sm:gap-5">
        {/* Middle text content */}
        <div className="flex-1 min-w-0">
          <div className="flex flex-wrap items-center gap-2 mb-1.5">
            <span className="inline-flex items-center gap-1.5 text-[10px] sm:text-[11px] font-bold uppercase tracking-widest text-amber-300">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              55th Anniversary · Live Online Quiz
            </span>
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-400/15 border border-amber-400/30 text-amber-200 text-[10px] font-bold">
              <Trophy size={11} />
              ₹555 1st Prize
            </span>
          </div>

          <h3 className="text-white font-extrabold text-base sm:text-lg leading-snug">
            Vijay Diwas Online Quiz Competition
          </h3>
          <p className="text-slate-300 text-xs sm:text-sm mt-0.5 flex items-center gap-1.5">
            <Sparkles size={13} className="text-amber-300 shrink-0" />
            <span>
              വിജയ് ദിവസ് ക്വിസ് • കിംഗ്സ്റ്റാർ എരിയപ്പാടി (10 Questions)
            </span>
          </p>
        </div>

        {/* Right CTA & Share buttons */}
        <div className="shrink-0 flex items-center gap-2.5">
          <button
            type="button"
            onClick={handleShare}
            title="Share quiz link"
            aria-label="Share quiz page link"
            className="pointer-events-auto relative z-20 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-full border border-amber-400/35 bg-white/10 hover:bg-white/20 text-amber-200 hover:text-white text-sm font-semibold backdrop-blur-sm transition-all active:scale-95 cursor-pointer"
          >
            {copied ? (
              <>
                <Check size={15} className="text-emerald-300" />
                <span className="text-emerald-200">Copied!</span>
              </>
            ) : (
              <>
                <Share2 size={15} />
                <span>Share</span>
              </>
            )}
          </button>

          <span className="inline-flex flex-1 md:flex-initial items-center justify-center gap-2 bg-gradient-to-r from-amber-400 to-amber-500 group-hover:from-amber-300 group-hover:to-amber-400 text-[#071121] text-sm font-extrabold px-5 py-2.5 rounded-full shadow-md shadow-amber-500/20 transition-all">
            <span>Participate Now</span>
            <ArrowRight
              size={16}
              className="transition-transform duration-200 group-hover:translate-x-1"
            />
          </span>
        </div>
      </div>

      {/* Subtle gold accent footer bar */}
      <div className="relative z-10 h-1 bg-gradient-to-r from-amber-400 via-emerald-400 to-amber-400 opacity-80" />
    </div>
  );
}
