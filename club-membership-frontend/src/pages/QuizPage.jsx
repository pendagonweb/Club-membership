import { useState, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  Award,
  CheckCircle2,
  ClipboardList,
  MapPin,
  Phone,
  Sparkles,
  Trophy,
  User,
  Calendar,
  AlertCircle,
  Loader2,
  Home,
  Check,
} from "lucide-react";
import QuizBanner from "../assets/vijay-diwas-quiz-banner.jpg";
import InstagramFollowButton from "../components/InstagramFollowButton";

const API = import.meta.env.VITE_BACKEND_URL || "http://localhost:5000";

const KERALA_DISTRICTS = [
  "Kasaragod",
  "Kannur",
  "Wayanad",
  "Kozhikode",
  "Malappuram",
  "Palakkad",
  "Thrissur",
  "Ernakulam",
  "Idukki",
  "Kottayam",
  "Alappuzha",
  "Pathanamthitta",
  "Kollam",
  "Thiruvananthapuram",
];

function normalizePhoneInput(val) {
  const digits = String(val || "").replace(/\D/g, "");
  if (digits.length === 10) return digits;
  if (digits.length === 12 && digits.startsWith("91")) return digits.slice(2);
  if (digits.length === 11 && digits.startsWith("0")) return digits.slice(1);
  return null;
}

