import { Link } from "react-router-dom";
import { Zap, TrendingDown, Shield, Share2, ChevronDown, ChevronUp, Star, ArrowRight, CheckCircle } from "lucide-react";
import Navbar from "../components/Navbar";
import { useState, useEffect } from "react";
import { getStats, getReviews } from "../api";

const FEATURES = [
  { icon: <TrendingDown size={22} />, title: "Instant Spending Audit", desc: "Enter your AI subscriptions and get a full cost breakdown in seconds — no signup required." },
  { icon: <Zap size={22} />, title: "Smart Recommendations", desc: "Our engine compares plans and alternatives across 8+ AI tools to find your best savings path." },
  { icon: <Shield size={22} />, title: "Defensible Calculations", desc: "Every recommendation includes clear reasoning and exact dollar amounts — not vague estimates." },
  { icon: <Share2 size={22} />, title: "Shareable Reports", desc: "Get a unique public URL to share your audit with your team, investors, or CFO." },
];

const STEPS = [
  { num: "01", title: "Enter your tools", desc: "List your AI subscriptions, plans, seats, and monthly spend." },
  { num: "02", title: "We analyze instantly", desc: "Our audit engine checks every tool against current pricing and alternatives." },
  { num: "03", title: "Get your report", desc: "Receive a full savings breakdown with an AI-generated personalized summary." },
  { num: "04", title: "Share or act", desc: "Share the report publicly or implement the recommendations immediately." },
];

const FAQS = [
  { q: "Is this free to use?", a: "Yes, the audit is completely free. No credit card, no signup required to run your audit." },
  { q: "How accurate are the savings estimates?", a: "We use current publicly available pricing for each tool. Savings are calculated based on your exact inputs — seats, plan, and monthly spend." },
  { q: "Which AI tools are supported?", a: "We currently support Cursor, GitHub Copilot, Claude, ChatGPT, Anthropic API, OpenAI API, Gemini, Windsurf, and v0. More tools are added regularly." },
  { q: "Is my data stored?", a: "Your audit data is stored to generate your shareable report URL. We never sell your data. You can optionally provide an email to save your report." },
  { q: "Can I share the report with my team?", a: "Yes. Every audit generates a unique public URL you can share with anyone — no login required to view it." },
];

const TOOLS = ["Cursor", "GitHub Copilot", "Claude", "ChatGPT", "OpenAI API", "Gemini", "Windsurf", "v0"];

function FAQ({ q, a }) {
  const [open, setOpen] = useState(false);
  return (
    <div
      className={`bg-bg border rounded-xl px-5 py-4 cursor-pointer transition-colors ${open ? "border-border-light" : "border-border"}`}
      onClick={() => setOpen(!open)}
    >
      <div className="flex items-center justify-between text-[15px] font-medium text-[#f0f0f8]">
        <span>{q}</span>
        {open ? <ChevronUp size={18} className="text-muted shrink-0" /> : <ChevronDown size={18} className="text-muted shrink-0" />}
      </div>
      {open && <p className="mt-3 text-sm text-muted leading-relaxed">{a}</p>}
    </div>
  );
}

