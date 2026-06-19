import { createServerClient } from "@supabase/ssr";
import { createClient as createServiceClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";

function getEnv() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  return { url, anonKey, serviceKey };
}

/** Authenticated server client bound to the user's cookies (respects RLS as the signed-in user). */
export function createServerClientFromCookies() {
  const { url, anonKey } = getEnv();
  if (!url || !anonKey) {
    throw new Error("Missing NEXT_PUBLIC_SUPABASE_URL / NEXT_PUBLIC_SUPABASE_ANON_KEY");
  }
  const cookieStore = cookies();
  return createServerClient(url, anonKey, {
    cookies: {
      get(name) {
        return cookieStore.get(name)?.value;
      },
      set(name, value, options) {
        try {
          cookieStore.set({ name, value, ...options });
        } catch {
          // Read-only in Server Components; safe to ignore.
        }
      },
      remove(name, options) {
        try {
          cookieStore.set({ name, value: "", ...options });
        } catch {
          // Read-only in Server Components; safe to ignore.
        }
      }
    }
  });
}

/** Anonymous server client. Used for public reads / enquiry inserts under RLS (no user session). */
export function createAnonServerClient() {
  const { url, anonKey } = getEnv();
  if (!url || !anonKey) {
    throw new Error("Missing NEXT_PUBLIC_SUPABASE_URL / NEXT_PUBLIC_SUPABASE_ANON_KEY");
  }
  return createServiceClient(url, anonKey, {
    auth: { persistSession: false, autoRefreshToken: false }
  });
}

/** Service-role client. Only when SUPABASE_SERVICE_ROLE_KEY is configured; otherwise null. */
export function maybeCreateServiceRoleClient() {
  const { url, serviceKey } = getEnv();
  if (!url || !serviceKey) return null;
  return createServiceClient(url, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false }
  });
}

export async function getCurrentUser() {
  const supabase = createServerClientFromCookies();
  const {
    data: { user }
  } = await supabase.auth.getUser();
  return user;
}

export async function requireAdmin() {
  const user = await getCurrentUser();
  if (!user) {
    return { user: null, redirect: "/login" };
  }
  return { user, redirect: null };
}
