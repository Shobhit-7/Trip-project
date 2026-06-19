import { NextResponse } from "next/server";

import { TRIP_STATUSES } from "@/lib/constants";
import { createServerClientFromCookies } from "@/lib/supabase-server";

export const runtime = "nodejs";

function validate(payload) {
  const errors = [];
  const name = String(payload?.name || "").trim();
  const destination = String(payload?.destination || "").trim();
  if (!name) errors.push("Name is required.");
  if (!destination) errors.push("Destination is required.");

  const price = Number(payload?.price);
  const seats = Number(payload?.total_seats);
  if (Number.isNaN(price) || price < 0) errors.push("Price must be a non-negative number.");
  if (!Number.isInteger(seats) || seats < 0) errors.push("Seats must be a whole, non-negative number.");

  const status = String(payload?.status || "").trim();
  if (!TRIP_STATUSES.includes(status)) errors.push("Invalid status.");

  const startDate = payload?.start_date || null;
  const endDate = payload?.end_date || null;
  if (startDate && endDate && new Date(endDate) < new Date(startDate)) {
    errors.push("End date cannot be before start date.");
  }

  return {
    errors,
    clean: {
      name,
      destination,
      start_date: startDate || null,
      end_date: endDate || null,
      price: Number.isNaN(price) ? 0 : price,
      total_seats: Number.isNaN(seats) ? 0 : seats,
      status,
      description: String(payload?.description || "").trim()
    }
  };
}

export async function POST(request) {
  const supabase = createServerClientFromCookies();

  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const { errors, clean } = validate(body);
  if (errors.length) return NextResponse.json({ error: errors.join(" ") }, { status: 422 });

  const { data, error } = await supabase.from("trips").insert(clean).select("*").single();
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  return NextResponse.json({ trip: data }, { status: 201 });
}
