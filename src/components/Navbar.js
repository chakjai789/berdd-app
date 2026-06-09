"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { db } from "@/lib/db";
import { Activity, ShieldCheck, ShoppingCart, TrendingUp, Cpu, Menu, X } from "lucide-react";

export default function Navbar() {
  const pathname = usePathname();
  const [tickerAssets, setTickerAssets] = useState([]);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [stats, setStats] = useState({ totalValuation: 0, activeCount: 0 });

  useEffect(() => {
    async function loadNavbarData() {
      try {
        const assets = await db.getAssets();
        setTickerAssets(assets);
        
        // Calculate totals
        const active = assets.filter(a => a.status !== 'sold');
        const sum = active.reduce((acc, curr) => acc + curr.price, 0);
        setStats({
          totalValuation: sum,
          activeCount: active.length
        });
      } catch (err) {
        console.error("Failed to load navbar data", err);
      }
    }
    loadNavbarData();
    
    // Refresh stats every 10s to reflect voting/new registrations
    const interval = setInterval(loadNavbarData, 10000);
    return () => clearInterval(interval);
  }, [pathname]);

  const navLinks = [
    { href: "/", label: "Dashboard", icon: Activity },
    { href: "/hub", label: "Hub Operator", icon: ShieldCheck },
    { href: "/marketplace", label: "Marketplace", icon: ShoppingCart },
  ];

  return (
    <header className="w-full border-b border-panel-border bg-panel-header z-50 sticky top-0 font-mono">
      {/* 1. Ticker Header */}
      <div className="w-full bg-[#03050a] border-b border-panel-border/50 py-1.5 overflow-hidden text-xs flex items-center">
        <div className="bg-gold-primary text-black font-bold px-3 py-0.5 z-10 text-[10px] uppercase tracking-wider flex items-center gap-1 flex-shrink-0 select-none">
          <TrendingUp className="h-3 w-3" /> Live Ticker
        </div>
        <div className="relative w-full overflow-hidden flex items-center h-5">
          <div className="animate-ticker flex gap-8 items-center pl-4">
            {tickerAssets.concat(tickerAssets).map((asset, index) => (
              <Link
                key={`${asset.id}-${index}`}
                href={`/asset/${asset.id}`}
                className="flex items-center gap-2 hover:text-gold-accent transition-colors shrink-0"
              >
                <span className="text-slate-400 font-semibold">{asset.serial}</span>
                <span className="text-slate-500">({asset.type === 'lottery' ? 'สลาก' : asset.type === 'phone' ? 'เบอร์' : 'ทะเบียน'})</span>
                <span className="text-slate-200">฿{asset.price.toLocaleString()}</span>
                <span className={`flex items-center text-[10px] ${asset.sentiment_score >= 80 ? 'text-bull-primary' : asset.sentiment_score >= 50 ? 'text-slate-300' : 'text-bear-primary'}`}>
                  {asset.sentiment_score >= 80 ? '▲' : asset.sentiment_score >= 50 ? '▶' : '▼'} {asset.sentiment_score}%
                </span>
              </Link>
            ))}
          </div>
        </div>
      </div>

      {/* 2. Navigation bar */}
      <div className="max-w-7xl mx-auto px-4 md:px-6 h-16 flex items-center justify-between">
        <div className="flex items-center gap-6">
          <Link href="/" className="flex items-center gap-2 group">
            <div className="h-9 w-9 rounded-md bg-gradient-to-br from-gold-primary to-amber-500 flex items-center justify-center text-black font-black font-sans text-xl group-hover:scale-105 transition-transform">
              ฿
            </div>
            <div className="flex flex-col">
              <span className="font-sans font-bold tracking-tight text-lg text-white leading-none">BerDD</span>
              <span className="text-[10px] text-gold-accent uppercase tracking-widest leading-none mt-1">Number OS</span>
            </div>
          </Link>

          {/* Desktop links */}
          <nav className="hidden md:flex items-center gap-1 pl-6 border-l border-panel-border/60">
            {navLinks.map((link) => {
              const Icon = link.icon;
              const isActive = pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`flex items-center gap-2 px-4 py-2 rounded-md text-sm transition-all ${
                    isActive
                      ? "bg-panel-bg text-gold-accent border-b-2 border-gold-primary font-medium"
                      : "text-slate-400 hover:text-slate-200 hover:bg-panel-bg/40"
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span>{link.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Global Market Stats */}
        <div className="hidden lg:flex items-center gap-6 text-xs border-r border-panel-border/60 pr-6 mr-6">
          <div className="flex flex-col items-end">
            <span className="text-slate-500 uppercase text-[9px] tracking-wider">Active Assets</span>
            <span className="text-white font-semibold font-sans">{stats.activeCount} Units</span>
          </div>
          <div className="flex flex-col items-end">
            <span className="text-slate-500 uppercase text-[9px] tracking-wider">Total Custody Value</span>
            <span className="text-gold-accent font-semibold font-sans">฿{stats.totalValuation.toLocaleString()}</span>
          </div>
        </div>

        {/* Mobile menu toggle */}
        <div className="md:hidden">
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2 text-slate-400 hover:text-white"
            aria-label="Toggle Menu"
          >
            {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </div>

      {/* Mobile menu drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-panel-header border-b border-panel-border px-4 py-4 space-y-3">
          {navLinks.map((link) => {
            const Icon = link.icon;
            const isActive = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className={`flex items-center gap-3 px-4 py-3 rounded-md text-sm transition-all ${
                  isActive
                    ? "bg-panel-bg text-gold-accent font-medium"
                    : "text-slate-400 hover:text-slate-200"
                }`}
              >
                <Icon className="h-5 w-5" />
                <span>{link.label}</span>
              </Link>
            );
          })}
          
          <div className="border-t border-panel-border/60 pt-4 flex justify-between text-xs px-4">
            <div className="flex flex-col">
              <span className="text-slate-500 uppercase text-[9px] tracking-wider">Active Assets</span>
              <span className="text-white font-semibold font-sans">{stats.activeCount} Units</span>
            </div>
            <div className="flex flex-col items-end">
              <span className="text-slate-500 uppercase text-[9px] tracking-wider">Custody Value</span>
              <span className="text-gold-accent font-semibold font-sans">฿{stats.totalValuation.toLocaleString()}</span>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
