import { useEffect, useState } from "react";
import { useParams, useLocation, Link } from "react-router-dom";
import {
  TrendingDown, DollarSign, Calendar, Share2, Sparkles,
  ArrowRight, CheckCircle, AlertCircle, Copy, Check, Mail, X, Loader, Star
} from "lucide-react";
import Navbar from "../components/Navbar";
import { getReport, saveLeadDetails, submitReview } from "../api";

const SAVINGS_TYPE = {
  plan_downgrade: { label: "Plan Downgrade", cls: "bg-green/10 border-green/20 text-green" },
  alternative_tool: { label: "Switch Tool", cls: "bg-accent/10 border-accent/20 text-accent-light" },
  seat_optimization: { label: "Seat Optimization", cls: "bg-yellow/10 border-yellow/20 text-yellow" },
  no_change: { label: "Optimized", cls: "bg-yellow/10 border-yellow/20 text-yellow" },
};

const ROLES = [
  "Founder / CEO", "CTO / VP Engineering", "Engineering Manager",
  "Developer", "Product Manager", "Freelancer / Agency", "Other",
];
const TEAM_SIZES = ["Just me", "2–5", "6–15", "16–50", "51–200", "200+"];

function StatCard({ icon, label, value, sub, green }) {
  return (
    <div className={`bg-card border rounded-2xl p-5 text-center ${green ? "border-green/30 bg-gradient-to-br from-card to-green/5" : "border-border"}`}>
      <div className={`w-10 h-10 rounded-xl flex items-center justify-center mx-auto mb-3 ${green ? "bg-green/10 text-green" : "bg-accent/10 text-accent-light"}`}>
        {icon}
      </div>
      <p className="text-[11px] font-bold uppercase tracking-widest text-dim mb-1">{label}</p>
      <p className={`text-2xl font-extrabold ${green ? "text-green" : "text-[#f0f0f8]"}`}>{value}</p>
      {sub && <p className="text-xs text-dim mt-1">{sub}</p>}
    </div>
  );
}

function RecCard({ rec }) {
  const type = SAVINGS_TYPE[rec.savingsType] || SAVINGS_TYPE.no_change;
  const hasSavings = rec.monthlySavings > 0;
  return (
    <div className={`bg-card border rounded-2xl p-5 ${hasSavings ? "border-green/20" : "border-border"}`}>
      <div className="flex items-start justify-between gap-3 mb-3">
        <div>
          <h3 className="font-semibold text-base">{rec.toolName}</h3>
          <p className="text-sm text-muted">{rec.currentPlan} · ${rec.currentSpend}/mo</p>
        </div>
        <span className={`inline-flex items-center border px-2.5 py-0.5 rounded-full text-xs font-bold uppercase tracking-wide shrink-0 ${type.cls}`}>
          {type.label}
        </span>
      </div>

      {hasSavings && (
        <div className="flex items-center gap-2 bg-bg border border-border rounded-lg px-3.5 py-2.5 mb-3 text-sm flex-wrap">
          <ArrowRight size={14} className="text-green shrink-0" />
          <span className="font-semibold">{rec.recommendedTool}</span>
          {rec.recommendedPlan && <span className="text-muted">· {rec.recommendedPlan}</span>}
          <span className="text-green font-medium ml-auto">${rec.estimatedMonthlyCost.toFixed(2)}/mo</span>
        </div>
      )}

      <p className="text-sm text-muted leading-relaxed mb-3">{rec.reasoning}</p>

      {hasSavings && (
        <div className="flex gap-6 pt-3 border-t border-border">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-dim mb-0.5">Monthly savings</p>
            <p className="text-lg font-bold text-green">${rec.monthlySavings.toFixed(2)}</p>
          </div>
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-dim mb-0.5">Annual savings</p>
            <p className="text-lg font-bold text-green">${rec.annualSavings.toFixed(2)}</p>
          </div>
        </div>
      )}
    </div>
  );
}

