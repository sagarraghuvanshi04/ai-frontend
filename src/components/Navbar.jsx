import { Link } from "react-router-dom";
import { Zap } from "lucide-react";

export default function Navbar() {
  return (
    <nav className="sticky top-0 z-50 bg-bg/85 backdrop-blur-md border-b border-border">
      <div className="max-w-5xl mx-auto px-6 flex items-center justify-between h-16">
        <Link to="/" className="flex items-center gap-2 text-lg font-bold text-[#f0f0f8]">
          <Zap size={20} className="text-accent" />
          <span>AuditAI</span>
        </Link>
        <Link
          to="/audit"
          className="bg-accent hover:bg-accent-light text-white px-5 py-2 rounded-xl text-sm font-semibold transition-all hover:-translate-y-px glow-purple"
        >
          Start Free Audit
        </Link>
      </div>
    </nav>
  );
}
