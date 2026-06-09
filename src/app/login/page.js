"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { db } from "@/lib/db";
import { Mail, Lock, LogIn, ArrowRight, AlertCircle, Loader2 } from "lucide-react";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  // If already logged in, redirect to /profile
  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const currentUser = await db.getCurrentUser();
        if (active && currentUser) {
          router.replace("/profile");
        }
      } catch (err) {
        // ignore — stay on login
      }
    })();
    return () => {
      active = false;
    };
  }, [router]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!email || !password) {
      setError("กรุณากรอก Email และ Password");
      return;
    }

    setSubmitting(true);
    try {
      await db.signIn(email.trim(), password);
      router.push("/profile");
    } catch (err) {
      setError(err?.message || "เข้าสู่ระบบไม่สำเร็จ");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-180px)] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
        {/* Brand mark */}
        <div className="flex items-center justify-center gap-3 mb-8">
          <div className="h-12 w-12 rounded-lg bg-gradient-to-br from-gold-primary to-amber-500 flex items-center justify-center text-black font-black font-sans text-2xl shadow-lg shadow-gold-primary/20">
            ฿
          </div>
          <div className="flex flex-col">
            <span className="font-sans font-bold tracking-tight text-2xl text-white leading-none">BerDD</span>
            <span className="text-[10px] text-gold-accent uppercase tracking-widest leading-none mt-1">Number OS</span>
          </div>
        </div>

        {/* Card */}
        <div className="bg-panel-bg border border-panel-border rounded-2xl p-8 shadow-2xl">
          <div className="mb-6">
            <h1 className="text-2xl font-extrabold text-white mb-2">
              เข้าสู่ระบบ
            </h1>
            <p className="text-slate-400 text-sm">
              ยินดีต้อนรับกลับสู่ BerDD Terminal
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Email */}
            <div>
              <label htmlFor="email" className="block text-xs font-mono text-slate-400 uppercase tracking-wider mb-2">
                Email
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
                <input
                  id="email"
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full bg-[#03050a] border border-panel-border focus:border-gold-primary/60 focus:outline-none rounded-lg pl-10 pr-3 py-2.5 text-sm text-white placeholder:text-slate-600 transition-colors"
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <label htmlFor="password" className="block text-xs font-mono text-slate-400 uppercase tracking-wider mb-2">
                Password
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
                <input
                  id="password"
                  type="password"
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full bg-[#03050a] border border-panel-border focus:border-gold-primary/60 focus:outline-none rounded-lg pl-10 pr-3 py-2.5 text-sm text-white placeholder:text-slate-600 transition-colors"
                />
              </div>
            </div>

            {/* Error message */}
            {error && (
              <div className="flex items-start gap-2 bg-bear-primary/10 border border-bear-primary/30 text-bear-primary rounded-lg px-3 py-2.5 text-sm">
                <AlertCircle className="h-4 w-4 mt-0.5 flex-shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {/* Submit */}
            <button
              type="submit"
              disabled={submitting}
              className="w-full flex items-center justify-center gap-2 bg-gold-primary hover:bg-amber-400 disabled:opacity-50 disabled:cursor-not-allowed text-black font-bold px-6 py-3 rounded-lg transition-all shadow-lg shadow-gold-primary/20 hover:shadow-gold-primary/40"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>กำลังเข้าสู่ระบบ...</span>
                </>
              ) : (
                <>
                  <LogIn className="h-4 w-4" />
                  <span>เข้าสู่ระบบ</span>
                </>
              )}
            </button>
          </form>

          {/* Footer link */}
          <div className="mt-6 pt-6 border-t border-panel-border/60 text-center">
            <p className="text-slate-400 text-sm">
              ยังไม่มีบัญชี?{" "}
              <Link
                href="/signup"
                className="inline-flex items-center gap-1 text-gold-accent hover:text-gold-primary font-medium transition-colors"
              >
                สมัครสมาชิก
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </p>
          </div>
        </div>

        {/* Subtle footer text */}
        <p className="text-center text-slate-600 text-xs font-mono mt-6">
          SECURE TERMINAL — LOCAL_MOCK_FALLBACK ACTIVE
        </p>
      </div>
    </div>
  );
}
