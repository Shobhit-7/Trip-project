import { NextResponse } from "next/server";

import { createServerClientFromCookies } from "@/lib/supabase-server";

export const runtime = "nodejs";

const SYSTEM_PROMPT =
  "You are a friendly, warm Indian travel concierge writing on behalf of Nomichi, a small-group travel company. " +
  "Write a short WhatsApp introduction message to a potential traveller who enquired about a Nomichi trip. " +
  "Keep it under 60 words, first-person, warm and human, never salesy. " +
  "Address them by first name, mention the trip by name and destination, thank them for their interest, " +
  "and ask one open question inviting them to share what kind of experience they're looking for. " +
  "Do not include a greeting label, subject lines, emojis, or quotation marks. Output only the message itself.";

function buildUserPrompt(lead) {
  const first = (lead.name || "there").split(" ")[0];
  const tripName = lead.trips?.name || "your trip";
  const destination = lead.trips?.destination || "";
  const expectations = (lead.expectations || "").trim();
  const group = lead.group_type || "";
  const month = lead.preferred_month || "";

  return [
    `Traveller's first name: ${first}`,
    `Trip name: ${tripName}`,
    destination ? `Trip destination: ${destination}` : null,
    group ? `Group type: ${group}` : null,
    month ? `Preferred month: ${month}` : null,
    expectations ? `What they wrote in expectations: "${expectations}"` : null
  ].filter(Boolean).join("\n");
}

function fallbackMessage(name, lead) {
  const first = (name || "there").split(" ")[0];
  const tripName = lead.trips?.name || "this trip";
  const destination = lead.trips?.destination || "";
  const destClause = destination ? ` to ${destination}` : "";
  return `Hi ${first}, thanks for your interest in our ${tripName} trip${destClause}. I'd love to understand what kind of experience you're looking for — shall we chat for a few minutes?`;
}

export async function POST(request, { params }) {
  const supabase = createServerClientFromCookies();

  const { data: lead, error } = await supabase
    .from("leads")
    .select("id, name, expectations, group_type, preferred_month, trips(id, name, destination, price, start_date, end_date)")
    .eq("id", params.id)
    .maybeSingle();

  if (error) return NextResponse.json({ error: "Failed to load lead" }, { status: 500 });
  if (!lead) return NextResponse.json({ error: "Lead not found" }, { status: 404 });

  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    return NextResponse.json({ message: fallbackMessage(lead.name, lead), fallback: true });
  }

  const userPrompt = buildUserPrompt(lead);

  let res;
  try {
    res = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${apiKey}` },
      body: JSON.stringify({
        model: "gpt-4o-mini",
        temperature: 0.7,
        max_tokens: 140,
        messages: [
          { role: "system", content: SYSTEM_PROMPT },
          { role: "user", content: userPrompt }
        ]
      })
    });
  } catch (err) {
    return NextResponse.json({ message: fallbackMessage(lead.name, lead), fallback: true });
  }

  if (!res.ok) {
    const text = await res.text().catch(() => "");
    console.error("openai error:", res.status, text);
    return NextResponse.json({ message: fallbackMessage(lead.name, lead), fallback: true });
  }

  const json = await res.json();
  const message = json.choices?.[0]?.message?.content?.trim();
  if (!message) {
    return NextResponse.json({ message: fallbackMessage(lead.name, lead), fallback: true });
  }

  return NextResponse.json({ message, fallback: false });
}
