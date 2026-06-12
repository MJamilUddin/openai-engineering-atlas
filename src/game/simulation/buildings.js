const scaleCost = (base, multiplier) => Object.fromEntries(
  Object.entries(base).map(([resource, value]) => [resource, Math.ceil((value ?? 0) * multiplier)])
);
const BUILDINGS = {
  townHall: {
    kind: "townHall",
    name: "Program Hub",
    shortName: "Hub",
    description: "OpenAI program center. Upgrades add coordination capacity and tougher launch reviews.",
    maxLevel: 5,
    footprint: 2,
    maxCount: 1,
    baseHp: 560,
    cost: {},
    upgradeCost: (level) => scaleCost({ gold: 180, stone: 80 }, level * 1.45),
    color: 11823672,
    accent: 15913338
  },
  goldMine: {
    kind: "goldMine",
    name: "Compute Pool",
    shortName: "GPU",
    description: "Accrues GPU capacity for experiments, serving work, and reliability upgrades.",
    maxLevel: 4,
    footprint: 1,
    baseHp: 180,
    cost: { stone: 45 },
    upgradeCost: (level) => scaleCost({ gold: 80, stone: 35 }, level * 1.35),
    color: 13868078,
    accent: 16769421
  },
  elixirPump: {
    kind: "elixirPump",
    name: "Eval Harness",
    shortName: "Eval",
    description: "Generates evaluation signal for model, product, and safety improvements.",
    maxLevel: 4,
    footprint: 1,
    baseHp: 160,
    cost: { gold: 50, stone: 20 },
    upgradeCost: (level) => scaleCost({ gold: 70, elixir: 45 }, level * 1.3),
    color: 12540093,
    accent: 16752372
  },
  cannon: {
    kind: "cannon",
    name: "Canary Guard",
    shortName: "CG",
    description: "Detects regressions and blocks launch-risk events during reviews.",
    maxLevel: 4,
    footprint: 1,
    baseHp: 260,
    cost: { gold: 90, stone: 70 },
    upgradeCost: (level) => scaleCost({ gold: 130, stone: 80 }, level * 1.35),
    color: 5462881,
    accent: 13884900
  },
  wall: {
    kind: "wall",
    name: "Safety Gate",
    shortName: "SG",
    description: "Lightweight checkpoint that absorbs policy, security, and launch-readiness risk.",
    maxLevel: 3,
    footprint: 1,
    baseHp: 300,
    cost: { stone: 25 },
    upgradeCost: (level) => scaleCost({ stone: 45, gold: 35 }, level * 1.25),
    color: 9214621,
    accent: 14279396
  },
  barracks: {
    kind: "barracks",
    name: "Oncall Pod",
    shortName: "Ops",
    description: "Adds engineers and improves passive infrastructure readiness.",
    maxLevel: 3,
    footprint: 1,
    baseHp: 230,
    cost: { gold: 120, elixir: 90, stone: 60 },
    upgradeCost: (level) => scaleCost({ gold: 150, elixir: 100 }, level * 1.4),
    color: 9125685,
    accent: 15961172
  }
};
const BUILD_ORDER = [
  "goldMine",
  "elixirPump",
  "cannon",
  "wall",
  "barracks"
];
const getBuildingHp = (kind, level) => Math.round(BUILDINGS[kind].baseHp * (1 + (level - 1) * 0.42));
export {
  BUILDINGS,
  BUILD_ORDER,
  getBuildingHp
};
