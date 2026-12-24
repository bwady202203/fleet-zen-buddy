// Excel clipboard uses tabs between cells and quoted cells for multiline values.
export function parseDataCardsPaste(text: string) {
  const matrix: string[][] = [];
  let row: string[] = [], cell = "", quoted = false;
  const source = text.replace(/^\uFEFF/, "").replace(/\r\n?/g, "\n");
  for (let i = 0; i < source.length; i++) {
    const ch = source[i];
    if (ch === '"' && (quoted || cell === "")) {
      if (quoted && source[i + 1] === '"') { cell += '"'; i++; }
      else quoted = !quoted;
    } else if (!quoted && (ch === "\t" || ch === "\n")) {
      row.push(cell); cell = "";
      if (ch === "\n") { matrix.push(row); row = []; }
    } else cell += ch;
  }
  if (quoted) throw new Error("أغلق علامات التنصيص في القيم الملصقة");
  row.push(cell); matrix.push(row);
  // A vertical list fills the six fields across a row, not six separate records.
  // Keep internal empty cells so a blank password or phone cannot shift columns.
  const vertical = matrix.every(cells => cells.length === 1);
  while (matrix.length && matrix[matrix.length - 1].every(value => !value.trim())) matrix.pop();
  const horizontal: string[][] = [];
  if (vertical) {
    const values = matrix.map(cells => cells[0]);
    for (let index = 0; index < values.length; index += 6) horizontal.push(values.slice(index, index + 6));
  }
  const nonempty = (vertical ? horizontal : matrix).filter(cells => cells.some(value => value.trim()));
  if (nonempty.some(cells => cells.length > 6)) throw new Error("الصق ستة أعمدة فقط حسب الترتيب الموضح");
  return nonempty.map(([title = "", number = "", secret = "", phone = "", category = "", notes = ""]) => ({
    title, number, secret, phone, category: category.trim() || "عام", notes,
  }));
}