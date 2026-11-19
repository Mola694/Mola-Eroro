
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";
import DashboardClient from "./dashboard-client";

async function AdminContent() {
  await connection();

  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/admin/login");
  }

  if (
    !process.env.ADMIN_USER_ID ||
    user.id !== process.env.ADMIN_USER_ID
  ) {
    redirect("/admin/login");
  }

  return <DashboardClient />;
}

export default function AdminPage() {
  return (
    <Suspense
      fallback={
        <main className="min-h-screen flex items-center justify-center bg-[#f7f7f5]">
          <p className="text-sm text-neutral-500">
            Loading admin dashboard...
          </p>
        </main>
      }
    >
      <AdminContent />
    </Suspense>
  );
}