export default function LandingPage() {
  const [stats, setStats] = useState(null);
  const [reviews, setReviews] = useState([]);

  useEffect(() => {
    getStats().then(({ data }) => setStats(data)).catch(() => {});
    getReviews().then(({ data }) => setReviews(data)).catch(() => {});
  }, []);

  const avgSavings = stats ? `$${stats.avgAnnualSavings.toLocaleString()}` : "$2,400";
  const totalAudits = stats ? stats.totalAudits.toLocaleString() : "—";

  return (
    <div className="min-h-screen bg-bg">
      <Navbar />

      {/* Hero */}
      <section className="relative py-24 text-center overflow-hidden">
        <div className="absolute -top-48 left-1/2 -translate-x-1/2 w-[800px] h-[600px] hero-glow pointer-events-none" />
        <div className="relative z-10 max-w-5xl mx-auto px-6">
          <span className="inline-flex items-center gap-1.5 bg-accent/10 border border-accent/20 text-accent-light px-3 py-1 rounded-full text-xs font-bold uppercase tracking-widest mb-6">
            <Zap size={12} /> Free AI Spending Audit
          </span>
          <h1 className="text-5xl sm:text-7xl font-extrabold tracking-tight leading-[1.1] mb-5">
            Stop Overpaying for<br />
            <span className="gradient-text">AI Tools</span>
          </h1>
          <p className="text-lg text-muted max-w-xl mx-auto mb-9 leading-relaxed">
            Enter your AI subscriptions and get an instant audit report with exact savings recommendations.
            Teams save an average of <span className="text-green font-semibold">{avgSavings}/year</span>.
          </p>
          <div className="flex items-center justify-center gap-4 flex-wrap mb-12">
            <Link to="/audit" className="inline-flex items-center gap-2 bg-accent hover:bg-accent-light text-white px-8 py-3.5 rounded-xl text-base font-semibold transition-all hover:-translate-y-px glow-purple">
              Start Free Audit <ArrowRight size={16} />
            </Link>
            <span className="text-dim text-sm">No signup · Takes 2 minutes</span>
          </div>
          <div className="flex flex-wrap justify-center gap-2 max-w-xl mx-auto">
            {TOOLS.map((t) => (
              <span key={t} className="bg-card border border-border text-muted px-3.5 py-1.5 rounded-full text-sm">{t}</span>
            ))}
          </div>
        </div>
      </section>

      {/* Stats */}
      <div className="border-y border-border bg-card py-8">
        <div className="max-w-5xl mx-auto px-6 flex flex-wrap items-center justify-center gap-0">
          {[
                      { num: avgSavings, label: "Avg annual savings" },
            { num: "8+", label: "AI tools analyzed" },
            { num: "2 min", label: "To complete audit" },
            { num: totalAudits, label: "Audits completed" },
          ].map((s, i, arr) => (
            <div key={s.num} className="flex items-center">
              <div className="flex flex-col items-center px-10 sm:px-12">
                <span className="text-3xl font-extrabold text-accent-light">{s.num}</span>
                <span className="text-xs text-muted mt-1">{s.label}</span>
              </div>
              {i < arr.length - 1 && <div className="w-px h-10 bg-border hidden sm:block" />}
            </div>
          ))}
        </div>
      </div>

      {/* Features */}
      <section className="py-24 max-w-5xl mx-auto px-6">
        <p className="text-xs font-bold uppercase tracking-widest text-accent-light text-center mb-3">Features</p>
        <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-center mb-12">Everything you need to optimize your AI spend</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {FEATURES.map((f) => (
            <div key={f.title} className="bg-card border border-border rounded-2xl p-6 hover:border-border-light hover:bg-card-hover hover:-translate-y-0.5 transition-all">
              <div className="w-11 h-11 bg-accent/10 border border-accent/20 rounded-xl flex items-center justify-center text-accent-light mb-4">{f.icon}</div>
              <h3 className="font-semibold mb-2">{f.title}</h3>
              <p className="text-sm text-muted leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section className="py-24 bg-card border-y border-border">
        <div className="max-w-5xl mx-auto px-6">
          <p className="text-xs font-bold uppercase tracking-widest text-accent-light text-center mb-3">How It Works</p>
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-center mb-12">From input to savings in 4 steps</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {STEPS.map((s) => (
              <div key={s.num} className="bg-bg border border-border rounded-2xl p-7">
                <span className="text-4xl font-extrabold text-accent opacity-40 block mb-3">{s.num}</span>
                <h3 className="font-semibold mb-2">{s.title}</h3>
                <p className="text-sm text-muted leading-relaxed">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-24 max-w-5xl mx-auto px-6">
        <p className="text-xs font-bold uppercase tracking-widest text-accent-light text-center mb-3">Testimonials</p>
        <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-center mb-12">Teams that found real savings</h2>
        {reviews.length === 0 ? (
          <p className="text-center text-muted text-sm">No reviews yet — be the first to share your savings!</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
            {reviews.map((r) => (
              <div key={r._id} className="bg-card border border-border rounded-2xl p-6 flex flex-col gap-3">
                <div className="flex gap-1">
                  {[...Array(5)].map((_, i) => <Star key={i} size={14} fill="#f59e0b" color="#f59e0b" />)}
                </div>
                <p className="text-sm text-muted leading-relaxed flex-1">"{r.text}"</p>
                <div className="flex items-center justify-between mt-2">
                  <div>
                    <p className="text-sm font-semibold">{r.name}</p>
                    {r.role && <p className="text-xs text-dim">{r.role}</p>}
                  </div>
                  {r.annualSavings > 0 && (
                    <span className="inline-flex items-center gap-1 bg-green/10 border border-green/20 text-green px-3 py-1 rounded-full text-xs font-bold">
                      ${r.annualSavings.toFixed(0)}/yr saved
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* FAQ */}
      <section className="py-24 bg-card border-y border-border">
        <div className="max-w-2xl mx-auto px-6">
          <p className="text-xs font-bold uppercase tracking-widest text-accent-light text-center mb-3">FAQ</p>
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-center mb-12">Common questions</h2>
          <div className="flex flex-col gap-2">
            {FAQS.map((f) => <FAQ key={f.q} {...f} />)}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-24 max-w-3xl mx-auto px-6 text-center">
        <div className="bg-gradient-to-br from-card to-accent/8 border border-accent/25 rounded-2xl px-12 py-16">
          <span className="inline-flex items-center gap-1.5 bg-green/10 border border-green/20 text-green px-3 py-1 rounded-full text-xs font-bold uppercase tracking-widest mb-5">
            <CheckCircle size={12} /> Free · No signup required
          </span>
          <h2 className="text-4xl font-extrabold tracking-tight mb-3">Ready to cut your AI bill?</h2>
          <p className="text-muted mb-8">Run your free audit now and see exactly where your money is going.</p>
          <Link to="/audit" className="inline-flex items-center gap-2 bg-accent hover:bg-accent-light text-white px-9 py-3.5 rounded-xl text-base font-semibold transition-all hover:-translate-y-px glow-purple">
            Start Your Free Audit <ArrowRight size={16} />
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border py-8">
        <div className="max-w-5xl mx-auto px-6 flex items-center justify-between flex-wrap gap-3">
          <div className="flex items-center gap-2 font-bold text-base">
            <Zap size={16} className="text-accent" />
            <span>AuditAI</span>
          </div>
          <p className="text-xs text-dim">© {new Date().getFullYear()} AuditAI. Built to help teams spend smarter on AI.</p>
        </div>
      </footer>
    </div>
  );
}
