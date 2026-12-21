import { test, expect } from "bun:test";
import { ACCOUNTING_WORKSPACES, validateWorkspaceJournal, workspaceAmountCents, workspaceLedger } from "./independentAccounting";

test("the three independent accounting sections have distinct workspace keys", () => {
  expect(ACCOUNTING_WORKSPACES.map(w => w.name)).toEqual(["نمارق الريادة", "سلطان حمد الجهني", "مؤسسة راجي حمد الجهني"]);
  expect(new Set(ACCOUNTING_WORKSPACES.map(w => w.key)).size).toBe(3);
});

test("workspace journals reject accounts from another workspace", () => {
  expect(validateWorkspaceJournal([{account_id:"other",debit:"10",credit:"",description:""},{account_id:"b",debit:"",credit:"10",description:""}], ["a","b"])).toContain("هذا القسم");
});
test("journals must balance exactly including decimals", () => {
  const lines = [{account_id:"a",debit:"0.30",credit:"",description:""},{account_id:"b",debit:"",credit:"0.30",description:""}];
  expect(validateWorkspaceJournal(lines,["a","b"])).toBeNull();
  expect(validateWorkspaceJournal([{...lines[0],debit:"0.31"},lines[1]],["a","b"])).toContain("غير متوازن");
});
test("amounts accept Arabic decimals but reject negatives and excess precision", () => {
  expect(workspaceAmountCents("١٢٫٣٠")).toBe(1230);
  expect(workspaceAmountCents("12,30")).toBe(1230);
  for (const raw of ["-1","1.001","Infinity","NaN"]) expect(workspaceAmountCents(raw)).toBeNull();
});
test("ledger includes both date boundaries and carries opening balances", () => {
  const movements = [
    {id:"3",date:"2026-12-31",entry_number:"3",description:"",debit:0,credit:2},
    {id:"1",date:"2026-11-30",entry_number:"1",description:"",debit:10,credit:0},
    {id:"2",date:"2026-12-01",entry_number:"2",description:"",debit:5,credit:0},
    {id:"4",date:"2027-01-01",entry_number:"4",description:"",debit:99,credit:0},
  ];
  const result = workspaceLedger(movements,"2026-12-01","2026-12-31");
  expect(result.opening).toBe(10); expect(result.rows.map(r=>r.id)).toEqual(["2","3"]); expect(result.closing).toBe(13);
});