import { useCallback, useEffect, useState } from "react";
import { Check, Package, Plus } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { readAllSammanRows } from "@/lib/sammanClientPrices";
import { buildClientMaterialAssignmentSet, canAssignMaterialToClient, clientMaterialAssignmentKey } from "@/lib/sammanMaterialAssignments";
import { toast } from "sonner";

type SammanMaterialsTableProps = {
  organizationId: string | null;
};

export default function SammanMaterialsTable({ organizationId }: SammanMaterialsTableProps) {
  const [materials, setMaterials] = useState<any[]>([]);
  const [clients, setClients] = useState<any[]>([]);
  const [assignments, setAssignments] = useState<Set<string>>(new Set());
  const [selectedClients, setSelectedClients] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [savingMaterialId, setSavingMaterialId] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!organizationId) return;
    setLoading(true);
    try {
      const [materialRows, clientRows, links] = await Promise.all([
        readAllSammanRows("samman_material_types", organizationId, "id,name"),
        readAllSammanRows("samman_clients", organizationId, "id,name"),
        readAllSammanRows("samman_client_material_prices", organizationId, "client_id,material_type_id"),
      ]);
      setMaterials(materialRows);
      setClients(clientRows);
      setAssignments(buildClientMaterialAssignmentSet(links));
    } catch (error: any) {
      toast.error(error.message || "تعذر تحميل المواد والعملاء");
    } finally {
      setLoading(false);
    }
  }, [organizationId]);

  useEffect(() => {
    setMaterials([]);
    setClients([]);
    setAssignments(new Set());
    setSelectedClients({});
    setLoading(Boolean(organizationId));
    load();
  }, [load]);

  const addMaterial = async (materialId: string) => {
    const clientId = selectedClients[materialId] || "";
    if (!organizationId || !canAssignMaterialToClient(clientId, materialId, assignments)) return;
    setSavingMaterialId(materialId);
    const { error } = await (supabase as any).from("samman_client_material_prices").insert({
      organization_id: organizationId,
      client_id: clientId,
      material_type_id: materialId,
      unit_price: 0,
    });
    if (error && error.code !== "23505") {
      toast.error(error.message);
    } else {
      setAssignments((current) => new Set(current).add(clientMaterialAssignmentKey(clientId, materialId)));
      if (error?.code === "23505") toast.info("هذه المادة مضافة بالفعل للعميل");
      else toast.success("تمت إضافة المادة للعميل بسعر ابتدائي صفر؛ يمكنك تعديله من صفحة العميل");
    }
    setSavingMaterialId(null);
  };

  return (
    <section className="space-y-4 rounded-xl border bg-card p-4" aria-labelledby="all-samman-materials-title">
      <div className="flex items-start gap-3">
        <Package className="mt-1 h-6 w-6 shrink-0 text-primary" aria-hidden="true" />
        <div>
          <h2 id="all-samman-materials-title" className="font-bold text-primary">جدول كل المواد</h2>
          <p className="mt-1 text-sm text-muted-foreground">اختر العميل بجانب المادة ثم اضغط إضافة. لا يمكن إضافة المادة مرتين للعميل نفسه.</p>
        </div>
      </div>

      {loading ? (
        <p role="status" className="py-6 text-center text-muted-foreground">جارٍ تحميل كل المواد…</p>
      ) : !organizationId ? (
        <p role="status" className="py-6 text-center text-muted-foreground">اختر الشركة لعرض المواد</p>
      ) : !materials.length ? (
        <p role="status" className="py-6 text-center text-muted-foreground">لا توجد مواد مسجلة</p>
      ) : !clients.length ? (
        <p role="status" className="py-6 text-center text-muted-foreground">أضف عميلًا أولًا لتتمكن من ربط المواد به</p>
      ) : (
        <div className="overflow-x-auto rounded-lg border">
          <table className="w-full min-w-[640px] text-sm">
            <thead>
              <tr>
                <th className="w-14 p-3 text-center">#</th>
                <th className="p-3 text-right">اسم المادة</th>
                <th className="p-3 text-right">اختر العميل</th>
                <th className="w-40 p-3 text-center">الإجراء</th>
              </tr>
            </thead>
            <tbody>
              {materials.map((material, index) => {
                const clientId = selectedClients[material.id] || "";
                const assigned = Boolean(clientId && assignments.has(clientMaterialAssignmentKey(clientId, material.id)));
                const saving = savingMaterialId === material.id;
                return (
                  <tr key={material.id} className="border-t">
                    <td className="p-3 text-center font-semibold">{index + 1}</td>
                    <td className="p-3 font-semibold">{material.name}</td>
                    <td className="p-3">
                      <select
                        aria-label={`اختر عميلًا للمادة ${material.name}`}
                        className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
                        value={clientId}
                        disabled={Boolean(savingMaterialId)}
                        onChange={(event) => setSelectedClients((current) => ({ ...current, [material.id]: event.target.value }))}
                      >
                        <option value="">اختر العميل</option>
                        {clients.map((client) => <option key={client.id} value={client.id}>{client.name}</option>)}
                      </select>
                    </td>
                    <td className="p-3 text-center">
                      <Button
                        size="sm"
                        variant={assigned ? "outline" : "default"}
                        disabled={!clientId || assigned || Boolean(savingMaterialId)}
                        aria-label={assigned ? `${material.name} مضافة للعميل المختار` : `إضافة ${material.name} للعميل المختار`}
                        onClick={() => addMaterial(material.id)}
                        className="gap-2"
                      >
                        {assigned ? <Check className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
                        {saving ? "جارٍ الإضافة…" : assigned ? "مضافة" : "إضافة"}
                      </Button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
