
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export default function AdminLogin() {
  const router = useRouter();
  const supabase = createClient();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleLogin(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setMessage("");
    setLoading(true);

    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    setLoading(false);

    if (error) {
      setError(error.message);
      return;
    }

    router.replace("/admin");
    router.refresh();
  }

  async function handlePasswordReset() {
    setError("");
    setMessage("");

    if (!email.trim()) {
      setError("Enter your email address first.");
      return;
    }

    setLoading(true);

    const { error } = await supabase.auth.resetPasswordForEmail(
      email.trim(),
      {
        redirectTo: `${window.location.origin}/auth/callback?next=/admin/update-password`,
      }
    );

    setLoading(false);

    if (error) {
      setError(error.message);
      return;
    }

    setMessage(
      "Password recovery email sent. Check your inbox and spam folder."
    );
  }

  return (
    <main className="min-h-screen bg-[#f7f7f5] flex items-center justify-center px-6">
      <div className="w-full max-w-md">

        {/* BRAND */}
        <div className="mb-10 text-center">
          <h1 className="text-4xl font-bold tracking-tight text-[#171717]">
            MOLA ERORO
          </h1>

          <p className="mt-3 text-sm text-gray-500">
            Portfolio Administration
          </p>
        </div>

        {/* LOGIN FORM */}
        <form
          onSubmit={handleLogin}
          className="bg-white border border-gray-200 p-8 rounded-2xl shadow-sm"
        >
          <h2 className="text-2xl font-semibold mb-2 text-[#171717]">
            Welcome back
          </h2>

          <p className="text-sm text-gray-500 mb-8">
            Sign in to manage your portfolio.
          </p>

          {/* EMAIL */}
          <label className="block text-sm font-medium mb-2 text-[#171717]">
            Email address
          </label>

          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Enter your email"
            required
            autoComplete="email"
            className="w-full border border-gray-300 bg-white text-[#171717] placeholder:text-gray-400 rounded-lg px-4 py-3 mb-5 outline-none focus:border-black"
          />

          {/* PASSWORD */}
          <label className="block text-sm font-medium mb-2 text-[#171717]">
            Password
          </label>

          <div className="relative mb-3">
            <input
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              required
              autoComplete="current-password"
              className="w-full border border-gray-300 bg-white text-[#171717] placeholder:text-gray-400 rounded-lg px-4 py-3 pr-12 outline-none focus:border-black"
            />

            {/* SHOW / HIDE PASSWORD */}
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 hover:text-black transition"
              aria-label={
                showPassword ? "Hide password" : "Show password"
              }
              title={
                showPassword ? "Hide password" : "Show password"
              }
            >
              {showPassword ? (
                /* EYE SLASH */
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="21"
                  height="21"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M3 3l18 18" />
                  <path d="M10.6 10.6a2 2 0 002.8 2.8" />
                  <path d="M9.9 5.2A10.8 10.8 0 0112 5c5 0 9 7 9 7a15.8 15.8 0 01-3.1 3.7" />
                  <path d="M6.6 6.6C4.3 8 3 12 3 12s4 7 9 7c1.2 0 2.3-.3 3.3-.8" />
                </svg>
              ) : (
                /* EYE */
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="21"
                  height="21"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7-10-7-10-7z" />
                  <circle cx="12" cy="12" r="3" />
                </svg>
              )}
            </button>
          </div>

          {/* FORGOT PASSWORD */}
          <div className="text-right mb-6">
            <button
              type="button"
              onClick={handlePasswordReset}
              disabled={loading}
              className="text-sm text-gray-600 hover:text-black underline disabled:opacity-50"
            >
              Forgot password?
            </button>
          </div>

          {/* ERROR MESSAGE */}
          {error && (
            <p className="text-sm text-red-600 mb-5">
              {error}
            </p>
          )}

          {/* SUCCESS MESSAGE */}
          {message && (
            <p className="text-sm text-green-700 mb-5">
              {message}
            </p>
          )}

          {/* LOGIN BUTTON */}
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-[#171717] text-white rounded-lg py-3 font-medium hover:bg-gray-800 transition disabled:opacity-50"
          >
            {loading ? "Please wait..." : "Sign in"}
          </button>
        </form>

        {/* FOOTER */}
        <p className="text-center text-xs text-gray-400 mt-8">
          © 2026 Mola Eroro. Admin access only.
        </p>

      </div>
    </main>
  );
}
