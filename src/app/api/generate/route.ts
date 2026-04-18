import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    const { inputs } = await req.json();

    const prompt = `You are an expert go-to-market strategist and product launch consultant. Generate a comprehensive Go-to-Market (GTM) Strategy for:

Company: ${inputs.company_name || "Not specified"}
Product: ${inputs.product_name || "Not specified"}
Target Market (ICP): ${inputs.target_market || "Not specified"}
Pricing: ${inputs.pricing || "Not specified"}
Sales Channel: ${inputs.sales_channel || "Not specified"}
Competitors: ${inputs.competitors || "Not specified"}
Timeline: ${inputs.timeline || "Not specified"}

Please generate a complete GTM strategy including:
1. Executive Summary — product, market opportunity, GTM approach
2. Market Analysis — market size, trends, competitive landscape
3. Target Customer Profile — detailed ICP with personas
4. Product-Market Fit — how this product addresses customer needs
5. GTM Motion — recommended go-to-market model (PLG, SLG, PLG+SLG, etc.)
6. Channel Strategy — which channels to prioritize and why
7. Pricing & Packaging — recommendations aligned with GTM motion
8. Launch Roadmap — phased timeline with milestones (beta, GA, scale)
9. Metrics & KPIs — what to measure at each stage
10. Risks & Mitigations — key risks and how to address them

Be specific, actionable, and analytical. Format professionally with clear headings.`;

    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) return NextResponse.json({ error: "API key not configured" }, { status: 500 });

    const response = await fetch("https://api.deepseek.com/v1/chat/completions", {
      method: "POST",
      headers: { "Authorization": `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({ model: "deepseek-chat", messages: [{ role: "user", content: prompt }], temperature: 0.7, max_tokens: 3000 }),
    });

    if (!response.ok) {
      const err = await response.text();
      return NextResponse.json({ error: `API error: ${response.status} - ${err}` }, { status: response.status });
    }

    const data = await response.json();
    return NextResponse.json({ result: data.choices?.[0]?.message?.content || "No output generated." });
  } catch (err: unknown) {
    console.error("GTM strategy error:", err);
    return NextResponse.json({ error: err instanceof Error ? err.message : "Internal server error" }, { status: 500 });
  }
}
