import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Plus, Trash2, Zap, ArrowRight, Loader, ChevronDown } from "lucide-react";
import Navbar from "../components/Navbar";
import { submitAudit } from "../api";

const TOOL_OPTIONS = [
  "Cursor", "GitHub Copilot", "Claude", "ChatGPT",
  "Anthropic API", "OpenAI API", "Gemini", "Windsurf", "v0", "Other",
];

const PLAN_OPTIONS = {
  Cursor: ["Free", "Pro", "Business"],
  "GitHub Copilot": ["Free", "Individual", "Business", "Enterprise"],
  Claude: ["Free", "Pro", "Team"],
  ChatGPT: ["Free", "Plus", "Team", "Enterprise"],
  "Anthropic API": ["Pay-as-you-go"],
  "OpenAI API": ["Pay-as-you-go"],
  Gemini: ["Free", "Google One AI Premium"],
  Windsurf: ["Free", "Pro", "Team"],
  v0: ["Free", "Premium", "Team"],
  Other: ["Free", "Basic", "Pro", "Business", "Enterprise", "Pay-as-you-go"],
};

const USE_CASES = [
  "Code completion", "Chat / Q&A", "Code review", "Documentation",
  "API integration", "UI generation", "Content writing", "Data analysis", "Other",
];

const ROLES = [
  "Founder / CEO", "CTO / VP Engineering", "Engineering Manager",
  "Developer", "Product Manager", "Freelancer / Agency", "Other",
];

const TEAM_SIZES = ["Just me", "2–5", "6–15", "16–50", "51–200", "200+"];

const emptyTool = () => ({
  id: Date.now() + Math.random(),
  toolName: "",
  currentPlan: "",
  monthlySpend: "",
  seats: 1,
  teamSize: 1,
  useCase: "",
});

const inputCls = "w-full bg-bg border border-border text-[#f0f0f8] px-3.5 py-2.5 rounded-lg text-sm focus:outline-none focus:border-accent transition-colors placeholder:text-dim";
const selectCls = "w-full bg-bg border border-border text-[#f0f0f8] px-3.5 py-2.5 rounded-lg text-sm focus:outline-none focus:border-accent transition-colors appearance-none disabled:opacity-50 disabled:cursor-not-allowed";

function FormField({ label, required, children }) {
  return (
    <div className="flex flex-col gap-1.5">
      <label className="text-xs font-medium text-muted">
        {label}{required && <span className="text-red ml-0.5">*</span>}
      </label>
      {children}
    </div>
  );
}

