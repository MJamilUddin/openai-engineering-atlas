import { BUILDINGS, getBuildingHp } from "./buildings";
const startingResources = {
  gold: 210,
  elixir: 130,
  stone: 180,
  workers: 2
};
let nextId = 1;
const makeBuilding = (kind, x, y, level = 1, toolId = null) => ({
  id: `${kind}-${nextId++}`,
  kind,
  toolId,
  x,
  y,
  level,
  hp: getBuildingHp(kind, level),
  lastCollectedAt: 0,
  firingCooldown: 0
});
const createVillage = () => {
  const state = {
    gridWidth: 14,
    gridHeight: 10,
    resources: { ...startingResources },
    buildings: [],
    raiders: [],
    projectiles: [],
    selectedBuildingId: null,
    raidTimer: 90,
    raidDuration: 90,
    raidActive: false,
    raidNumber: 0,
    message: "Stand up OpenAI systems, protect the Program Hub, and pass launch reviews.",
    now: 0
  };
  const townHall = makeBuilding("townHall", 6, 4, 1, "jira");
  townHall.lastCollectedAt = state.now;
  state.buildings.push(townHall);
  state.buildings.push(makeBuilding("goldMine", 4, 4, 1, "github"));
  state.buildings.push(makeBuilding("cannon", 8, 4, 1, "circleci"));
  state.buildings.push(makeBuilding("elixirPump", 10, 4, 1, "docker"));
  state.buildings.push(makeBuilding("barracks", 3, 7, 1, "datadog"));
  state.buildings.forEach((building) => {
    building.lastCollectedAt = state.now;
  });
  return state;
};
const getTownHall = (state) => state.buildings.find((building) => building.kind === "townHall");
const occupiedCells = (state, ignoredId) => {
  const occupied = /* @__PURE__ */ new Set();
  for (const building of state.buildings) {
    if (building.id === ignoredId) continue;
    const definition = BUILDINGS[building.kind];
    for (let x = building.x; x < building.x + definition.footprint; x += 1) {
      for (let y = building.y; y < building.y + definition.footprint; y += 1) {
        occupied.add(`${x},${y}`);
      }
    }
  }
  return occupied;
};
const createRaider = (x, y, raidNumber) => ({
  id: `raider-${nextId++}`,
  x,
  y,
  hp: 90 + raidNumber * 28,
  targetId: null,
  attackCooldown: 0
});
export {
  createRaider,
  createVillage,
  getTownHall,
  makeBuilding,
  occupiedCells
};
