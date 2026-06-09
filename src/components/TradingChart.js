"use client";

import { useState, useEffect } from "react";
import { 
  ResponsiveContainer, 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend 
} from "recharts";

export default function TradingChart({ assetId, basePrice = 50000, baseSentiment = 50 }) {
  const [data, setData] = useState([]);
  const [timeframe, setTimeframe] = useState("7D"); // '24H' | '7D' | '30D'

  useEffect(() => {
    // Generate mock history based on assetId and timeframe
    const generateHistory = () => {
      const points = timeframe === "24H" ? 12 : timeframe === "7D" ? 7 : 30;
      const history = [];
      const now = new Date();
      
      let currentPrice = basePrice * 0.9; // Start slightly lower
      let currentSentiment = Math.max(10, Math.min(90, baseSentiment - 15));

      for (let i = points - 1; i >= 0; i--) {
        const date = new Date(now);
        if (timeframe === "24H") {
          date.setHours(now.getHours() - i * 2);
        } else if (timeframe === "7D") {
          date.setDate(now.getDate() - i);
        } else {
          date.setDate(now.getDate() - i);
        }

        // Add volatility
        const priceChangePercent = (Math.random() - 0.45) * 0.08; // slightly upwards
        currentPrice = currentPrice * (1 + priceChangePercent);
        
        const sentimentChange = (Math.random() - 0.47) * 8; // trending towards the base
        currentSentiment = Math.max(1, Math.min(100, currentSentiment + sentimentChange));

        const label = timeframe === "24H" 
          ? date.toLocaleTimeString("th-TH", { hour: '2-digit', minute: '2-digit' })
          : date.toLocaleDateString("th-TH", { month: 'short', day: 'numeric' });

        history.push({
          name: label,
          price: Math.round(currentPrice),
          sentiment: Math.round(currentSentiment * 10) / 10
        });
      }

      // Ensure the last point is exact
      history[history.length - 1].price = basePrice;
      history[history.length - 1].sentiment = baseSentiment;

      setData(history);
    };

    generateHistory();
  }, [assetId, timeframe, basePrice, baseSentiment]);

  // Custom tooltips matching the dark style
  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-[#0b1021] border border-panel-border p-3 text-xs font-mono rounded shadow-lg">
          <p className="text-slate-400 font-bold mb-1">{label}</p>
          <p className="text-gold-accent flex items-center justify-between gap-4">
            <span>Ask Price:</span>
            <span>฿{payload[0].value.toLocaleString()}</span>
          </p>
          <p className="text-bull-primary flex items-center justify-between gap-4">
            <span>Sentiment:</span>
            <span>{payload[1].value}%</span>
          </p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="w-full bg-panel-bg border border-panel-border rounded-lg p-4 font-mono">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 mb-4 pb-4 border-b border-panel-border/40">
        <div>
          <h3 className="text-slate-200 text-sm font-semibold uppercase tracking-wider flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full bg-gold-primary animate-pulse"></span>
            Price & Sentiment Over Time
          </h3>
          <span className="text-[10px] text-slate-500">Live dual-axis real-time data feeds</span>
        </div>
        
        {/* Timeframe selector */}
        <div className="flex items-center bg-[#070b19] border border-panel-border rounded p-0.5 text-xs">
          {["24H", "7D", "30D"].map((t) => (
            <button
              key={t}
              onClick={() => setTimeframe(t)}
              className={`px-3 py-1 rounded transition-colors ${
                timeframe === t 
                  ? "bg-gold-primary text-black font-bold" 
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      <div className="h-64 md:h-72 w-full text-xs">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart
            data={data}
            margin={{ top: 10, right: 5, left: -20, bottom: 0 }}
          >
            <defs>
              <linearGradient id="colorPrice" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#d97706" stopOpacity={0.2}/>
                <stop offset="95%" stopColor="#d97706" stopOpacity={0.01}/>
              </linearGradient>
              <linearGradient id="colorSentiment" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#10b981" stopOpacity={0.2}/>
                <stop offset="95%" stopColor="#10b981" stopOpacity={0.01}/>
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#131b35" vertical={false} />
            <XAxis 
              dataKey="name" 
              stroke="#64748b" 
              tickLine={false}
              axisLine={false} 
            />
            
            {/* Left Y Axis for Price */}
            <YAxis 
              yAxisId="left"
              stroke="#d97706"
              tickLine={false}
              axisLine={false}
              tickFormatter={(v) => `฿${v >= 1000000 ? (v/1000000).toFixed(1) + 'M' : v >= 1000 ? (v/1000).toFixed(0) + 'K' : v}`}
            />
            
            {/* Right Y Axis for Sentiment */}
            <YAxis 
              yAxisId="right"
              orientation="right"
              stroke="#10b981"
              tickLine={false}
              axisLine={false}
              domain={[0, 100]}
              tickFormatter={(v) => `${v}%`}
            />
            
            <Tooltip content={<CustomTooltip />} />
            <Legend 
              verticalAlign="top" 
              height={36} 
              iconType="circle"
              formatter={(value) => <span className="text-slate-400 capitalize">{value === 'price' ? 'Ask Price (฿)' : 'Sentiment Score (%)'}</span>}
            />
            
            {/* Price Area */}
            <Area 
              yAxisId="left"
              type="monotone" 
              dataKey="price" 
              stroke="#d97706" 
              strokeWidth={2}
              fillOpacity={1} 
              fill="url(#colorPrice)" 
            />
            
            {/* Sentiment Area */}
            <Area 
              yAxisId="right"
              type="monotone" 
              dataKey="sentiment" 
              stroke="#10b981" 
              strokeWidth={2}
              fillOpacity={1} 
              fill="url(#colorSentiment)" 
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
