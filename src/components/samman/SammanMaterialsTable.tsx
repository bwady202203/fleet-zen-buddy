import { useCallback, useEffect, useState } from "react";
import { Check, Package, Pencil, Plus, Trash2, X } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useDeleteConfirmation } from "@/components/DeleteConfirmationDialog";
import { readAllSammanRows } from "@/lib/sammanClientPrices";
import { canDeleteMaterial, normalizeMaterialName, SAMMAN_MATERIAL_NAME_MAX, validateMaterialName } from "@/lib/sammanMaterials";
import { toast } from "sonner";

type SammanMaterialsTableProps = {
  organizationId: string | null;
};

const db = supabase as any;

export default function SammanMaterialsTable({ organizationId }: SammanMaterialsTableProps) {
  const { requestDelete, DeleteDialog } = useDeleteConfirmation();
  const [materials, setMaterials] = useState<any[]>([]);
  const [clientCounts, setClientCounts] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [newName, setNewName] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState("");

  const load = useCallback(async () => {
    if (!organizationId) return;
    try {
      const [materialRows, links] = await Promise.all([
        readAllSammanRows("samman_material_types", organizationId, "id,name"),
        readAllSammanRows("samman_client_material_prices", organizationId, "material_type_id,id"),
      ]);
      const counts: Record<string, number> = {};
      links.forEach((link: any) => { counts[link.material_type_id] = (counts[link.material_type_id] || 0) + 1; });
      setMaterials([...materialRows].sort((a: any, b: any) => String(a.name).localeCompare(String(b.name), "ar")));
      setClientCounts(counts);
    } catch (error: any) {
      toast.error(error.message || "تعذر تحميل المواد");
    } finally {
      setLoading(false);
    }
  }, [organizationId]);

  useEffect(() => {
    setMaterials([]); setClientCounts({}); setEditingId(null);
    setLoading(Boolean(organizationId));
    load();
  }, [load, organizationId]);

  const addMaterial = async () => {
    if (!organizationId || busy) return;
    const problem = validateMaterialName(newName, materials);
    if (problem) { toast.error(problem); return; }
    setBusy(true);
    const { error } = await db.from("samman_material_types").insert({ organization_id: organizationId, name: normalizeMaterialName(newName) });
    if (error) toast.error(error.code === "23505" ? "هذه المادة مسجلة مسبقًا" : error.message);
    else { toast.success("تمت إضافة المادة"); setNewName(""); await load(); }
    setBusy(false);
  };

  const saveEdit = async (material: any) => {
    if (!organizationId || busy) return;
    const name = normalizeMaterialName(editName);
    if (name === material.name) { setEditingId(null); return; }
    const problem = validateMaterialName(editName, materials, material.id);
    if (problem) { toast.error(problem); return; }
    setBusy(true);
    const { error } = await db.from("samman_material_types").update({ name }).eq("id", material.id).eq("organization_id", organizationId);
    if (error) toast.error(error.code === "23505" ? "هذه المادة مسجلة مسبقًا" : error.message);
    else { toast.success("تم تعديل اسم المادة"); setEditingId(null); await load(); }
    setBusy(false);
  };

  const deleteMaterial = async (material: any) => {
    if (!organizationId || busy) return;
    setBusy(true);
    const { count, error } = await db.from("samman_shipments").select("id", { count: "exact", head: true })
      .eq("organization_id", organizationId).eq("material_type_id", material.id);
    setBusy(false);
    if (error) { toast.error(error.message); return; }
    if (!canDeleteMaterial(count || 0)) {
      toast.error(`لا يمكن حذف «${material.name}» لأنها مستخدمة في ${count} شحنة. يمكنك تعديل اسمها بدلًا من الحذف.`);
      return;
    }
    const clients = clientCounts[material.id] || 0;
    requestDelete(async () => {
      setBusy(true);
      const { error: deleteError } = await db.from("samman_material_types").delete().eq("id", material.id).eq("organization_id", organizationId);
      if (deleteError) toast.error(deleteError.message);
      else { toast.success("تم حذف المادة"); await load(); }
      setBusy(false);
    }, {
      title: "حذف المادة",
      description: clients
        ? `سيتم حذف «${material.name}» نهائيًا مع سعرها المسجل عند ${clients} عميل.`
        : `سيتم حذف «${material.name}» نهائيًا. ليست مضافة لأي عميل.`,
    });
  };

  return (
    <section className="space-y-4 rounded-xl border bg-card p-4" aria-labelledby="all-samman-materials-title">
      <div className="flex items-start gap-3">
        <Package className="mt-1 h-6 w-6 shrink-0 text-primary" aria-hidden="true" />
        <div>
          <h2 id="all-samman-materials-title" className="font-bold text-primary">جدول المواد</h2>
          <p className="mt-1 text-sm text-muted-foreground">أضف المواد وعدّلها واحذفها من هنا. إضافة المادة للعميل وتحديد سعرها يتمان من صفحة «تفاصيل العميل».</p>
        </div>
      </div>

      <div className="grid gap-2 sm:grid-cols-[1fr_auto]">
        <Input aria-label="اسم المادة الجديدة" placeholder="اسم المادة الجديدة" value={newName} maxLength={SAMMAN_MATERIAL_NAME_MAX}
          onChange={(event) => setNewName(event.target.value)} onKeyDown={(event) => event.key === "Enter" && addMaterial()} />
        <Button disabled={busy || !organizationId || !newName.trim()} onClick={addMaterial} className="gap-2"><Plus className="h-4 w-4" />إضافة مادة</Button>
      </div>

      {loading ? (
        <p role="status" className="py-6 text-center text-muted-foreground">جارٍ تحميل المواد…</p>
      ) : !organizationId ? (
        <p role="status" className="py-6 text-center text-muted-foreground">اختر الشركة لعرض المواد</p>
      ) : !materials.length ? (
        <p role="status" className="py-6 text-center text-muted-foreground">لا توجد مواد مسجلة</p>
      ) : (
        <div className="overflow-x-auto rounded-lg border">
          <table className="w-full min-w-[520px] text-sm" aria-label="جدول المواد">
            <thead>
              <tr>
                <th className="w-14 p-3 text-center">#</th>
                <th className="p-3 text-right">اسم المادة</th>
                <th className="w-32 p-3 text-center">عدد العملاء</th>
                <th className="w-32 p-3 text-center">الإجراءات</th>
              </tr>
            </thead>
            <tbody>
              {materials.map((material, index) => {
                const editing = editingId === material.id;
                return (
                  <tr key={material.id} className="border-t">
                    <td className="p-3 text-center font-semibold">{index + 1}</td>
                    <td className="p-3 font-semibold">
                      {editing ? (
                        <Input autoFocus aria-label={`تعديل اسم ${material.name}`} value={editName} maxLength={SAMMAN_MATERIAL_NAME_MAX}
                          onChange={(event) => setEditName(event.target.value)}
                          onKeyDown={(event) => { if (event.key === "Enter") saveEdit(material); if (event.key === "Escape") setEditingId(null); }} />
                      ) : material.name}
                    </td>
                    <td className="p-3 text-center">{clientCounts[material.id] || 0}</td>
                    <td className="p-3">
                      <div className="flex items-center justify-center gap-1">
                        {editing ? <>
                          <Button size="icon" variant="outline" disabled={busy} aria-label={`حفظ اسم ${material.name}`} title="حفظ" onClick={() => saveEdit(material)}><Check className="h-4 w-4 text-primary" /></Button>
                          <Button size="icon" variant="ghost" disabled={busy} aria-label="إلغاء التعديل" title="إلغاء" onClick={() => setEditingId(null)}><X className="h-4 w-4" /></Button>
                        </> : <>
                          <Button size="icon" variant="outline" disabled={busy} aria-label={`تعديل ${material.name}`} title="تعديل" onClick={() => { setEditingId(material.id); setEditName(material.name); }}><Pencil className="h-4 w-4 text-primary" /></Button>
                          <Button size="icon" variant="ghost" disabled={busy} aria-label={`حذف ${material.name}`} title="حذف" onClick={() => deleteMaterial(material)}><Trash2 className="h-4 w-4 text-destructive" /></Button>
                        </>}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
      <DeleteDialog />
    </section>
  );
}
