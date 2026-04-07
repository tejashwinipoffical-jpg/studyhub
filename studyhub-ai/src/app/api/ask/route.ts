import { NextResponse } from "next/server";

const HUGGINGFACE_API_KEY = process.env.HUGGINGFACE_API_KEY;

export async function POST(req: Request) {
  try {
    const { context, question } = await req.json();
    if (!context || !question) {
      return NextResponse.json({ error: "Context and question are required" }, { status: 400 });
    }

    if (!HUGGINGFACE_API_KEY) {
      return NextResponse.json({ 
        answer: "This is a simulated answer since the Hugging Face API key is missing from the environment variables.",
        score: 0.95 
      });
    }

    const response = await fetch(
      "https://api-inference.huggingface.co/models/distilbert-base-cased-distilled-squad",
      {
        headers: {
          Authorization: `Bearer ${HUGGINGFACE_API_KEY}`,
          "Content-Type": "application/json",
        },
        method: "POST",
        body: JSON.stringify({
          inputs: {
            question: question,
            context: context.substring(0, 3000), // restrict length
          },
        }),
      }
    );

    if (!response.ok) {
      throw new Error("Failed to fetch from Hugging Face ask model");
    }

    const result = await response.json();
    return NextResponse.json({ answer: result.answer || "Could not find answer.", score: result.score || 0 });
  } catch (error) {
    console.error("Ask API Error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
