"use client";

import { useState } from "react";
import { UploadCloud, FileText, Loader2 } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { cn } from "@/lib/utils";

export function NoteInput({ onAnalyze }: { onAnalyze?: (text: string) => void }) {
  const [activeTab, setActiveTab] = useState<"paste" | "upload">("paste");
  const [noteText, setNoteText] = useState("");
  const [isUploading, setIsUploading] = useState(false);
  const [uploadedFileUrl, setUploadedFileUrl] = useState<string | null>(null);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      setIsUploading(true);
      const fileExt = file.name.split('.').pop();
      const fileName = `${Math.random()}.${fileExt}`;
      const filePath = `user_uploads/${fileName}`;

      const { error: uploadError, data } = await supabase.storage
        .from("notes")
        .upload(filePath, file);

      if (uploadError) {
        throw uploadError;
      }

      const { data: publicUrlData } = supabase.storage
        .from("notes")
        .getPublicUrl(filePath);

      setUploadedFileUrl(publicUrlData.publicUrl);
    } catch (error) {
      console.error("Error uploading file:", error);
      alert("Failed to upload file. Please check your Supabase notes bucket and public setting.");
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="glass-card rounded-2xl p-2 max-w-3xl mx-auto overflow-hidden">
      <div className="flex p-1 gap-1 mb-4 bg-black/20 rounded-xl">
        <button
          onClick={() => setActiveTab("paste")}
          className={cn(
            "flex-1 flex justify-center items-center gap-2 py-2.5 rounded-lg text-sm font-medium transition-all",
            activeTab === "paste" 
              ? "bg-primary text-primary-foreground shadow-sm" 
              : "text-muted-foreground hover:text-foreground hover:bg-white/5"
          )}
        >
          <FileText className="w-4 h-4" /> Paste Text
        </button>
        <button
          onClick={() => setActiveTab("upload")}
          className={cn(
            "flex-1 flex justify-center items-center gap-2 py-2.5 rounded-lg text-sm font-medium transition-all",
            activeTab === "upload" 
              ? "bg-primary text-primary-foreground shadow-sm" 
              : "text-muted-foreground hover:text-foreground hover:bg-white/5"
          )}
        >
          <UploadCloud className="w-4 h-4" /> Upload Document
        </button>
      </div>

      <div className="p-4">
        {activeTab === "paste" ? (
          <div className="space-y-4">
            <textarea
              className="w-full h-48 bg-black/40 border border-white/10 rounded-xl p-4 text-white placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-primary/50 resize-none"
              placeholder="Paste your study notes, article, or lecture transcript here..."
              value={noteText}
              onChange={(e) => setNoteText(e.target.value)}
            />
            <div className="flex justify-end">
              <button 
                onClick={() => onAnalyze && onAnalyze(noteText)}
                className="bg-primary hover:bg-primary/90 text-white px-6 py-2 rounded-lg font-medium transition-colors"
                disabled={!noteText.trim()}
              >
                Analyze Notes
              </button>
            </div>
          </div>
        ) : (
          <div className="h-48 border-2 border-dashed border-white/10 rounded-xl flex flex-col items-center justify-center bg-black/20 relative group hover:border-primary/50 hover:bg-primary/5 transition-all">
            <input 
              type="file" 
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
              onChange={handleFileUpload}
              disabled={isUploading}
            />
            {isUploading ? (
              <div className="flex flex-col items-center gap-2 text-primary">
                <Loader2 className="w-8 h-8 animate-spin" />
                <span className="text-sm font-medium">Uploading to Supabase...</span>
              </div>
            ) : uploadedFileUrl ? (
              <div className="flex flex-col items-center gap-2 text-green-400">
                <FileText className="w-8 h-8" />
                <span className="text-sm font-medium">Document uploaded successfully!</span>
                <span className="text-xs text-muted-foreground">The AI currently only supports pasted text analysis, but the file is saved.</span>
              </div>
            ) : (
              <div className="flex flex-col items-center gap-3 text-muted-foreground group-hover:text-primary transition-colors">
                <div className="w-12 h-12 rounded-full bg-white/5 flex items-center justify-center group-hover:bg-primary/20">
                  <UploadCloud className="w-6 h-6" />
                </div>
                <div className="text-center">
                  <p className="text-sm font-medium">Click or drag a file to upload</p>
                  <p className="text-xs mt-1 text-zinc-500">PDF, DOCX, TXT (Saved to notes bucket)</p>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
