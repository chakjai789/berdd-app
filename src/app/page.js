"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { db } from "@/lib/db";
import {
  ArrowRight,
  TrendingUp,
  Shield,
  Users,
  Star,
  Zap,
  Globe,
  ChevronDown,
  BarChart3,
  Coins,
  CheckCircle2,
  Heart,
  Sparkles,
} from "lucide-react";

const features = [
  {
    icon: Coins,
    title: "สลาก & เบอร์มงคล",
    desc: "บันทึกหมายเลขสลาก เบอร์โทรศัพท์ และป้ายทะเบียนมงคลของคุณ พร้อมวิเคราะห์ความเชื่อและราคาตลาด",
    color: "gold",
  },
  {
    icon: BarChart3,
    title: "Market Intelligence",
    desc: "ระบบ Sentiment Index ที่วิเคราะห์แนวโน้มความเชื่อของตลาด ช่วยให้คุณตัดสินใจได้ดีขึ้น",
    color: "bull",
  },
  {
    icon: Shield,
    title: "KYC & Custody",
    desc: "ระบบ Hub Operator ที่ผ่านการตรวจสอบ KYC สำหรับการเก็บรักษาและยืนยันสินทรัพย์",
    color: "default",
  },
];

const stats = [
  { label: "สินทรัพย์ที่ registered", value: "6,400+" },
  { label: "Hub Operators", value: "12 Nodes" },
  { label: "Total Trade Volume", value: "฿ 25M+" },
  { label: "Members Active", value: "1,800+" },
];

