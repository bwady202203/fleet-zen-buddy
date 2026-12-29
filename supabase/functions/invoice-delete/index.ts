import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.74.0';
import { z } from 'https://esm.sh/zod@3.25.76';
import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors';
import { canDeleteInvoice, type InvoiceDeleteType } from './access.ts';

const bodySchema = z.object({
  invoiceType: z.enum(['load', 'maintenance', 'zatca', 'accounting']),
  id: z.string().uuid(),
  password: z.string().min(1).max(1024),
}).strict();

const tableNames: Record<InvoiceDeleteType, string> = {
  load: 'load_invoices',
  maintenance: 'maintenance_purchase_invoices',
  zatca: 'zatca_invoices',
  accounting: 'invoices',
};

Deno.serve(async req => {
  const reply = (status: number, body: object) => new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
  });
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  if (req.method !== 'POST') return reply(405, { error: 'طلب غير مسموح' });

  try {
    const url = Deno.env.get('SUPABASE_URL')!;
    const key = Deno.env.get('SUPABASE_ANON_KEY')!;
    const authorization = req.headers.get('Authorization');
    if (!authorization?.startsWith('Bearer ')) return reply(401, { error: 'سجّل الدخول أولًا' });

    const client = createClient(url, key, {
      global: { headers: { Authorization: authorization } },
      auth: { persistSession: false, autoRefreshToken: false },
    });
    const { data: { user }, error: userError } = await client.auth.getUser(authorization.slice(7));
    if (userError || !user?.email) return reply(401, { error: 'سجّل الدخول أولًا' });

    const parsed = bodySchema.safeParse(await req.json());
    if (!parsed.success) return reply(400, { error: 'بيانات طلب الحذف غير صالحة' });
    const body = parsed.data;
    const table = tableNames[body.invoiceType];

    const { data: invoice, error: invoiceError } = await client.from(table)
      .select('id,organization_id,invoice_number').eq('id', body.id).maybeSingle();
    if (invoiceError) return reply(400, { error: 'تعذر قراءة الفاتورة' });
    if (!invoice) return reply(404, { error: 'الفاتورة غير موجودة أو لا تملك الوصول إليها' });

    const [admin, accountant, manager, organization] = await Promise.all([
      client.rpc('has_role', { _user_id: user.id, _role: 'admin' }),
      client.rpc('has_role', { _user_id: user.id, _role: 'accountant' }),
      client.rpc('has_role', { _user_id: user.id, _role: 'manager' }),
      client.rpc('get_user_organization', { _user_id: user.id }),
    ]);
    if (admin.error || accountant.error || manager.error || organization.error) {
      return reply(403, { error: 'لا تملك صلاحية حذف هذه الفاتورة' });
    }

    const access = {
      invoiceType: body.invoiceType,
      callerId: user.id,
      isAdmin: admin.data === true,
      isAccountant: accountant.data === true,
      isManager: manager.data === true,
      userOrganizationId: organization.data ?? null,
      invoiceOrganizationId: invoice.organization_id ?? null,
    };
    if (!canDeleteInvoice({ ...access, verifiedId: user.id })) {
      return reply(403, { error: 'لا تملك صلاحية حذف هذه الفاتورة' });
    }

    const verifier = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
    const verified = await verifier.auth.signInWithPassword({ email: user.email, password: body.password });
    const permitted = !verified.error && canDeleteInvoice({ ...access, verifiedId: verified.data.user?.id });
    if (verified.data.session) await verifier.auth.signOut({ scope: 'local' });
    if (!permitted) return reply(403, { error: 'كلمة مرور تسجيل الدخول غير صحيحة أو تعذر التحقق' });

    const adminClient = createClient(url, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
    const { data: deleted, error: deleteError } = await adminClient.from(table)
      .delete().eq('id', body.id).select('id').maybeSingle();
    if (deleteError) return reply(400, { error: 'تعذر حذف الفاتورة' });
    if (!deleted) return reply(404, { error: 'الفاتورة غير موجودة' });
    return reply(200, { success: true });
  } catch {
    return reply(400, { error: 'تعذر تنفيذ طلب حذف الفاتورة' });
  }
});
