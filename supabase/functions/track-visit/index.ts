import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const clip = (v: unknown, n: number) => (typeof v === "string" ? v.slice(0, n) : null);

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: cors });
  try {
    const body = await req.json().catch(() => ({}));
    const url = Deno.env.get("SUPABASE_URL")!;
    const admin = createClient(url, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);

    let userId: string | null = null;
    const auth = req.headers.get("authorization") ?? "";
    if (auth.startsWith("Bearer ")) {
      const { data } = await admin.auth.getUser(auth.slice(7));
      userId = data?.user?.id ?? null;
    }

    const ip = (req.headers.get("x-forwarded-for") ?? "").split(",")[0].trim() ||
      req.headers.get("cf-connecting-ip") || "";
    let geo: Record<string, unknown> = {};
    if (ip) {
      try {
        const r = await fetch(`https://ipwho.is/${encodeURIComponent(ip)}?lang=ar`, { signal: AbortSignal.timeout(4000) });
        const j = await r.json();
        if (j?.success) geo = j;
      } catch { /* ignore */ }
    }

    await admin.from("site_visits").insert({
      user_id: userId,
      path: clip(body.path, 300),
      referrer: clip(body.referrer, 300),
      ip: ip || null,
      country: (geo.country as string) ?? null,
      region: (geo.region as string) ?? null,
      city: (geo.city as string) ?? null,
      latitude: typeof geo.latitude === "number" ? geo.latitude : null,
      longitude: typeof geo.longitude === "number" ? geo.longitude : null,
      isp: ((geo.connection as any)?.isp as string) ?? null,
      user_agent: clip(req.headers.get("user-agent"), 400),
    });
    return new Response(JSON.stringify({ ok: true }), { headers: { ...cors, "Content-Type": "application/json" } });
  } catch (e) {
    return new Response(JSON.stringify({ ok: false }), { status: 500, headers: { ...cors, "Content-Type": "application/json" } });
  }
});
