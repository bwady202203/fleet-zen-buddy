import { expect, test } from "bun:test";
import { buildClientMaterialAssignmentSet, canAssignMaterialToClient, clientMaterialAssignmentKey } from "./sammanMaterialAssignments";

const clientId = "client-1";
const materialId = "material-1";

test("a material can be added to a client when the pair is not assigned", () => {
  const assignments = buildClientMaterialAssignmentSet([]);
  expect(canAssignMaterialToClient(clientId, materialId, assignments)).toBe(true);
});

test("the same material cannot be added twice to the same client", () => {
  const assignments = buildClientMaterialAssignmentSet([{ client_id: clientId, material_type_id: materialId }]);
  expect(canAssignMaterialToClient(clientId, materialId, assignments)).toBe(false);
});

test("the same material remains available for another client", () => {
  const assignments = buildClientMaterialAssignmentSet([{ client_id: clientId, material_type_id: materialId }]);
  expect(canAssignMaterialToClient("client-2", materialId, assignments)).toBe(true);
});

test("an assignment requires both a client and a material", () => {
  const assignments = new Set();
  expect(canAssignMaterialToClient("", materialId, assignments)).toBe(false);
  expect(canAssignMaterialToClient(clientId, "", assignments)).toBe(false);
});

test("assignment keys distinguish the client and material pair", () => {
  expect(clientMaterialAssignmentKey(clientId, materialId)).toBe("client-1:material-1");
});
