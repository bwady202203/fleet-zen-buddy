import { useState, type FormEvent } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { ListChecks, Network, Pencil, Save, X, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useDeleteConfirmation } from "@/components/DeleteConfirmationDialog";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { transportCommissionSchema } from "@/lib/transportCommission";
import type { Tables } from "@/integrations/supabase/types";
import { TransportLocationSelect } from "@/components/loads/TransportContacts";
import TransportCommissionMindMap from "@/components/loads/TransportCommissionMindMap";

const emptyRuleForm = { min_weight: "", max_weight: "", amount: "", from_location: "", to_location: "" };
const ruleFields = [
  { key: "from_location", label: "من موقع (اختياري)", decimal: false },
  { key: "to_location", label: "إلى موقع (اختياري)", decimal: false },
  { key: "min_weight", label: "من وزن (طن) — شامل", decimal: true },
  { key: "max_weight", label: "إلى أقل من وزن (طن) — غير شامل", decimal: true },
  { key: "amount", label: "عمولة السائق (ريال)", decimal: true },
] as const;

type CommissionRule = Tables<"transport_commission_rules">;
/** Rule lists share one shape; Samman shipments keep their own table so they never change transport load commissions. */
export type CommissionRuleTable = "transport_commission_rules" | "samman_commission_rules";
const ruleQueryKey = (table: CommissionRuleTable, organizationId: string | null) =>
  [table === "samman_commission_rules" ? "samman-commission-rules" : "transport-commission-rules", organizationId];
type RuleDetails = Pick<CommissionRule, "min_weight" | "max_weight" | "amount" | "from_location" | "to_location">;

function weightCondition(rule: Pick<RuleDetails, "min_weight" | "max_weight">) {
  return `من ${rule.min_weight} طن (شامل) ${rule.max_weight === null ? "فأكثر" : `إلى أقل من ${rule.max_weight} طن`}`;
}

function ruleSummary(rule: RuleDetails) {
  return `من ${rule.from_location ?? "أي موقع"} إلى ${rule.to_location ?? "أي موقع"} • الشرط: ${weightCondition(rule)} • العمولة: ${rule.amount.toLocaleString("en-US")} ريال`;
}

export function useTransportCommissionRules(organizationId: string | null, enabled: boolean, table: CommissionRuleTable = "transport_commission_rules") {
  return useQuery({
    queryKey: ruleQueryKey(table, organizationId),
    enabled: Boolean(organizationId && enabled),
    queryFn: async () => {
      if (!organizationId) throw new Error("لم يتم تحديد الشركة");
      const rows: CommissionRule[] = [];
      for (let start = 0; ; start += 500) {
        const result = await supabase
          .from(table)
          .select("*")
          .eq("organization_id", organizationId)
          .order("min_weight")
          .order("id")
          .range(start, start + 499);
        if (result.error) throw result.error;
        rows.push(...result.data);
        if (result.data.length < 500) break;
      }
      return rows;
    },
  });
}

