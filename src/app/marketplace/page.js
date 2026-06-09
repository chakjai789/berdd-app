"use client";

import { useState, useEffect } from "react";
import { db } from "@/lib/db";
import { 
  ShoppingCart, 
  TrendingUp, 
  TrendingDown, 
  BadgeCheck, 
  Coins,
  ArrowRight,
  User,
  CheckCircle2
} from "lucide-react";

export default function MarketplacePage() {
  const [assets, setAssets] = useState([]);
  const [selectedAsset, setSelectedAsset] = useState(null);
  const [buyerName, setBuyerName] = useState("");
  const [bidPrice, setBidPrice] = useState("");
  const [filterType, setFilterType] = useState("all");
  const [successTx, setSuccessTx] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadMarketData() {
      try {
        setLoading(true);
        const data = await db.getAssets();
        setAssets(data);
        // Set default selected asset if available
        const tradeable = data.filter(a => a.status !== 'sold');
        if (tradeable.length > 0 && !selectedAsset) {
          setSelectedAsset(tradeable[0]);
          setBidPrice(tradeable[0].price);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    loadMarketData();
  }, [selectedAsset]);

  const handleSelectAsset = (asset) => {
    setSelectedAsset(asset);
    setBidPrice(asset.price);
    setSuccessTx(null);
  };

  const handleExecuteTrade = async (e) => {
    e.preventDefault();
    if (!buyerName.trim()) {
      alert("กรุณากรอกชื่อผู้สั่งซื้อ (Buyer Identity)");
      return;
    }

    try {
      const tx = await db.addTransaction(
        selectedAsset.id,
        buyerName.trim(),
        "Hub Custody Pool",
        parseFloat(bidPrice)
      );

      setSuccessTx(tx);
      setBuyerName("");
      
      // Reload assets
      const updated = await db.getAssets();
      setAssets(updated);
      
      // Select another tradeable asset or clear selection
      const tradeable = updated.filter(a => a.status !== 'sold');
      if (tradeable.length > 0) {
        setSelectedAsset(tradeable[0]);
        setBidPrice(tradeable[0].price);
      } else {
        setSelectedAsset(null);
      }
    } catch (err) {
      console.error(err);
      alert("Trade execution failed.");
    }
  };

  const tradeableAssets = assets.filter(a => {
    const matchesType = filterType === "all" || a.type === filterType;
    return matchesType && a.status !== 'sold';
  });

  const getAssetTypeLabel = (type) => {
    switch (type) {
      case 'lottery': return 'สลากกินแบ่ง';
      case 'phone': return 'เบอร์มงคล';
      case 'plate': return 'ทะเบียนรถ';
      default: return 'สินทรัพย์';
    }
  };

  return (
    <div className="space-y-6">
      {/* 1. Page Header */}
      <div className="pb-4 border-b border-panel-border/50">
        <h1 className="text-2xl md:text-3xl font-extrabold font-sans text-white tracking-tight uppercase flex items-center gap-2">
          <ShoppingCart className="h-7 w-7 text-gold-accent" />
          Belief Assets Order Book
        </h1>
        <p className="text-slate-400 text-sm mt-1">จับคู่และซื้อขายสินทรัพย์นำโชคจากคลังส่วนกลาง ด้วยราคาตั้งเสนอขาย (Ask) และเสนอซื้อ (Bid)</p>
      </div>

      {/* 2. Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left 2 Columns: Order Book Table */}
        <div className="lg:col-span-2 space-y-4 font-mono">
          <div className="bg-panel-bg border border-panel-border rounded-lg p-5">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-5">
              <div>
                <h2 className="text-sm font-bold uppercase tracking-wider text-slate-200">Bids & Asks Order Book</h2>
                <p className="text-[10px] text-slate-500 mt-0.5">Select an active asset row to load into execution terminal</p>
              </div>

              {/* Filter controls */}
              <div className="flex flex-wrap items-center gap-1.5 text-xs">
                {["all", "lottery", "phone", "plate"].map((t) => (
                  <button
                    key={t}
                    onClick={() => setFilterType(t)}
                    className={`px-3 py-1 rounded border transition-all ${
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

            <div className="overflow-x-auto text-xs">
              {loading ? (
                <div className="text-center py-8 text-slate-500">Loading Order Book...</div>
              ) : tradeableAssets.length === 0 ? (
                <div className="text-center py-8 text-slate-500">No active assets available for purchase in this category.</div>
              ) : (
                <table className="w-full text-left">
                  <thead>
                    <tr className="border-b border-panel-border text-slate-500">
                      <th className="py-2 px-3">Belief Number</th>
                      <th className="py-2 px-3">Type</th>
                      <th className="py-2 px-3 text-right">Bid Price (เสนอซื้อ)</th>
                      <th className="py-2 px-3 text-right">Ask Price (เสนอขาย)</th>
                      <th className="py-2 px-3 text-center">Sentiment</th>
                      <th className="py-2 px-3 text-center">Vault Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-panel-border/30">
                    {tradeableAssets.map((asset) => {
                      // Simulated Bid is slightly lower than Ask for realism
                      const mockBid = Math.round(asset.price * 0.95);
                      const isSelected = selectedAsset && selectedAsset.id === asset.id;

                      return (
                        <tr 
                          key={asset.id} 
                          onClick={() => handleSelectAsset(asset)}
                          className={`cursor-pointer transition-colors ${
                            isSelected 
                              ? 'bg-gold-dark/10 border-l-2 border-gold-primary' 
                              : 'hover:bg-panel-header/40'
                          }`}
                        >
                          <td className="py-3 px-3">
                            <span className="font-bold text-white font-sans text-sm block">{asset.serial}</span>
                            <span className="text-[9px] text-slate-500">#{asset.tags.join(" #")}</span>
                          </td>
                          <td className="py-3 px-3 text-slate-400">
                            {getAssetTypeLabel(asset.type)}
                          </td>
                          <td className="py-3 px-3 text-right text-bear-accent font-sans font-bold">
                            ฿{mockBid.toLocaleString()}
                          </td>
                          <td className="py-3 px-3 text-right text-bull-accent font-sans font-bold">
                            ฿{asset.price.toLocaleString()}
                          </td>
                          <td className="py-3 px-3 text-center font-bold">
                            <span className={asset.sentiment_score >= 80 ? 'text-bull-primary' : 'text-slate-300'}>
                              {asset.sentiment_score}%
                            </span>
                          </td>
                          <td className="py-3 px-3 text-center">
                            <span className="flex items-center justify-center gap-1">
                              <span className={`h-1.5 w-1.5 rounded-full ${asset.status === 'in_custody' ? 'bg-gold-accent' : 'bg-bull-primary'}`}></span>
                              <span className="text-[10px] text-slate-400 capitalize">{asset.status.replace("_", " ")}</span>
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        </div>

        {/* Right Column: Execution Terminal */}
        <div className="font-mono">
          <div className="bg-panel-bg border border-panel-border rounded-lg p-5 space-y-4">
            <h2 className="text-sm font-bold uppercase tracking-wider text-slate-200 border-b border-panel-border pb-3 flex items-center gap-1.5">
              <Coins className="h-4.5 w-4.5 text-gold-accent" />
              Trade Ticket Terminal
            </h2>

            {successTx && (
              <div className="bg-bull-dark/20 border border-bull-primary/50 text-bull-accent p-4 rounded text-xs space-y-2">
                <div className="flex items-center gap-1.5 font-bold">
                  <CheckCircle2 className="h-4 w-4" />
                  <span>Trade Execution Success!</span>
                </div>
                <p className="text-[10px] leading-relaxed">
                  รายการสลาก/เบอร์หมายเลข {successTx.id} ได้รับการโอนย้ายกรรมสิทธิ์กลางเรียบร้อยแล้ว
                </p>
                <div className="border-t border-bull-primary/25 pt-2 text-[9px]">
                  <div>Buyer: {successTx.buyer}</div>
                  <div>Final Value: ฿{successTx.price.toLocaleString()}</div>
                </div>
              </div>
            )}

            {selectedAsset ? (
              <form onSubmit={handleExecuteTrade} className="space-y-4 text-xs">
                <div className="bg-[#05070f] border border-panel-border p-3 rounded space-y-2">
                  <div className="flex justify-between">
                    <span className="text-slate-500">Asset Serial:</span>
                    <span className="text-white font-bold font-sans text-sm">{selectedAsset.serial}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Type:</span>
                    <span className="text-slate-300 capitalize">{getAssetTypeLabel(selectedAsset.type)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Ask Price (เสนอขาย):</span>
                    <span className="text-gold-accent font-bold font-sans">฿{selectedAsset.price.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Sentiment Score:</span>
                    <span className="text-bull-primary font-bold">{selectedAsset.sentiment_score}%</span>
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="block text-slate-400 uppercase tracking-wider">Buyer Name (ระบุชื่อผู้ซื้อ / KYC ID)</label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 flex items-center pl-2.5 pointer-events-none text-slate-500">
                      <User className="h-3.5 w-3.5" />
                    </span>
                    <input
                      type="text"
                      value={buyerName}
                      onChange={(e) => setBuyerName(e.target.value)}
                      placeholder="เช่น คุณสมศักดิ์ นำโชค"
                      className="w-full bg-[#05070f] border border-panel-border rounded py-2 pl-9 pr-3 text-slate-200 placeholder-slate-600 focus:outline-none focus:border-gold-primary"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="block text-slate-400 uppercase tracking-wider">Execution Price (ราคาซื้อสำเร็จ THB)</label>
                  <input
                    type="number"
                    value={bidPrice}
                    onChange={(e) => setBidPrice(e.target.value)}
                    className="w-full bg-[#05070f] border border-panel-border rounded p-2 text-slate-200 font-sans font-bold text-gold-accent focus:outline-none focus:border-gold-primary"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full bg-bull-primary hover:bg-emerald-600 text-black py-3 rounded font-bold uppercase tracking-wider transition-colors text-xs flex items-center justify-center gap-1"
                >
                  Confirm Instant Buy <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </form>
            ) : (
              <div className="text-center py-12 text-slate-500 text-xs">
                Select a row from the order book to begin transaction simulation.
              </div>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}
