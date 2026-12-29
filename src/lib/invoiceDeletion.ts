import { supabase } from "@/integrations/supabase/client";

export type InvoiceDeleteType = "load" | "maintenance" | "zatca" | "accounting";

export async function deleteInvoiceWithPassword(params: {
  invoiceType: InvoiceDeleteType;
  id: string;
  password: string;
}) {
  const { data, error } = await supabase.functions.invoke("invoice-delete", { body: params });
  if (error || !data?.success) {
    let message = data?.error;
    if (!message && error && "context" in error) {
      try { message = (await error.context.json()).error; } catch { /* Use the generic message below. */ }
    }
    throw new Error(message || "تعذر حذف الفاتورة؛ تحقق من كلمة المرور وحاول مرة أخرى");
  }
}
