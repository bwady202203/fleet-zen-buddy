/** Merges driver names from several directories into one de-duplicated, alphabetically sorted list. */
export function mergeDriverNames(...lists: (string | null | undefined)[][]): string[] {
  const seen = new Map<string, string>();
  for (const list of lists) for (const raw of list) {
    const name = String(raw ?? "").trim().replace(/\s+/g, " ");
    if (!name) continue;
    const key = name.toLocaleLowerCase("ar");
    if (!seen.has(key)) seen.set(key, name);
  }
  return [...seen.values()].sort((a, b) => a.localeCompare(b, "ar"));
}

export type DriverInput = { name: string; vehicle_number: string; vehicle_type: string };
export const DRIVER_LIMITS = { name: 100, vehicle_number: 30, vehicle_type: 50 } as const;

/** Delete only the confirmed IDs; retain failures for retry without repeating successes. */
export async function removeSelectedDrivers(ids: string[], remove: (id: string) => Promise<void>) {
  const removed: string[] = [];
  const failed: string[] = [];
  for (const id of new Set(ids)) {
    try { await remove(id); removed.push(id); }
    catch { failed.push(id); }
  }
  return { removed, failed };
}

const clean = (value: unknown) => String(value ?? "").trim().replace(/\s+/g, " ");
/** Two driver names are the same driver when they match ignoring spacing and letter case. */
export const driverKey = (name: unknown) => clean(name).toLocaleLowerCase("ar");
export const cleanDriverInput = (raw: Partial<DriverInput>): DriverInput => ({ name: clean(raw.name), vehicle_number: clean(raw.vehicle_number), vehicle_type: clean(raw.vehicle_type) });

/** Vehicle number registered for the chosen driver: visible records win, "" when none is recorded, null when the driver is not in the directory. */
export function driverVehicleNumber(drivers: { driver_name: string; vehicle_number: string | null; is_hidden?: boolean }[], name: string): string | null {
  const key = driverKey(name);
  if (!key) return null;
  const matches = drivers.filter(row => driverKey(row.driver_name) === key).sort((a, b) => Number(Boolean(a.is_hidden)) - Number(Boolean(b.is_hidden)));
  if (!matches.length) return null;
  return clean(matches.find(row => clean(row.vehicle_number))?.vehicle_number);
}

/** Returns why a driver cannot be saved, or null. `takenKeys` holds the keys of the other listed drivers. */
export function driverInputError(input: DriverInput, takenKeys: Set<string>): string | null {
  if (!input.name) return "اسم السائق مطلوب";
  if (input.name.length > DRIVER_LIMITS.name) return `اسم السائق أطول من ${DRIVER_LIMITS.name} حرف`;
  if (input.vehicle_number.length > DRIVER_LIMITS.vehicle_number) return `رقم السيارة أطول من ${DRIVER_LIMITS.vehicle_number} حرف`;
  if (input.vehicle_type.length > DRIVER_LIMITS.vehicle_type) return `نوع المركبة أطول من ${DRIVER_LIMITS.vehicle_type} حرف`;
  if (takenKeys.has(driverKey(input.name))) return "هذا السائق مسجل بالفعل";
  return null;
}

/** Validate changed rows against the final sheet; unchanged legacy duplicates do not block other edits. */
export function validateDriverSheet(rows: DriverInput[], changed: boolean[] = rows.map(() => true)): (string | null)[] {
  const cleaned = rows.map(cleanDriverInput);
  return cleaned.map((row, index) => changed[index] ? driverInputError(row, new Set(cleaned.filter((_, other) => other !== index).map(other => driverKey(other.name)))) : null);
}

const HEADER_CELLS = new Set(["الاسم", "اسم السائق", "السائق", "name", "driver", "driver name"]);

/** Reads rows copied from Excel (name, vehicle number, vehicle type per line) and separates the ones that cannot be added. */
export function parseDriverPaste(text: string, existingNames: string[]): { rows: DriverInput[]; skipped: { name: string; reason: string }[] } {
  const taken = new Set(existingNames.map(driverKey));
  const rows: DriverInput[] = [];
  const skipped: { name: string; reason: string }[] = [];
  text.split(/\r?\n/).forEach((line, index) => {
    if (!line.trim()) return;
    const cells = line.split("\t");
    const input = cleanDriverInput({ name: cells[0], vehicle_number: cells[1], vehicle_type: cells[2] });
    if (index === 0 && HEADER_CELLS.has(input.name.toLowerCase())) return;
    const error = driverInputError(input, taken);
    if (error) { skipped.push({ name: input.name || `السطر ${index + 1}`, reason: error }); return; }
    taken.add(driverKey(input.name));
    rows.push(input);
  });
  return { rows, skipped };
}
