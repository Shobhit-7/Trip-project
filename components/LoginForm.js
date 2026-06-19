"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase-client";

export default function LoginForm({ redirectPath }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e) {
    e.preventDefault();
    if (loading) return;
    setError("");
    setLoading(true);

    try {
      const supabase = createClient();
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) {
        setError(error.message || "Sign in failed. Check your credentials.");
        setLoading(false);
        return;
      }
      window.location.href = redirectPath || "/admin";
    } catch (err) {
      setError("Something went wrong. Please try again.");
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="card animate-scale-in p-6 sm:p-8">
      <div className="space-y-4">
        <div>
          <label htmlFor="email" className="label">Admin email</label>
          <input
            id="email" type="email" required autoComplete="email"
            value={email} onChange={(e) => setEmail(e.target.value)}
            className="input"
            placeholder="you@nomichi.com"
          />
        </div>
        <div>
          <label htmlFor="password" className="label">Password</label>
          <input
            id="password" type="password" required autoComplete="current-password"
            value={password} onChange={(e) => setPassword(e.target.value)}
            className="input"
            placeholder="••••••••"
          />
        </div>
      </div>

      {error && (
        <div className="animate-fade-in mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700" role="alert">
          {error}
        </div>
      )}

      <button type="submit" disabled={loading} className="btn-primary mt-6 w-full">
        {loading ? "Signing in…" : "Sign in"}
      </button>
    </form>
  );
}
