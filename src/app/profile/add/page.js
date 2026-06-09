"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { db } from "@/lib/db";
import {
  ArrowLeft,
  Save,
  Hash,
  Smartphone,
  Car,
  User,
  StickyNote,
  Coins,
  AlertCircle,
  Loader2,
} from "lucide-react";

const TYPE_OPTIONS = [
  { value: "lottery", label: "สลาก", icon: Hash, desc: "เลขสลากกินแบ่ง / หวย" },
  { value: "phone", label: "เบอร์โทร", icon: Smartphone, desc: "เบอร์มือถือ / เบอร์มงคล" },
  { value: "plate", label: "ทะเบียน", icon: Car, desc: "ป้ายทะเบียนรถ" },
];

export default function AddNumberPage() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [authChecked, setAuthChecked] = useState(false);

  const [type, setType] = useState("phone");
  const [serial, setSerial] = useState("");
  const [name, setName] = useState("");
  const [notes, setNotes] = useState("");
  const [price, setPrice] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  // Auth gate
  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const currentUser = await db.getCurrentUser();
        if (!active) return;
        if (!currentUser) {
          router.replace("/login");
          return;
        }
        setUser(currentUser);
      } catch (err) {
        if (active) router.replace("/login");
      } finally {
        if (active) setAuthChecked(true);
      }
    })();
    return () => {
      active = false;
    };
  }, [router]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!serial.trim()) {
      setError("กรุณากรอกหมายเลข (Serial)");
      return;
    }

    const priceNum = parseFloat(price);
    if (price !== "" && (isNaN(priceNum) || priceNum < 0)) {
      setError("ราคาต้องเป็นตัวเลขที่ไม่ติดลบ");
      return;
    }

    setSubmitting(true);
    try {
      await db.addMemberNumber(user.id, {
        type,
        serial: serial.trim(),
        name: name.trim(),
        notes: notes.trim(),
        price: priceNum || 0,
      });
      router.push("/profile");
    } catch (err) {
      setError(err?.message || "เพิ่มหมายเลขไม่สำเร็จ");
      setSubmitting(false);
    }
  };

  if (!authChecked) {
    return (
      <div className="min-h-[calc(100vh-180px)] flex items-center justify-center">
        <Loader2 className="h-8 w-8 text-gold-accent animate-spin" />
      </div>
    );
  }

  if (!user) return null;

  return (
    <div className="py-6 max-w-2xl mx-auto">
      {/* Back link */}
      <Link
        href="/profile"
        className="inline-flex items-center gap-2 text-slate-400 hover:text-gold-accent text-sm mb-4 transition-colors"
      >
        <ArrowLeft className="h-4 w-4" />
        <span>กลับไปหน้า Profile</span>
      </Link>

      {/* Card */}
      <div className="bg-panel-bg border border-panel-border rounded-2xl p-6 md:p-8 shadow-2xl">
        <div className="mb-6">
          <div className="text-xs font-mono text-gold-accent uppercase tracking-widest mb-1">
            New Record
          </div>
          <h1 className="text-2xl md:text-3xl font-extrabold text-white">
            เพิ่มหมายเลขใหม่
          </h1>
          <p className="text-slate-400 text-sm mt-1">
            บันทึกหมายเลขสลาก เบอร์โทร หรือทะเบียนเข้า Collection ของคุณ
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Type selector */}
          <div>
            <label className="block text-xs font-mono text-slate-400 uppercase tracking-wider mb-2">
              ประเภท
            </label>
            <div className="grid grid-cols-3 gap-2">
              {TYPE_OPTIONS.map((opt) => {
                const Icon = opt.icon;
                const isActive = type === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setType(opt.value)}
                    className={`flex flex-col items-center gap-1.5 p-3 rounded-lg border transition-all ${
                      isActive
                        ? "bg-gold-primary/10 border-gold-primary/60 text-gold-accent"
                        : "bg-[#03050a] border-panel-border text-slate-400 hover:border-gold-primary/30 hover:text-slate-200"
                    }`}
                  >
                    <Icon className="h-5 w-5" />
                    <span className="text-sm font-bold">{opt.label}</span>
                    <span className="text-[10px] font-mono opacity-70">{opt.desc}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Serial */}
          <div>
            <label htmlFor="serial" className="block text-xs font-mono text-slate-400 uppercase tracking-wider mb-2">
              หมายเลข (Serial) <span className="text-bear-primary">*</span>
            </label>
            <div className="relative">
              <Hash className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
              <input
                id="serial"
                type="text"
                required
                value={serial}
                onChange={(e) => setSerial(e.target.value)}
                placeholder={
                  type === "lottery"
                    ? "เช่น 123456"
                    : type === "phone"
                    ? "เช่น 0812345678"
                    : "เช่น 3กก 9999"
                }
                className="w-full bg-[#03050a] border border-panel-border focus:border-gold-primary/60 focus:outline-none rounded-lg pl-10 pr-3 py-2.5 text-sm text-white placeholder:text-slate-600 transition-colors font-mono"
              />
            </div>
          </div>

          {/* Name */}
          <div>
            <label htmlFor="name" className="block text-xs font-mono text-slate-400 uppercase tracking-wider mb-2">
              ชื่อเรียก (ไม่บังคับ)
            </label>
            <div className="relative">
              <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
              <input
                id="name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="เช่น เลขคู่โชคของพี่"
                className="w-full bg-[#03050a] border border-panel-border focus:border-gold-primary/60 focus:outline-none rounded-lg pl-10 pr-3 py-2.5 text-sm text-white placeholder:text-slate-600 transition-colors"
              />
            </div>
          </div>

          {/* Notes */}
          <div>
            <label htmlFor="notes" className="block text-xs font-mono text-slate-400 uppercase tracking-wider mb-2">
              บันทึกช่วยจำ (ไม่บังคับ)
            </label>
            <div className="relative">
              <StickyNote className="absolute left-3 top-3 h-4 w-4 text-slate-500" />
              <textarea
                id="notes"
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="เช่น ซินแสแนะนำ, ที่มาของเลข, ความเชื่อ..."
                className="w-full bg-[#03050a] border border-panel-border focus:border-gold-primary/60 focus:outline-none rounded-lg pl-10 pr-3 py-2.5 text-sm text-white placeholder:text-slate-600 transition-colors resize-none"
              />
            </div>
          </div>

          {/* Price */}
          <div>
            <label htmlFor="price" className="block text-xs font-mono text-slate-400 uppercase tracking-wider mb-2">
              ราคาโดยประมาณ (บาท)
            </label>
            <div className="relative">
              <Coins className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
              <input
                id="price"
                type="number"
                min="0"
                step="any"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                placeholder="0"
                className="w-full bg-[#03050a] border border-panel-border focus:border-gold-primary/60 focus:outline-none rounded-lg pl-10 pr-3 py-2.5 text-sm text-white placeholder:text-slate-600 transition-colors font-mono"
              />
            </div>
          </div>

          {/* Error */}
          {error && (
            <div className="flex items-start gap-2 bg-bear-primary/10 border border-bear-primary/30 text-bear-primary rounded-lg px-3 py-2.5 text-sm">
              <AlertCircle className="h-4 w-4 mt-0.5 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Actions */}
          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            <button
              type="submit"
              disabled={submitting}
              className="flex-1 flex items-center justify-center gap-2 bg-gold-primary hover:bg-amber-400 disabled:opacity-50 disabled:cursor-not-allowed text-black font-bold px-6 py-3 rounded-lg transition-all shadow-lg shadow-gold-primary/20 hover:shadow-gold-primary/40"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>กำลังบันทึก...</span>
                </>
              ) : (
                <>
                  <Save className="h-4 w-4" />
                  <span>บันทึก</span>
                </>
              )}
            </button>
            <Link
              href="/profile"
              className="flex-1 sm:flex-initial flex items-center justify-center gap-2 bg-panel-header border border-panel-border hover:border-panel-border/80 text-slate-300 font-medium px-6 py-3 rounded-lg transition-all"
            >
              ยกเลิก
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
}
