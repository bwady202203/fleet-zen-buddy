import { supabase } from "@/integrations/supabase/client";
export { clientMaterialPriceSchema } from "@/lib/sammanPricing";

export async function readAllSammanRows(table: string, orgId: string, select: string, filter?: { key: string; value: string }) {
  const out: any[] = [];
  for (let start = 0; ; start += 1000) {
    let query = (supabase as any).from(table).select(select).eq("organization_id", orgId);
    if (filter) query = query.eq(filter.key, filter.value);
    const { data, error } = await query.order("id").range(start, start + 999);
    if (error) throw error;
    out.push(...(data || []));
    if (!data || data.length < 1000) break;
  }
  return out;
}

export async function findSammanMaterialPrice(orgId: string, clientId: string, materialId: string) {
  const { data, error } = await (supabase as any).from("samman_client_material_prices").select("unit_price")
    .eq("organization_id", orgId).eq("client_id", clientId).eq("material_type_id", materialId).maybeSingle();
  if (error) throw error;
  return data ? Number(data.unit_price) : null;
}