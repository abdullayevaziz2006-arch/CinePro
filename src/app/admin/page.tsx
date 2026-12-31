import React from "react";
import { getCurrentAdminUser } from "@/lib/admin-auth";
import { AdminPanelClient } from "@/components/AdminPanelClient";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const user = await getCurrentAdminUser();
  return <AdminPanelClient initialUser={user} />;
}
