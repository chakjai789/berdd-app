"use client";

import { ArrowUpRight, ArrowDownRight, Minus } from "lucide-react";

export default function MetricCard({ 
  title, 
  value, 
  subValue, 
  trend, // 'up' | 'down' | 'neutral'
  trendText, 
  icon: Icon,
  variant = 'gold' // 'gold' | 'bull' | 'bear' | 'default'
}) {
  
  const getVariantStyles = () => {
    switch (variant) {
      case 'gold':
        return {
          border: 'border-gold-primary/30 hover:border-gold-primary/70',
          text: 'text-gold-accent',
          glow: 'glow-gold',
          badgeBg: 'bg-gold-dark/30 text-gold-accent',
          indicator: 'text-gold-accent'
        };
      case 'bull':
        return {
          border: 'border-bull-primary/30 hover:border-bull-primary/70',
          text: 'text-bull-primary',
          glow: 'glow-bull',
          badgeBg: 'bg-bull-dark/30 text-bull-accent',
          indicator: 'text-bull-primary'
        };
      case 'bear':
        return {
          border: 'border-bear-primary/30 hover:border-bear-primary/70',
          text: 'text-bear-primary',
          glow: 'glow-bear',
          badgeBg: 'bg-bear-dark/30 text-bear-accent',
          indicator: 'text-bear-primary'
        };
      default:
        return {
          border: 'border-panel-border hover:border-slate-500',
          text: 'text-slate-200',
          glow: '',
          badgeBg: 'bg-slate-800 text-slate-400',
          indicator: 'text-slate-400'
        };
    }
  };

  const styles = getVariantStyles();

  return (
    <div className={`bg-panel-bg border ${styles.border} p-5 rounded-lg transition-all duration-300 ${styles.glow} font-mono flex flex-col justify-between`}>
      <div className="flex justify-between items-start gap-4">
        <div>
          <span className="text-slate-500 text-xs uppercase tracking-wider block mb-1">{title}</span>
          <span className="text-2xl md:text-3xl font-bold font-sans text-white tracking-tight">{value}</span>
        </div>
        {Icon && (
          <div className={`p-2 rounded-md ${styles.badgeBg}`}>
            <Icon className="h-5 w-5" />
          </div>
        )}
      </div>

      <div className="flex items-center justify-between mt-4 pt-4 border-t border-panel-border/40 text-xs">
        <span className="text-slate-400 truncate mr-2">{subValue}</span>
        {trend && (
          <div className={`flex items-center gap-1 font-semibold ${
            trend === 'up' ? 'text-bull-primary' : trend === 'down' ? 'text-bear-primary' : styles.indicator
          }`}>
            {trend === 'up' ? (
              <ArrowUpRight className="h-4 w-4 shrink-0" />
            ) : trend === 'down' ? (
              <ArrowDownRight className="h-4 w-4 shrink-0" />
            ) : (
              <Minus className="h-4 w-4 shrink-0" />
            )}
            <span>{trendText}</span>
          </div>
        )}
      </div>
    </div>
  );
}
