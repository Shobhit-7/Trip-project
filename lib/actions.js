"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { createServerClientFromCookies } from "@/lib/supabase-server";

export async function signOut() {
  const supabase = createServerClientFromCookies();
  await supabase.auth.signOut();
  revalidatePath("/", "layout");
  redirect("/login");
}
