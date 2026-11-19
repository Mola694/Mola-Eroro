
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export default function UpdatePassword() {
  const router = useRouter();
  const supabase = createClient();

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleUpdate(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (password.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Your passwords do not match.");
      return;
    }

    setLoading(true);

    const { error } = await supabase.auth.updateUser({
      password,
    });

    setLoading(false);

    if (error) {
      setError(error.message);
      return;
    }

    setSuccess("Password updated successfully!");

    await supabase.auth.signOut();

    setTimeout(() => {
      router.replace("/admin/login");
    }, 1500);
  }

  return (
    <main className="min-h-screen bg-[#f7f7f5] flex items-center justify-center px-6">
      <div className="w-full max-w-md">
        <div className="text-center mb-10">
          <h1 className="text-4xl font-bold tracking-tight">
            MOLA ERORO
          </h1>
          <p className="text-sm text-gray-500 mt-3">
            Reset your admin password
          </p>
        </div>

        <form
          onSubmit={handleUpdate}
          className="bg-white border border-gray-200 rounded-2xl p-8 shadow-sm"
        >
          <h2 className="text-2xl font-semibold mb-2">
            New password
          </h2>

          <p className="text-sm text-gray-500 mb-8">
            Choose a new password for your admin account.
          </p>

          <label className="block text-sm font-medium mb-2">
            New password
          </label>

          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="At least 8 characters"
            minLength={8}
            required
            className="w-full border border-gray-300 rounded-lg px-4 py-3 mb-5 outline-none focus:border-black"
          />

          <label className="block text-sm font-medium mb-2">
            Confirm new password
          </label>

          <input
            type="password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            placeholder="Enter password again"
            required
            className="w-full border border-gray-300 rounded-lg px-4 py-3 mb-5 outline-none focus:border-black"
          />

          {error && (
            <p className="text-sm text-red-600 mb-5">{error}</p>
          )}

          {success && (
            <p className="text-sm text-green-600 mb-5">{success}</p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-[#171717] text-white rounded-lg py-3 font-medium hover:bg-gray-800 transition disabled:opacity-50"
          >
            {loading ? "Updating..." : "Update password"}
          </button>
        </form>
      </div>
    </main>
  );
}
