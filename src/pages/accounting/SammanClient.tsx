import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowRight, Contact, Save, Package, Plus, Trash2 } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import SammanNavigation from "@/components/samman/SammanNavigation";
import SammanReturnLink from "@/components/samman/SammanReturnLink";
import { clientMaterialPriceSchema, readAllSammanRows } from "@/lib/sammanClientPrices";
import { toast } from "sonner";
import { DIESEL_CITIES } from "@/lib/sammanDiesel";
import { useDeleteConfirmation } from "@/components/DeleteConfirmationDialog";

export default function SammanClient() {
  const { clientId } = useParams();
  const { currentOrganizationId } = useAuth();
  const { requestDelete, DeleteDialog } = useDeleteConfirmation();
  const [client, setClient] = useState<any>(null);
  const [materials, setMaterials] = useState<any[]>([]);
  const [prices, setPrices] = useState<Record<string, string>>({});
  const [savedPrices, setSavedPrices] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [name, setName] = useState(""); const [phone, setPhone] = useState(""); const [address, setAddress] = useState("");
  const [dieselCity, setDieselCity] = useState("");
  const [selectedMaterialId, setSelectedMaterialId] = useState("");
  useEffect(() => {
    setClient(null); setPrices({}); setSavedPrices({}); setSelectedMaterialId(""); setLoading(true);
    if (!clientId || !currentOrganizationId) return;
    let active = true;
    Promise.all([
      (supabase as any).from("samman_clients").select("*").eq("id", clientId).eq("organization_id", currentOrganizationId).maybeSingle(),
      readAllSammanRows("samman_material_types", currentOrganizationId, "id,name"),
      readAllSammanRows("samman_client_material_prices", currentOrganizationId, "material_type_id,unit_price,id", { key: "client_id", value: clientId }),
    ]).then(([result, materialRows, priceRows]) => {
      if (!active) return;
      if (result.error) throw result.error;
      setClient(result.data); setMaterials(materialRows);
      setName(result.data?.name || ""); setPhone(result.data?.phone || ""); setAddress(result.data?.address || "");
      setDieselCity(result.data?.diesel_city || "");
      const next = Object.fromEntries(priceRows.map((r: any) => [r.material_type_id, String(r.unit_price)]));
      setPrices(next); setSavedPrices(next);
    }).catch((error) => { if (active) toast.error(error.message); }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [clientId, currentOrganizationId]);

  const savePrice = async (materialId: string) => {
    if (!clientId || !currentOrganizationId || client?.organization_id !== currentOrganizationId) return;
    const parsed = clientMaterialPriceSchema.safeParse(prices[materialId] || "");
    if (!parsed.success) { toast.error(parsed.error.issues[0]?.message || "راجع السعر"); return; }
    setSaving(materialId);
    const { error } = await (supabase as any).from("samman_client_material_prices").upsert({
      organization_id: currentOrganizationId, client_id: clientId, material_type_id: materialId, unit_price: parsed.data,
    }, { onConflict: "client_id,material_type_id" });
    if (error) toast.error(error.message);
    else { setSavedPrices((p) => ({ ...p, [materialId]: String(parsed.data) })); toast.success("تم حفظ سعر المادة للعميل"); }
    setSaving(null);
  };
  const addMaterial = () => {
    if (!selectedMaterialId) return;
    setPrices((current) => ({ ...current, [selectedMaterialId]: current[selectedMaterialId] ?? "" }));
    setSelectedMaterialId("");
  };
  const deleteMaterial = (material: any) => requestDelete(async () => {
    if (!clientId || !currentOrganizationId || client?.organization_id !== currentOrganizationId) return;
    setSaving(material.id);
    const { error } = await (supabase as any).from("samman_client_material_prices").delete()
      .eq("organization_id", currentOrganizationId).eq("client_id", clientId).eq("material_type_id", material.id);
    if (error) toast.error(error.message);
    else {
      setPrices((current) => { const next = { ...current }; delete next[material.id]; return next; });
      setSavedPrices((current) => { const next = { ...current }; delete next[material.id]; return next; });
      toast.success("تم حذف المادة من العميل");
    }
    setSaving(null);
  }, {
    title: "حذف المادة من العميل",
    description: `سيتم حذف «${material.name}» وسعرها من هذا العميل فقط، دون حذفها من بقية العملاء أو تغيير الفواتير القديمة.`,
  });
  const saveClient = async () => {
    if (!clientId || !currentOrganizationId || !name.trim()) return;
    setSaving("client");
    const { data, error } = await (supabase as any).from("samman_clients").update({ name: name.trim(), phone: phone.trim() || null, address: address.trim() || null, diesel_city: dieselCity || null })
      .eq("id", clientId).eq("organization_id", currentOrganizationId).select("*").single();
    if (error) toast.error(error.message); else { setClient(data); toast.success("تم حفظ بيانات العميل"); }
    setSaving(null);
  };
  const clientMaterials = materials.filter((material) => prices[material.id] !== undefined);
  const availableMaterials = materials.filter((material) => prices[material.id] === undefined);
  return <div className="samman-theme samman-page min-h-screen" dir="rtl"><SammanNavigation />
    <header className="border-b bg-card"><div className="container mx-auto flex items-center gap-3 px-4 py-3"><SammanReturnLink />
      <Contact className="h-6 w-6 text-primary" /><h1 className="text-lg font-bold">{client?.name || "بيانات العميل"}</h1></div></header>
    <main className="container mx-auto max-w-4xl space-y-5 px-4 py-6">
      <Button asChild variant="outline"><Link to="/samman/data?tab=client"><ArrowRight className="ml-2 h-4 w-4" />العملاء</Link></Button>
      {loading ? <p role="status">جارٍ تحميل العميل…</p> : !client ? <p role="status">العميل غير موجود أو غير متاح</p> :
        <Tabs defaultValue="materials" dir="rtl"><TabsList className="mb-5"><TabsTrigger value="details"><Contact className="ml-2 h-4 w-4" />بيانات العميل</TabsTrigger>
          <TabsTrigger value="materials"><Package className="ml-2 h-4 w-4" />المواد</TabsTrigger></TabsList>
          <TabsContent value="details" className="space-y-4">
            {[{ label: "اسم العميل", value: name, set: setName }, { label: "الهاتف", value: phone, set: setPhone }, { label: "العنوان", value: address, set: setAddress }].map((f) =>
              <div className="space-y-2" key={f.label}><Label>{f.label}</Label><Input aria-label={f.label} value={f.value} onChange={(e) => f.set(e.target.value)} /></div>)}
            <div className="space-y-2"><Label htmlFor="client-diesel-city">موقع الوصول — مدينة الديزل</Label><select id="client-diesel-city" className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm" value={dieselCity} onChange={(e) => setDieselCity(e.target.value)}><option value="">غير محدد</option>{DIESEL_CITIES.map((city) => <option key={city.value} value={city.value}>{city.label}</option>)}</select></div>
            <Button disabled={!!saving} onClick={saveClient}><Save className="ml-2 h-4 w-4" />حفظ بيانات العميل</Button>
          </TabsContent>
          <TabsContent value="materials" className="space-y-4"><h2 className="font-bold">مواد العميل — {client.name}</h2>
            <section className="space-y-3 rounded-xl border bg-card p-4" aria-labelledby="add-client-material">
              <h3 id="add-client-material" className="font-semibold text-primary">إضافة مادة للعميل</h3>
              <div className="grid gap-2 sm:grid-cols-[1fr_auto]">
                <select aria-label="اختر مادة لإضافتها" className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm" value={selectedMaterialId} onChange={(event) => setSelectedMaterialId(event.target.value)}>
                  <option value="">اختر المادة</option>
                  {availableMaterials.map((material) => <option key={material.id} value={material.id}>{material.name}</option>)}
                </select>
                <Button disabled={!selectedMaterialId || !!saving} onClick={addMaterial}><Plus className="ml-2 h-4 w-4" />إضافة المادة</Button>
              </div>
              {!availableMaterials.length && <p className="text-sm text-muted-foreground">كل المواد المسجلة مضافة لهذا العميل.</p>}
            </section>
            {!clientMaterials.length && <p className="py-6 text-center text-muted-foreground">لا توجد مواد مضافة لهذا العميل</p>}
            {clientMaterials.map((material) => <div key={material.id} className="grid grid-cols-1 items-center gap-3 border-b py-3 sm:grid-cols-[1fr_180px_auto_auto]">
              <div><h3 className="font-semibold">{material.name}</h3><span className="text-xs text-muted-foreground">{savedPrices[material.id] === undefined ? "أدخل السعر ثم احفظ المادة" : `السعر المحفوظ: ${savedPrices[material.id]} ر.س / طن`}</span></div>
              <Input aria-label={`سعر ${material.name}`} inputMode="decimal" value={prices[material.id] ?? ""} placeholder="سعر الطن (ر.س)" onChange={(e) => setPrices((p) => ({ ...p, [material.id]: e.target.value }))} />
              <Button aria-label={`حفظ سعر ${material.name}`} disabled={!!saving} onClick={() => savePrice(material.id)} className="gap-2"><Save className="h-4 w-4" />{saving === material.id ? "جارٍ الحفظ…" : "حفظ السعر"}</Button>
              <Button variant="outline" size="icon" aria-label={`حذف ${material.name} من العميل`} title="حذف المادة من العميل" disabled={!!saving} onClick={() => deleteMaterial(material)}><Trash2 className="h-4 w-4 text-destructive" /></Button>
            </div>)}
          </TabsContent>
        </Tabs>}
      <DeleteDialog />
    </main></div>;
}