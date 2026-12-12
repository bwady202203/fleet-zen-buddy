import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";

export function useSammanSerialSetting(organizationId: string | null, active = true) {
  const { user } = useAuth();
  const cache = useQueryClient();
  const key = ["samman-serial-setting", organizationId, user?.id];
  const query = useQuery({
    queryKey: key,
    enabled: active && Boolean(organizationId && user),
    staleTime: 0,
    queryFn: async () => {
      if (!organizationId || !user) throw new Error("اختر الشركة أولًا");
      const { data, error } = await supabase.from("samman_invoice_settings")
        .select("serial_enabled").eq("organization_id", organizationId).maybeSingle();
      if (error) throw error;
      return data?.serial_enabled ?? true;
    },
  });
  const mutation = useMutation({
    mutationFn: async (enabled: boolean) => {
      if (!organizationId || !user) throw new Error("اختر الشركة أولًا");
      const { data, error } = await supabase.from("samman_invoice_settings")
        .upsert({ organization_id: organizationId, serial_enabled: enabled })
        .select("serial_enabled").single();
      if (error) throw error;
      return data.serial_enabled;
    },
    onSuccess: (enabled) => { cache.setQueryData(key, enabled); },
  });
  return { serialEnabled: query.data ?? true, ready: active && Boolean(organizationId && user) && query.isSuccess,
    error: query.isError, saving: mutation.isPending, setEnabled: mutation.mutateAsync };
}