export default function QuizPage() {
  const [step, setStep] = useState("quiz"); // "quiz" | "details" | "result"
  const [quizMeta, setQuizMeta] = useState({
    title: "വിജയ് ദിവസ് ക്വിസ് | കിംഗ്സ്റ്റാർ എരിയപ്പാടി",
    subtitle: "10 ചോദ്യങ്ങൾ • ഓരോ ശരിയുത്തരത്തിനും ഒരു പോയിന്റ്",
    totalQuestions: 10,
  });
  const [questions, setQuestions] = useState([]);
  const [loadingQuiz, setLoadingQuiz] = useState(true);
  const [loadError, setLoadError] = useState("");

  // Participant details (collected at submission time)
  const [form, setForm] = useState({
    name: "",
    contactNumber: "",
    age: "",
    district: "",
  });
  const [formError, setFormError] = useState("");

  // Answers: { [questionId]: "A" | "B" | "C" }
  const [answers, setAnswers] = useState({});
  const [submitError, setSubmitError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [unansweredHighlight, setUnansweredHighlight] = useState(false);

  // Final result from backend
  const [result, setResult] = useState(null);

  const questionRefs = useRef({});

  const fetchQuiz = async () => {
    try {
      setLoadingQuiz(true);
      setLoadError("");
      const { data } = await axios.get(`${API}/api/quiz/vijay-diwas`);
      if (data.success && data.quiz) {
        setQuizMeta({
          title: data.quiz.title,
          subtitle: data.quiz.subtitle,
          totalQuestions: data.quiz.totalQuestions,
        });
        setQuestions(data.quiz.questions || []);
      }
    } catch (err) {
      setLoadError(
        err.response?.data?.message ||
        "Could not load the quiz. Please refresh and try again.",
      );
    } finally {
      setLoadingQuiz(false);
    }
  };

  useEffect(() => {
    fetchQuiz();
  }, []);

  const handleSelectOption = (questionId, optionKey) => {
    setAnswers((prev) => ({ ...prev, [questionId]: optionKey }));
    setSubmitError("");
  };

  const scrollToQuestion = (id) => {
    const el = questionRefs.current[id];
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  };

  const answeredCount = Object.keys(answers).length;
  const totalCount = questions.length || 10;
  const progressPct = Math.round((answeredCount / totalCount) * 100);

  const handleProceedToDetails = () => {
    setSubmitError("");

    if (questions.length === 0) {
      setSubmitError("Quiz questions are still loading. Please wait a moment.");
      return;
    }

    const firstUnanswered = questions.find((q) => !answers[q.id]);
    if (firstUnanswered) {
      setUnansweredHighlight(true);
      setSubmitError(
        `ദയവായി എല്ലാ ${totalCount} ചോദ്യങ്ങൾക്കും ഉത്തരം നൽകുക (Question ${firstUnanswered.id} is unanswered).`,
      );
      scrollToQuestion(firstUnanswered.id);
      return;
    }

    setUnansweredHighlight(false);
    setFormError("");
    setStep("details");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleSubmitQuiz = async (e) => {
    e.preventDefault();
    setFormError("");

    const trimmedName = form.name.trim();
    const phone = normalizePhoneInput(form.contactNumber);
    const parsedAge = Number(form.age);
    const trimmedDistrict = form.district.trim();

    if (trimmedName.length < 2) {
      setFormError("ദയവായി നിങ്ങളുടെ പേര് നൽകുക (Please enter your full name).");
      return;
    }
    if (!phone) {
      setFormError(
        "ദയവായി 10 അക്ക ഫോൺ നമ്പർ നൽകുക (Please enter a valid 10-digit contact number).",
      );
      return;
    }
    if (!Number.isInteger(parsedAge) || parsedAge < 5 || parsedAge > 120) {
      setFormError("ദയവായി ശരിയായ വയസ്സ് നൽകുക (Please enter a valid age).");
      return;
    }
    if (trimmedDistrict.length < 2) {
      setFormError("ദയവായി നിങ്ങളുടെ ജില്ല നൽകുക (Please enter your district).");
      return;
    }

    try {
      setSubmitting(true);
      const { data } = await axios.post(`${API}/api/quiz/vijay-diwas/submit`, {
        name: trimmedName,
        contactNumber: phone,
        age: parsedAge,
        district: trimmedDistrict,
        answers,
      });

      if (data.success) {
        setResult(data.result);
        setStep("result");
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    } catch (err) {
      setFormError(
        err.response?.data?.message ||
        "Submission failed. Please check your connection and try again.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f4f7fb] pb-24">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Noto+Sans+Malayalam:wght@400;500;600;700;800&family=Plus+Jakarta+Sans:wght@500;600;700;800&display=swap');
        .quiz-font {
          font-family: 'Plus Jakarta Sans', 'Noto Sans Malayalam', sans-serif;
        }
        .malayalam-text {
          font-family: 'Noto Sans Malayalam', 'Plus Jakarta Sans', sans-serif;
        }
      `}</style>

      <div className="quiz-font">
        {/* ── STEP 1: START & PARTICIPANT REGISTRATION ── */}
        <AnimatePresence mode="wait">
          {/* ── STEP 1: QUIZ BANNER & QUESTIONS ── */}
          {step === "quiz" && (
            <motion.div
              key="quiz"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -16 }}
              transition={{ duration: 0.35 }}
            >
              {/* Dark Navy & Gold Hero Header */}
              <div className="relative overflow-hidden bg-gradient-to-br from-[#071121] via-[#0c1d36] to-[#0a2729] text-white pb-16 sm:pb-20">
                <div className="pointer-events-none absolute -top-24 -right-24 w-80 h-80 rounded-full bg-amber-500/15 blur-3xl" />
                <div className="pointer-events-none absolute -bottom-24 -left-24 w-80 h-80 rounded-full bg-emerald-500/15 blur-3xl" />

                <div className="relative">
                  {/* Banner Image */}
                  <div>
                    <img
                      src={QuizBanner}
                      alt="Vijay Diwas Online Quiz Competition - Kingstar Eriyapady"
                      className="w-full h-auto object-cover block"
                    />
                  </div>

                  {/* Malayalam Title & Info Strip */}
                  <div className="mt-6 text-center px-4">
                    <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-amber-400/15 border border-amber-400/30 text-amber-300 text-xs font-semibold mb-3">
                      <Sparkles size={14} />
                      <span>55th Anniversary Special • ₹555 1st Prize</span>
                    </div>

                    <h1 className="malayalam-text text-2xl sm:text-4xl font-extrabold tracking-tight text-white leading-snug">
                      {quizMeta.title}
                    </h1>
                    <p className="malayalam-text mt-2 text-sm sm:text-base text-amber-200/90 font-medium">
                      {quizMeta.subtitle}
                    </p>

                    <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5 text-xs text-slate-200">
                      <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/10 border border-white/10 backdrop-blur-sm">
                        <ClipboardList size={14} className="text-amber-300" />
                        10 Questions
                      </span>
                      <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/10 border border-white/10 backdrop-blur-sm">
                        <Award size={14} className="text-emerald-300" />
                        1 Point / Correct Answer
                      </span>
                      <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/10 border border-white/10 backdrop-blur-sm">
                        <Trophy size={14} className="text-amber-300" />
                        Tie-breaker by Draw
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="max-w-3xl mx-auto px-4 -mt-10 relative z-10">
                {loadingQuiz ? (
                  <div className="bg-white rounded-3xl shadow-xl shadow-slate-900/10 border border-slate-100 p-10 text-center">
                    <Loader2
                      size={28}
                      className="animate-spin text-amber-500 mx-auto mb-3"
                    />
                    <p className="text-sm font-semibold text-slate-700">
                      Loading Quiz Questions...
                    </p>
                  </div>
                ) : loadError ? (
                  <div className="bg-white rounded-3xl shadow-xl shadow-slate-900/10 border border-red-100 p-6 sm:p-8">
                    <div className="p-4 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-sm flex items-start gap-2.5">
                      <AlertCircle size={18} className="shrink-0 mt-0.5" />
                      <div className="flex-1">
                        <p>{loadError}</p>
                        <button
                          type="button"
                          onClick={fetchQuiz}
                          className="mt-2 text-xs font-semibold underline hover:text-red-900"
                        >
                          Retry loading quiz
                        </button>
                      </div>
                    </div>
                  </div>
                ) : (
                  <>
                    {/* Sticky Progress Header */}
                    <div className="sticky top-[68px] z-30 bg-white/95 backdrop-blur-md rounded-2xl border border-slate-200/80 shadow-md shadow-slate-900/5 p-4 mb-6">
                      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                        <div>
                          <h2 className="malayalam-text text-base sm:text-lg font-extrabold text-[#0c1d36]">
                            വിജയ് ദിവസ് ക്വിസ്
                          </h2>
                          <p className="malayalam-text text-xs text-slate-500">
                            എല്ലാ ചോദ്യങ്ങൾക്കും ഉത്തരം നൽകിയ ശേഷം നിങ്ങളുടെ വിവരങ്ങൾ നൽകി സമർപ്പിക്കുക
                          </p>
                        </div>
                        <div className="text-right">
                          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-50 border border-amber-200 text-amber-800 text-xs font-bold">
                            {answeredCount} / {totalCount} Answered
                          </span>
                        </div>
                      </div>

                      {/* Progress Bar */}
                      <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden mb-3">
                        <motion.div
                          className="h-full bg-gradient-to-r from-amber-400 via-amber-500 to-emerald-500 rounded-full"
                          initial={{ width: 0 }}
                          animate={{ width: `${progressPct}%` }}
                          transition={{ duration: 0.3 }}
                        />
                      </div>

                      {/* Question Quick-Jump Pills */}
                      <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
                        {questions.map((q) => {
                          const isAnswered = !!answers[q.id];
                          const showMissing = unansweredHighlight && !isAnswered;
                          return (
                            <button
                              key={q.id}
                              type="button"
                              onClick={() => scrollToQuestion(q.id)}
                              className={`w-7 h-7 rounded-lg text-xs font-bold shrink-0 transition-all ${
                                isAnswered
                                  ? "bg-[#0c1d36] text-amber-300 shadow-sm"
                                  : showMissing
                                    ? "bg-red-100 text-red-700 border border-red-300 animate-pulse"
                                    : "bg-slate-100 text-slate-500 hover:bg-slate-200"
                              }`}
                            >
                              {q.id}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Questions List */}
                    <div className="space-y-5">
                      {questions.map((q, idx) => {
                        const selected = answers[q.id];
                        const isMissing = unansweredHighlight && !selected;
                        return (
                          <motion.div
                            key={q.id}
                            ref={(el) => {
                              questionRefs.current[q.id] = el;
                            }}
                            initial={{ opacity: 0, y: 16 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: idx * 0.03 }}
                            className={`bg-white rounded-3xl p-5 sm:p-7 border shadow-sm transition-all ${
                              isMissing
                                ? "border-red-300 ring-2 ring-red-100"
                                : selected
                                  ? "border-amber-300/80 shadow-amber-900/5"
                                  : "border-slate-200/80"
                            }`}
                          >
                            <div className="flex items-center justify-between gap-2 mb-3">
                              <span className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#0c1d36] bg-slate-100 px-3 py-1 rounded-full">
                                Question {String(q.id).padStart(2, "0")}
                              </span>
                              <span className="text-[11px] font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200/70 px-2.5 py-0.5 rounded-full">
                                1 Point
                              </span>
                            </div>

                            <h3 className="malayalam-text text-base sm:text-lg font-bold text-slate-900 leading-relaxed mb-4">
                              {q.question}
                            </h3>

                            <div className="space-y-2.5">
                              {q.options.map((opt) => {
                                const isSelected = selected === opt.key;
                                return (
                                  <button
                                    key={opt.key}
                                    type="button"
                                    onClick={() => handleSelectOption(q.id, opt.key)}
                                    className={`w-full text-left flex items-center gap-3.5 p-3.5 sm:p-4 rounded-2xl border-2 transition-all duration-150 ${
                                      isSelected
                                        ? "border-[#0c1d36] bg-gradient-to-r from-[#0c1d36] to-[#142c52] text-white shadow-md shadow-slate-900/15"
                                        : "border-slate-200/90 bg-slate-50/50 hover:bg-amber-50/60 hover:border-amber-300 text-slate-800"
                                    }`}
                                  >
                                    <span
                                      className={`w-8 h-8 rounded-xl flex items-center justify-center text-xs font-extrabold shrink-0 transition-colors ${
                                        isSelected
                                          ? "bg-amber-400 text-[#0c1d36]"
                                          : "bg-white border border-slate-200 text-slate-600"
                                      }`}
                                    >
                                      {opt.key}
                                    </span>
                                    <span className="malayalam-text flex-1 text-sm sm:text-base font-semibold leading-snug">
                                      {opt.text}
                                    </span>
                                    {isSelected && (
                                      <span className="w-6 h-6 rounded-full bg-emerald-400/20 text-emerald-300 flex items-center justify-center shrink-0">
                                        <Check size={15} strokeWidth={3} />
                                      </span>
                                    )}
                                  </button>
                                );
                              })}
                            </div>
                          </motion.div>
                        );
                      })}
                    </div>

                    {/* Submit Footer Card */}
                    <div className="mt-7 bg-white rounded-3xl border border-slate-200/80 shadow-lg p-5 sm:p-7">
                      {submitError && (
                        <div className="mb-4 p-3.5 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-sm flex items-start gap-2.5">
                          <AlertCircle size={18} className="shrink-0 mt-0.5" />
                          <span>{submitError}</span>
                        </div>
                      )}

                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div>
                          <p className="text-sm font-bold text-slate-900">
                            Ready to submit?
                          </p>
                          <p className="text-xs text-slate-500 mt-0.5">
                            {answeredCount === totalCount
                              ? "All 10 questions answered. Click Submit to enter your details."
                              : `${totalCount - answeredCount} question(s) remaining.`}
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={handleProceedToDetails}
                          className="px-7 py-3.5 rounded-2xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-white font-extrabold text-sm sm:text-base shadow-lg shadow-amber-500/25 flex items-center justify-center gap-2 transition-all active:scale-[0.98]"
                        >
                          <span className="malayalam-text">സമർപ്പിക്കുക</span>
                          <span>• Submit Quiz</span>
                          <ArrowRight size={18} />
                        </button>
                      </div>
                    </div>
                  </>
                )}
              </div>
            </motion.div>
          )}

          {/* ── STEP 2: PARTICIPANT DETAILS AT SUBMISSION ── */}
          {step === "details" && (
            <motion.div
              key="details"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -16 }}
              transition={{ duration: 0.35 }}
              className="max-w-xl mx-auto px-4 pt-8 sm:pt-12"
            >
              <div className="bg-white rounded-3xl shadow-xl shadow-slate-900/10 border border-slate-100 p-6 sm:p-8">
                <div className="flex items-center justify-between gap-3 mb-5">
                  <button
                    type="button"
                    onClick={() => {
                      setFormError("");
                      setStep("quiz");
                      window.scrollTo({ top: 0, behavior: "smooth" });
                    }}
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-[#0c1d36] px-3 py-1.5 rounded-full bg-slate-100 hover:bg-slate-200 transition"
                  >
                    <ArrowLeft size={14} />
                    <span>Back to Questions</span>
                  </button>

                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-bold">
                    <CheckCircle2 size={14} />
                    {answeredCount} / {totalCount} Answered
                  </span>
                </div>

                <div className="flex items-center justify-between mb-6 pb-4 border-b border-slate-100">
                  <div>
                    <h2 className="text-lg sm:text-xl font-bold text-slate-900">
                      Participant Details
                    </h2>
                    <p className="malayalam-text text-xs sm:text-sm text-slate-500 mt-0.5">
                      നിങ്ങളുടെ ഉത്തരങ്ങൾ സമർപ്പിക്കാൻ വിവരങ്ങൾ നൽകുക
                    </p>
                  </div>
                  <div className="w-11 h-11 rounded-2xl bg-amber-50 border border-amber-200/70 flex items-center justify-center text-amber-600 shrink-0">
                    <User size={20} />
                  </div>
                </div>

                {formError && (
                  <div className="mb-5 p-3.5 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-sm flex items-start gap-2.5">
                    <AlertCircle size={18} className="shrink-0 mt-0.5" />
                    <span>{formError}</span>
                  </div>
                )}

                <form onSubmit={handleSubmitQuiz} className="space-y-4">
                  {/* Name */}
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                      Full Name <span className="malayalam-text font-medium normal-case text-slate-400">• പേര്</span>{" "}
                      <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <User
                        size={17}
                        className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
                      />
                      <input
                        type="text"
                        required
                        placeholder="Enter your full name"
                        value={form.name}
                        onChange={(e) =>
                          setForm({ ...form, name: e.target.value })
                        }
                        className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 bg-slate-50/70 text-slate-900 text-sm font-medium placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-400 focus:border-amber-400 transition"
                      />
                    </div>
                  </div>

                  {/* Contact Number */}
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                      Contact Number <span className="malayalam-text font-medium normal-case text-slate-400">• ഫോൺ നമ്പർ</span>{" "}
                      <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <Phone
                        size={17}
                        className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
                      />
                      <input
                        type="tel"
                        required
                        inputMode="numeric"
                        placeholder="10-digit mobile number"
                        value={form.contactNumber}
                        onChange={(e) =>
                          setForm({ ...form, contactNumber: e.target.value })
                        }
                        className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 bg-slate-50/70 text-slate-900 text-sm font-medium placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-400 focus:border-amber-400 transition"
                      />
                    </div>
                  </div>

                  {/* Age & District */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                        Age <span className="malayalam-text font-medium normal-case text-slate-400">• വയസ്സ്</span>{" "}
                        <span className="text-red-500">*</span>
                      </label>
                      <div className="relative">
                        <Calendar
                          size={17}
                          className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
                        />
                        <input
                          type="number"
                          required
                          min={5}
                          max={120}
                          placeholder="Age"
                          value={form.age}
                          onChange={(e) =>
                            setForm({ ...form, age: e.target.value })
                          }
                          className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 bg-slate-50/70 text-slate-900 text-sm font-medium placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-400 focus:border-amber-400 transition"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                        District <span className="malayalam-text font-medium normal-case text-slate-400">• ജില്ല</span>{" "}
                        <span className="text-red-500">*</span>
                      </label>
                      <div className="relative">
                        <MapPin
                          size={17}
                          className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
                        />
                        <input
                          type="text"
                          required
                          list="kerala-districts"
                          placeholder="e.g. Kasaragod"
                          value={form.district}
                          onChange={(e) =>
                            setForm({ ...form, district: e.target.value })
                          }
                          className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 bg-slate-50/70 text-slate-900 text-sm font-medium placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-400 focus:border-amber-400 transition"
                        />
                        <datalist id="kerala-districts">
                          {KERALA_DISTRICTS.map((d) => (
                            <option key={d} value={d} />
                          ))}
                        </datalist>
                      </div>
                    </div>
                  </div>

                  <div className="pt-2">
                    <button
                      type="submit"
                      disabled={submitting}
                      className="w-full py-3.5 px-6 rounded-2xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-white font-extrabold text-sm sm:text-base shadow-lg shadow-amber-500/25 flex items-center justify-center gap-2 transition-all active:scale-[0.99] disabled:opacity-60 disabled:cursor-not-allowed"
                    >
                      {submitting ? (
                        <>
                          <Loader2 size={18} className="animate-spin" />
                          <span>Submitting...</span>
                        </>
                      ) : (
                        <>
                          <CheckCircle2 size={18} />
                          <span className="malayalam-text">സമർപ്പിക്കുക</span>
                          <span>• Confirm & Submit</span>
                        </>
                      )}
                    </button>
                  </div>
                </form>

                {/* Participation note */}
                <div className="mt-5 pt-4 border-t border-slate-100 text-center text-xs text-slate-500">
                  Follow{" "}
                  <a
                    href="https://www.instagram.com/kingstar.club/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-semibold text-pink-600 hover:underline"
                  >
                    @kingstar.club
                  </a>{" "}
                  &{" "}
                  <a
                    href="https://www.instagram.com/mybharatkasaragod/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-semibold text-pink-600 hover:underline"
                  >
                    @mybharatkasaragod
                  </a>{" "}
                  on Instagram to qualify for prizes.
                </div>
              </div>
            </motion.div>
          )}

          {/* ── STEP 3: RESULT / COMPLETION SCREEN ── */}
          {step === "result" && result && (
            <motion.div
              key="result"
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.4 }}
              className="max-w-xl mx-auto px-4 pt-10"
            >
              <div className="bg-white rounded-3xl shadow-xl border border-slate-100 overflow-hidden">
                {/* Top Navy & Gold Celebration Banner */}
                <div className="relative bg-gradient-to-br from-[#071121] via-[#0c1d36] to-[#0a2729] px-6 py-10 text-center text-white overflow-hidden">
                  <div className="pointer-events-none absolute -top-12 -right-12 w-44 h-44 rounded-full bg-amber-400/20 blur-2xl" />
                  <div className="pointer-events-none absolute -bottom-12 -left-12 w-44 h-44 rounded-full bg-emerald-400/20 blur-2xl" />

                  <div className="relative">
                    <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-emerald-400/15 border border-emerald-300/30 flex items-center justify-center text-emerald-300">
                      <CheckCircle2 size={32} />
                    </div>
                    <p className="text-xs font-bold uppercase tracking-[0.2em] text-amber-300 mb-1">
                      Submission Recorded
                    </p>
                    <h2 className="malayalam-text text-2xl sm:text-3xl font-extrabold">
                      നന്ദി, {result.name}!
                    </h2>
                    <p className="text-sm text-slate-300 mt-1">
                      Your answers have been submitted successfully.
                    </p>

                    {/* Announcement Notice */}
                    <div className="mt-6 inline-flex flex-col items-center justify-center px-6 py-4 rounded-2xl bg-white/10 border border-white/15 backdrop-blur-sm max-w-md">
                      <span className="text-[11px] font-bold uppercase tracking-widest text-amber-300 flex items-center gap-1.5">
                        <Trophy size={13} />
                        Result Announcement
                      </span>
                      <p className="malayalam-text mt-1.5 text-sm sm:text-base font-semibold text-white leading-relaxed">
                        നിങ്ങളുടെ സ്കോറും വിജയിയെയും അഡ്മിൻ പിന്നീട് പ്രഖ്യാപിക്കുന്നതാണ്.
                      </p>
                      <p className="mt-1 text-xs text-slate-300">
                        Your score and the winner will be announced later by the admin.
                      </p>
                    </div>
                  </div>
                </div>

                {/* Participant Summary */}
                <div className="p-6 sm:p-8 space-y-5">
                  <div className="grid grid-cols-2 gap-3 text-sm bg-slate-50 rounded-2xl p-4 border border-slate-100">
                    <div>
                      <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                        Name
                      </p>
                      <p className="font-semibold text-slate-800 mt-0.5 truncate">
                        {result.name}
                      </p>
                    </div>
                    <div>
                      <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                        Contact
                      </p>
                      <p className="font-semibold text-slate-800 mt-0.5">
                        {result.contactNumber}
                      </p>
                    </div>
                    <div>
                      <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                        Age
                      </p>
                      <p className="font-semibold text-slate-800 mt-0.5">
                        {result.age} yrs
                      </p>
                    </div>
                    <div>
                      <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                        District
                      </p>
                      <p className="font-semibold text-slate-800 mt-0.5">
                        {result.district}
                      </p>
                    </div>
                  </div>

                  {/* Competition Guidelines Reminder & Instagram Follow */}
                  <div className="rounded-2xl bg-amber-50/80 border border-amber-200/80 p-4 text-xs sm:text-sm text-amber-950 space-y-3">
                    <div className="space-y-1.5">
                      <p className="font-bold flex items-center gap-1.5">
                        <Sparkles size={15} className="text-amber-600" />
                        Winner Announcement & Prize Qualification
                      </p>
                      <p className="text-amber-900/90 leading-relaxed">
                        Make sure you follow{" "}
                        <span className="font-bold">@kingstar.club</span> &{" "}
                        <span className="font-bold">@mybharatkasaragod</span> on
                        Instagram to qualify. If scores are tied, the ₹555 1st
                        prize winner will be decided by a draw.
                      </p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                      <InstagramFollowButton username="kingstar.club" />
                      <InstagramFollowButton username="mybharatkasaragod" />
                    </div>
                  </div>

                  <Link
                    to="/"
                    className="w-full py-3.5 px-6 rounded-2xl bg-[#0c1d36] hover:bg-[#132c52] text-white font-bold text-sm flex items-center justify-center gap-2 transition"
                  >
                    <Home size={17} />
                    Back to Home
                  </Link>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