export default function TransportCommissionRules({ organizationId, userId, canCreate, table = "transport_commission_rules" }: { organizationId: string | null; userId?: string; canCreate: boolean; table?: CommissionRuleTable }) {
  const rules = useTransportCommissionRules(organizationId, true, table);
  const [form, setForm] = useState({ ...emptyRuleForm });
  const [editing, setEditing] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState("manage");
  const [error, setError] = useState("");
  const { toast } = useToast();
  const client = useQueryClient();
  const { requestDelete, DeleteDialog } = useDeleteConfirmation();

  async function save(event: FormEvent) {
    event.preventDefault();
    if (!organizationId || !userId || !canCreate || saving) return;
    const parsed = transportCommissionSchema.safeParse(form);
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "راجع القيم");
      return;
    }
    const rule = parsed.data;
    const sameRoute = (other: CommissionRule) =>
      (other.from_location ?? "") === (rule.from_location ?? "") &&
      (other.to_location ?? "") === (rule.to_location ?? "");
    if (rules.data?.some(other =>
      other.id !== editing &&
      sameRoute(other) &&
      rule.min_weight < (other.max_weight ?? Infinity) &&
      other.min_weight < (rule.max_weight ?? Infinity)
    )) {
      setError("هذه الشريحة تتداخل مع شرط مسجل لنفس المسار");
      return;
    }
    setSaving(true);
    setError("");
    try {
      const payload = {
        min_weight: rule.min_weight,
        max_weight: rule.max_weight,
        amount: rule.amount,
        from_location: rule.from_location,
        to_location: rule.to_location,
      };
      const result = editing
        ? await supabase.from(table).update(payload).eq("id", editing).eq("organization_id", organizationId).select("id").single()
        : await supabase.from(table).insert({ ...payload, organization_id: organizationId, created_by: userId }).select("id").single();
      if (result.error) throw result.error;
      await client.invalidateQueries({ queryKey: ruleQueryKey(table, organizationId) });
      setForm({ ...emptyRuleForm });
      setEditing(null);
      toast({
        title: editing ? "تم تعديل شرط العمولة" : "تمت إضافة شرط العمولة",
        description: ruleSummary(rule as RuleDetails),
      });
    } catch {
      setError("تعذر الحفظ؛ تأكد من عدم تداخل الشرائح وأعد المحاولة");
    } finally {
      setSaving(false);
    }
  }

  async function removeRule(rule: CommissionRule) {
    if (!organizationId || !canCreate || deletingId) return;
    setDeletingId(rule.id);
    try {
      const result = await supabase
        .from(table)
        .delete()
        .eq("id", rule.id)
        .eq("organization_id", organizationId)
        .select("id")
        .single();
      if (result.error) throw result.error;
      if (editing === rule.id) {
        setEditing(null);
        setForm({ ...emptyRuleForm });
      }
      await client.invalidateQueries({ queryKey: ruleQueryKey(table, organizationId) });
      toast({ title: "تم حذف شرط العمولة", description: ruleSummary(rule) });
    } catch {
      toast({ title: "تعذر حذف شرط العمولة", description: "لم يُحذف الشرط؛ تحقق من الصلاحية ثم أعد المحاولة.", variant: "destructive" });
    } finally {
      setDeletingId(null);
    }
  }

  function confirmDelete(rule: CommissionRule) {
    if (!organizationId || !canCreate || deletingId) return;
    requestDelete(() => { void removeRule(rule); }, {
      title: "حذف شرط العمولة",
      description: `سيتم حذف الشرط نهائيًا دون تغيير عمولات الحمولات المحفوظة سابقًا.\n${ruleSummary(rule)}`,
    });
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b pb-4">
        <h2 className="text-xl font-bold">شروط العمولات</h2>
        {activeTab === "manage" && (
          <Button
            type="button"
            variant="outline"
            className="gap-2"
            disabled={!canCreate || saving || Boolean(deletingId)}
            onClick={() => {
              setEditing(null);
              setForm({ ...emptyRuleForm });
              setError("");
              document.getElementById("rule-from_location")?.focus();
            }}
          >
            <Plus className="h-4 w-4" />إضافة شرط آخر
          </Button>
        )}
      </div>

      <Tabs dir="rtl" value={activeTab} onValueChange={setActiveTab} className="w-full min-w-0">
        <TabsList aria-label="أقسام شروط العمولات" className="grid h-auto w-full grid-cols-2 gap-2 bg-muted/60 p-1.5">
          <TabsTrigger value="manage" className="min-h-11 gap-2 px-3 py-2.5">
            <ListChecks className="h-4 w-4 shrink-0" />
            <span>إدارة الشروط</span>
          </TabsTrigger>
          <TabsTrigger value="map" className="min-h-11 gap-2 px-3 py-2.5">
            <Network className="h-4 w-4 shrink-0" />
            <span>الخريطة الذهنية</span>
          </TabsTrigger>
        </TabsList>

        <TabsContent value="manage" className="mt-5 space-y-6">
          <form onSubmit={save} className="space-y-4">
            <fieldset className="rounded-md border p-4 sm:p-5" disabled={!canCreate || saving}>
              <legend className="px-2 font-bold">{editing ? "تعديل شرط العمولة" : "تسجيل شرط عمولة"}</legend>
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
                {ruleFields.map(field => (
                  <div key={field.key} className="min-w-0 space-y-2">
                    <Label htmlFor={`rule-${field.key}`}>{field.label}</Label>
                    {field.key === "from_location" || field.key === "to_location" ? (
                      <TransportLocationSelect
                        id={`rule-${field.key}`}
                        label={field.key === "from_location" ? "من موقع" : "إلى موقع"}
                        value={form[field.key]}
                        onChange={name => setForm(prev => ({ ...prev, [field.key]: name }))}
                        organizationId={organizationId}
                        userId={userId}
                        canCreate={canCreate}
                        disabled={saving}
                        allLocations
                      />
                    ) : (
                      <Input
                        className="transport-white-field"
                        id={`rule-${field.key}`}
                        type="text"
                        inputMode="decimal"
                        dir="ltr"
                        value={form[field.key]}
                        placeholder={field.key === "max_weight" ? "بدون حد أعلى" : undefined}
                        onChange={event => setForm(prev => ({ ...prev, [field.key]: event.target.value }))}
                      />
                    )}
                  </div>
                ))}
              </div>
              <div className="mt-5 flex gap-2">
                <Button className="gap-2" disabled={saving || rules.isLoading || rules.isError}>
                  <Save className="h-4 w-4" />حفظ الشرط
                </Button>
                {editing && (
                  <Button
                    type="button"
                    variant="outline"
                    size="icon"
                    aria-label="إلغاء التعديل"
                    onClick={() => { setEditing(null); setForm({ ...emptyRuleForm }); }}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                )}
              </div>
            </fieldset>
            {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
          </form>

          {rules.isLoading ? (
            <p>جاري التحميل…</p>
          ) : rules.isError ? (
            <Button variant="outline" onClick={() => rules.refetch()}>إعادة المحاولة</Button>
          ) : !rules.data?.length ? (
            <p className="py-8 text-center text-muted-foreground">لا توجد شروط عمولة مسجلة</p>
          ) : (
            <div className="space-y-3" aria-label="تفاصيل شروط العمولات">
              {rules.data.map(rule => (
                <article key={rule.id} className="rounded-md border bg-card p-4">
                  <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    <div>
                      <p className="text-xs font-semibold text-muted-foreground">من موقع</p>
                      <p className="mt-1 break-words font-semibold">{rule.from_location ?? "أي موقع"}</p>
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-muted-foreground">إلى موقع</p>
                      <p className="mt-1 break-words font-semibold">{rule.to_location ?? "أي موقع"}</p>
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-muted-foreground">شرط الوزن</p>
                      <p className="mt-1 font-semibold">{weightCondition(rule)}</p>
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-muted-foreground">عمولة السائق</p>
                      <p className="mt-1 font-bold text-primary">{rule.amount.toLocaleString("en-US")} ريال</p>
                    </div>
                  </div>
                  <div className="mt-4 flex items-center justify-end gap-2 border-t pt-3">
                    <Button
                      size="icon"
                      variant="outline"
                      disabled={!canCreate || Boolean(deletingId)}
                      title="تعديل الشرط"
                      aria-label={`تعديل شرط ${rule.min_weight}`}
                      onClick={() => {
                        setEditing(rule.id);
                        setError("");
                        setForm({
                          min_weight: String(rule.min_weight),
                          max_weight: rule.max_weight === null ? "" : String(rule.max_weight),
                          amount: String(rule.amount),
                          from_location: rule.from_location ?? "",
                          to_location: rule.to_location ?? "",
                        });
                      }}
                    >
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button
                      size="icon"
                      variant="outline"
                      disabled={!canCreate || Boolean(deletingId)}
                      title="حذف الشرط"
                      aria-label={`حذف شرط ${rule.min_weight}`}
                      onClick={() => confirmDelete(rule)}
                    >
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="map" className="mt-5">
          <TransportCommissionMindMap
            rules={(rules.data ?? []).map(rule => ({ ...rule, condition: weightCondition(rule) }))}
            loading={rules.isLoading}
            error={rules.isError}
            onRetry={() => { void rules.refetch(); }}
          />
        </TabsContent>
      </Tabs>
      <DeleteDialog />
    </div>
  );
}
