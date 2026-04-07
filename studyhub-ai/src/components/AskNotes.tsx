"use client";

import { useState } from "react";
import { MessageSquare, Send, Sparkles } from "lucide-react";

interface AskNotesProps {
  onAsk: (question: string) => Promise<{ answer: string; score: number }>;
  isReady: boolean;
}

export function AskNotes({ onAsk, isReady }: AskNotesProps) {
  const [question, setQuestion] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<{ answer: string; score: number } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!question.trim() || !isReady) return;
    
    setIsLoading(true);
    setResult(null);
    try {
      const res = await onAsk(question);
      setResult(res);
    } catch (error) {
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="glass-card rounded-2xl p-6 border-white/10">
      <div className="flex items-center gap-2 mb-6">
        <MessageSquare className="w-5 h-5 text-accent" />
        <h2 className="text-lg font-semibold text-white">Ask from Notes</h2>
      </div>

      <form onSubmit={handleSubmit} className="relative mb-6">
        <input
          type="text"
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder={isReady ? "Ask a question about your notes..." : "Paste notes above first"}
          disabled={!isReady || isLoading}
          className="w-full bg-black/40 border border-white/10 rounded-xl py-3 pl-4 pr-12 text-sm text-white placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-accent/50 disabled:opacity-50"
        />
        <button
          type="submit"
          disabled={!isReady || !question.trim() || isLoading}
          className="absolute right-2 top-1/2 -translate-y-1/2 p-2 text-muted-foreground hover:text-white disabled:opacity-50 transition-colors"
        >
          <Send className="w-4 h-4" />
        </button>
      </form>

      {result && (
        <div className="bg-black/30 rounded-xl p-4 border border-white/5 relative">
          <div className="absolute top-2 right-2 flex items-center gap-1.5 px-2 py-1 bg-white/5 rounded text-[10px] uppercase font-semibold text-zinc-400">
            <Sparkles className="w-3 h-3" />
            Confidence: {(result.score * 100).toFixed(1)}%
          </div>
          <p className="text-sm text-zinc-300 leading-relaxed mt-2">{result.answer}</p>
        </div>
      )}
    </div>
  );
}
