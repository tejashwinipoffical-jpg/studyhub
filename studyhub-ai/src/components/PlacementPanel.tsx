"use client";

import { TrendingUp, FileCode2, Loader2 } from "lucide-react";

interface PlacementPanelProps {
  tip: string;
  isLoading: boolean;
}

export function PlacementPanel({ tip, isLoading }: PlacementPanelProps) {
  if (isLoading) {
    return (
      <div className="glass-card rounded-2xl p-6 border-white/5 min-h-[150px] flex items-center justify-center">
        <div className="flex items-center gap-3 text-accent">
          <Loader2 className="w-5 h-5 animate-spin" />
          <span className="text-sm font-medium">Crunching campus recruitment data...</span>
        </div>
      </div>
    );
  }

  if (!tip) return null;

  return (
    <div className="glass-card rounded-2xl p-6 border-accent/20 bg-accent/5 relative overflow-hidden">
      <div className="absolute top-0 left-0 w-1 h-full bg-accent" />
      
      <div className="flex items-center gap-2 mb-3">
        <TrendingUp className="w-5 h-5 text-accent" />
        <h2 className="text-md font-semibold text-white">Placement Relevance</h2>
      </div>
      
      <p className="text-sm leading-relaxed text-zinc-300">
        {tip}
      </p>

      <div className="mt-4 flex items-center gap-2 text-xs text-muted-foreground bg-black/20 self-start inline-flex px-3 py-1.5 rounded-full border border-white/5">
        <FileCode2 className="w-3 h-3 text-accent" />
        Powered by Kaggle Dataset
      </div>
    </div>
  );
}
