export const getSammanReturnPath = (sammanOnly = false): string =>
  sammanOnly ? "/" : "/?tab=samman";

/** Tabs grouped under the Samman "الإضافات" icon, in display order. */
export const SAMMAN_ADDON_TABS = ["supplier", "client", "company", "commission", "material"] as const;

export const isSammanAddonTab = (tab: string | null | undefined): boolean =>
  (SAMMAN_ADDON_TABS as readonly string[]).includes(tab || "");
