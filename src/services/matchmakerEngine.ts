import type {
  Project,
  ProjectRequirement,
  InventoryItem,
} from "../types";

type MatchStatus = "100% Ready" | "Almost Buildable" | "Needs Parts";

export type MatchResult = {
  project: Project;
  matchPercentage: number;
  status: MatchStatus;
  missingParts: { name: string; qtyNeeded: number }[];
  ownedPartsCount: number;
  totalPartsCount: number;
};

function normalizeName(name: string): string {
  return name.toLowerCase().trim();
}

function matchRequirement(
  userInventory: InventoryItem[],
  requirement: ProjectRequirement,
): { matchedQty: number; missingQty: number; matchedItem?: InventoryItem } {
  const reqNameNorm = normalizeName(requirement.component_name);

  const inventoryMatches = userInventory.filter((item) => {
    const itemNameNorm = normalizeName(item.component_name);

    if (requirement.is_optional) {
      const categoryMatch = item.category === requirement.component_name;
      return categoryMatch;
    }

    return itemNameNorm === reqNameNorm || item.category === requirement.component_name;
  });

  const totalAvailable = inventoryMatches.reduce((sum, item) => sum + item.qty, 0);
  const matchedQty = Math.min(totalAvailable, requirement.required_qty);
  const missingQty = Math.max(0, requirement.required_qty - totalAvailable);

  return {
    matchedQty,
    missingQty,
    matchedItem: inventoryMatches.length > 0 ? inventoryMatches[0] : undefined,
  };
}

export function calculateProjectMatch(
  userInventory: InventoryItem[],
  project: Project,
): MatchResult {
  const projectRequirements = loadProjectRequirements(project.id);

  const results = projectRequirements.map((req) => matchRequirement(userInventory, req));

  const matchedCount = results.reduce((sum, r) => sum + r.matchedQty, 0);
  const totalRequiredCount = projectRequirements.reduce((sum, r) => sum + r.required_qty, 0);
  const matchPercentage = totalRequiredCount > 0 ? Math.round((matchedCount / totalRequiredCount) * 100) : 0;

  const missingParts = results
    .filter((r) => r.missingQty > 0)
    .map((r) => {
      const req = projectRequirements.find((req) => {
        return req.required_qty - r.matchedQty === req.required_qty;
      });
      return {
        name: req?.component_name ?? r.matchedItem?.component_name ?? "Unknown",
        qtyNeeded: r.missingQty,
      };
    });

  const ownedPartsCount = userInventory.reduce((sum, item) => sum + item.qty, 0);

  let status: MatchStatus;
  if (matchPercentage === 100) {
    status = "100% Ready";
  } else if (matchPercentage >= 70) {
    status = "Almost Buildable";
  } else {
    status = "Needs Parts";
  }

  return {
    project,
    matchPercentage,
    status,
    missingParts,
    ownedPartsCount,
    totalPartsCount: totalRequiredCount,
  };
}

function loadProjectRequirements(projectId: string): ProjectRequirement[] {
  const projectRequirements: Record<string, ProjectRequirement[]> = {
    "project-crt-monitor": [
      { id: "crt-monitor-1", project_id: "project-crt-monitor", component_name: "CRT", required_qty: 1, is_optional: false },
      { id: "crt-monitor-2", project_id: "project-crt-monitor", component_name: "Flyback transformer", required_qty: 1, is_optional: false },
      { id: "crt-monitor-3", project_id: "project-crt-monitor", component_name: "Anode cap", required_qty: 1, is_optional: false },
      { id: "crt-monitor-4", project_id: "project-crt-monitor", component_name: "Oscilloscope", required_qty: 1, is_optional: true },
    ],
    "project-esp32-camera": [
      { id: "esp32-camera-1", project_id: "project-esp32-camera", component_name: "ESP32-WROOM-32", required_qty: 2, is_optional: false },
      { id: "esp32-camera-2", project_id: "project-esp32-camera", component_name: "Camera Module", required_qty: 2, is_optional: false },
      { id: "esp32-camera-3", project_id: "project-esp32-camera", component_name: "Lens", required_qty: 2, is_optional: true },
    ],
    "project-smart-irrigation": [
      { id: "smart-irrigation-1", project_id: "project-smart-irrigation", component_name: "ESP32", required_qty: 1, is_optional: false },
      { id: "smart-irrigation-2", project_id: "project-smart-irrigation", component_name: "Water Pump", required_qty: 1, is_optional: false },
      { id: "smart-irrigation-3", project_id: "project-smart-irrigation", component_name: "Sensors", required_qty: 3, is_optional: false },
      { id: "smart-irrigation-4", project_id: "project-smart-irrigation", component_name: "Solar Panel", required_qty: 1, is_optional: true },
    ],
  };

  return projectRequirements[projectId] || [];
}