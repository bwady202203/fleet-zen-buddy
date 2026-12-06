import { useMemo } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight, BarChart3, Printer } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableFooter, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { LOADS_MANAGEMENT_PATH } from "@/lib/registerNavigation";
import { buildLoadsCountReport, type CountLoad, type Period } from "@/lib/loadsCountReport";

const BATCH = 1000;

const fetchLoads = async (from: string, to: string): Promise<CountLoad[]> => {
  const all: CountLoad[] = [];
  for (let start = 0; ; start += BATCH) {
    let q = supabase.from("loads").select("id, load_number, date, companies(name)").order("date").order("id").range(start, start + BATCH - 1);
    if (from) q = q.gte("date", from);
    if (to) q = q.lte("date", to);
    const { data, error } = await q;
    if (error) throw error;
    all.push(...(data ?? []).map((l: any) => ({ load_number: l.load_number, date: l.date, company_name: l.companies?.name ?? null })));
    if (!data || data.length < BATCH) break;
  }
  return all;
};

const periodLabels: Record<Period, string> = { day: "يومي", month: "شهري", year: "سنوي" };

const LoadsCountReport = () => {
  const [params, setParams] = useSearchParams();
  const from = params.get("from") ?? "";
  const to = params.get("to") ?? "";
  const period = (params.get("period") as Period) || "month";
  const loadNumber = params.get("load") ?? "";
  const set = (k: string, v: string) => { const p = new URLSearchParams(params); v ? p.set(k, v) : p.delete(k); setParams(p, { replace: true }); };

  const { data = [], isLoading, error } = useQuery({ queryKey: ["loads-count-report", from, to], queryFn: () => fetchLoads(from, to) });
  const report = useMemo(() => buildLoadsCountReport(data, period, loadNumber), [data, period, loadNumber]);

  return (
    <div className="container mx-auto p-4 space-y-4" dir="rtl">
      <div className="flex items-center justify-between gap-2 print:hidden">
        <div className="flex items-center gap-2">
          <Link to={LOADS_MANAGEMENT_PATH}><Button variant="outline" size="icon" aria-label="رجوع"><ArrowRight className="h-4 w-4" /></Button></Link>
          <h1 className="text-2xl font-bold flex items-center gap-2"><BarChart3 className="h-6 w-6 text-primary" />تقرير عدد الشحنات</h1>
        </div>
        <Button variant="outline" onClick={() => window.print()}><Printer className="h-4 w-4 ml-2" />طباعة</Button>
      </div>

      <Card className="print:hidden">
        <CardContent className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-6">
          <div><Label htmlFor="load">رقم الشحنة</Label><Input id="load" value={loadNumber} onChange={(e) => set("load", e.target.value)} placeholder="ابحث برقم الشحنة" /></div>
          <div><Label htmlFor="from">من تاريخ</Label><Input id="from" type="date" value={from} onChange={(e) => set("from", e.target.value)} /></div>
          <div><Label htmlFor="to">إلى تاريخ</Label><Input id="to" type="date" value={to} onChange={(e) => set("to", e.target.value)} /></div>
          <div><Label>التجميع حسب الوقت</Label>
            <Select value={period} onValueChange={(v) => set("period", v)}>
              <SelectTrigger aria-label="التجميع حسب الوقت"><SelectValue /></SelectTrigger>
              <SelectContent>{(Object.keys(periodLabels) as Period[]).map((p) => <SelectItem key={p} value={p}>{periodLabels[p]}</SelectItem>)}</SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-2 gap-3">
        <Card><CardContent className="pt-6 text-center"><div className="text-sm text-muted-foreground">إجمالي الشحنات</div><div className="text-3xl font-bold text-primary">{report.total}</div></CardContent></Card>
        <Card><CardContent className="pt-6 text-center"><div className="text-sm text-muted-foreground">عدد الشركات</div><div className="text-3xl font-bold">{report.rows.length}</div></CardContent></Card>
      </div>

      <Card>
        <CardHeader><CardTitle>عدد الشحنات حسب الشركة ({periodLabels[period]})</CardTitle></CardHeader>
        <CardContent className="overflow-x-auto">
          {isLoading ? <p className="text-center py-8">جارٍ التحميل…</p> : error ? <p className="text-center py-8 text-destructive">تعذر تحميل الشحنات</p> : report.total === 0 ? <p className="text-center py-8 text-muted-foreground">لا توجد شحنات مطابقة</p> : (
            <Table>
              <TableHeader><TableRow>
                <TableHead className="text-right">الشركة</TableHead>
                {report.columns.map((c) => <TableHead key={c} className="text-center whitespace-nowrap">{c}</TableHead>)}
                <TableHead className="text-center">الإجمالي</TableHead>
              </TableRow></TableHeader>
              <TableBody>{report.rows.map((r) => (
                <TableRow key={r.company}>
                  <TableCell className="font-medium whitespace-nowrap">{r.company}</TableCell>
                  {report.columns.map((c) => <TableCell key={c} className="text-center">{r.counts[c] ?? "-"}</TableCell>)}
                  <TableCell className="text-center font-bold">{r.total}</TableCell>
                </TableRow>))}
              </TableBody>
              <TableFooter><TableRow>
                <TableCell className="font-bold">الإجمالي</TableCell>
                {report.columns.map((c) => <TableCell key={c} className="text-center font-bold">{report.columnTotals[c]}</TableCell>)}
                <TableCell className="text-center font-bold">{report.total}</TableCell>
              </TableRow></TableFooter>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default LoadsCountReport;
