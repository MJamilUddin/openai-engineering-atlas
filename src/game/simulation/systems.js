import { BUILDINGS, getBuildingHp } from "./buildings";
import { createRaider, getTownHall, makeBuilding, occupiedCells } from "./state";
const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
const canAfford = (resources, cost) => Object.entries(cost).every(([resource, amount]) => resources[resource] >= (amount ?? 0));
const spend = (resources, cost) => {
  for (const [resource, amount] of Object.entries(cost)) {
    resources[resource] -= amount ?? 0;
  }
};
const addResource = (resources, resource, amount) => {
  const townHallBonus = resource === "workers" ? 0 : 0;
  resources[resource] = Math.floor(resources[resource] + amount + townHallBonus);
};
const costText = (cost) => {
  const labels = {
    gold: "compute",
    elixir: "eval signal",
    stone: "infra capacity",
    workers: "engineers"
  };
  const parts = Object.entries(cost).filter(([, amount]) => (amount ?? 0) > 0).map(([resource, amount]) => `${amount} ${labels[resource]}`);
  return parts.length ? parts.join(", ") : "free";
};
const canPlaceBuilding = (state, kind, x, y) => {
  const definition = BUILDINGS[kind];
  if (definition.maxCount && state.buildings.filter((building) => building.kind === kind).length >= definition.maxCount) {
    return { ok: false, reason: "Maximum reached." };
  }
  if (x < 0 || y < 0 || x + definition.footprint > state.gridWidth || y + definition.footprint > state.gridHeight) {
    return { ok: false, reason: "Needs open workspace space." };
  }
  const occupied = occupiedCells(state);
  for (let cellX = x; cellX < x + definition.footprint; cellX += 1) {
    for (let cellY = y; cellY < y + definition.footprint; cellY += 1) {
      if (occupied.has(`${cellX},${cellY}`)) return { ok: false, reason: "That workspace slot is occupied." };
    }
  }
  if (!canAfford(state.resources, definition.cost)) return { ok: false, reason: `Need ${costText(definition.cost)}.` };
  return { ok: true };
};
const placeBuilding = (state, kind, x, y) => {
  const placement = canPlaceBuilding(state, kind, x, y);
  if (!placement.ok) {
    state.message = placement.reason ?? "Cannot place there.";
    return false;
  }
  const building = makeBuilding(kind, x, y);
  spend(state.resources, BUILDINGS[kind].cost);
  building.lastCollectedAt = state.now;
  state.buildings.push(building);
  state.selectedBuildingId = building.id;
  state.message = `${BUILDINGS[kind].name} added to the OpenAI workspace.`;
  return true;
};
const upgradeBuilding = (state, buildingId) => {
  const building = state.buildings.find((item) => item.id === buildingId);
  if (!building) return false;
  const definition = BUILDINGS[building.kind];
  if (building.level >= definition.maxLevel) {
    state.message = "This system is fully upgraded.";
    return false;
  }
  const cost = definition.upgradeCost(building.level);
  if (!canAfford(state.resources, cost)) {
    state.message = `Need ${costText(cost)}.`;
    return false;
  }
  spend(state.resources, cost);
  building.level += 1;
  building.hp = getBuildingHp(building.kind, building.level);
  state.message = `${definition.name} scaled to level ${building.level}.`;
  if (building.kind === "townHall") {
    state.raidDuration = clamp(90 - building.level * 6, 55, 90);
    state.resources.workers += 1;
  }
  return true;
};
const collectFromBuilding = (state, buildingId) => {
  const building = state.buildings.find((item) => item.id === buildingId);
  if (!building) return false;
  const elapsed = Math.max(0, state.now - building.lastCollectedAt);
  const minutes = elapsed / 60;
  let gained = 0;
  if (building.kind === "goldMine") {
    gained = Math.floor(minutes * (22 + building.level * 13));
    addResource(state.resources, "gold", gained);
  } else if (building.kind === "elixirPump") {
    gained = Math.floor(minutes * (18 + building.level * 12));
    addResource(state.resources, "elixir", gained);
  } else if (building.kind === "barracks") {
    gained = Math.floor(minutes * (7 + building.level * 5));
    addResource(state.resources, "stone", gained);
  }
  if (gained <= 0) {
    state.message = "No capacity ready yet.";
    return false;
  }
  building.lastCollectedAt = state.now;
  state.message = `Collected ${gained} capacity.`;
  return true;
};
const estimateStored = (state, building) => {
  const elapsed = Math.max(0, state.now - building.lastCollectedAt);
  const minutes = elapsed / 60;
  if (building.kind === "goldMine") return Math.floor(minutes * (22 + building.level * 13));
  if (building.kind === "elixirPump") return Math.floor(minutes * (18 + building.level * 12));
  if (building.kind === "barracks") return Math.floor(minutes * (7 + building.level * 5));
  return 0;
};
const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const buildingCenter = (building) => {
  const footprint = BUILDINGS[building.kind].footprint;
  return { x: building.x + footprint / 2, y: building.y + footprint / 2 };
};
const chooseTarget = (state, raider) => {
  const targets = state.buildings.filter((building) => building.hp > 0);
  return targets.sort((a, b) => {
    const aScore = a.kind === "townHall" ? -3 : a.kind === "wall" ? -1 : 0;
    const bScore = b.kind === "townHall" ? -3 : b.kind === "wall" ? -1 : 0;
    return distance(raider, buildingCenter(a)) + aScore - (distance(raider, buildingCenter(b)) + bScore);
  })[0];
};
const updateVillage = (state, deltaSeconds) => {
  state.now += deltaSeconds;
  const barracksLevels = state.buildings.filter((building) => building.kind === "barracks").reduce((sum, building) => sum + building.level, 0);
  state.resources.stone += deltaSeconds * (0.06 + barracksLevels * 0.03);
  if (!state.raidActive) {
    state.raidTimer -= deltaSeconds;
    if (state.raidTimer <= 0) startRaid(state);
  }
  if (state.raidActive) {
    updateRaiders(state, deltaSeconds);
    updateDefenses(state, deltaSeconds);
    updateProjectiles(state, deltaSeconds);
    cleanDestroyed(state);
    if (state.raiders.length === 0) {
      state.raidActive = false;
      state.raidTimer = state.raidDuration;
      state.message = "Launch review passed. The OpenAI workspace is stable.";
      state.resources.gold += 50 + state.raidNumber * 15;
      state.resources.elixir += 28 + state.raidNumber * 10;
    }
  }
  const townHall = getTownHall(state);
  if (!townHall) {
    state.message = "The Program Hub is down. Refresh to rebuild the workspace.";
  }
};
const startRaid = (state) => {
  state.raidActive = true;
  state.raidNumber += 1;
  state.raidTimer = 0;
  const count = 3 + Math.floor(state.raidNumber * 1.5);
  for (let index = 0; index < count; index += 1) {
    const side = index % 2 === 0 ? -1 : state.gridWidth + 1;
    state.raiders.push(createRaider(side, 1 + index * 2 % (state.gridHeight - 2), state.raidNumber));
  }
  state.message = `Launch review ${state.raidNumber} started. Canary Guards are live.`;
};
const triggerRaid = (state) => {
  if (state.raidActive) {
    state.message = "Launch review already active.";
    return false;
  }
  startRaid(state);
  return true;
};
const updateRaiders = (state, deltaSeconds) => {
  for (const raider of state.raiders) {
    const target = raider.targetId ? state.buildings.find((building) => building.id === raider.targetId && building.hp > 0) : chooseTarget(state, raider);
    if (!target) continue;
    raider.targetId = target.id;
    const center = buildingCenter(target);
    const gap = distance(raider, center);
    if (gap > 0.72) {
      const speed = target.kind === "wall" ? 0.72 : 0.92;
      raider.x += (center.x - raider.x) / gap * speed * deltaSeconds;
      raider.y += (center.y - raider.y) / gap * speed * deltaSeconds;
    } else {
      raider.attackCooldown -= deltaSeconds;
      if (raider.attackCooldown <= 0) {
        target.hp -= 34 + state.raidNumber * 4;
        raider.attackCooldown = 1.1;
        state.message = `${BUILDINGS[target.kind].name} is under review pressure.`;
      }
    }
  }
};
const updateDefenses = (state, deltaSeconds) => {
  for (const building of state.buildings) {
    if (building.kind !== "cannon" || building.hp <= 0) continue;
    building.firingCooldown -= deltaSeconds;
    if (building.firingCooldown > 0) continue;
    const center = buildingCenter(building);
    const range = 3.4 + building.level * 0.35;
    const target = state.raiders.filter((raider) => distance(center, raider) <= range).sort((a, b) => distance(center, a) - distance(center, b))[0];
    if (!target) continue;
    const projectile = {
      id: `shot-${Math.random().toString(16).slice(2)}`,
      x: center.x,
      y: center.y,
      targetId: target.id,
      damage: 44 + building.level * 22,
      speed: 7.4
    };
    state.projectiles.push(projectile);
    building.firingCooldown = clamp(1.25 - building.level * 0.12, 0.7, 1.25);
  }
};
const updateProjectiles = (state, deltaSeconds) => {
  const remaining = [];
  for (const projectile of state.projectiles) {
    const target = state.raiders.find((raider) => raider.id === projectile.targetId);
    if (!target) continue;
    const gap = distance(projectile, target);
    if (gap < 0.18) {
      target.hp -= projectile.damage;
      continue;
    }
    projectile.x += (target.x - projectile.x) / gap * projectile.speed * deltaSeconds;
    projectile.y += (target.y - projectile.y) / gap * projectile.speed * deltaSeconds;
    remaining.push(projectile);
  }
  state.projectiles = remaining;
  state.raiders = state.raiders.filter((raider) => raider.hp > 0);
};
const cleanDestroyed = (state) => {
  const before = state.buildings.length;
  state.buildings = state.buildings.filter((building) => building.hp > 0 || building.kind === "townHall");
  const townHall = getTownHall(state);
  if (townHall && townHall.hp <= 0) {
    state.raiders = [];
    state.projectiles = [];
  }
  if (state.buildings.length < before) {
    state.selectedBuildingId = null;
  }
};
export {
  canPlaceBuilding,
  collectFromBuilding,
  costText,
  estimateStored,
  placeBuilding,
  triggerRaid,
  updateVillage,
  upgradeBuilding
};
