import { useState, useEffect, useMemo } from "react";
import axios from "axios";
import {
  Search,
  Download,
  RefreshCw,
  Trophy,
  Users,
  BarChart3,
  Award,
  Trash2,
  Eye,
  X,
  CheckCircle2,
  XCircle,
  Phone,
  MapPin,
  Calendar,
} from "lucide-react";

const API = import.meta.env.VITE_BACKEND_URL || "http://localhost:5000";

function ScoreBadge({ score, total }) {
  const pct = total > 0 ? score / total : 0;
  let cls = "bg-slate-100 text-slate-700 border-slate-200";
  if (score === total) {
    cls = "bg-emerald-50 text-emerald-700 border-emerald-200";
  } else if (pct >= 0.7) {
    cls = "bg-blue-50 text-blue-700 border-blue-200";
  } else if (pct >= 0.4) {
    cls = "bg-amber-50 text-amber-700 border-amber-200";
  } else {
    cls = "bg-rose-50 text-rose-700 border-rose-200";
  }
  return (
    <span
      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold border ${cls}`}
    >
      {score === total && <Trophy size={12} />}
      {score} / {total}
    </span>
  );
}

function formatDateTime(dateStr) {
  if (!dateStr) return "—";
  return new Date(dateStr).toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function AdminQuizAttempts({ fetchUsers }) {
  const [attempts, setAttempts] = useState([]);
  const [quizTitle, setQuizTitle] = useState(
    "വിജയ് ദിവസ് ക്വിസ് | കിംഗ്സ്റ്റാർ എരിയപ്പാടി",
  );
  const [totalQuestions, setTotalQuestions] = useState(10);
  const [stats, setStats] = useState({
    totalAttempts: 0,
    highestScore: 0,
    avgScore: 0,
    perfectCount: 0,
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [districtFilter, setDistrictFilter] = useState("ALL");
  const [sortBy, setSortBy] = useState("score"); // "score" | "latest"
  const [selectedAttempt, setSelectedAttempt] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  const token = localStorage.getItem("adminToken");
  const authHeader = { headers: { Authorization: `Bearer ${token}` } };

  const fetchAttempts = async () => {
    try {
      setLoading(true);
      setError("");
      const { data } = await axios.get(
        `${API}/api/quiz/admin/attempts`,
        authHeader,
      );
      if (data.success) {
        setAttempts(data.attempts || []);
        setQuizTitle(data.quizTitle || quizTitle);
        setTotalQuestions(data.totalQuestions || 10);
        setStats(
          data.stats || {
            totalAttempts: 0,
            highestScore: 0,
            avgScore: 0,
            perfectCount: 0,
          },
        );
      }
    } catch (err) {
      setError(
        err.response?.data?.message || "Failed to load quiz attempts.",
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAttempts();
  }, []);

  const districts = useMemo(() => {
    const set = new Set(
      attempts.map((a) => (a.district || "").trim()).filter(Boolean),
    );
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [attempts]);

  const filteredAttempts = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = attempts.filter((a) => {
      if (
        districtFilter !== "ALL" &&
        (a.district || "").trim().toLowerCase() !==
          districtFilter.toLowerCase()
      ) {
        return false;
      }
      if (!q) return true;
      return (
        (a.name || "").toLowerCase().includes(q) ||
        (a.contactNumber || "").toLowerCase().includes(q) ||
        (a.district || "").toLowerCase().includes(q) ||
        String(a.age || "").includes(q)
      );
    });

    return [...list].sort((a, b) => {
      if (sortBy === "latest") {
        return (
          new Date(b.submittedAt || b.createdAt) -
          new Date(a.submittedAt || a.createdAt)
        );
      }
      if (b.score !== a.score) return b.score - a.score;
      return (
        new Date(a.submittedAt || a.createdAt) -
        new Date(b.submittedAt || b.createdAt)
      );
    });
  }, [attempts, search, districtFilter, sortBy]);

  const handleDelete = async (id, name) => {
    if (
      !window.confirm(
        `Delete quiz attempt by "${name}"? This cannot be undone.`,
      )
    ) {
      return;
    }
    try {
      setDeletingId(id);
      await axios.delete(`${API}/api/quiz/admin/attempts/${id}`, authHeader);
      if (selectedAttempt?._id === id) setSelectedAttempt(null);
      await fetchAttempts();
      if (typeof fetchUsers === "function") fetchUsers();
    } catch (err) {
      alert(err.response?.data?.message || "Failed to delete attempt.");
    } finally {
      setDeletingId(null);
    }
  };

  const handleExportCsv = () => {
    if (filteredAttempts.length === 0) return;
    const headers = [
      "Rank",
      "Name",
      "Contact Number",
      "Age",
      "District",
      "Score",
      "Total Questions",
      "Submitted At",
    ];
    const escapeCell = (val) => {
      const str = String(val ?? "");
      return `"${str.replace(/"/g, '""')}"`;
    };
    const rows = filteredAttempts.map((a, idx) => [
      idx + 1,
      a.name,
      a.contactNumber,
      a.age,
      a.district,
      a.score,
      a.totalQuestions || totalQuestions,
      formatDateTime(a.submittedAt || a.createdAt),
    ]);
    const csv = [headers, ...rows]
      .map((row) => row.map(escapeCell).join(","))
      .join("\n");

    const blob = new Blob(["\uFEFF" + csv], {
      type: "text/csv;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `vijay-diwas-quiz-attempts-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="max-w-6xl mx-auto pb-24">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Noto+Sans+Malayalam:wght@400;600;700&display=swap');
        .malayalam-text { font-family: 'Noto Sans Malayalam', sans-serif; }
      `}</style>

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Quiz Attempts & Scores
          </h1>
          <p className="malayalam-text text-sm text-gray-500 mt-0.5">
            {quizTitle}
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={handleExportCsv}
            disabled={filteredAttempts.length === 0}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-gray-200 bg-white text-gray-700 text-sm font-semibold hover:bg-gray-50 transition disabled:opacity-40"
          >
            <Download size={16} />
            Export CSV
          </button>
          <button
            onClick={fetchAttempts}
            disabled={loading}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold transition disabled:opacity-60"
          >
            <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
            Refresh
          </button>
        </div>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-6">
        <div className="bg-white rounded-2xl border border-gray-200/80 p-4 shadow-sm">
          <div className="flex items-center justify-between text-gray-400 mb-1">
            <span className="text-[11px] font-bold uppercase tracking-wider">
              Total Attempts
            </span>
            <Users size={16} className="text-blue-500" />
          </div>
          <p className="text-2xl font-extrabold text-gray-900">
            {stats.totalAttempts}
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-gray-200/80 p-4 shadow-sm">
          <div className="flex items-center justify-between text-gray-400 mb-1">
            <span className="text-[11px] font-bold uppercase tracking-wider">
              Highest Score
            </span>
            <Trophy size={16} className="text-amber-500" />
          </div>
          <p className="text-2xl font-extrabold text-gray-900">
            {stats.highestScore}{" "}
            <span className="text-sm font-semibold text-gray-400">
              / {totalQuestions}
            </span>
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-gray-200/80 p-4 shadow-sm">
          <div className="flex items-center justify-between text-gray-400 mb-1">
            <span className="text-[11px] font-bold uppercase tracking-wider">
              Average Score
            </span>
            <BarChart3 size={16} className="text-indigo-500" />
          </div>
          <p className="text-2xl font-extrabold text-gray-900">
            {stats.avgScore}{" "}
            <span className="text-sm font-semibold text-gray-400">
              / {totalQuestions}
            </span>
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-gray-200/80 p-4 shadow-sm">
          <div className="flex items-center justify-between text-gray-400 mb-1">
            <span className="text-[11px] font-bold uppercase tracking-wider">
              Full Marks ({totalQuestions}/{totalQuestions})
            </span>
            <Award size={16} className="text-emerald-500" />
          </div>
          <p className="text-2xl font-extrabold text-emerald-600">
            {stats.perfectCount}
          </p>
        </div>
      </div>

      {/* Filters Bar */}
      <div className="bg-white rounded-2xl border border-gray-200/80 p-3 sm:p-4 shadow-sm mb-5 flex flex-col md:flex-row gap-3">
        <div className="relative flex-1">
          <Search
            size={16}
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none"
          />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, phone number, or district..."
            className="w-full pl-10 pr-8 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          {search && (
            <button
              onClick={() => setSearch("")}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
            >
              <X size={15} />
            </button>
          )}
        </div>

        <div className="flex flex-wrap sm:flex-nowrap gap-2.5">
          <select
            value={districtFilter}
            onChange={(e) => setDistrictFilter(e.target.value)}
            className="px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm text-gray-700 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="ALL">All Districts</option>
            {districts.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm text-gray-700 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="score">Sort: Highest Marks</option>
            <option value="latest">Sort: Latest Attempt</option>
          </select>
        </div>
      </div>

      {/* Content */}
      {error && (
        <div className="mb-4 px-4 py-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm">
          {error}
        </div>
      )}

      {loading ? (
        <div className="bg-white rounded-2xl border border-gray-200/80 py-20 text-center text-gray-400">
          Loading quiz attempts…
        </div>
      ) : filteredAttempts.length === 0 ? (
        <div className="bg-white rounded-2xl border border-gray-200/80 py-20 text-center text-gray-400">
          {attempts.length === 0
            ? "No one has attempted the quiz yet."
            : "No participants match your search or filter."}
        </div>
      ) : (
        <>
          {/* Desktop Table */}
          <div className="hidden md:block bg-white rounded-2xl border border-gray-200/80 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-gray-50 border-b border-gray-100 text-[11px] font-bold uppercase tracking-wider text-gray-500">
                    <th className="py-3.5 px-4 w-14">#</th>
                    <th className="py-3.5 px-4">Participant</th>
                    <th className="py-3.5 px-4">Contact Number</th>
                    <th className="py-3.5 px-4">Age</th>
                    <th className="py-3.5 px-4">District</th>
                    <th className="py-3.5 px-4">Marks</th>
                    <th className="py-3.5 px-4">Attempted At</th>
                    <th className="py-3.5 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 text-sm">
                  {filteredAttempts.map((a, idx) => (
                    <tr
                      key={a._id}
                      className="hover:bg-blue-50/30 transition-colors"
                    >
                      <td className="py-3.5 px-4 font-bold text-gray-400">
                        {idx + 1}
                      </td>
                      <td className="py-3.5 px-4 font-semibold text-gray-900">
                        {a.name}
                      </td>
                      <td className="py-3.5 px-4 text-gray-600 font-mono text-xs">
                        {a.contactNumber}
                      </td>
                      <td className="py-3.5 px-4 text-gray-600">{a.age}</td>
                      <td className="py-3.5 px-4 text-gray-700 font-medium">
                        {a.district}
                      </td>
                      <td className="py-3.5 px-4">
                        <ScoreBadge
                          score={a.score}
                          total={a.totalQuestions || totalQuestions}
                        />
                      </td>
                      <td className="py-3.5 px-4 text-xs text-gray-500 whitespace-nowrap">
                        {formatDateTime(a.submittedAt || a.createdAt)}
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            onClick={() => setSelectedAttempt(a)}
                            title="View answers"
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-blue-200 text-blue-600 hover:bg-blue-50 text-xs font-semibold transition"
                          >
                            <Eye size={13} />
                            Answers
                          </button>
                          <button
                            onClick={() => handleDelete(a._id, a.name)}
                            disabled={deletingId === a._id}
                            title="Delete attempt"
                            className="p-1.5 rounded-lg border border-red-200 text-red-500 hover:bg-red-50 transition disabled:opacity-40"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Mobile Cards */}
          <div className="md:hidden space-y-3">
            {filteredAttempts.map((a, idx) => (
              <div
                key={a._id}
                className="bg-white rounded-2xl border border-gray-200/80 p-4 shadow-sm"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-gray-400">
                        #{idx + 1}
                      </span>
                      <h3 className="font-bold text-gray-900">{a.name}</h3>
                    </div>
                    <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-gray-600">
                      <span className="inline-flex items-center gap-1">
                        <Phone size={12} className="text-gray-400" />
                        {a.contactNumber}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Calendar size={12} className="text-gray-400" />
                        {a.age} yrs
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <MapPin size={12} className="text-gray-400" />
                        {a.district}
                      </span>
                    </div>
                  </div>
                  <ScoreBadge
                    score={a.score}
                    total={a.totalQuestions || totalQuestions}
                  />
                </div>

                <div className="mt-3 pt-3 border-t border-gray-100 flex items-center justify-between gap-2">
                  <span className="text-[11px] text-gray-400">
                    {formatDateTime(a.submittedAt || a.createdAt)}
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setSelectedAttempt(a)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-blue-200 text-blue-600 text-xs font-semibold"
                    >
                      <Eye size={13} />
                      Answers
                    </button>
                    <button
                      onClick={() => handleDelete(a._id, a.name)}
                      disabled={deletingId === a._id}
                      className="p-1.5 rounded-lg border border-red-200 text-red-500 disabled:opacity-40"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {/* Answer Breakdown Modal */}
      {selectedAttempt && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 backdrop-blur-sm p-4">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-2xl max-h-[88vh] flex flex-col overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 bg-gray-50/60">
              <div>
                <h2 className="text-base font-bold text-gray-900">
                  {selectedAttempt.name} — Answer Sheet
                </h2>
                <p className="text-xs text-gray-500 mt-0.5">
                  {selectedAttempt.contactNumber} • {selectedAttempt.age} yrs •{" "}
                  {selectedAttempt.district}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <ScoreBadge
                  score={selectedAttempt.score}
                  total={selectedAttempt.totalQuestions || totalQuestions}
                />
                <button
                  onClick={() => setSelectedAttempt(null)}
                  className="w-8 h-8 rounded-full hover:bg-gray-200/70 flex items-center justify-center text-gray-500"
                >
                  <X size={18} />
                </button>
              </div>
            </div>

            <div className="p-5 sm:p-6 overflow-y-auto space-y-3">
              {(selectedAttempt.answers || []).map((ans) => (
                <div
                  key={ans.questionId}
                  className={`rounded-2xl border p-4 ${
                    ans.isCorrect
                      ? "border-emerald-200 bg-emerald-50/40"
                      : "border-rose-200 bg-rose-50/40"
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <p className="malayalam-text text-sm font-semibold text-gray-900">
                      <span className="font-bold text-gray-500 mr-1.5">
                        {ans.questionId}.
                      </span>
                      {ans.question}
                    </p>
                    {ans.isCorrect ? (
                      <CheckCircle2
                        size={18}
                        className="text-emerald-600 shrink-0 mt-0.5"
                      />
                    ) : (
                      <XCircle
                        size={18}
                        className="text-rose-600 shrink-0 mt-0.5"
                      />
                    )}
                  </div>
                  <div className="mt-2 flex flex-wrap items-center gap-3 text-xs">
                    <span className="malayalam-text font-medium text-gray-700">
                      Selected:{" "}
                      <strong
                        className={
                          ans.isCorrect ? "text-emerald-700" : "text-rose-700"
                        }
                      >
                        {ans.selectedOption}
                        {ans.selectedText ? ` · ${ans.selectedText}` : ""}
                      </strong>
                    </span>
                    {!ans.isCorrect && (
                      <span className="text-emerald-700 font-semibold">
                        Correct: {ans.correctOption}
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
