import { NextResponse } from "next/server";

import { GROUP_TYPES, isValidEmail, isValidPhone } from "@/lib/constants";
import { createAnonServerClient } from "@/lib/supabase-server";

export const runtime = "nodejs";

export async function POST(request) {
  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const name = String(body?.name || "").trim();
  const phone = String(body?.phone || "").trim();
  const email = String(body?.email || "").trim();
  const tripId = String(body?.trip_id || "").trim();
  const groupType = String(body?.group_type || "").trim();
  const preferredMonth = String(body?.preferred_month || "").trim();
  const expectations = String(body?.expectations || "").trim();

  const errors = [];
  if (!name || name.length < 2) errors.push("Please enter your full name.");
  if (!isValidPhone(phone)) errors.push("Please enter a valid 10-digit mobile number.");
  if (!isValidEmail(email)) errors.push("Please enter a valid email address.");
  if (!tripId) errors.push("Please choose a trip.");
  if (!groupType || !GROUP_TYPES.includes(groupType)) {
    errors.push("Please select a valid group type.");
  }

  if (errors.length) {
    return NextResponse.json({ error: errors.join(" ") }, { status: 422 });
  }

  const supabase = createAnonServerClient();

  const { data: trip, error: tripError } = await supabase
    .from("trips")
    .select("id, status")
    .eq("id", tripId)
    .maybeSingle();

  if (tripError) {
    console.error("enquiries: trip lookup failed", tripError.message);
    return NextResponse.json({ error: "We couldn't verify your trip. Please try again." }, { status: 500 });
  }
  if (!trip) {
    return NextResponse.json({ error: "Selected trip is no longer available." }, { status: 422 });
  }

  const { data, error } = await supabase
    .from("leads")
    .insert({
      name,
      phone,
      email,
      trip_id: tripId,
      group_type: groupType,
      preferred_month: preferredMonth || null,
      expectations: expectations || null,
      status: "NEW",
      owner_id: null
    })
    .select("id")
    .single();

  if (error) {
    console.error("enquiries: insert failed", error.message);
    return NextResponse.json({ error: "We couldn't save your enquiry. Please try again." }, { status: 500 });
  }

  return NextResponse.json(
    { id: data.id, message: "Thanks! Our team will reach out to you within 24 hours." },
    { status: 201 }
  );
}
