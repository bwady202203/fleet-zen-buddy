export type SammanClientMaterialLink = {
  client_id: string;
  material_type_id: string;
};

export function clientMaterialAssignmentKey(clientId: string, materialId: string) {
  return `${clientId}:${materialId}`;
}

export function buildClientMaterialAssignmentSet(links: SammanClientMaterialLink[]) {
  return new Set(links.map((link) => clientMaterialAssignmentKey(link.client_id, link.material_type_id)));
}

export function canAssignMaterialToClient(clientId: string, materialId: string, assignments: Set<string>) {
  return Boolean(clientId && materialId && !assignments.has(clientMaterialAssignmentKey(clientId, materialId)));
}
