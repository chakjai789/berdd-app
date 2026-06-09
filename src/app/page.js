"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { db } from "@/lib/db";
import MetricCard from "@/components/MetricCard";
import { 
  Flame, 
  Coins, 
  Heart, 
  ShieldCheck, 
  Eye, 
  ArrowRight, 
  FileText,
  BadgeAlert,
  Search,
  Filter
} from "lucide-react";

export default function DashboardPage() {
  const [assets, setAssets] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [filterType, setFilterType] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);

  // Global calculations
  const [totals, setTotals] = useState({
    totalValue: 0,
    avgSentiment: 50,
    totalTx: 0,
    totalTxVolume: 0
  });

  useEffect(() => {
    async function loadData() {
      try {
        setLoading(true);
        const allAssets = await db.getAssets();
        const allTxs = await db.getTransactions();
        
        setAssets(allAssets);
        setTransactions(allTxs);

        // Calculations
        const activeAssets = allAssets.filter(a => a.status !== 'sold');
        const totalVal = activeAssets.reduce((acc, curr) => acc + curr.price, 0);
        const avgSenti = allAssets.length > 0 
          ? allAssets.reduce((acc, curr) => acc + parseFloat(curr.sentiment_score), 0) / allAssets.length 
          : 50;
        
        const txVol = allTxs.reduce((acc, curr) => acc + curr.price, 0);

        setTotals({
          totalValue: totalVal,
          avgSentiment: Math.round(avgSenti * 10) / 10,
          totalTx: allTxs.length,
          totalTxVolume: txVol
        });
      } catch (err) {
        console.error("Failed to load dashboard data", err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  // Filter & Search Logic
  const filteredAssets = assets.filter(asset => {
    const matchesType = filterType === "all" || asset.type === filterType;
    const matchesSearch = asset.serial.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          asset.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesType && matchesSearch;
  });

  const getAssetTypeLabel = (type) => {
    switch (type) {
      case 'lottery': return 'สลากกินแบ่ง';
      case 'phone': return 'เบอร์มงคล';
      case 'plate': return 'ทะเบียนรถ';
      default: return 'สินทรัพย์';
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'in_custody':
        return <span className="bg-gold-dark/40 text-gold-accent px-2.5 py-0.5 rounded text-[10px] uppercase font-bold border border-gold-primary/30">In Custody</span>;
      case 'verified':
        return <span className="bg-bull-dark/40 text-bull-primary px-2.5 py-0.5 rounded text-[10px] uppercase font-bold border border-bull-primary/30">Verified</span>;
      case 'sold':
        return <span className="bg-slate-800 text-slate-400 px-2.5 py-0.5 rounded text-[10px] uppercase font-bold border border-slate-700">Sold</span>;
      default:
        return <span className="bg-bear-dark/40 text-bear-primary px-2.5 py-0.5 rounded text-[10px] uppercase font-bold border border-bear-primary/30">Pending</span>;
    }
  };

  return (
    <div className="space-y-6">
      {/* 1. Terminal Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 pb-4 border-b border-panel-border/50">
        <div>
          <h1 className="text-2xl md:text-3xl font-extrabold font-sans text-white tracking-tight uppercase flex items-center gap-2">
            <span className="h-3.5 w-3.5 bg-gradient-to-br from-gold-primary to-amber-500 rounded-sm"></span>
            Number Intelligence Terminal
          </h1>
          <p className="text-slate-400 text-sm mt-1">ระบบวิเคราะห์ข้อมูล และค้นหาราคาเหมาะสมสำหรับสินทรัพย์ความเชื่อดิจิทัล</p>
        </div>
        <div className="flex items-center gap-2 font-mono text-xs bg-panel-bg border border-panel-border px-3 py-1.5 rounded">
          <span className="h-2 w-2 rounded-full bg-bull-primary animate-ping"></span>
          <span className="text-slate-400">MARKET DATA STATUS:</span>
          <span className="text-bull-primary font-bold">LIVE (ONLINE)</span>
        </div>
      </div>

      {/* 2. Metric Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard
          title="Total Assets Under Custody"
          value={`฿${totals.totalValue.toLocaleString()}`}
          subValue={`${assets.filter(a => a.status === 'in_custody').length} verified vaults`}
          trend="up"
          trendText="+12.4% MoM"
          icon={Coins}
          variant="gold"
        />
        <MetricCard
          title="Market Sentiment Score"
          value={`${totals.avgSentiment} / 100`}
          subValue="Consensus: Strongly Bullish"
          trend="up"
          trendText="▲ High Demand"
          icon={Flame}
          variant="bull"
        />
        <MetricCard
          title="Total Trade Volume"
          value={`฿${totals.totalTxVolume.toLocaleString()}`}
          subValue={`Executed through ${totals.totalTx} deals`}
          trend="up"
          trendText="+45.2% (24h)"
          icon={Heart}
          variant="default"
        />
        <MetricCard
          title="Consensus Operator Hubs"
          value="5 Nodes Active"
          subValue="KYC/Custody nodes active"
          trend="neutral"
          trendText="Perfect Sync"
          icon={ShieldCheck}
          variant="default"
        />
      </div>

      {/* 3. Main Dashboard Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left 2 Columns: Assets List */}
        <div className="lg:col-span-2 space-y-4">
          <div className="bg-panel-bg border border-panel-border rounded-lg p-5">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-5">
              <div>
                <h2 className="text-base font-bold uppercase tracking-wider text-slate-200">Belief Assets Registry</h2>
                <p className="text-[11px] text-slate-500 font-mono mt-0.5">Verified assets awaiting trading matchmaking</p>
              </div>
              
              {/* Filter controls */}
              <div className="flex flex-wrap items-center gap-2">
                {["all", "lottery", "phone", "plate"].map((t) => (
                  <button
                    key={t}
                    onClick={() => setFilterType(t)}
                    className={`px-3 py-1 text-xs rounded font-mono border transition-all ${
                      filterType === t 
                        ? "bg-gold-primary text-black border-gold-primary font-bold" 
                        : "text-slate-400 border-panel-border bg-panel-header hover:text-slate-200"
                    }`}
                  >
                    {t === 'all' ? 'ทั้งหมด' : getAssetTypeLabel(t)}
                  </button>
                ))}
              </div>
            </div>

            {/* Search Input */}
            <div className="relative mb-4">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-slate-500">
                <Search className="h-4 w-4" />
              </span>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="ค้นหาตามตัวเลข หรือ แท็กความเชื่อ (เช่น 9999, โชคลาภ, เลขหาม)..."
                className="w-full bg-[#05070f] border border-panel-border rounded py-2 pl-10 pr-4 text-sm font-mono text-slate-200 placeholder-slate-600 focus:outline-none focus:border-gold-primary transition-colors"
              />
            </div>

            {/* Table layout for Bloomberg style */}
            <div className="overflow-x-auto">
              {loading ? (
                <div className="text-center py-10 font-mono text-slate-500 text-sm">
                  <span className="inline-block animate-spin mr-2">⚙</span> Loading market records...
                </div>
              ) : filteredAssets.length === 0 ? (
                <div className="text-center py-10 font-mono text-slate-500 text-sm flex flex-col items-center gap-2">
                  <BadgeAlert className="h-8 w-8 text-gold-accent" />
                  <span>No assets match search query</span>
                </div>
              ) : (
                <table className="w-full text-left text-xs font-mono border-collapse">
                  <thead>
                    <tr className="border-b border-panel-border text-slate-500 select-none">
                      <th className="py-2.5 px-3 uppercase tracking-wider font-semibold">Asset Number</th>
                      <th className="py-2.5 px-3 uppercase tracking-wider font-semibold">Category</th>
                      <th className="py-2.5 px-3 uppercase tracking-wider font-semibold text-right">Ask Price</th>
                      <th className="py-2.5 px-3 uppercase tracking-wider font-semibold text-center">Sentiment</th>
                      <th className="py-2.5 px-3 uppercase tracking-wider font-semibold text-center">Status</th>
                      <th className="py-2.5 px-3 text-right">View</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-panel-border/40">
                    {filteredAssets.map((asset) => (
                      <tr 
                        key={asset.id} 
                        className="hover:bg-panel-header/50 transition-colors group"
                      >
                        <td className="py-3 px-3">
                          <div className="flex flex-col">
                            <span className="text-sm font-bold text-white font-sans tracking-tight">{asset.serial}</span>
                            <div className="flex flex-wrap gap-1 mt-1">
                              {asset.tags.slice(0, 2).map((tag, i) => (
                                <span key={i} className="bg-panel-header text-slate-400 px-1 py-0.5 rounded text-[9px]">
                                  #{tag}
                                </span>
                              ))}
                            </div>
                          </div>
                        </td>
                        <td className="py-3 px-3 text-slate-400">
                          {getAssetTypeLabel(asset.type)}
                        </td>
                        <td className="py-3 px-3 text-right font-sans font-bold text-gold-accent text-sm">
                          ฿{asset.price.toLocaleString()}
                        </td>
                        <td className="py-3 px-3 text-center">
                          <div className="inline-flex items-center gap-1 font-bold">
                            <span className={asset.sentiment_score >= 80 ? 'text-bull-primary' : asset.sentiment_score >= 50 ? 'text-slate-300' : 'text-bear-primary'}>
                              {asset.sentiment_score}%
                            </span>
                            <span className="text-[9px] text-slate-500">({asset.popularity_index})</span>
                          </div>
                        </td>
                        <td className="py-3 px-3 text-center">
                          {getStatusBadge(asset.status)}
                        </td>
                        <td className="py-3 px-3 text-right">
                          <Link 
                            href={`/asset/${asset.id}`}
                            className="bg-[#05070f] border border-panel-border hover:border-gold-primary hover:text-gold-accent px-3 py-1.5 rounded transition-all text-[11px] inline-flex items-center gap-1 group-hover:bg-panel-border/30"
                          >
                            <Eye className="h-3.5 w-3.5" /> Terminal
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        </div>

        {/* Right 1 Column: Feeds & Belief Sentiment Indexes */}
        <div className="space-y-6">
          
          {/* Price Discovery Feed */}
          <div className="bg-panel-bg border border-panel-border rounded-lg p-5 font-mono">
            <h2 className="text-sm font-bold uppercase tracking-wider text-slate-200 mb-4 flex items-center gap-1.5">
              <FileText className="h-4 w-4 text-gold-accent" />
              Price Discovery Feed
            </h2>
            <div className="space-y-3 max-h-[300px] overflow-y-auto pr-1">
              {loading ? (
                <div className="text-xs text-slate-500">Loading feed...</div>
              ) : transactions.length === 0 ? (
                <div className="text-xs text-slate-500">No transactions recorded yet.</div>
              ) : (
                transactions.map((tx) => (
                  <div 
                    key={tx.id} 
                    className="border-l-2 border-gold-primary pl-3 py-1 text-xs space-y-1 hover:bg-[#12182e]/20 transition-colors"
                  >
                    <div className="flex justify-between items-center">
                      <span className="font-bold text-white font-sans">{tx.assets?.serial || 'Unknown'}</span>
                      <span className="text-[10px] text-slate-500">{new Date(tx.created_at).toLocaleDateString()}</span>
                    </div>
                    <div className="text-slate-400 flex justify-between">
                      <span>Deal Price:</span>
                      <span className="text-gold-accent font-bold font-sans">฿{tx.price.toLocaleString()}</span>
                    </div>
                    <div className="text-[10px] text-slate-500 truncate">
                      <span>Buyer: {tx.buyer}</span>
                    </div>
                  </div>
                ))
              )}
            </div>
            
            <Link 
              href="/marketplace"
              className="w-full text-center block mt-4 border border-panel-border bg-[#05070f] hover:border-gold-primary hover:text-gold-accent transition-colors py-2 rounded text-xs text-slate-400 font-bold"
            >
              Enter Order Book Marketplace
            </Link>
          </div>

          {/* Belief Index Trends */}
          <div className="bg-panel-bg border border-panel-border rounded-lg p-5 font-mono">
            <h2 className="text-sm font-bold uppercase tracking-wider text-slate-200 mb-3 flex items-center gap-1.5">
              <Flame className="h-4 w-4 text-bull-primary" />
              Metaphysical Index Trends
            </h2>
            <p className="text-[10px] text-slate-500 mb-4">Trending tag coefficients driving sentiment analysis</p>
            
            <div className="space-y-3 text-xs">
              <div className="flex justify-between items-center py-2 border-b border-panel-border/30">
                <span className="text-slate-300">#มหาบารมี (8888, 9999)</span>
                <span className="text-bull-primary font-bold flex items-center gap-0.5">▲ +24.8%</span>
              </div>
              <div className="flex justify-between items-center py-2 border-b border-panel-border/30">
                <span className="text-slate-300">#เลขมังกร (789, 289)</span>
                <span className="text-bull-primary font-bold flex items-center gap-0.5">▲ +15.3%</span>
              </div>
              <div className="flex justify-between items-center py-2 border-b border-panel-border/30">
                <span className="text-slate-300">#เลขเรียงบารมี (123456)</span>
                <span className="text-slate-400 font-bold flex items-center gap-0.5">▶ +0.2%</span>
              </div>
              <div className="flex justify-between items-center py-2 border-b border-panel-border/30">
                <span className="text-slate-300">#เลขทะเบียนประมูลเทพ</span>
                <span className="text-bull-primary font-bold flex items-center gap-0.5">▲ +32.1%</span>
              </div>
              <div className="flex justify-between items-center py-2">
                <span className="text-slate-300">#สลากงวดพิเศษ</span>
                <span className="text-bear-primary font-bold flex items-center gap-0.5">▼ -8.4%</span>
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
