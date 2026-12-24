export const DATA_DOCUMENTS_BUCKET = "data-documents";
export function orderDocuments<T extends { id: string }>(items: T[], order: string[]): T[] {
  const positions = new Map(order.map((id, index) => [id, index]));
  return [...items].sort((a, b) => (positions.get(a.id) ?? order.length) - (positions.get(b.id) ?? order.length));
}
export function moveDocument(ids: string[], active: string, target: string): string[] {
  const from = ids.indexOf(active), to = ids.indexOf(target);
  if (from < 0 || to < 0 || from === to) return ids;
  const next = [...ids];
  next.splice(from, 1); next.splice(to, 0, active);
  return next;
}
export function documentMimeType(file: { type: string; name: string }) {
  if (file.type === "application/pdf" || /\.pdf$/i.test(file.name)) return "application/pdf";
  if (["image/png", "image/jpeg", "image/webp", "image/gif", "image/avif", "image/bmp"].includes(file.type)) return file.type;
  return null;
}
export function documentTitle(name: string) {
  return name.replace(/\.[^.]+$/, "").trim() || "مستند جديد";
}
export function downloadDocument(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 30000);
}
export function filterDocuments<T extends { id: string; title: string; folder_id: string | null; mime_type: string; created_at: string; file_size: number; is_important?: boolean }>(rows: T[], options: { folder: string; search: string; type: string; sort: string; importantOnly?: boolean }) {
  const search = options.search.trim().toLocaleLowerCase("ar");
  const filtered = rows.filter(row => (!options.importantOnly || row.is_important === true) && (options.folder === "all" || (options.folder === "none" ? !row.folder_id : row.folder_id === options.folder)) && row.title.toLocaleLowerCase("ar").includes(search) && (options.type === "all" || (options.type === "pdf" ? row.mime_type === "application/pdf" : row.mime_type.startsWith("image/"))));
  if (options.sort === "name") filtered.sort((a, b) => a.title.localeCompare(b.title, "ar") || a.id.localeCompare(b.id));
  if (options.sort === "newest" || options.sort === "oldest") filtered.sort((a, b) => (options.sort === "oldest" ? 1 : -1) * a.created_at.localeCompare(b.created_at) || a.id.localeCompare(b.id));
  if (options.sort === "size") filtered.sort((a, b) => b.file_size - a.file_size || a.id.localeCompare(b.id));
  return filtered;
}
export function validFolderName(name: string) { return name.trim().length >= 1 && name.trim().length <= 100; }
