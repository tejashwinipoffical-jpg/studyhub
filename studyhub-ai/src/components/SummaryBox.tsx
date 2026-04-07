"use client";

import { Sparkles, CheckCircle2 } from "lucide-react";

interface SummaryBoxProps {
  summary: string;
  bullets: string[];
  isLoading: boolean;
}

export function SummaryBox({ summary, bullets, isLoading }: SummaryBoxProps) {
  if (isLoading) {
    return (
      <div className="glass-card rounded-2xl p-6 border-white/5 animate-pulse">
        <div className="h-6 w-1/3 bg-white/10 rounded-md mb-4" />
        <div className="space-y-3">
          <div className="h-4 bg-white/10 rounded-md w-full" />
          <div className="h-4 bg-white/10 rounded-md w-5/6" />
          <div className="h-4 bg-white/10 rounded-md w-4/6" />
        </div>
      </div>
    );
  }

  if (!summary && bullets.length === 0) return null;

  return (
    <div className="glass-card rounded-2xl p-6 border-white/10 relative overflow-hidden group">
      <div className="absolute top-0 right-0 p-32 bg-primary/5 blur-3xl rounded-full -mr-16 -mt-16 group-hover:bg-primary/10 transition-colors" />
      
      <div className="relative">
        <div className="flex items-center gap-2 mb-4">
          <Sparkles className="w-5 h-5 text-primary" />
          <h2 className="text-lg font-semibold text-white">AI Summary</h2>
        </div>
        
        <p className="text-muted-foreground leading-relaxed mb-6 text-sm">
          {summary}
        </p>

        <div className="space-y-3">
          <h3 className="text-sm font-medium text-white mb-2">Key Takeaways</h3>
          {bullets.map((bullet, index) => (
            <div key={index} className="flex gap-3 text-sm text-zinc-300">
              <CheckCircle2 className="w-5 h-5 text-accent shrink-0" />
              <span>{bullet}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
