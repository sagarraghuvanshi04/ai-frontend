import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import {
  Zap, TrendingDown, DollarSign, Calendar, Sparkles,
  ArrowRight, CheckCircle, AlertCircle, Share2, Copy, Check
} from "lucide-react";
import { getReport } from "../api";

const SAVINGS_TYPE_LABELS = {
  plan_downgrade: "Plan Downgrade",
  alternative_tool: "Switch Tool",
  seat_optimization: "Seat Optimization",
  no_change: "Optimized",
};

export default function PublicReportPage() {
  const { publicId } = useParams();
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    getReport(publicId)
      .then(({ data }) => setReport(data))
      .catch(() => setError("This report doesn't exist or has been removed."))
      .finally(() => setLoading(false));
  }, [publicId]);

  const copyLink = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (loading) return (
    <div className="min-h-screen bg-bg flex flex-col items-center justify-center gap-4 text-muted">
      <div className="w-10 h-10 border-2 border-border border-t-accent rounded-full animate-spin" />
      <p>Loading report...</p>
    </div>
  );

  if (error) return (
    <div className="min-h-screen bg-bg flex flex-col items-center justify-center gap-4 text-muted text-center px-6">
      <AlertCircle size={40} />
      <p>{error}</p>
      <Link to="/audit" className="bg-accent hover:bg-accent-light text-white px-6 py-2.5 rounded-xl font-semibold transition-all">Run Your Own Audit</Link>
    </div>
  );

  const savingsPct = report.totalMonthlySpend > 0
    ? ((report.totalMonthlySavings / report.totalMonthlySpend) * 100).toFixed(0) : 0;

  const date = new Date(report.createdAt).toLocaleDateString("en-US", {
    year: "numeric", month: "long", day: "numeric",
  });

  return (
    <div className="min-h-screen bg-bg">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-bg/90 backdrop-blur-md border-b border-border">
        <div className="max-w-3xl mx-auto px-6 flex items-center justify-between h-16">
          <Link to="/" className="flex items-center gap-2 font-bold text-lg text-[#f0f0f8]">
            <Zap size={18} className="text-accent" />
            <span>AuditAI</span>
          </Link>
          <div className="flex items-center gap-2">
            <button
              onClick={copyLink}
              className="hidden sm:flex items-center gap-1.5 border border-border-light text-[#f0f0f8] px-4 py-2 rounded-lg text-sm font-medium hover:border-accent hover:text-accent-light hover:bg-accent/5 transition-all"
            >
              {copied ? <><Check size={14} /> Copied!</> : <><Copy size={14} /> Copy Link</>}
            </button>
            <Link to="/audit" className="flex items-center gap-1.5 bg-accent hover:bg-accent-light text-white px-4 py-2 rounded-lg text-sm font-semibold transition-all">
              Start Free Audit <ArrowRight size={14} />
            </Link>
          </div>
        </div>
      </header>

      <div className="max-w-3xl mx-auto px-6 py-12">

        {/* Badge */}
        <div className="inline-flex items-center gap-1.5 bg-card border border-border text-muted px-3.5 py-1.5 rounded-full text-xs font-bold uppercase tracking-widest mb-6">
          <Share2 size={12} /> Public Audit Report · {date}
        </div>

        {/* Hero */}
        <div className="mb-8">
          <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight leading-tight mb-3">
            {report.totalMonthlySavings > 0
              ? <><span className="gradient-text">${report.totalAnnualSavings.toFixed(0)}</span> in annual savings identified</>
              : "AI spending is well-optimized"
            }
          </h1>
          <p className="text-muted text-base max-w-xl leading-relaxed">
            {report.totalMonthlySavings > 0
              ? `This team could reduce their AI tool spend by ${savingsPct}% — from $${report.totalMonthlySpend.toFixed(2)}/mo to $${report.optimizedMonthlySpend.toFixed(2)}/mo.`
              : `This team's $${report.totalMonthlySpend.toFixed(2)}/month AI spend is already on the most efficient plans.`
            }
          </p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-8">
          {[
            { icon: <DollarSign size={16} />, value: `$${report.totalMonthlySpend.toFixed(2)}/mo`, label: "Current spend", green: false },
            { icon: <TrendingDown size={16} />, value: `$${report.totalMonthlySavings.toFixed(2)}/mo`, label: "Monthly savings", green: true },
            { icon: <Calendar size={16} />, value: `$${report.totalAnnualSavings.toFixed(2)}/yr`, label: "Annual savings", green: true },
            { icon: <CheckCircle size={16} />, value: `${report.recommendations?.length || 0} tools`, label: "Analyzed", green: false },
          ].map((s) => (
            <div key={s.label} className={`border rounded-xl px-4 py-3.5 flex items-center gap-3 ${s.green ? "border-green/20 bg-gradient-to-br from-card to-green/4 text-green" : "border-border bg-card text-muted"}`}>
              <span className="shrink-0">{s.icon}</span>
              <div>
                <p className={`text-base font-bold ${s.green ? "text-green" : "text-[#f0f0f8]"}`}>{s.value}</p>
                <p className="text-xs text-dim">{s.label}</p>
              </div>
            </div>
          ))}
        </div>

        {/* AI Summary */}
        {report.aiSummary && (
          <div className="bg-gradient-to-br from-card to-accent/5 border border-accent/20 rounded-2xl p-6 mb-8">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-accent-light mb-3">
              <Sparkles size={15} /> AI Analysis Summary
            </div>
            <p className="text-sm text-muted leading-relaxed whitespace-pre-line">{report.aiSummary}</p>
          </div>
        )}

        {/* Recommendations */}
        <h2 className="text-lg font-bold mb-4">Recommendations</h2>
        <div className="flex flex-col gap-3 mb-8">
          {report.recommendations.map((rec, i) => (
            <div key={i} className={`bg-card border rounded-2xl p-5 ${rec.monthlySavings > 0 ? "border-green/20" : "border-border"}`}>
              <div className="flex items-start justify-between gap-3 mb-2">
                <div>
                  <h3 className="font-semibold">{rec.toolName}</h3>
                  <p className="text-sm text-muted">{rec.currentPlan} · ${rec.currentSpend}/mo</p>
                </div>
                {rec.monthlySavings > 0 && (
                  <div className="text-right shrink-0">
                    <p className="text-base font-bold text-green">-${rec.monthlySavings.toFixed(2)}/mo</p>
                    <p className="text-[11px] text-dim uppercase tracking-wide">{SAVINGS_TYPE_LABELS[rec.savingsType]}</p>
                  </div>
                )}
              </div>
              <p className="text-sm text-muted leading-relaxed mb-2">{rec.reasoning}</p>
              {rec.monthlySavings > 0 && (
                <div className="flex items-center gap-2 text-sm text-green pt-2 border-t border-border">
                  <ArrowRight size={13} />
                  <span>Switch to <strong className="text-[#f0f0f8]">{rec.recommendedTool}</strong>{rec.recommendedPlan ? ` (${rec.recommendedPlan})` : ""} — saves ${rec.annualSavings.toFixed(2)}/year</span>
                </div>
              )}
            </div>
          ))}
        </div>

        {/* CTA */}
        <div className="bg-gradient-to-br from-card to-accent/8 border border-accent/20 rounded-2xl p-6 flex items-center justify-between gap-5 flex-wrap">
          <div>
            <h3 className="font-semibold text-base mb-1">Want to audit your own AI spending?</h3>
            <p className="text-sm text-muted">Free, instant, no signup required.</p>
          </div>
          <Link to="/audit" className="flex items-center gap-1.5 bg-accent hover:bg-accent-light text-white px-5 py-2.5 rounded-xl text-sm font-semibold transition-all whitespace-nowrap">
            Start Free Audit <ArrowRight size={14} />
          </Link>
        </div>
      </div>
    </div>
  );
}
