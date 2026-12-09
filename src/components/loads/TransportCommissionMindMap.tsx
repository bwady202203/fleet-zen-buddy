import { CircleDollarSign, ListChecks, Network, Route, Scale } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Tables } from "@/integrations/supabase/types";

type CommissionRule = Tables<"transport_commission_rules">;
export type TransportCommissionMindMapRule = CommissionRule & { condition: string };

type RouteGroup = {
  key: string;
  fromLocation: string | null;
  toLocation: string | null;
  rules: TransportCommissionMindMapRule[];
};

function MindMapNode({ icon: Icon, label, value, detail, highlighted = false }: {
  icon: LucideIcon;
  label: string;
  value: string;
  detail?: string;
  highlighted?: boolean;
}) {
  return (
    <div className={`min-w-0 rounded-lg border p-3 ${highlighted ? "border-primary/30 bg-primary/5" : "bg-muted/30"}`}>
      <div className="flex items-center gap-2 text-xs font-semibold text-muted-foreground">
        <Icon className={`h-4 w-4 shrink-0 ${highlighted ? "text-primary" : ""}`} />
        <span>{label}</span>
      </div>
      <p className={`mt-2 break-words leading-6 ${highlighted ? "font-bold text-primary" : "font-semibold"}`}>{value}</p>
      {detail && <p className="mt-1 text-xs text-muted-foreground">{detail}</p>}
    </div>
  );
}

export default function TransportCommissionMindMap({ rules, loading, error, onRetry }: {
  rules: TransportCommissionMindMapRule[];
  loading: boolean;
  error: boolean;
  onRetry: () => void;
}) {
  if (loading) return <p className="py-10 text-center">جاري تحميل الخريطة الذهنية…</p>;
  if (error) return <div className="py-10 text-center"><Button variant="outline" onClick={onRetry}>إعادة المحاولة</Button></div>;
  if (!rules.length) {
    return (
      <div className="rounded-xl border border-dashed py-12 text-center">
        <Network className="mx-auto h-10 w-10 text-muted-foreground" />
        <p className="mt-4 font-semibold">لا توجد شروط لعرضها في الخريطة</p>
        <p className="mt-2 text-sm text-muted-foreground">أضف شرط عمولة ليظهر هنا مع مساره ومعياره وقيمته.</p>
      </div>
    );
  }

  const groups: RouteGroup[] = [];
  const groupIndexes = new Map<string, number>();
  for (const rule of rules) {
    const key = JSON.stringify([rule.from_location, rule.to_location]);
    const existingIndex = groupIndexes.get(key);
    if (existingIndex === undefined) {
      groupIndexes.set(key, groups.length);
      groups.push({ key, fromLocation: rule.from_location, toLocation: rule.to_location, rules: [rule] });
    } else {
      groups[existingIndex].rules.push(rule);
    }
  }

  return (
    <section aria-label="الخريطة الذهنية لشروط العمولات" className="min-w-0">
      <p className="mb-6 text-center text-sm leading-6 text-muted-foreground">
        كل فرع يمثل مسارًا، وتتفرع منه معايير الوزن وشروطه وقيم عمولة السائق المسجلة.
      </p>

      <div className="mx-auto flex w-fit max-w-full items-center gap-3 rounded-xl border border-primary/30 bg-primary/5 px-5 py-4 text-primary shadow-sm">
        <Network className="h-7 w-7 shrink-0" />
        <div>
          <h3 className="text-lg font-bold">شروط العمولات</h3>
          <p className="mt-1 text-xs">عدد الشروط: {rules.length}</p>
        </div>
      </div>
      <div aria-hidden="true" className="mx-auto h-7 w-px bg-primary/30" />

      <ol className="grid min-w-0 items-start gap-7 xl:grid-cols-2">
        {groups.map(group => (
          <li key={group.key} className="relative min-w-0 rounded-xl border border-primary/20 bg-card p-4 shadow-sm sm:p-5">
            <div aria-hidden="true" className="absolute -top-7 right-1/2 h-7 w-px bg-primary/30" />
            <div className="flex min-w-0 items-center gap-3 rounded-lg border bg-muted/30 p-3">
              <Route className="h-6 w-6 shrink-0 text-primary" />
              <div className="min-w-0">
                <p className="text-xs font-semibold text-muted-foreground">المسار</p>
                <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 font-bold">
                  <span className="break-words">{group.fromLocation ?? "أي موقع"}</span>
                  <span aria-hidden="true" className="text-primary">←</span>
                  <span className="break-words">{group.toLocation ?? "أي موقع"}</span>
                </div>
                <p className="mt-1 text-xs text-muted-foreground">{group.rules.length === 1 ? "شرط واحد" : `${group.rules.length} شروط`}</p>
              </div>
            </div>

            <div className="mt-5 space-y-4 border-r-2 border-primary/20 pr-4 sm:pr-5">
              {group.rules.map((rule, index) => (
                <article key={rule.id} className="relative min-w-0 rounded-lg border bg-background p-3 sm:p-4">
                  <span aria-hidden="true" className="absolute -right-4 top-7 h-0.5 w-4 bg-primary/30 sm:-right-5 sm:w-5" />
                  <div className="mb-3 flex items-center gap-2 text-sm font-bold text-muted-foreground">
                    <ListChecks className="h-4 w-4 text-primary" />
                    <span>الشرط {index + 1}</span>
                  </div>
                  <div className="grid min-w-0 gap-3 md:grid-cols-3">
                    <MindMapNode icon={Scale} label="المعيار" value="وزن التسليم" detail="يُقاس بالطن" />
                    <MindMapNode icon={ListChecks} label="الشرط" value={rule.condition} detail="الحد الأدنى شامل والأعلى غير شامل" />
                    <MindMapNode
                      icon={CircleDollarSign}
                      label="القيمة"
                      value={`${rule.amount.toLocaleString("en-US")} ريال`}
                      detail="عمولة السائق"
                      highlighted
                    />
                  </div>
                </article>
              ))}
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
