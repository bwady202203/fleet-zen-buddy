import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.74.0';
import { z } from 'https://esm.sh/zod@3.25.76';
import { canConfirmDataAction } from './access.ts';
const cors = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type', 'Access-Control-Allow-Methods': 'POST, OPTIONS' };
const fields = z.object({ title: z.string(), number: z.string(), secret: z.string(), phone: z.string(), category: z.string(), notes: z.string(), sort_order: z.number().int() }).strict();
const schema = z.object({ action: z.enum(['verify', 'update', 'delete']), organizationId: z.string().uuid(), id: z.string().uuid().optional(), password: z.string().min(1).max(1024), values: fields.optional() }).strict();
Deno.serve(async req => {
  const reply = (status: number, body: object) => new Response(JSON.stringify(body), { status, headers: { ...cors, 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } });
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  if (req.method !== 'POST') return reply(405, { error: 'طلب غير مسموح' });
  try {
    const url = Deno.env.get('SUPABASE_URL')!;
    const key = Deno.env.get('SUPABASE_ANON_KEY')!;
    const authorization = req.headers.get('Authorization');
    if (!authorization?.startsWith('Bearer ')) return reply(401, { error: 'سجّل الدخول أولًا' });
    const client = createClient(url, key, { global: { headers: { Authorization: authorization } }, auth: { persistSession: false, autoRefreshToken: false } });
    const { data: { user }, error: userError } = await client.auth.getUser(authorization.slice(7));
    if (userError || !user?.email) return reply(401, { error: 'سجّل الدخول أولًا' });
    const parsed = schema.safeParse(await req.json());
    if (!parsed.success) return reply(400, { error: 'بيانات الطلب غير صالحة' });
    const body = parsed.data;
    if (body.action !== 'verify' && (!body.id || (body.action === 'update' && !body.values))) return reply(400, { error: 'بيانات السجل ناقصة' });
    const [role, membership] = await Promise.all([
      client.rpc('has_role', { _user_id: user.id, _role: 'admin' }),
      client.rpc('user_in_org', { _user_id: user.id, _org_id: body.organizationId }),
    ]);
    if (role.error || membership.error || !role.data || !membership.data) return reply(403, { error: 'هذه العملية متاحة لمسؤول الشركة فقط' });
    const verifier = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
    const verified = await verifier.auth.signInWithPassword({ email: user.email, password: body.password });
    const permitted = !verified.error && canConfirmDataAction(user.id, verified.data.user?.id, role.data === true, membership.data === true);
    if (verified.data.session) await verifier.auth.signOut({ scope: 'local' });
    if (!permitted) return reply(403, { error: 'كلمة مرور تسجيل الدخول غير صحيحة أو تعذر التحقق؛ حاول لاحقًا' });
    if (body.action === 'verify') return reply(200, { success: true });
    const admin = createClient(url, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, { auth: { persistSession: false, autoRefreshToken: false } });
    const query = admin.from('data_cards');
    const result = body.action === 'update'
      ? await query.update(body.values!).eq('id', body.id!).eq('organization_id', body.organizationId).select().single()
      : await query.delete().eq('id', body.id!).eq('organization_id', body.organizationId).select('id').single();
    if (result.error) return reply(400, { error: 'تعذر تنفيذ العملية على السجل' });
    return reply(200, { success: true, row: body.action === 'update' ? result.data : undefined });
  } catch { return reply(400, { error: 'تعذر تنفيذ الطلب' }); }
});
