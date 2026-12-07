export const getSammanReturnPath = (sammanOnly = false): string =>
  sammanOnly ? "/" : "/?tab=samman";