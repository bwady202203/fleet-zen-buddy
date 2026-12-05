export const LOADS_MANAGEMENT_PATH = "/loads";

export const getJournalEntryEditPath = (entryId: string): string =>
  `/accounting/journal-entries?id=${encodeURIComponent(entryId)}`;