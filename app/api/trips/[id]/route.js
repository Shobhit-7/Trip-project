import { NextResponse } from "next/server";

import { TRIP_STATUSES } from "@/lib/constants";
import { createServerClientFromCookies } from "@/lib/supabase-server";

export const runtime = "nodejs";

function buildPatch(body) {
  const patch = {};
  if (body.name !== undefined) patch.name = String(body.name).trim();
  if (body.destination !== undefined) patch.destination = String(body.destination).trim();
  if (body.start_date !== undefined) patch.start_date = body.start_date || null;
  if (body.end_date !== undefined) patch.end_date = body.end_date || null;
  if (body.price !== undefined) {
    const price = Number(body.price);
    if (Number.isNaN(price) || price < 0) throw new Error("Price must be a non-negative number.");
    patch.price = price;
  }
  if (body.total_seats !== undefined) {
    const seats = Number(body.total_seats);
    if (!Number.isInteger(seats) || seats < 0) throw new Error("Seats must be a whole, non-negative number.");
    patch.total_seats = seats;
  }
  if (body.status !== undefined) {
    const status = String(body.status).trim();
    if (!TRIP_STATUSES.includes(status)) throw new Error("Invalid status.");
    patch.status = status;
  }
  if (body.description !== undefined) patch.description = String(body.description).trim();
  return patch;
}

export async function PATCH(request, { params }) {
  const supabase = createServerClientFromCookies();

  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  let patch;
  try {
    patch = buildPatch(body);
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 422 });
  }
  if (Object.keys(patch).length === 0) {
    return NextResponse.json({ error: "No fields to update" }, { status: 422 });
  }
  if (patch.start_date && patch.end_date && new Date(patch.end_date) < new Date(patch.start_date)) {
    return NextResponse.json({ error: "End date cannot be before start date." }, { status: 422 });
  }

  const { data, error } = await supabase
    .from("trips")
    .update(patch)
    .eq("id", params.id)
    .select("*")
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ trip: data });
}

export async function DELETE(request, { params }) {
  const supabase = createServerClientFromCookies();

  const { count, error: countError } = await supabase
    .from("leads")
    .select("id", { count: "exact", head: true })
    .eq("trip_id", params.id);

  if (countError) return NextResponse.json({ error: countError.message }, { status: 500 });

  if (count && count > 0) {
    return NextResponse.json(
      { error: `${count} lead${count === 1 ? "" : "s"} still reference this trip. Remove or reassign them before deleting.` },
      { status: 409 }
    );
  }

  const { error } = await supabase.from("trips").delete().eq("id", params.id);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  return NextResponse.json({ success: true });
}
