import { NextResponse } from "next/server";
import { getDomainForTopic, getDomainStats, buildPlacementPrompt } from "@/lib/placement-lookup";

const FREE_LLM_API_KEY = process.env.FREE_LLM_API_KEY;
const FREE_LLM_BASE_URL = process.env.FREE_LLM_BASE_URL || "https://api.groq.com/openai/v1";
const FREE_LLM_MODEL = process.env.FREE_LLM_MODEL || "llama3-8b-8192";

export async function POST(req: Request) {
  try {
    const { summary } = await req.json();
    if (!summary) {
      return NextResponse.json({ error: "Summary text is required" }, { status: 400 });
    }

    // Rough extraction: finding the first relevant topic keyword from the summary as heuristic.
    const domain = getDomainForTopic(summary);
    const stats = getDomainStats(domain);
    const generatedPrompt = buildPlacementPrompt("these technical concepts", stats);

    if (!FREE_LLM_API_KEY) {
      return NextResponse.json({
        tip: `[Simulated Tip - Missing API Key] Based on real Kaggle campus recruitment data, students in the ${stats.domain} domain with a degree percentage around ${stats.avgDegreeP}% had a ${stats.rate}% placement rate. Real results will appear here once the LLM API is configured!`
      });
    }

    const response = await fetch(`${FREE_LLM_BASE_URL}/chat/completions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${FREE_LLM_API_KEY}`,
      },
      body: JSON.stringify({
        model: FREE_LLM_MODEL,
        messages: [
          { role: "system", content: "You are an expert career advisor. Keep logic strictly related to the data provided." },
          { role: "user", content: generatedPrompt }
        ],
        temperature: 0.5,
        max_tokens: 200,
      }),
    });

    if (!response.ok) {
      throw new Error(`LLM API returned status ${response.status}`);
    }

    const data = await response.json();
    const tip = data.choices[0]?.message?.content || "No advice generated.";

    return NextResponse.json({ tip });
  } catch (error) {
    console.error("Placement API Error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
