import { NextResponse } from "next/server";

import { createServerClientFromCookies } from "@/lib/supabase-server";

export const runtime = "nodejs";

export async function POST(request, { params }) {
  const supabase = createServerClientFromCookies();

  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const note = String(body?.note || "").trim();
  if (!note || note.length < 2) {
    return NextResponse.json({ error: "Note cannot be empty" }, { status: 422 });
  }
  if (note.length > 5000) {
    return NextResponse.json({ error: "Note is too long" }, { status: 422 });
  }

  const { data, error } = await supabase
    .from("lead_notes")
    .insert({ lead_id: params.id, note })
    .select("id, note, created_at")
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ note: data }, { status: 201 });
}