function LeadModal({ publicId, onClose }) {
  const [form, setForm] = useState({ email: "", company: "", role: "", leadTeamSize: "" });
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  const [err, setErr] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.email) return setErr("Email is required.");
    setErr("");
    setLoading(true);
    try {
      await saveLeadDetails(publicId, form);
      setDone(true);
    } catch (e) {
      setErr(e.response?.data?.error || "Failed to save. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const inputCls = "w-full bg-bg border border-border text-[#f0f0f8] px-3.5 py-2.5 rounded-lg text-sm focus:outline-none focus:border-accent transition-colors placeholder:text-dim";
  const selectCls = "w-full bg-bg border border-border text-[#f0f0f8] px-3.5 py-2.5 rounded-lg text-sm focus:outline-none focus:border-accent transition-colors appearance-none";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm" role="dialog" aria-modal="true" aria-label="Save report">
      <div className="bg-card border border-border rounded-2xl w-full max-w-md p-6 relative">
        <button onClick={onClose} aria-label="Close" className="absolute top-4 right-4 text-muted hover:text-[#f0f0f8] transition-colors">
          <X size={18} />
        </button>

        {done ? (
          <div className="text-center py-6">
            <div className="w-12 h-12 bg-green/10 rounded-full flex items-center justify-center mx-auto mb-4">
              <CheckCircle size={24} className="text-green" />
            </div>
            <h3 className="font-bold text-lg mb-2">Report saved!</h3>
            <p className="text-sm text-muted mb-5">We'll be in touch if there are further optimization opportunities for your team.</p>
            <button onClick={onClose} className="bg-accent hover:bg-accent-light text-white px-6 py-2.5 rounded-xl text-sm font-semibold transition-all">
              Done
            </button>
          </div>
        ) : (
          <>
            <div className="flex items-center gap-3 mb-5">
              <div className="w-10 h-10 bg-accent/10 rounded-xl flex items-center justify-center text-accent-light shrink-0">
                <Mail size={18} />
              </div>
              <div>
                <h3 className="font-bold text-base">Save Your Report</h3>
                <p className="text-xs text-muted">Get a copy and unlock consultation opportunities</p>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="flex flex-col gap-3" noValidate>
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-medium text-muted">Work Email <span className="text-red">*</span></label>
                <input type="email" placeholder="you@company.com" value={form.email} onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))} className={inputCls} autoComplete="email" required />
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-medium text-muted">Company Name</label>
                <input type="text" placeholder="Acme Inc." value={form.company} onChange={(e) => setForm((p) => ({ ...p, company: e.target.value }))} className={inputCls} maxLength={200} />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-medium text-muted">Your Role</label>
                  <select className={selectCls} value={form.role} onChange={(e) => setForm((p) => ({ ...p, role: e.target.value }))}>
                    <option value="">Select...</option>
                    {ROLES.map((r) => <option key={r} value={r}>{r}</option>)}
                  </select>
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-medium text-muted">Team Size</label>
                  <select className={selectCls} value={form.leadTeamSize} onChange={(e) => setForm((p) => ({ ...p, leadTeamSize: e.target.value }))}>
                    <option value="">Select...</option>
                    {TEAM_SIZES.map((s) => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
              </div>

              {err && <p className="text-xs text-red bg-red/10 border border-red/20 px-3 py-2 rounded-lg">{err}</p>}

              <button type="submit" disabled={loading} className="w-full flex items-center justify-center gap-2 bg-accent hover:bg-accent-light disabled:opacity-70 text-white py-3 rounded-xl text-sm font-semibold transition-all mt-1">
                {loading ? <><Loader size={14} className="animate-spin" /> Saving...</> : "Save Report"}
              </button>
              <p className="text-center text-xs text-dim">Your data is never sold or shared with third parties.</p>
            </form>
          </>
        )}
      </div>
    </div>
  );
}

function ReviewForm({ publicId, annualSavings }) {
  const [form, setForm] = useState({ name: "", role: "", text: "" });
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  const [err, setErr] = useState("");

  const inputCls = "w-full bg-bg border border-border text-[#f0f0f8] px-3.5 py-2.5 rounded-lg text-sm focus:outline-none focus:border-accent transition-colors placeholder:text-dim";

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) return setErr("Name is required.");
    if (form.text.trim().length < 10) return setErr("Please write at least 10 characters.");
    setErr("");
    setLoading(true);
    try {
      await submitReview({ ...form, publicId });
      setDone(true);
    } catch (e) {
      setErr(e.response?.data?.error || "Failed to submit. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  if (done) return (
    <div className="bg-card border border-green/20 rounded-2xl p-6 text-center">
      <CheckCircle size={28} className="text-green mx-auto mb-3" />
      <p className="font-semibold mb-1">Thanks for your review!</p>
      <p className="text-sm text-muted">Your experience will help other teams make smarter AI spending decisions.</p>
    </div>
  );

  return (
    <div className="bg-card border border-border rounded-2xl p-6">
      <div className="flex items-center gap-2 mb-1">
        <div className="flex gap-0.5">{[...Array(5)].map((_, i) => <Star key={i} size={14} fill="#f59e0b" color="#f59e0b" />)}</div>
        <h3 className="font-semibold text-base">Share Your Experience</h3>
      </div>
      <p className="text-xs text-muted mb-5">
        {annualSavings > 0
          ? `You found $${annualSavings.toFixed(0)}/year in savings — help others discover the same.`
          : "Help other teams make smarter AI spending decisions."}
      </p>
      <form onSubmit={handleSubmit} className="flex flex-col gap-3" noValidate>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <input className={inputCls} placeholder="Your name *" value={form.name} onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))} maxLength={100} />
          <input className={inputCls} placeholder="Your role (optional)" value={form.role} onChange={(e) => setForm((p) => ({ ...p, role: e.target.value }))} maxLength={100} />
        </div>
        <textarea
          className={`${inputCls} resize-none`}
          rows={3}
          placeholder="What did you find? What would you recommend to others?"
          value={form.text}
          onChange={(e) => setForm((p) => ({ ...p, text: e.target.value }))}
          maxLength={500}
        />
        {err && <p className="text-xs text-red bg-red/10 border border-red/20 px-3 py-2 rounded-lg">{err}</p>}
        <button type="submit" disabled={loading} className="w-full flex items-center justify-center gap-2 bg-accent hover:bg-accent-light disabled:opacity-70 text-white py-2.5 rounded-xl text-sm font-semibold transition-all">
          {loading ? <><Loader size={14} className="animate-spin" /> Submitting...</> : "Submit Review"}
        </button>
      </form>
    </div>
  );
}

