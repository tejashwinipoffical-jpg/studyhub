import { NextResponse } from "next/server";

const HUGGINGFACE_API_KEY = process.env.HUGGINGFACE_API_KEY;

export async function POST(req: Request) {
  try {
    const { text } = await req.json();
    if (!text) {
      return NextResponse.json({ error: "Text is required" }, { status: 400 });
    }

    if (!HUGGINGFACE_API_KEY) {
      // Return a simulated response if .env is not setup yet
      return NextResponse.json({ 
        summary: "This is a simulated summary since HUGGINGFACE_API_KEY is not set in the .env file. The original text was received and the backend is ready.",
        bullets: [
          "The app is fully configured to use Hugging Face.",
          "Add your HUGGINGFACE_API_KEY to .env to enable real AI.",
          "Uses sshleifer/distilbart-cnn-12-6 model.",
          "Summarizes long notes into concise points.",
          "Triggers flashcard and placement logic automatically."
        ]
      });
    }

    // Call Hugging Face API normally
    const response = await fetch(
      "https://api-inference.huggingface.co/models/sshleifer/distilbart-cnn-12-6",
      {
        headers: {
          Authorization: `Bearer ${HUGGINGFACE_API_KEY}`,
          "Content-Type": "application/json",
        },
        method: "POST",
        body: JSON.stringify({ inputs: text.substring(0, 3000) }), // truncate for limit
      }
    );

    if (!response.ok) {
      throw new Error("Failed to fetch from Hugging Face");
    }

    const result = await response.json();
    const summary = result[0]?.summary_text || "Summarization failed.";
    
    // Create some simple bullets out of the summary (split by periods)
    const bullets = summary.split('.').map((s: string) => s.trim()).filter((s: string) => s.length > 5).slice(0, 5);

    return NextResponse.json({ summary, bullets });
  } catch (error) {
    console.error("Summarize API Error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
