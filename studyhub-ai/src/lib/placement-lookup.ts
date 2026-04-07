import statsData from "@/data/placement-stats.json";

export type DomainStats = {
  domain: string;
  rate: string;
  avgDegreeP: string;
  workexWithRate: string;
  workexWithoutRate: string;
  avgSalary: string;
};

const TOPIC_DOMAIN_MAP: Record<string, "Sci&Tech" | "Comm&Mgmt" | "Others"> = {
  "dbms": "Sci&Tech",
  "database": "Sci&Tech",
  "operating systems": "Sci&Tech",
  "data structures": "Sci&Tech",
  "algorithms": "Sci&Tech",
  "networking": "Sci&Tech",
  "oops": "Sci&Tech",
  "marketing": "Comm&Mgmt",
  "finance": "Comm&Mgmt",
  "management": "Comm&Mgmt",
};

export function getDomainForTopic(topic: string): "Sci&Tech" | "Comm&Mgmt" | "Others" {
  const key = topic.toLowerCase();
  for (const [k, v] of Object.entries(TOPIC_DOMAIN_MAP)) {
    if (key.includes(k)) return v;
  }
  return "Sci&Tech"; // default
}

export function getDomainStats(domain: "Sci&Tech" | "Comm&Mgmt" | "Others"): DomainStats {
  const domainStat = statsData.byDegree[domain];
  return {
    domain,
    rate: domainStat.rate,
    avgDegreeP: domainStat.avgDegreeP,
    avgSalary: domainStat.avgSalary,
    workexWithRate: statsData.workexStats.withWorkex,
    workexWithoutRate: statsData.workexStats.withoutWorkex,
  };
}

export function buildPlacementPrompt(topic: string, stats: DomainStats): string {
  return `
Topic: ${topic}
Domain: ${stats.domain} (Engineering / CS)

Real campus placement data for this domain:
- Overall placement rate: ${stats.rate}%
- Average UG degree % of placed students: ${stats.avgDegreeP}%
- With work experience: ${stats.workexWithRate}% placed
- Without work experience: ${stats.workexWithoutRate}% placed
- Average salary offered: ₹${stats.avgSalary}

In 5 concise lines:
1. Why is ${topic} important for campus placements?
2. What score/profile should a student aim for based on this data?
3. What specific sub-topics or skills within ${topic} matter most in interviews?
Keep it direct, practical, and grounded in the data above.
  `.trim();
}
