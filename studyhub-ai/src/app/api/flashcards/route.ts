import { NextResponse } from "next/server";

const FREE_LLM_API_KEY = process.env.FREE_LLM_API_KEY;
const FREE_LLM_BASE_URL = process.env.FREE_LLM_BASE_URL || "https://api.groq.com/openai/v1";
const FREE_LLM_MODEL = process.env.FREE_LLM_MODEL || "llama3-8b-8192";

export async function POST(req: Request) {
  try {
    const { summary } = await req.json();
    if (!summary) {
      return NextResponse.json({ error: "Summary text is required" }, { status: 400 });
    }

    if (!FREE_LLM_API_KEY) {
      // Return simulated flashcards if API key is missing
      return NextResponse.json({
        cards: [
          { question: "What is this app powered by?", answer: "Hugging Face, Groq, and Kaggle data." },
          { question: "Where is data stored?", answer: "Supabase notes bucket." },
          { question: "Why see this?", answer: "Because FREE_LLM_API_KEY is not set in .env." },
          { question: "What models run locally?", answer: "None, it's all API based." },
          { question: "Is this Vercel ready?", answer: "Yes, completely ready to deploy." }
        ]
      });
    }

    const systemPrompt = `You are an educational assistant. Convert the provided study notes summary into exactly 5 question-and-answer flashcards. Return ONLY a valid JSON array of objects with 'question' and 'answer' string keys. Example: [{"question": "Q?", "answer": "A."}]`;

    const response = await fetch(`${FREE_LLM_BASE_URL}/chat/completions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${FREE_LLM_API_KEY}`,
      },
      body: JSON.stringify({
        model: FREE_LLM_MODEL,
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: `Create flashcards for this summary: ${summary}` }
        ],
        temperature: 0.3,
        max_tokens: 500,
      }),
    });

    if (!response.ok) {
      throw new Error(`LLM API returned ${response.status}`);
    }

    const data = await response.json();
    const content = data.choices[0]?.message?.content || "[]";
    
    // Attempt to parse JSON strictly out of the content string
    let parsedCards: { question: string, answer: string }[] = [];
    try {
      const match = content.match(/\[[\s\S]*\]/);
      parsedCards = match ? JSON.parse(match[0]) : JSON.parse(content);
    } catch(e) {
      console.warn("Failed to parse JSON, falling back.", content);
      parsedCards = [
        { question: "Error parsing flashcards", answer: "The model did not return a valid JSON format." }
      ];
    }

    return NextResponse.json({ cards: parsedCards.slice(0, 5) });
  } catch (error) {
    console.error("Flashcards API Error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
