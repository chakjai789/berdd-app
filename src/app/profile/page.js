"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { db } from "@/lib/db";
import {
  User,
  Mail,
  Plus,
  Coins,
  Smartphone,
  Car,
  StickyNote,
  Hash,
  Trash2,
  LogOut,
  Loader2,
  AlertCircle,
  Sparkles,
} from "lucide-react";

const TYPE_META = {
  lottery: { label: "สลาก", icon: Hash, color: "gold" },
  phone: { label: "เบอร์โทร", icon: Smartphone, color: "bull" },
  plate: { label: "ทะเบียน", icon: Car, color: "default" },
};

export default function ProfilePage() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [numbers, setNumbers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState(null);

  // Auth gate + initial load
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
        const list = await db.getMemberNumbers(currentUser.id);
        if (active) setNumbers(list || []);
      } catch (err) {
        console.error("Profile load failed", err);
        if (active) router.replace("/login");
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [router]);

  const handleDelete = async (id) => {
    if (!window.confirm("ลบหมายเลขที่บันทึกไว้นี้?")) return;
    setDeletingId(id);
    try {
      await db.deleteMemberNumber(id);
      setNumbers((prev) => prev.filter((n) => n.id !== id));
    } catch (err) {
      console.error("Delete failed", err);
      alert("ลบไม่สำเร็จ");
    } finally {
      setDeletingId(null);
    }
  };

  const handleLogout = async () => {
    try {
      await db.signOut();
      router.push("/");
    } catch (err) {
      console.error("Logout failed", err);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[calc(100vh-180px)] flex items-center justify-center">
        <Loader2 className="h-8 w-8 text-gold-accent animate-spin" />
      </div>
    );
  }

  if (!user) return null;

  const totalValue = numbers.reduce((acc, n) => acc + (Number(n.price) || 0), 0);

  return (
    <div className="py-6 space-y-6">
      {/* ── Header card: user info ── */}
      <section className="bg-panel-bg border border-panel-border rounded-2xl p-6 md:p-8 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-[300px] h-[300px] bg-gradient-to-bl from-gold-primary/5 to-transparent pointer-events-none" />

        <div className="relative flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="h-16 w-16 rounded-full bg-gradient-to-br from-gold-primary to-amber-500 flex items-center justify-center text-black font-black font-sans text-2xl shadow-lg shadow-gold-primary/20">
              {user.display_name?.charAt(0)?.toUpperCase() || user.email?.charAt(0)?.toUpperCase() || "U"}
            </div>
            <div>
              <div className="text-xs font-mono text-gold-accent uppercase tracking-widest mb-1">
                Member Profile
              </div>
              <h1 className="text-2xl md:text-3xl font-extrabold text-white">
                {user.display_name || "Member"}
              </h1>
              <div className="flex items-center gap-1.5 text-slate-400 text-sm mt-1">
                <Mail className="h-3.5 w-3.5" />
                <span className="font-mono">{user.email}</span>
              </div>
            </div>
          </div>

          <button
            onClick={handleLogout}
            className="flex items-center gap-2 bg-panel-header border border-panel-border hover:border-bear-primary/50 hover:text-bear-primary text-slate-300 px-4 py-2 rounded-lg transition-all text-sm self-start md:self-auto"
          >
            <LogOut className="h-4 w-4" />
            <span>Logout</span>
          </button>
        </div>
      </section>

      {/* ── Stats summary ── */}
      <section className="grid grid-cols-2 md:grid-cols-3 gap-4">
        <div className="bg-panel-bg border border-panel-border rounded-xl p-5">
          <div className="text-[10px] font-mono text-slate-500 uppercase tracking-widest mb-2">
            Saved Numbers
          </div>
          <div className="text-2xl md:text-3xl font-extrabold text-gold-accent font-sans">
            {numbers.length}
          </div>
          <div className="text-xs text-slate-500 mt-1 font-mono">รายการ</div>
        </div>
        <div className="bg-panel-bg border border-panel-border rounded-xl p-5">
          <div className="text-[10px] font-mono text-slate-500 uppercase tracking-widest mb-2">
            Total Custody Value
          </div>
          <div className="text-2xl md:text-3xl font-extrabold text-bull-primary font-sans">
            ฿{totalValue.toLocaleString()}
          </div>
          <div className="text-xs text-slate-500 mt-1 font-mono">มูลค่ารวม</div>
        </div>
        <div className="bg-panel-bg border border-panel-border rounded-xl p-5 col-span-2 md:col-span-1">
          <div className="text-[10px] font-mono text-slate-500 uppercase tracking-widest mb-2">
            Account Status
          </div>
          <div className="text-2xl md:text-3xl font-extrabold text-white font-sans flex items-center gap-2">
            <span className="h-3 w-3 rounded-full bg-bull-primary animate-pulse" />
            Active
          </div>
          <div className="text-xs text-slate-500 mt-1 font-mono">Verified Member</div>
        </div>
      </section>

      {/* ── Saved numbers section ── */}
      <section className="bg-panel-bg border border-panel-border rounded-2xl p-6 md:p-8">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-6">
          <div>
            <div className="text-xs font-mono text-gold-accent uppercase tracking-widest mb-1">
              My Collection
            </div>
            <h2 className="text-xl md:text-2xl font-extrabold text-white">
              หมายเลขที่บันทึกไว้
            </h2>
          </div>
          <Link
            href="/profile/add"
            className="inline-flex items-center gap-2 bg-gold-primary hover:bg-amber-400 text-black font-bold px-4 py-2.5 rounded-lg transition-all shadow-lg shadow-gold-primary/20 hover:shadow-gold-primary/40 self-start sm:self-auto"
          >
            <Plus className="h-4 w-4" />
            <span>เพิ่มหมายเลข</span>
          </Link>
        </div>

        {numbers.length === 0 ? (
          <div className="border border-dashed border-panel-border rounded-xl p-10 text-center">
            <Sparkles className="h-10 w-10 text-gold-accent mx-auto mb-3 opacity-50" />
            <h3 className="text-lg font-bold text-white mb-1">ยังไม่มีหมายเลขที่บันทึกไว้</h3>
            <p className="text-slate-400 text-sm mb-5">
              เริ่มต้นบันทึกเลขสลาก เบอร์โทร หรือทะเบียนที่คุณสนใจ
            </p>
            <Link
              href="/profile/add"
              className="inline-flex items-center gap-2 bg-gold-primary hover:bg-amber-400 text-black font-bold px-5 py-2.5 rounded-lg transition-all"
            >
              <Plus className="h-4 w-4" />
              <span>เพิ่มหมายเลขแรกของคุณ</span>
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {numbers.map((n) => {
              const meta = TYPE_META[n.type] || TYPE_META.phone;
              const Icon = meta.icon;
              return (
                <div
                  key={n.id}
                  className="bg-[#03050a] border border-panel-border rounded-xl p-5 hover:border-gold-primary/30 transition-all group"
                >
                  <div className="flex items-start justify-between gap-3 mb-3">
                    <div className="flex items-center gap-2">
                      <div
                        className={`h-9 w-9 rounded-lg flex items-center justify-center ${
                          meta.color === "gold"
                            ? "bg-gold-primary/10 text-gold-accent"
                            : meta.color === "bull"
                            ? "bg-bull-primary/10 text-bull-primary"
                            : "bg-panel-border/50 text-slate-400"
                        }`}
                      >
                        <Icon className="h-4 w-4" />
                      </div>
                      <div>
                        <div className="text-[10px] font-mono text-slate-500 uppercase tracking-widest">
                          {meta.label}
                        </div>
                        <div className="text-base font-extrabold text-white font-mono tracking-wide">
                          {n.serial}
                        </div>
                      </div>
                    </div>
                    <button
                      onClick={() => handleDelete(n.id)}
                      disabled={deletingId === n.id}
                      className="p-1.5 text-slate-500 hover:text-bear-primary hover:bg-bear-primary/10 rounded transition-all disabled:opacity-50"
                      aria-label="Delete"
                    >
                      {deletingId === n.id ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <Trash2 className="h-4 w-4" />
                      )}
                    </button>
                  </div>

                  {n.name && (
                    <div className="flex items-start gap-2 mb-2 text-sm">
                      <User className="h-3.5 w-3.5 text-slate-500 mt-0.5 flex-shrink-0" />
                      <span className="text-slate-300">{n.name}</span>
                    </div>
                  )}

                  {n.notes && (
                    <div className="flex items-start gap-2 mb-3 text-sm">
                      <StickyNote className="h-3.5 w-3.5 text-slate-500 mt-0.5 flex-shrink-0" />
                      <span className="text-slate-400 leading-relaxed">{n.notes}</span>
                    </div>
                  )}

                  <div className="pt-3 mt-3 border-t border-panel-border/60 flex items-center justify-between">
                    <div className="text-[10px] font-mono text-slate-500 uppercase tracking-widest">
                      Est. Value
                    </div>
                    <div className="text-base font-extrabold text-gold-accent font-sans">
                      ฿{Number(n.price || 0).toLocaleString()}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
