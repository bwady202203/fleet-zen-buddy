import { expect, test } from "bun:test";
import { canDeleteMaterial, normalizeMaterialName, validateMaterialName } from "./sammanMaterials";

const materials = [{ id: "m1", name: "3/8 RMIX" }, { id: "m2", name: "Sand" }];

test("a new material name is accepted and trimmed", () => {
  expect(validateMaterialName("  Base   Course ", materials)).toBeNull();
  expect(normalizeMaterialName("  Base   Course ")).toBe("Base Course");
});

test("an empty material name is rejected", () => {
  expect(validateMaterialName("   ", materials)).not.toBeNull();
});

test("a material cannot be added twice, whatever the letter case or spacing", () => {
  expect(validateMaterialName(" sand ", materials)).not.toBeNull();
});

test("renaming a material may keep its own name but not take another material's name", () => {
  expect(validateMaterialName("SAND", materials, "m2")).toBeNull();
  expect(validateMaterialName("3/8 rmix", materials, "m2")).not.toBeNull();
});

test("a material used in shipments cannot be deleted, an unused one can", () => {
  expect(canDeleteMaterial(3)).toBe(false);
  expect(canDeleteMaterial(0)).toBe(true);
});
