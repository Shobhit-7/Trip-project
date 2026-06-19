import { NextResponse } from "next/server";

import { LEAD_STATUSES } from "@/lib/constants";
import { createServerClientFromCookies } from "@/lib/supabase-server";

export const runtime = "nodejs";

export async function GET(request, { params }) {
  const supabase = createServerClientFromCookies();
  const { data, error } = await supabase
    .from("leads")
    .select(
      "id, name, phone, email, group_type, preferred_month, expectations, status, owner_id, created_at, trip_id, trips(id, name, destination, start_date, end_date, price, total_seats, status)"
    )
    .eq("id", params.id)
    .maybeSingle();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  if (!data) return NextResponse.json({ error: "Lead not found" }, { status: 404 });

  const { data: notes } = await supabase
    .from("lead_notes")
    .select("id, note, created_at")
    .eq("lead_id", params.id)
    .order("created_at", { ascending: false });

  return NextResponse.json({ lead: data, notes: notes || [] });
}

export async function PATCH(request, { params }) {
  const supabase = createServerClientFromCookies();

  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const patch = {};
  if (body.status !== undefined) {
    if (!LEAD_STATUSES.includes(body.status)) {
      return NextResponse.json({ error: "Invalid status" }, { status: 422 });
    }
    patch.status = body.status;
  }
  if (body.owner_id !== undefined) {
    patch.owner_id = body.owner_id === "" || body.owner_id === null ? null : body.owner_id;
  }

  const { data, error } = await supabase
    .from("leads")
    .update(patch)
    .eq("id", params.id)
    .select("id, status, owner_id")
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ lead: data });
}
