import { describe, expect, test } from "bun:test";
import { documentMimeType, documentTitle, moveDocument, orderDocuments, filterDocuments, validFolderName } from "./dataDocuments.ts";
describe("Data Documents accepted files", () => {
  test("accepts pasted images", () => expect(documentMimeType({ type: "image/png", name: "image.png" })).toBe("image/png"));
  test("accepts PDF files even without clipboard MIME", () => expect(documentMimeType({ type: "", name: "report.PDF" })).toBe("application/pdf"));
  test("rejects HTML files", () => expect(documentMimeType({ type: "text/html", name: "report.html" })).toBeNull());
  test("uses the file name as editable title", () => expect(documentTitle("تقرير الشركة.pdf")).toBe("تقرير الشركة"));
});
describe("document ordering", () => {
  test("moves a card without removing other cards", () => expect(moveDocument(["a", "b", "c"], "c", "a")).toEqual(["c", "a", "b"]));
  test("restores saved order and retains newly added documents", () => expect(orderDocuments([{ id: "a" }, { id: "b" }, { id: "c" }], ["b", "a"]).map(row => row.id)).toEqual(["b", "a", "c"]));
  test("ignores missing drag targets", () => expect(moveDocument(["a", "b"], "a", "missing")).toEqual(["a", "b"]));
});
describe("document folders and filters", () => {
  const rows = [
    { id: "a", title: "عقد", folder_id: "one", mime_type: "application/pdf", created_at: "2026-01-01", file_size: 100 },
    { id: "b", title: "صورة", folder_id: null, mime_type: "image/png", created_at: "2026-02-01", file_size: 200 },
    { id: "c", title: "عقد جديد", folder_id: "two", mime_type: "application/pdf", created_at: "2026-03-01", file_size: 300 },
  ];
  const defaults = { folder: "all", search: "", type: "all", sort: "manual" };
  test("folders show only their documents", () => expect(filterDocuments(rows, { ...defaults, folder: "one" }).map(r => r.id)).toEqual(["a"]));
  test("unfiled documents remain accessible", () => expect(filterDocuments(rows, { ...defaults, folder: "none" }).map(r => r.id)).toEqual(["b"]));
  test("search and type combine", () => expect(filterDocuments(rows, { ...defaults, search: " عقد ", type: "pdf" }).map(r => r.id)).toEqual(["a", "c"]));
  test("newest date sort keeps all matching documents", () => expect(filterDocuments(rows, { ...defaults, sort: "newest" }).map(r => r.id)).toEqual(["c", "b", "a"]));
  test("moving a document changes its folder visibility", () => expect(filterDocuments(rows.map(r => r.id === "a" ? { ...r, folder_id: "two" } : r), { ...defaults, folder: "one" })).toEqual([]));
  test("important filter combines with folder and type without hiding ordinary rows by default", () => {
    const marked = rows.map(r => ({ ...r, is_important: r.id !== "b" }));
    expect(filterDocuments(marked, defaults).map(r => r.id)).toEqual(["a", "b", "c"]);
    expect(filterDocuments(marked, { ...defaults, importantOnly: true }).map(r => r.id)).toEqual(["a", "c"]);
    expect(filterDocuments(marked, { ...defaults, importantOnly: true, folder: "two", type: "pdf" }).map(r => r.id)).toEqual(["c"]);
    expect(filterDocuments(marked.map(r => ({ ...r, is_important: false })), { ...defaults, importantOnly: true })).toEqual([]);
  });
  test("folder names reject blank and overlong names", () => { expect(validFolderName(" ")).toBe(false); expect(validFolderName("أ".repeat(101))).toBe(false); expect(validFolderName("  عقود  ")).toBe(true); });
});
