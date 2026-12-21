import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";

/** Advance by actual row count, not an assumed API response cap. */
async function allRows<T>(read: (start: number, end: number) => PromiseLike<{ data: T[] | null; error: unknown }>): Promise<T[]> {
  const result: T[] = [];
  for (;;) {
    const { data, error } = await read(result.length, result.length + 499);
    if (error) throw error;
    if (!data?.length) return result;
    result.push(...data);
  }
}

export function useIndependentAccounting(key: string, screen: string, from: string, to: string, allowed: boolean) {
  const { user, currentOrganizationId } = useAuth();
  const root = ["independent-accounting", user?.id, currentOrganizationId, key];
  const workspace = useQuery({
    queryKey: [...root, "workspace"], enabled: allowed && !!user && !!currentOrganizationId,
    queryFn: async () => {
      const { data, error } = await supabase.from("accounting_workspaces").select("*").eq("organization_id", currentOrganizationId!).eq("workspace_key", key).maybeSingle();
      if (error) throw error;
      return data;
    },
  });
  const id = workspace.data?.id;
  const accounts = useQuery({
    queryKey: [...root, id, "accounts"], enabled: allowed && !!id,
    queryFn: () => allRows((start, end) => supabase.from("workspace_accounts").select("*").eq("workspace_id", id!).order("code").order("id").range(start, end)),
  });
  const journals = useQuery({
    queryKey: [...root, id, "journals"], enabled: allowed && !!id && (screen === "journals" || screen === "ledger"),
    queryFn: () => allRows((start, end) => supabase.from("workspace_journals").select("*").eq("workspace_id", id!).order("date").order("id").range(start, end)),
  });
  const lines = useQuery({
    queryKey: [...root, id, "lines"], enabled: allowed && !!id && (screen === "journals" || screen === "ledger"),
    queryFn: () => allRows((start, end) => supabase.from("workspace_journal_lines").select("*").eq("workspace_id", id!).order("id").range(start, end)),
  });
  const balance = useQuery({
    queryKey: [...root, id, "balance", from, to], enabled: allowed && !!id && screen === "trial-balance" && (!from || !to || from <= to),
    queryFn: () => allRows((start, end) => supabase.rpc("workspace_trial_balance", { p_workspace: id!, p_from: from || null, p_to: to || null }).range(start, end)),
  });
  return { root, workspace, accounts, journals, lines, balance };
}