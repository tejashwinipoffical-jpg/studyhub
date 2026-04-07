"use client";

import { useState } from "react";
import { Navbar } from "@/components/layout/Navbar";
import { NoteInput } from "@/components/NoteInput";
import { SummaryBox } from "@/components/SummaryBox";
import { AskNotes } from "@/components/AskNotes";
import { Flashcards } from "@/components/Flashcards";
import { PlacementPanel } from "@/components/PlacementPanel";
import { motion } from "framer-motion";

export default function Home() {
  const [notes, setNotes] = useState("");
  
  // States for outputs
  const [summary, setSummary] = useState("");
  const [bullets, setBullets] = useState<string[]>([]);
  const [flashcards, setFlashcards] = useState<{question: string, answer: string}[]>([]);
  const [placementTip, setPlacementTip] = useState("");

  // Loading states
  const [isSummarizing, setIsSummarizing] = useState(false);
  const [isGeneratingCards, setIsGeneratingCards] = useState(false);
  const [isFetchingPlacement, setIsFetchingPlacement] = useState(false);

  const handleAnalyze = async (text: string) => {
    setNotes(text);
    
    // Reset states
    setSummary("");
    setBullets([]);
    setFlashcards([]);
    setPlacementTip("");

    // Summarize
    setIsSummarizing(true);
    try {
      const res = await fetch("/api/summarize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text }),
      });
      const data = await res.json();
      setSummary(data.summary || "");
      setBullets(data.bullets || []);
      
      // Chain next calls
      if (data.summary) {
        generateFlashcards(data.summary);
        fetchPlacementAdvice(data.summary); // Passing summary to infer topic
      }
    } catch (e) {
      console.error(e);
    } finally {
      setIsSummarizing(false);
    }
  };

  const generateFlashcards = async (summaryText: string) => {
    setIsGeneratingCards(true);
    try {
      const res = await fetch("/api/flashcards", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ summary: summaryText }),
      });
      const data = await res.json();
      setFlashcards(data.cards || []);
    } catch (e) {
      console.error(e);
    } finally {
      setIsGeneratingCards(false);
    }
  };

  const fetchPlacementAdvice = async (summaryText: string) => {
    setIsFetchingPlacement(true);
    try {
      const res = await fetch("/api/placement", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        // Inferring topic out of the text would normally happen on backend
        body: JSON.stringify({ summary: summaryText }),
      });
      const data = await res.json();
      setPlacementTip(data.tip || "");
    } catch (e) {
      console.error(e);
    } finally {
      setIsFetchingPlacement(false);
    }
  };

  const handleAsk = async (question: string) => {
    const res = await fetch("/api/ask", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ context: notes, question }),
    });
    const data = await res.json();
    return { answer: data.answer, score: data.score };
  };

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-1 container mx-auto px-4 py-8">
        <div className="max-w-5xl mx-auto space-y-8">
          
          <div className="text-center space-y-4 mb-12">
            <h1 className="text-4xl md:text-5xl font-bold tracking-tight text-white">
              Your intelligent <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-accent">study companion</span>
            </h1>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Summarize notes, ask questions, generate flashcards, and get data-backed placement advice from real campus recruitment data.
            </p>
          </div>

          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
            <NoteInput onAnalyze={handleAnalyze} />
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-8">
            <div className="space-y-6">
              {(isSummarizing || summary) && (
                 <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}>
                   <SummaryBox summary={summary} bullets={bullets} isLoading={isSummarizing} />
                  </motion.div>
              )}
              
              {(isFetchingPlacement || placementTip) && (
                <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}>
                  <PlacementPanel tip={placementTip} isLoading={isFetchingPlacement} />
                </motion.div>
              )}
            </div>

            <div className="space-y-6">
              <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}>
                <AskNotes onAsk={handleAsk} isReady={!!notes && !isSummarizing} />
              </motion.div>

              {(isGeneratingCards || flashcards.length > 0) && (
                <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}>
                  <Flashcards cards={flashcards} isLoading={isGeneratingCards} />
                </motion.div>
              )}
            </div>
          </div>
          
        </div>
      </main>
    </div>
  );
}
