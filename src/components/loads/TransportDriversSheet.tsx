import { useRef, useState } from "react";
import { Loader2, Plus, Save, Trash2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { cleanDriverInput, DRIVER_LIMITS, validateDriverSheet, type DriverInput } from "@/lib/transportDrivers";

type SheetRow = { key: string; id: string | null; input: DriverInput; original: DriverInput | null };
type SavedDriver = { id: string; driver_name: string; vehicle_number: string | null; vehicle_type: string | null };
const columns: { key: keyof DriverInput; label: string }[] = [
  { key: "name", label: "اسم السائق" },
  { key: "vehicle_number", label: "رقم السيارة" },
  { key: "vehicle_type", label: "نوع المركبة" },
];
const blankRow = (): SheetRow => ({ key: crypto.randomUUID(), id: null, input: { name: "", vehicle_number: "", vehicle_type: "" }, original: null });
const same = (a: DriverInput, b: DriverInput) => columns.every(column => a[column.key] === b[column.key]);

export default function TransportDriversSheet({ drivers, onSaveRow, onClose, onRefresh }: {
  drivers: SavedDriver[];
  onSaveRow: (id: string | null, input: DriverInput) => Promise<string>;
  onClose: () => void;
  onRefresh: () => Promise<unknown>;
}) {
  const [rows, setRows] = useState<SheetRow[]>(() => drivers.map(driver => {
    const input = { name: driver.driver_name, vehicle_number: driver.vehicle_number ?? "", vehicle_type: driver.vehicle_type ?? "" };
    return { key: driver.id, id: driver.id, input, original: { ...input } };
  }));
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState("");
  const tableRef = useRef<HTMLDivElement>(null);
  const isChanged = (row: SheetRow) => !row.original || !same(cleanDriverInput(row.input), row.original);
  const changed = rows.filter(isChanged);

  function update(key: string, field: keyof DriverInput, value: string) {
    setRows(previous => previous.map(row => row.key === key ? { ...row, input: { ...row.input, [field]: value } } : row));
    setErrors({}); setStatus("");
  }

  async function save() {
    if (saving || !changed.length) return;
    const validation = validateDriverSheet(rows.map(row => row.input), rows.map(isChanged));
    const invalid: Record<string, string> = {};
    validation.forEach((error, index) => { const row = rows[index]; if (error && row) invalid[row.key] = error; });
    setErrors(invalid);
    if (Object.keys(invalid).length) return;
    setSaving(true); setStatus("");
    let saved = 0;
    const failed: Record<string, string> = {};
    try {
      for (const row of changed) {
        const input = cleanDriverInput(row.input);
        try {
          const id = await onSaveRow(row.id, input);
          setRows(previous => previous.map(item => item.key === row.key ? { ...item, id, input, original: { ...input } } : item));
          saved++;
        } catch { failed[row.key] = "تعذر حفظ هذا الصف؛ أعد المحاولة"; }
      }
      await onRefresh();
      setErrors(failed);
      if (!Object.keys(failed).length) onClose();
      else setStatus(`تم حفظ ${saved} صف، وتعذر حفظ ${Object.keys(failed).length} صف.`);
    } finally { setSaving(false); }
  }

  return <div className="space-y-3">
    <div className="flex flex-wrap items-center justify-between gap-3 border-b pb-3">
      <h3 className="font-bold">تحرير جدول السائقين <span className="text-sm font-normal text-muted-foreground">({changed.length} صف غير محفوظ)</span></h3>
      <div className="flex gap-2">
        <Button variant="outline" className="gap-2" disabled={saving} onClick={() => { setRows(previous => [...previous, blankRow()]); setStatus(""); }}><Plus className="h-4 w-4" />إضافة صف</Button>
        <Button size="icon" title="حفظ التغييرات" aria-label="حفظ تغييرات الجدول" disabled={saving || !changed.length} onClick={() => void save()}>{saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}</Button>
        <Button size="icon" variant="outline" title="إلغاء التحرير" aria-label="إلغاء تحرير الجدول" disabled={saving} onClick={onClose}><X className="h-4 w-4" /></Button>
      </div>
    </div>
    {status && <p role="status" className="text-sm text-destructive">{status}</p>}
    <div ref={tableRef} className="overflow-x-auto rounded-md border">
      <Table className="min-w-[640px] table-fixed">
        <TableHeader><TableRow className="bg-muted">
          <TableHead className="w-12 text-center text-foreground">م</TableHead>
          {columns.map(column => <TableHead key={column.key} className="text-right font-bold text-foreground">{column.label}</TableHead>)}
          <TableHead className="w-14" />
        </TableRow></TableHeader>
        <TableBody>{rows.map((row, rowIndex) => <TableRow key={row.key}>
          <TableCell className="p-2 text-center tabular-nums text-muted-foreground">{rowIndex + 1}</TableCell>
          {columns.map((column, columnIndex) => <TableCell key={column.key} className="border-r p-0">
            <Input aria-label={`${column.label} الصف ${rowIndex + 1}`} aria-invalid={Boolean(errors[row.key])} data-sheet-row={rowIndex} data-sheet-col={columnIndex} type="text" maxLength={DRIVER_LIMITS[column.key]} className="h-11 rounded-none border-0 bg-background px-3 shadow-none focus-visible:ring-2 focus-visible:ring-inset" disabled={saving} value={row.input[column.key]} onChange={event => update(row.key, column.key, event.target.value)} onKeyDown={event => {
              if (event.key !== "ArrowUp" && event.key !== "ArrowDown" && event.key !== "Enter") return;
              event.preventDefault();
              const next = rowIndex + (event.key === "ArrowUp" ? -1 : 1);
              tableRef.current?.querySelector<HTMLInputElement>(`input[data-sheet-row="${next}"][data-sheet-col="${columnIndex}"]`)?.focus();
            }} />
            {columnIndex === 0 && errors[row.key] && <p role="alert" className="px-3 pb-2 text-xs text-destructive">{errors[row.key]}</p>}
          </TableCell>)}
          <TableCell className="p-1 text-center">{!row.id && <Button size="icon" variant="ghost" title="إزالة الصف الجديد" aria-label={`إزالة الصف الجديد ${rowIndex + 1}`} disabled={saving} onClick={() => setRows(previous => previous.filter(item => item.key !== row.key))}><Trash2 className="h-4 w-4 text-destructive" /></Button>}</TableCell>
        </TableRow>)}</TableBody>
      </Table>
    </div>
  </div>;
}