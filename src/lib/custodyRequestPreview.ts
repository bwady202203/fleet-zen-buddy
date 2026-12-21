import type { CustodyRequestRecord } from "./custodyRequests";

export const canPreviewCustodyAmount = (raw: string, date: string) =>
  /^\d+(?:\.\d{1,2})?$/.test(raw) && Number.isFinite(Number(raw)) && Number(raw) > 0 &&
  /^\d{4}-\d{2}-\d{2}$/.test(date);

export const custodyDocumentFields = (record: CustodyRequestRecord) => ({
  amount: Number(record.amount), date: record.request_date,
  requestNo: record.request_number, description: record.description || "",
});