export default function ResultsPage() {
  const { publicId } = useParams();
  const location = useLocation();
  const [report, setReport] = useState(location.state || null);
  const [loading, setLoading] = useState(!location.state);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);
  const [showLeadModal, setShowLeadModal] = useState(false);

  useEffect(() => {
    if (!report) {
      getReport(publicId)
        .then(({ data }) => setReport(data))
        .catch(() => setError("Report not found."))
        .finally(() => setLoading(false));
    }
  }, [publicId]);

  const publicUrl = `${window.location.origin}/report/${publicId}`;

  const copyLink = () => {
    navigator.clipboard.writeText(publicUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const shareTwitter = () => {
    const text = encodeURIComponent(
      `Just audited our AI tool spending with AuditAI — found $${report?.totalAnnualSavings?.toFixed(0)}/year in savings!`
    );
    window.open(`https://twitter.com/intent/tweet?text=${text}&url=${encodeURIComponent(publicUrl)}`, "_blank");
  };

  if (loading) return (
    <div className="min-h-screen bg-bg">
      <Navbar />
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4 text-muted">
        <div className="w-10 h-10 border-2 border-border border-t-accent rounded-full animate-spin" />
        <p>Loading your audit report...</p>
      </div>
    </div>
  );

  if (error) return (
    <div className="min-h-screen bg-bg">
      <Navbar />
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4 text-muted text-center px-6">
        <AlertCircle size={40} />
        <p>{error}</p>
        <Link to="/audit" className="bg-accent hover:bg-accent-light text-white px-6 py-2.5 rounded-xl font-semibold transition-all">Run New Audit</Link>
      </div>
    </div>
  );

  const savingsPct = report.totalMonthlySpend > 0
    ? ((report.totalMonthlySavings / report.totalMonthlySpend) * 100).toFixed(0) : 0;

  const toolsWithSavings = report.recommendations.filter((r) => r.monthlySavings > 0)
    .sort((a, b) => b.monthlySavings - a.monthlySavings);

  return (
    <div className="min-h-screen bg-bg">
      <Navbar />
      {showLeadModal && <LeadModal publicId={publicId} onClose={() => setShowLeadModal(false)} />}

      <div className="max-w-3xl mx-auto px-6 py-16">

        {/* Header */}
        <div className="text-center mb-10">
          <span className="inline-flex items-center gap-1.5 bg-green/10 border border-green/20 text-green px-3 py-1 rounded-full text-xs font-bold uppercase tracking-widest mb-4">
            <CheckCircle size={12} /> Audit Complete
          </span>
          <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight leading-tight mb-3">
            {report.totalMonthlySavings > 0
              ? <>You could save <span className="gradient-text">${report.totalAnnualSavings.toFixed(0)}/year</span></>
              : "Your AI spending is well-optimized"
            }
          </h1>
          {report.totalMonthlySavings > 0 && (
            <p className="text-muted text-base">
              That's {savingsPct}% of your current ${report.totalMonthlySpend.toFixed(2)}/month AI spend.
            </p>
          )}
        </div>

        {/* Stat cards */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
          <StatCard icon={<DollarSign size={18} />} label="Monthly Spend" value={`$${report.totalMonthlySpend.toFixed(2)}`} sub="across all tools" />
          <StatCard icon={<TrendingDown size={18} />} label="Monthly Savings" value={`$${report.totalMonthlySavings.toFixed(2)}`} sub="potential" green={report.totalMonthlySavings > 0} />
          <StatCard icon={<Calendar size={18} />} label="Annual Savings" value={`$${report.totalAnnualSavings.toFixed(2)}`} sub="over 12 months" green={report.totalAnnualSavings > 0} />
          <StatCard icon={<CheckCircle size={18} />} label="Optimized Spend" value={`$${report.optimizedMonthlySpend.toFixed(2)}`} sub="after changes" />
        </div>

        {/* Savings breakdown bar */}
        {toolsWithSavings.length > 0 && (
          <div className="bg-card border border-border rounded-2xl p-5 mb-6">
            <p className="text-xs font-bold uppercase tracking-widest text-muted mb-4">Savings Breakdown by Tool</p>
            <div className="flex flex-col gap-3">
              {toolsWithSavings.map((rec) => {
                const pct = report.totalMonthlySavings > 0
                  ? (rec.monthlySavings / report.totalMonthlySavings) * 100 : 0;
                return (
                  <div key={rec.toolName}>
                    <div className="flex items-center justify-between text-sm mb-1.5">
                      <span className="font-medium">{rec.toolName}</span>
                      <span className="text-green font-semibold">${rec.monthlySavings.toFixed(2)}/mo · ${rec.annualSavings.toFixed(2)}/yr</span>
                    </div>
                    <div className="h-1.5 bg-bg rounded-full overflow-hidden">
                      <div
                        className="h-full bg-green rounded-full transition-all duration-700"
                        style={{ width: `${pct}%` }}
                        role="progressbar"
                        aria-valuenow={pct}
                        aria-valuemin={0}
                        aria-valuemax={100}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* AI Summary */}
        {report.aiSummary && (
          <div className="bg-gradient-to-br from-card to-accent/5 border border-accent/20 rounded-2xl p-6 mb-6">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-accent-light mb-3">
              <Sparkles size={16} /> AI-Generated Summary
            </div>
            <p className="text-sm text-muted leading-relaxed">{report.aiSummary}</p>
          </div>
        )}

        {/* Per-tool recommendations */}
        <h2 className="text-xl font-bold mb-4">Per-Tool Recommendations</h2>
        <div className="flex flex-col gap-3 mb-6">
          {report.recommendations.map((rec, i) => <RecCard key={i} rec={rec} />)}
        </div>

        {/* Share + Lead capture */}
        <div className="bg-card border border-border rounded-2xl p-6 mb-6">
          <div className="flex items-start gap-3 mb-4 text-accent-light">
            <Share2 size={18} className="mt-0.5 shrink-0" />
            <div>
              <h3 className="font-semibold text-[#f0f0f8]">Share Your Audit Report</h3>
              <p className="text-sm text-muted">Anyone with this link can view your public report</p>
            </div>
          </div>
          <div className="flex gap-2 mb-3">
            <input
              readOnly
              value={publicUrl}
              aria-label="Public report URL"
              className="flex-1 min-w-0 bg-bg border border-border text-muted px-3.5 py-2.5 rounded-lg text-xs font-mono"
            />
            <button
              onClick={copyLink}
              className="flex items-center gap-1.5 border border-border-light text-[#f0f0f8] px-4 py-2.5 rounded-lg text-sm font-medium hover:border-accent hover:text-accent-light hover:bg-accent/5 transition-all whitespace-nowrap"
            >
              {copied ? <><Check size={14} /> Copied!</> : <><Copy size={14} /> Copy</>}
            </button>
          </div>
          <div className="flex gap-2 flex-wrap">
            <button onClick={shareTwitter} className="flex items-center gap-1.5 border border-border-light text-[#f0f0f8] px-4 py-2 rounded-lg text-sm font-medium hover:border-accent hover:text-accent-light hover:bg-accent/5 transition-all">
              Share on X (Twitter)
            </button>
            <Link to={`/report/${publicId}`} target="_blank" className="flex items-center gap-1.5 border border-border-light text-[#f0f0f8] px-4 py-2 rounded-lg text-sm font-medium hover:border-accent hover:text-accent-light hover:bg-accent/5 transition-all">
              View Public Report <ArrowRight size={14} />
            </Link>
            <button
              onClick={() => setShowLeadModal(true)}
              className="flex items-center gap-1.5 border border-accent/30 text-accent-light px-4 py-2 rounded-lg text-sm font-medium hover:bg-accent/5 transition-all ml-auto"
            >
              <Mail size={14} /> Save Report
            </button>
          </div>
        </div>

        <ReviewForm publicId={publicId} annualSavings={report.totalAnnualSavings} />

        <div className="text-center">
          <Link to="/audit" className="inline-flex items-center gap-1.5 border border-border-light text-[#f0f0f8] px-6 py-2.5 rounded-xl text-sm font-medium hover:border-accent hover:text-accent-light hover:bg-accent/5 transition-all">
            Run Another Audit
          </Link>
        </div>
      </div>
    </div>
  );
}
