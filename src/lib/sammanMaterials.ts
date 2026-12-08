export type SammanMaterialRow = { id: string; name: string };

export const SAMMAN_MATERIAL_NAME_MAX = 100;

export function normalizeMaterialName(value: string) {
  return String(value ?? "").trim().replace(/\s+/g, " ");
}

const comparable = (value: string) => normalizeMaterialName(value).toLocaleLowerCase("ar");

/** Returns an Arabic error message, or null when the name can be saved. `ignoreId` is the row being renamed. */
export function validateMaterialName(value: string, materials: SammanMaterialRow[], ignoreId?: string): string | null {
  const name = normalizeMaterialName(value);
  if (!name) return "اكتب اسم المادة";
  if (name.length > SAMMAN_MATERIAL_NAME_MAX) return `اسم المادة لا يزيد عن ${SAMMAN_MATERIAL_NAME_MAX} حرف`;
  if (materials.some((material) => material.id !== ignoreId && comparable(material.name) === comparable(name))) return "هذه المادة مسجلة مسبقًا";
  return null;
}

/** A material that appears on shipments stays, so old invoices keep showing its name. */
export function canDeleteMaterial(shipmentCount: number) {
  return shipmentCount === 0;
}