export default function LandingPage() {
  const [mounted, setMounted] = useState(false);
  const router = useRouter();

  useEffect(() => {
    setMounted(true);

    // If user is already logged in, redirect to /profile
    let active = true;
    (async () => {
      try {
        const currentUser = await db.getCurrentUser();
        if (active && currentUser) {
          router.replace("/profile");
        }
      } catch (err) {
        console.error("Auth check failed", err);
      }
    })();
    return () => {
      active = false;
    };
  }, [router]);

  return (
    <div className="min-h-screen">
      {/* ── HERO SECTION ── */}
      <section className="relative pt-16 pb-24 px-4 overflow-hidden">
        {/* Background glow */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-gradient-to-b from-gold-primary/5 to-transparent pointer-events-none" />

        <div className="max-w-5xl mx-auto text-center relative z-10">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 bg-panel-bg border border-gold-primary/20 rounded-full px-4 py-1.5 mb-8 animate-fade-in">
            <span className="h-2 w-2 rounded-full bg-bull-primary animate-pulse" />
            <span className="text-xs font-mono text-gold-accent uppercase tracking-widest">
              Number Operating System v1.0
            </span>
          </div>

          {/* Brand name BerDD + tagline */}
          <div className="mb-6 flex items-center justify-center gap-4">
            <div className="h-16 w-16 md:h-20 md:w-20 rounded-xl bg-gradient-to-br from-gold-primary to-amber-500 flex items-center justify-center text-black font-black font-sans text-4xl md:text-5xl shadow-lg shadow-gold-primary/30">
              ฿
            </div>
            <span className="text-5xl md:text-7xl font-extrabold text-white tracking-tight">
              BerDD
            </span>
          </div>

          {/* Headline */}
          <h1 className="text-4xl md:text-6xl font-extrabold text-white leading-tight tracking-tight mb-6">
            บริหาร
            <span className="bg-gradient-to-r from-gold-primary via-amber-400 to-gold-accent bg-clip-text text-transparent">
              {" "}
              ความเชื่อ
            </span>
            <br />
            ด้วยระบบปฏิบัติการตัวเลข
          </h1>

          <p className="text-slate-400 text-lg md:text-xl max-w-2xl mx-auto mb-4 leading-relaxed">
            BerDD — The Number Operating System สำหรับบริหารจัดการสินทรัพย์เชิงความเชื่อ
          </p>
          <p className="text-slate-500 text-sm md:text-base font-mono max-w-2xl mx-auto mb-10">
            บันทึกหมายเลขสลาก เบอร์มงคล และป้ายทะเบียนของคุณ พร้อมวิเคราะห์ Sentiment
            Index และราคาตลาดแบบเรียลไทม์
          </p>

          {/* CTA */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-16">
            <Link
              href="/login"
              className="group flex items-center gap-2 bg-gold-primary hover:bg-amber-400 text-black font-bold px-8 py-3.5 rounded-lg transition-all text-base shadow-lg shadow-gold-primary/20 hover:shadow-gold-primary/40 hover:scale-105"
            >
              เริ่มต้นใช้งาน
              <ArrowRight className="h-5 w-5 group-hover:translate-x-1 transition-transform" />
            </Link>
            <Link
              href="/login"
              className="flex items-center gap-2 bg-panel-bg border border-panel-border hover:border-gold-primary/50 text-slate-300 hover:text-gold-accent px-8 py-3.5 rounded-lg transition-all text-base"
            >
              ดู Dashboard
            </Link>
          </div>

          {/* Terminal Preview */}
          <div className="relative max-w-3xl mx-auto group">
            <div className="absolute inset-0 bg-gradient-to-b from-gold-primary/10 to-transparent blur-2xl opacity-50" />
            <div className="relative bg-panel-bg border border-panel-border rounded-xl overflow-hidden shadow-2xl">
              {/* Window controls */}
              <div className="flex items-center gap-2 px-4 py-3 bg-[#03050a] border-b border-panel-border">
                <span className="h-3 w-3 rounded-full bg-red-500/80" />
                <span className="h-3 w-3 rounded-full bg-yellow-500/80" />
                <span className="h-3 w-3 rounded-full bg-green-500/80" />
                <span className="ml-3 text-xs font-mono text-slate-500">
                  berdd-app — Number Intelligence Terminal
                </span>
              </div>
              {/* Preview content */}
              <div className="p-6 space-y-3 font-mono text-sm">
                <div className="flex items-center gap-2 text-bull-primary">
                  <span className="h-2 w-2 rounded-full bg-bull-primary animate-ping" />
                  <span className="text-xs uppercase tracking-widest">Live Market Data</span>
                </div>
                <div className="flex gap-6 text-xs">
                  <div>
                    <span className="text-slate-500">999999</span>
                    <span className="text-slate-300 ml-3">฿50,000</span>
                    <span className="text-bull-primary ml-2">▲ 92%</span>
                  </div>
                  <div>
                    <span className="text-slate-500">0988888888</span>
                    <span className="text-slate-300 ml-3">฿1,250,000</span>
                    <span className="text-bull-primary ml-2">▲ 98%</span>
                  </div>
                </div>
                <div className="mt-4 p-3 bg-[#03050a] border border-panel-border rounded text-xs text-slate-400">
                  SYSTEM READY — LOCAL_MOCK_FALLBACK ACTIVE
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Scroll indicator */}
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-1 animate-bounce">
          <span className="text-slate-600 text-xs font-mono">Scroll</span>
          <ChevronDown className="h-4 w-4 text-slate-600" />
        </div>
      </section>

      {/* ── STATS BAR ── */}
      <section className="border-y border-panel-border bg-panel-header py-8 px-4">
        <div className="max-w-5xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-8">
          {stats.map((stat) => (
            <div key={stat.label} className="text-center">
              <div className="text-2xl md:text-3xl font-extrabold text-gold-accent font-sans">
                {stat.value}
              </div>
              <div className="text-slate-500 text-xs mt-1 font-mono uppercase tracking-wider">
                {stat.label}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ── FEATURES ── */}
      <section className="py-20 px-4">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-14">
            <h2 className="text-3xl md:text-4xl font-extrabold text-white mb-4">
              ระบบที่ครอบคลุมทุกความต้องการ
            </h2>
            <p className="text-slate-400 text-lg max-w-xl mx-auto">
              ตั้งแต่การบันทึกหมายเลขส่วนตัว ไปจนถึงการวิเคราะห์ตลาดระดับ Fintech
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {features.map((f) => {
              const Icon = f.icon;
              return (
                <div
                  key={f.title}
                  className={`bg-panel-bg border border-panel-border rounded-xl p-6 hover:border-gold-primary/30 transition-all group ${
                    f.color === "gold" ? "hover:shadow-lg hover:shadow-gold-primary/5" : ""
                  }`}
                >
                  <div
                    className={`h-12 w-12 rounded-lg flex items-center justify-center mb-4 ${
                      f.color === "gold"
                        ? "bg-gold-primary/10 text-gold-accent"
                        : f.color === "bull"
                        ? "bg-bull-primary/10 text-bull-primary"
                        : "bg-panel-border/50 text-slate-400"
                    }`}
                  >
                    <Icon className="h-6 w-6" />
                  </div>
                  <h3 className="text-lg font-bold text-white mb-2">{f.title}</h3>
                  <p className="text-slate-400 text-sm leading-relaxed">{f.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ── CTA BANNER ── */}
      <section className="py-16 px-4 border-t border-panel-border">
        <div className="max-w-4xl mx-auto bg-gradient-to-r from-gold-primary/10 via-panel-bg to-bull-primary/10 border border-panel-border rounded-2xl p-10 text-center">
          <Sparkles className="h-10 w-10 text-gold-accent mx-auto mb-4" />
          <h2 className="text-2xl md:text-3xl font-extrabold text-white mb-4">
            พร้อมเริ่มต้นแล้วหรือยัง?
          </h2>
          <p className="text-slate-400 mb-8 max-w-lg mx-auto">
            ร่วมเป็นส่วนหนึ่งของ BerDD Number Intelligence Terminal บริหารจัดการความเชื่อของคุณอย่างเป็นระบบ
          </p>
          <Link
            href="/login"
            className="inline-flex items-center gap-2 bg-gold-primary hover:bg-amber-400 text-black font-bold px-8 py-3.5 rounded-lg transition-all shadow-lg shadow-gold-primary/20 hover:scale-105"
          >
            เริ่มต้นใช้งาน
            <ArrowRight className="h-5 w-5" />
          </Link>
        </div>
      </section>
    </div>
  );
}
