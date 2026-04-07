"use client";

import { useState } from "react";
import { default as NextImage } from "next/image";
import { ArrowLeft, ArrowRight, Layers, Loader2 } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";

interface Flashcard {
  question: string;
  answer: string;
}

interface FlashcardsProps {
  cards: Flashcard[];
  isLoading: boolean;
}

export function Flashcards({ cards, isLoading }: FlashcardsProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);

  const nextCard = () => {
    setIsFlipped(false);
    setTimeout(() => {
      setCurrentIndex((prev) => (prev + 1) % cards.length);
    }, 150);
  };

  const prevCard = () => {
    setIsFlipped(false);
    setTimeout(() => {
      setCurrentIndex((prev) => (prev - 1 + cards.length) % cards.length);
    }, 150);
  };

  if (isLoading) {
    return (
      <div className="glass-card rounded-2xl p-6 border-white/5 min-h-[300px] flex flex-col items-center justify-center gap-4">
        <Loader2 className="w-8 h-8 text-primary animate-spin" />
        <span className="text-sm font-medium text-muted-foreground animate-pulse">Generating flashcards...</span>
      </div>
    );
  }

  if (!cards || cards.length === 0) return null;

  return (
    <div className="glass-card rounded-2xl p-6 border-white/10 flex flex-col">
      <div className="flex items-center gap-2 mb-6">
        <Layers className="w-5 h-5 text-primary" />
        <h2 className="text-lg font-semibold text-white">Flashcards ({currentIndex + 1}/{cards.length})</h2>
      </div>

      <div className="relative flex-1 w-full flex items-center justify-center min-h-[200px] perspective-1000">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentIndex + (isFlipped ? "-flipped" : "-front")}
            initial={{ opacity: 0, rotateX: isFlipped ? -90 : 90 }}
            animate={{ opacity: 1, rotateX: 0 }}
            exit={{ opacity: 0, rotateX: isFlipped ? 90 : -90 }}
            transition={{ duration: 0.2 }}
            className={cn(
              "absolute inset-0 cursor-pointer rounded-xl p-6 flex items-center justify-center text-center",
              isFlipped 
                ? "bg-primary/10 border border-primary/20 text-white" 
                : "bg-white/5 border border-white/10 text-zinc-200"
            )}
            onClick={() => setIsFlipped(!isFlipped)}
          >
            <p className="text-lg font-medium leading-relaxed">
              {isFlipped ? cards[currentIndex].answer : cards[currentIndex].question}
            </p>
            <span className="absolute bottom-3 text-[10px] text-muted-foreground uppercase tracking-widest font-semibold">
              Click to flip
            </span>
          </motion.div>
        </AnimatePresence>
      </div>

      <div className="flex justify-between items-center mt-6">
        <button 
          onClick={prevCard}
          className="p-2 rounded-lg bg-white/5 hover:bg-white/10 text-white transition-colors disabled:opacity-50"
        >
          <ArrowLeft className="w-4 h-4" />
        </button>
        <span className="text-xs font-semibold uppercase text-zinc-500">Card {currentIndex + 1} of {cards.length}</span>
        <button 
          onClick={nextCard}
          className="p-2 rounded-lg bg-white/5 hover:bg-white/10 text-white transition-colors"
        >
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