export default function AuditPage() {
  const navigate = useNavigate();
  const [tools, setTools] = useState([emptyTool()]);
  const [lead, setLead] = useState({ email: "", company: "", role: "", leadTeamSize: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const updateTool = (id, field, value) => {
    setTools((prev) =>
      prev.map((t) => {
        if (t.id !== id) return t;
        const updated = { ...t, [field]: value };
        if (field === "toolName") updated.currentPlan = "";
        return updated;
      })
    );
  };

  const addTool = () => setTools((prev) => [...prev, emptyTool()]);
  const removeTool = (id) => { if (tools.length > 1) setTools((prev) => prev.filter((t) => t.id !== id)); };

  const validate = () => {
    for (const t of tools) {
      if (!t.toolName) return "Please select a tool name for all entries.";
      if (!t.currentPlan) return "Please select a plan for all tools.";
      if (t.monthlySpend === "" || isNaN(t.monthlySpend) || Number(t.monthlySpend) < 0)
        return "Please enter a valid monthly spend (0 or more) for all tools.";
    }
    return "";
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const err = validate();
    if (err) return setError(err);
    setError("");
    setLoading(true);
    try {
      const payload = {
        tools: tools.map(({ id, ...t }) => ({
          ...t,
          monthlySpend: Number(t.monthlySpend),
          seats: Number(t.seats) || 1,
          teamSize: Number(t.teamSize) || 1,
        })),
        ...(lead.email && { email: lead.email }),
        ...(lead.company && { company: lead.company }),
        ...(lead.role && { role: lead.role }),
        ...(lead.leadTeamSize && { leadTeamSize: lead.leadTeamSize }),
      };
      const { data } = await submitAudit(payload);
      navigate(`/results/${data.publicId}`, { state: data });
    } catch (err) {
      setError(err.response?.data?.error || "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const totalSpend = tools.reduce((sum, t) => sum + (Number(t.monthlySpend) || 0), 0);

  return (
    <div className="min-h-screen bg-bg">
      <Navbar />
      <div className="max-w-2xl mx-auto px-6 py-16">

        {/* Header */}
        <div className="text-center mb-12">
          <span className="inline-flex items-center gap-1.5 bg-accent/10 border border-accent/20 text-accent-light px-3 py-1 rounded-full text-xs font-bold uppercase tracking-widest mb-4">
            <Zap size={12} /> Free Audit
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight mb-3">Enter Your AI Tool Subscriptions</h1>
          <p className="text-muted text-base max-w-md mx-auto">
            Add each AI tool your team uses. We'll analyze your spending and find savings opportunities.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>

          {/* Tool entries */}
          <div className="flex flex-col gap-4">
            {tools.map((tool, idx) => (
              <div key={tool.id} className="bg-card border border-border rounded-2xl p-6">
                <div className="flex items-center justify-between mb-5">
                  <span className="text-xs font-bold uppercase tracking-widest text-accent-light">Tool {idx + 1}</span>
                  {tools.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeTool(tool.id)}
                      aria-label="Remove tool"
                      className="w-8 h-8 flex items-center justify-center border border-border rounded-lg text-muted hover:border-red hover:text-red hover:bg-red/10 transition-all"
                    >
                      <Trash2 size={15} />
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <FormField label="AI Tool" required>
                    <div className="relative">
                      <select className={selectCls} value={tool.toolName} onChange={(e) => updateTool(tool.id, "toolName", e.target.value)} required>
                        <option value="">Select tool...</option>
                        {TOOL_OPTIONS.map((t) => <option key={t} value={t}>{t}</option>)}
                      </select>
                      <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted pointer-events-none" />
                    </div>
                  </FormField>

                  <FormField label="Current Plan" required>
                    <div className="relative">
                      <select className={selectCls} value={tool.currentPlan} onChange={(e) => updateTool(tool.id, "currentPlan", e.target.value)} required disabled={!tool.toolName}>
                        <option value="">Select plan...</option>
                        {(PLAN_OPTIONS[tool.toolName] || []).map((p) => <option key={p} value={p}>{p}</option>)}
                      </select>
                      <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted pointer-events-none" />
                    </div>
                  </FormField>

                  <FormField label="Monthly Spend ($)" required>
                    <input className={inputCls} type="number" min="0" step="0.01" placeholder="e.g. 40" value={tool.monthlySpend} onChange={(e) => updateTool(tool.id, "monthlySpend", e.target.value)} required />
                  </FormField>

                  <FormField label="Number of Seats">
                    <input className={inputCls} type="number" min="1" placeholder="1" value={tool.seats} onChange={(e) => updateTool(tool.id, "seats", e.target.value)} />
                  </FormField>

                  <FormField label="Active Users on Team">
                    <input className={inputCls} type="number" min="1" placeholder="1" value={tool.teamSize} onChange={(e) => updateTool(tool.id, "teamSize", e.target.value)} />
                  </FormField>

                  <FormField label="Primary Use Case">
                    <div className="relative">
                      <select className={selectCls} value={tool.useCase} onChange={(e) => updateTool(tool.id, "useCase", e.target.value)}>
                        <option value="">Select use case...</option>
                        {USE_CASES.map((u) => <option key={u} value={u}>{u}</option>)}
                      </select>
                      <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted pointer-events-none" />
                    </div>
                  </FormField>
                </div>
              </div>
            ))}
          </div>

          {/* Add tool */}
          <button
            type="button"
            onClick={addTool}
            className="flex items-center justify-center gap-2 border border-dashed border-border-light text-muted hover:border-accent hover:text-accent-light hover:bg-accent/5 py-3.5 rounded-xl text-sm font-medium transition-all"
          >
            <Plus size={16} /> Add Another Tool
          </button>

          {/* Spend preview */}
          {totalSpend > 0 && (
            <div className="bg-card border border-border rounded-xl px-5 py-4 flex items-center gap-4 flex-wrap">
              <span className="text-sm text-muted flex-1">Total monthly spend entered</span>
              <span className="text-xl font-bold">${totalSpend.toFixed(2)}<span className="text-sm font-normal text-muted">/mo</span></span>
              <span className="text-sm text-dim">${(totalSpend * 12).toFixed(2)}/yr</span>
            </div>
          )}

          {/* Lead capture */}
          <div className="bg-card border border-border rounded-2xl p-6">
            <p className="text-sm font-semibold mb-1">Save & Share Your Report</p>
            <p className="text-xs text-muted mb-5">Optional — enter your details to receive a copy and unlock consultation opportunities.</p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <FormField label="Work Email">
                <input
                  type="email"
                  placeholder="you@company.com"
                  value={lead.email}
                  onChange={(e) => setLead((p) => ({ ...p, email: e.target.value }))}
                  className={inputCls}
                  autoComplete="email"
                />
              </FormField>

              <FormField label="Company Name">
                <input
                  type="text"
                  placeholder="Acme Inc."
                  value={lead.company}
                  onChange={(e) => setLead((p) => ({ ...p, company: e.target.value }))}
                  className={inputCls}
                  maxLength={200}
                />
              </FormField>

              <FormField label="Your Role">
                <div className="relative">
                  <select
                    className={selectCls}
                    value={lead.role}
                    onChange={(e) => setLead((p) => ({ ...p, role: e.target.value }))}
                  >
                    <option value="">Select role...</option>
                    {ROLES.map((r) => <option key={r} value={r}>{r}</option>)}
                  </select>
                  <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted pointer-events-none" />
                </div>
              </FormField>

              <FormField label="Team Size">
                <div className="relative">
                  <select
                    className={selectCls}
                    value={lead.leadTeamSize}
                    onChange={(e) => setLead((p) => ({ ...p, leadTeamSize: e.target.value }))}
                  >
                    <option value="">Select size...</option>
                    {TEAM_SIZES.map((s) => <option key={s} value={s}>{s}</option>)}
                  </select>
                  <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted pointer-events-none" />
                </div>
              </FormField>
            </div>
          </div>

          {/* Error */}
          {error && (
            <div role="alert" className="bg-red/10 border border-red/20 text-red px-4 py-3 rounded-xl text-sm">
              {error}
            </div>
          )}

          {/* Submit */}
          <button
            type="submit"
            disabled={loading}
            className="w-full flex items-center justify-center gap-2 bg-accent hover:bg-accent-light disabled:opacity-70 disabled:cursor-not-allowed text-white py-4 rounded-xl text-base font-semibold transition-all hover:-translate-y-px glow-purple"
          >
            {loading
              ? <><Loader size={16} className="animate-spin" /> Analyzing your spending...</>
              : <>Run My Audit <ArrowRight size={16} /></>
            }
          </button>

          <p className="text-center text-xs text-dim">
            Your data is never sold. Lead details are used only for audit delivery and optional consultation.
          </p>
        </form>
      </div>
    </div>
  );
}
