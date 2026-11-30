import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { isView } from "@/components/workspace/modules";
import { WorkspaceProvider } from "@/components/workspace/WorkspaceProvider";
import { WorkspaceShell } from "@/components/workspace/WorkspaceShell";
import { loadWorkspace } from "@/lib/workspace/server";
import { createClient, getUser } from "@/utils/supabase/server";

export const metadata: Metadata = { title: "Workspace" };

export default async function DashboardPage({ searchParams }: { searchParams: Promise<{ app?: string }> }) {
  const user = await getUser();
  if (!user) redirect("/login?next=/dashboard");

  const supabase = await createClient();
  // First visit: populate the workspace with realistic sample data (no-op afterwards).
  const { error: seedError } = await supabase.rpc("seed_workspace");
  if (seedError) console.error("[dashboard] seed_workspace failed", seedError.message);
  // Contact-center sample data (also backfills workspaces created before the console existed).
  const { error: ccError } = await supabase.rpc("seed_contact_center");
  if (ccError) console.error("[dashboard] seed_contact_center failed", ccError.message);

  const data = await loadWorkspace(supabase);
  const { app } = await searchParams;

  return (
    <WorkspaceProvider initial={data} userId={user.id} email={user.email ?? ""} isDemo={user.app_metadata?.demo === true}>
      <WorkspaceShell initialView={isView(app) ? app : "wallboard"} />
    </WorkspaceProvider>
  );
}
