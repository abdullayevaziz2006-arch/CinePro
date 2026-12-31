import React from "react";
import { getCurrentAdminUser } from "@/lib/admin-auth";
import { isSupabaseConfigured } from "@/lib/supabase-store";
import { AdminPanelClient } from "@/components/AdminPanelClient";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const user = await getCurrentAdminUser();
  const dbConnected = isSupabaseConfigured();
  return <AdminPanelClient initialUser={user} dbConnected={dbConnected} />;
}
