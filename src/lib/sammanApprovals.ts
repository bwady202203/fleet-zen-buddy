import { supabase } from "@/integrations/supabase/client";
import { mapShipment } from "@/lib/sammanData";
import { sammanInvoiceLookupFilter } from "@/lib/sammanInvoiceLookup";

const db = supabase as any;
const select = "*, material:samman_material_types(name), client:samman_clients(name), driver:samman_drivers(driver_name), supplier:samman_suppliers(name), company:samman_companies(name)";

export async function findSammanInvoices(orgId: string, invoice: string) {
  const filter = sammanInvoiceLookupFilter(invoice);
  if (!filter) return [];
  const rows: any[] = [];
  for (let offset = 0; ; offset += 1000) {
    const { data, error } = await db.from("samman_shipments").select(select)
      .eq("organization_id", orgId).or(filter)
      .order("document_number", { ascending: false }).order("id").range(offset, offset + 999);
    if (error) throw error;
    rows.push(...(data || []));
    if (!data || data.length < 1000) break;
  }
  return rows.map(mapShipment);
}

export async function listApprovedSamman(orgId: string, invoice: string, from: string, to: string) {
  const rows: any[] = [];
  for (let offset = 0; ; offset += 1000) {
    let query = db.from("samman_shipments").select(select).eq("organization_id", orgId).eq("approval_status", "approved");
    if (invoice.trim()) query = query.eq("invoice_number", invoice.trim());
    if (from) query = query.gte("approved_at", new Date(`${from}T00:00:00`).toISOString());
    if (to) query = query.lt("approved_at", new Date(new Date(`${to}T00:00:00`).setDate(new Date(`${to}T00:00:00`).getDate() + 1)).toISOString());
    const { data, error } = await query.order("approved_at", { ascending: false }).order("id").range(offset, offset + 999);
    if (error) throw error;
    rows.push(...(data || []));
    if (!data || data.length < 1000) break;
  }
  return rows.map(mapShipment);
}

export async function approveSammanShipment(id: string, changes: Record<string, unknown>) {
  const { error } = await db.rpc("approve_samman_shipment", { p_shipment_id: id, p_changes: changes });
  if (error) throw error;
  const { data, error: readError } = await db.from("samman_shipments").select(select).eq("id", id).single();
  if (readError) throw readError;
  return mapShipment(data);
}