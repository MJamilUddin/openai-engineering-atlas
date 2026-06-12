import Phaser from "phaser";
import "./style.css";
import { BUILDINGS, BUILD_ORDER, getBuildingHp } from "./game/simulation/buildings";
import { createVillage } from "./game/simulation/state";
import {
  canPlaceBuilding,
  collectFromBuilding,
  costText,
  estimateStored,
  placeBuilding,
  triggerRaid,
  updateVillage,
  upgradeBuilding
} from "./game/simulation/systems";
const state = createVillage();
const projects = [
  {
    id: "payments-service",
    name: "ChatGPT Realtime",
    villageName: "Realtime Workspace",
    summary: "Low-latency product surfaces, model streaming, user session state, and reliability paths.",
    stack: ["Responses API", "Realtime API", "Kubernetes", "Redis"],
    owner: "ChatGPT Product Engineering",
    status: "Active launch onboarding",
    progress: 38,
    mapX: 0.45,
    mapY: 0.5,
    sprite: "project-payments",
    state
  },
  {
    id: "identity-platform",
    name: "API Platform",
    villageName: "API Gateway",
    summary: "Developer API traffic, auth, rate limits, billing hooks, and SDK-facing reliability.",
    stack: ["OpenAI API", "OAuth", "Gateway", "Terraform"],
    owner: "API Platform",
    status: "Ready for system tour",
    progress: 24,
    mapX: 0.25,
    mapY: 0.32,
    sprite: "project-identity"
  },
  {
    id: "data-pipeline",
    name: "Eval Pipeline",
    villageName: "Eval Lab",
    summary: "Automated evals, regression suites, safety checks, dashboards, and launch scorecards.",
    stack: ["Evals", "Datasets", "Batch jobs", "Dashboards"],
    owner: "Research Platform",
    status: "Guided review path",
    progress: 52,
    mapX: 0.68,
    mapY: 0.35,
    sprite: "project-data"
  },
  {
    id: "deploy-platform",
    name: "Safety & Release",
    villageName: "Release Control",
    summary: "Staged rollouts, safety approvals, incident readiness, observability, and rollback muscle.",
    stack: ["CI", "Canaries", "Feature flags", "Observability"],
    owner: "Safety Systems",
    status: "Critical launch route",
    progress: 44,
    mapX: 0.62,
    mapY: 0.7,
    sprite: "project-deploy"
  }
];
const avatar = {
  name: "OpenAI Engineer",
  role: "Product Platform Engineer",
  level: 1,
  focusProjectId: "payments-service",
  tasks: [
    {
      id: "repo-map",
      title: "Map the ChatGPT Realtime repository",
      detail: "Find the service entrypoint, model-streaming path, package scripts, and local setup docs.",
      projectId: "payments-service",
      tool: "GitHub",
      icon: "task-repo",
      reward: { gold: 40, stone: 15 },
      done: false
    },
    {
      id: "local-run",
      title: "Run the OpenAI workspace locally",
      detail: "Start dependencies, boot the realtime API surface, and hit the readiness endpoint.",
      projectId: "payments-service",
      tool: "Docker Compose",
      icon: "task-terminal",
      reward: { elixir: 35, workers: 1 },
      done: false
    },
    {
      id: "deploy-tour",
      title: "Follow a launch from PR to staged rollout",
      detail: "Trace CI checks, eval gates, safety review, canary metrics, and rollback notes.",
      projectId: "deploy-platform",
      tool: "CI/CD",
      icon: "task-deploy",
      reward: { stone: 30, gold: 20 },
      done: false
    }
  ]
};
const toolCatalog = {
  jira: {
    name: "Jira",
    label: "Jira",
    status: "onboarded",
    buildingRole: "Planning Hall",
    summary: "Sprint planning, ticket ownership, incident follow-ups, and delivery visibility.",
    learn: [
      "Find the active project board and current sprint.",
      "Understand workflow: To Do, In Progress, Review, Done.",
      "Know where blockers, acceptance criteria, and dependency notes are captured."
    ],
    owner: "Delivery Operations"
  },
  github: {
    name: "GitHub",
    label: "GitHub",
    status: "not-onboarded",
    buildingRole: "Repository Mine",
    summary: "Source control, pull requests, code review, branch protection, and service history.",
    learn: [
      "Clone the service repository.",
      "Open recent pull requests and review team conventions.",
      "Find CODEOWNERS, CI checks, and release branches."
    ],
    owner: "Engineering Platform"
  },
  circleci: {
    name: "CircleCI",
    label: "CircleCI",
    status: "not-onboarded",
    buildingRole: "Build Tower",
    summary: "Continuous integration, regression suites, artifacts, and deployment promotion checks.",
    learn: [
      "Open the workflow for a recent pull request.",
      "Identify unit, integration, and deploy jobs.",
      "Know how to rerun a failed check without masking a real regression."
    ],
    owner: "Developer Experience"
  },
  docker: {
    name: "Docker",
    label: "Docker",
    status: "not-onboarded",
    buildingRole: "Local Runtime Pump",
    summary: "Local dependencies, service containers, health checks, and repeatable developer setup.",
    learn: [
      "Start the local Compose stack.",
      "Check API, cache, queue, and database containers.",
      "Reset local state without affecting shared fixtures."
    ],
    owner: "Platform Engineering"
  },
  datadog: {
    name: "Datadog",
    label: "Datadog",
    status: "onboarded",
    buildingRole: "Observability Pod",
    summary: "Dashboards, traces, logs, alerts, latency, and production troubleshooting.",
    learn: [
      "Open the service page.",
      "Find error rate, latency, saturation, and dependency dashboards.",
      "Know the escalation path for incident alerts."
    ],
    owner: "SRE"
  }
};
const isToolOnboarded = (toolId) => toolCatalog[toolId]?.status === "onboarded";
let activeView = "village";
let activeProjectId = "payments-service";
let buildMode = null;
let sceneBridge = null;
let toastTimer = 0;
let lastInspectSignature = "";
let buildTrayCollapsed = false;
const viewHeaders = {
  world: {
    title: "Portfolio Map",
    subtitle: () => `${projects.length} OpenAI systems to inspect`,
    status: (project) => `${project.name}: ${project.status}`
  },
  village: {
    title: (project) => `${project.name} Workspace`,
    subtitle: (project, townHall) => `${project.villageName} · Build and scale launch systems · Hub ${townHall?.level ?? 0}`,
    status: () => state.raidActive ? `Launch review ${state.raidNumber}: ${state.raiders.length} risks active` : `Next launch review in ${Math.ceil(state.raidTimer)}s`
  },
  avatar: {
    title: "Engineer Onboarding",
    subtitle: () => `${avatar.role} · Level ${avatar.level}`,
    status: () => `${avatar.tasks.filter((task) => !task.done).length} onboarding tasks remaining`
  }
};
const resourceLabels = {
  gold: "Compute",
  elixir: "Eval Signal",
  stone: "Infra",
  workers: "Engineers"
};
const resourceColors = {
  gold: "var(--gold)",
  elixir: "var(--elixir)",
  stone: "var(--stone)",
  workers: "var(--ok)"
};
const resourceIcons = {
  gold: "/assets/sprites/gold-icon.svg",
  elixir: "/assets/sprites/elixir-icon.svg",
  stone: "/assets/sprites/stone-icon.svg",
  workers: "/assets/sprites/workers-icon.svg"
};
const logoFiles = {
  openai: { path: "/assets/logos/openai.svg", label: "OpenAI" },
  github: { path: "/assets/logos/github.svg", label: "GitHub" },
  docker: { path: "/assets/logos/docker.svg", label: "Docker" },
  circleci: { path: "/assets/logos/circleci.svg", label: "CircleCI" },
  jira: { path: "/assets/logos/jira.svg", label: "Jira" },
  datadog: { path: "/assets/logos/datadog.svg", label: "Datadog" },
  kubernetes: { path: "/assets/logos/kubernetes.svg", label: "Kubernetes" },
  redis: { path: "/assets/logos/redis.svg", label: "Redis" },
  terraform: { path: "/assets/logos/terraform.svg", label: "Terraform" }
};
const textLogoMap = {
  "API Platform": "openai",
  "ChatGPT Product Engineering": "openai",
  "ChatGPT Realtime": "openai",
  "Docker Compose": "docker",
  "OpenAI API": "openai",
  "Realtime API": "openai",
  "Responses API": "openai",
  "CI/CD": "circleci",
  CircleCI: "circleci",
  Datadog: "datadog",
  Docker: "docker",
  GitHub: "github",
  Jira: "jira",
  Kubernetes: "kubernetes",
  Redis: "redis",
  Terraform: "terraform"
};
const logoForText = (text) => textLogoMap[text] ?? null;
const logoImg = (logoId, className = "brand-logo") => {
  const logo = logoFiles[logoId];
  if (!logo) return "";
  return `<img class="${className}" src="${logo.path}" alt="${logo.label} logo">`;
};
const logoChip = (label) => {
  const logoId = logoForText(label);
  return `<span class="logo-chip">${logoImg(logoId, "logo-chip-icon")}<span>${label}</span></span>`;
};
const buildingSprites = {
  townHall: "town-hall",
  goldMine: "gold-mine",
  elixirPump: "elixir-pump",
  cannon: "cannon",
  wall: "wall",
  barracks: "barracks"
};
const spriteFiles = {
  "engineering-world-map": { path: "/assets/sprites/engineering-world-map.svg", width: 960, height: 540 },
  "tile-grass": { path: "/assets/sprites/terrain-grass.svg", size: 32 },
  "town-hall": { path: "/assets/sprites/town-hall.svg", size: 64 },
  "gold-mine": { path: "/assets/sprites/gold-mine.svg", size: 32 },
  "elixir-pump": { path: "/assets/sprites/elixir-pump.svg", size: 32 },
  cannon: { path: "/assets/sprites/cannon.svg", size: 32 },
  wall: { path: "/assets/sprites/wall.svg", size: 32 },
  barracks: { path: "/assets/sprites/barracks.svg", size: 32 },
  raider: { path: "/assets/sprites/raider.svg", size: 24 },
  worker: { path: "/assets/sprites/worker.svg", size: 24 },
  projectile: { path: "/assets/sprites/projectile.svg", size: 16 },
  "project-payments": { path: "/assets/sprites/project-payments.svg", size: 48 },
  "project-identity": { path: "/assets/sprites/project-identity.svg", size: 48 },
  "project-data": { path: "/assets/sprites/project-data.svg", size: 48 },
  "project-deploy": { path: "/assets/sprites/project-deploy.svg", size: 48 },
  "avatar-engineer": { path: "/assets/sprites/avatar-engineer.svg", size: 64 },
  "task-repo": { path: "/assets/sprites/task-repo.svg", size: 24 },
  "task-terminal": { path: "/assets/sprites/task-terminal.svg", size: 24 },
  "task-deploy": { path: "/assets/sprites/task-deploy.svg", size: 24 },
  ...Object.fromEntries(Object.entries(logoFiles).map(([key, logo]) => [`logo-${key}`, { path: logo.path, size: 28 }]))
};
const activeProject = () => projects.find((project) => project.id === activeProjectId) ?? projects[0];
const isVillageProject = () => activeProject().id === "payments-service";
const setActiveView = (view) => {
  activeView = view;
  buildMode = null;
  state.selectedBuildingId = null;
  lastInspectSignature = "";
  sceneBridge?.setBuildMode(null);
  sceneBridge?.layout();
  updateHud();
  flashMessage(view === "world" ? "OpenAI portfolio opened." : view === "avatar" ? "Engineer onboarding opened." : `${activeProject().name} workspace opened.`);
};
const setActiveProject = (projectId, nextView = activeView) => {
  activeProjectId = projectId;
  avatar.focusProjectId = projectId;
  if (projectId !== "payments-service" && nextView === "village") {
    nextView = "world";
  }
  setActiveView(nextView);
};
class GameScene extends Phaser.Scene {
  terrain;
  marker;
  entities;
  spriteLayer;
  effects = [];
  buildingImages = new Map();
  raiderImages = new Map();
  projectileImages = new Map();
  projectImages = new Map();
  toolLogoImages = new Map();
  worldLabels = new Map();
  toolLabels = new Map();
  workerImages = [];
  tileImages = [];
  avatarImage = null;
  hoverCell = null;
  originX = 0;
  originY = 0;
  tileSize = 58;
  pulse = 0;
  worldMapImage = null;
  constructor() {
    super("GameScene");
  }
  preload() {
    for (const [key, asset] of Object.entries(spriteFiles)) {
      this.load.svg(key, asset.path, {
        width: asset.width ?? asset.size,
        height: asset.height ?? asset.size
      });
    }
  }
  create() {
    sceneBridge = this;
    this.terrain = this.add.graphics();
    this.spriteLayer = this.add.container(0, 0);
    this.marker = this.add.graphics();
    this.entities = this.add.graphics();
    this.scale.on("resize", this.layout, this);
    this.layout();
    this.input.on("pointermove", (pointer) => {
      this.hoverCell = this.pointerToCell(pointer);
      this.drawPlacementMarker();
    });
    this.input.on("pointerdown", (pointer) => this.handlePointer(pointer));
  }
  update(_, delta) {
    if (activeView === "village" && isVillageProject()) {
      updateVillage(state, delta / 1e3);
    }
    this.pulse += delta / 1e3;
    for (const effect of this.effects) effect.age += delta / 1e3;
    this.effects = this.effects.filter((effect) => effect.age < effect.duration);
    this.drawScene();
    updateHud();
  }
  setBuildMode(kind) {
    buildMode = kind;
    this.drawPlacementMarker();
  }
  layout() {
    const width = this.scale.width;
    const height = this.scale.height;
    const area = this.playArea();
    this.tileSize = Phaser.Math.Clamp(Math.floor(Math.min(width / 17, height / 13)), 38, 64);
    this.originX = Math.floor(area.left + (area.width - state.gridWidth * this.tileSize) / 2);
    this.originY = Math.floor((height - state.gridHeight * this.tileSize) / 2 + 34);
    this.drawScene();
  }
  playArea() {
    const width = this.scale.width;
    const left = width <= 620 ? 14 : 232;
    const right = 14;
    return {
      left,
      right,
      width: Math.max(320, width - left - right)
    };
  }
  worldMapRect() {
    const area = this.playArea();
    const height = this.scale.height;
    const top = this.scale.width <= 620 ? 204 : 108;
    const bottom = this.scale.width <= 620 ? 20 : 28;
    const maxW = Math.max(320, area.width - 36);
    const maxH = Math.max(220, height - top - bottom);
    const aspect = 16 / 9;
    let mapW = maxW;
    let mapH = mapW / aspect;
    if (mapH > maxH) {
      mapH = maxH;
      mapW = mapH * aspect;
    }
    return {
      x: area.left + (area.width - mapW) / 2,
      y: top + (maxH - mapH) / 2,
      width: mapW,
      height: mapH
    };
  }
  projectPoint(project) {
    const rect = this.worldMapRect();
    return {
      x: rect.x + rect.width * project.mapX,
      y: rect.y + rect.height * project.mapY
    };
  }
  cellToWorld(x, y) {
    return {
      x: this.originX + x * this.tileSize,
      y: this.originY + y * this.tileSize
    };
  }
  pointerToCell(pointer) {
    return {
      x: Math.floor((pointer.x - this.originX) / this.tileSize),
      y: Math.floor((pointer.y - this.originY) / this.tileSize)
    };
  }
  findBuildingAt(x, y) {
    return state.buildings.find((building) => {
      const footprint = BUILDINGS[building.kind].footprint;
      return x >= building.x && y >= building.y && x < building.x + footprint && y < building.y + footprint;
    });
  }
  handlePointer(pointer) {
    if (activeView === "world") {
      const project = this.projectAtPointer(pointer);
      if (project) {
        setActiveProject(project.id, project.id === "payments-service" ? "village" : "world");
        flashMessage(`${project.name} selected.`);
      }
      return;
    }
    if (activeView !== "village" || !isVillageProject()) return;
    const cell = this.pointerToCell(pointer);
    if (cell.x < 0 || cell.y < 0 || cell.x >= state.gridWidth || cell.y >= state.gridHeight) return;
    if (buildMode) {
      const placed = placeBuilding(state, buildMode, cell.x, cell.y);
      if (placed) {
        this.spawnEffect(cell.x + 0.5, cell.y + 0.5, BUILDINGS[buildMode].accent, "build");
        this.setBuildMode(null);
      } else {
        this.spawnEffect(cell.x + 0.5, cell.y + 0.5, 15756624, "deny");
      }
      flashMessage(state.message);
      updateHud();
      return;
    }
    const building = this.findBuildingAt(cell.x, cell.y);
    state.selectedBuildingId = building?.id ?? null;
    this.spawnEffect(cell.x + 0.5, cell.y + 0.5, building ? BUILDINGS[building.kind].accent : 14603944, "tap");
    if (building?.toolId) {
      openToolOverlay(building.toolId);
    }
    updateHud();
  }
  projectAtPointer(pointer) {
    return projects.find((project) => {
      const { x, y } = this.projectPoint(project);
      return Phaser.Math.Distance.Between(pointer.x, pointer.y, x, y) < 54;
    });
  }
  spawnEffect(x, y, color, kind = "tap") {
    this.effects.push({
      x,
      y,
      color,
      kind,
      age: 0,
      duration: kind === "deny" ? 0.42 : 0.75
    });
  }
  drawTerrain() {
    if (!this.terrain) return;
    this.terrain.clear();
    this.cameras.main.setBackgroundColor("#102011");
    const boardW = state.gridWidth * this.tileSize;
    const boardH = state.gridHeight * this.tileSize;
    this.terrain.fillStyle(2310437, 1);
    this.terrain.fillRoundedRect(this.originX - 18, this.originY - 18, boardW + 36, boardH + 36, 18);
    this.terrain.lineStyle(2, 11487585, 0.15);
    this.terrain.strokeRoundedRect(this.originX - 18, this.originY - 18, boardW + 36, boardH + 36, 18);
    for (let y = 0; y < state.gridHeight; y += 1) {
      for (let x = 0; x < state.gridWidth; x += 1) {
        const tileIndex = y * state.gridWidth + x;
        const world = this.cellToWorld(x, y);
        this.terrain.fillStyle((x + y) % 2 === 0 ? 3695419 : 3299384, 1);
        this.terrain.fillRoundedRect(world.x + 3, world.y + 3, this.tileSize - 6, this.tileSize - 6, 7);
        if (!this.tileImages[tileIndex]) {
          const tile = this.add.image(0, 0, "tile-grass");
          tile.setOrigin(0, 0);
          tile.setDepth(-10);
          this.spriteLayer.add(tile);
          this.tileImages[tileIndex] = tile;
        }
        this.tileImages[tileIndex].setVisible(true);
        this.tileImages[tileIndex].setPosition(world.x + 5, world.y + 5);
        this.tileImages[tileIndex].setDisplaySize(this.tileSize - 10, this.tileSize - 10);
        this.tileImages[tileIndex].setAlpha((x + y) % 2 === 0 ? 0.48 : 0.38);
        this.terrain.lineStyle(1, 2448430, 0.28);
        this.terrain.strokeRoundedRect(world.x + 3, world.y + 3, this.tileSize - 6, this.tileSize - 6, 7);
      }
    }
    this.terrain.fillStyle(8233309, 0.24);
    for (let index = 0; index < 36; index += 1) {
      const x = this.originX + index * 73 % Math.max(1, boardW);
      const y = this.originY + index * 41 % Math.max(1, boardH);
      this.terrain.fillEllipse(x, y, 14, 5);
    }
    this.drawGrassDetails(boardW, boardH);
  }
  drawGrassDetails(boardW, boardH) {
    const colors = [6593892, 7444804, 8812620, 13872955, 14133208];
    for (let index = 0; index < 58; index += 1) {
      const x = this.originX + 18 + index * 97 % Math.max(1, boardW - 36);
      const y = this.originY + 18 + index * 53 % Math.max(1, boardH - 36);
      const variant = index % 5;
      if (variant < 2) {
        this.terrain.fillStyle(colors[variant], 0.3);
        this.terrain.fillRect(x, y, 2, 7);
        this.terrain.fillRect(x + 3, y + 2, 2, 5);
      } else if (variant === 2) {
        this.terrain.fillStyle(colors[2], 0.32);
        this.terrain.fillEllipse(x, y, 10, 4);
      } else {
        this.terrain.fillStyle(colors[variant], 0.38);
        this.terrain.fillRect(x, y, 2, 2);
        this.terrain.fillStyle(15980916, 0.28);
        this.terrain.fillRect(x + 2, y - 1, 1, 1);
      }
    }
  }
  drawScene() {
    if (!this.entities) return;
    this.entities.clear();
    this.marker?.clear();
    if (activeView === "world") {
      this.hideVillageSprites();
      this.drawWorldMap();
      return;
    }
    if (activeView === "avatar") {
      this.hideVillageSprites();
      this.drawAvatarBackdrop();
      return;
    }
    this.drawVillage();
  }
  drawVillage() {
    for (const sprite of this.projectImages.values()) sprite.setVisible(false);
    for (const labelGroup of this.worldLabels.values()) {
      labelGroup.label.setVisible(false);
      labelGroup.badge.setVisible(false);
      labelGroup.line.setVisible(false);
    }
    this.avatarImage?.setVisible(false);
    this.worldMapImage?.setVisible(false);
    this.drawTerrain();
    for (const building of state.buildings) {
      this.drawBuilding(building);
    }
    this.pruneSprites(this.buildingImages, new Set(state.buildings.map((building) => building.id)));
    this.pruneToolLabels(new Set(state.buildings.filter((building) => building.toolId).map((building) => building.id)));
    this.drawWorkers();
    this.drawRaiders();
    this.drawProjectiles();
    this.drawEffects();
    this.drawPlacementMarker();
  }
  hideVillageSprites() {
    for (const map of [this.buildingImages, this.raiderImages, this.projectileImages]) {
      for (const sprite of map.values()) sprite.setVisible(false);
    }
    for (const labelGroup of this.toolLabels.values()) {
      labelGroup.label.setVisible(false);
      labelGroup.badge.setVisible(false);
      labelGroup.logo.setVisible(false);
      labelGroup.panel.setVisible(false);
    }
    for (const sprite of this.projectImages.values()) sprite.setVisible(false);
    for (const labelGroup of this.worldLabels.values()) {
      labelGroup.label.setVisible(false);
      labelGroup.badge.setVisible(false);
      labelGroup.line.setVisible(false);
    }
    this.avatarImage?.setVisible(false);
    this.worldMapImage?.setVisible(false);
    for (const sprite of this.workerImages) sprite.setVisible(false);
    for (const tile of this.tileImages) tile?.setVisible(false);
  }
  drawWorldMap() {
    const width = this.scale.width;
    const height = this.scale.height;
    const rect = this.worldMapRect();
    this.cameras.main.setBackgroundColor("#122336");
    this.terrain.clear();
    this.terrain.fillStyle(807960, 1);
    this.terrain.fillRect(0, 0, width, height);
    this.terrain.fillStyle(0, 0.16);
    this.terrain.fillRoundedRect(rect.x - 16, rect.y - 16, rect.width + 32, rect.height + 32, 16);
    if (!this.worldMapImage) {
      this.worldMapImage = this.add.image(0, 0, "engineering-world-map");
      this.worldMapImage.setOrigin(0, 0);
      this.spriteLayer.add(this.worldMapImage);
    }
    this.worldMapImage.setVisible(true);
    this.worldMapImage.setPosition(rect.x, rect.y);
    this.worldMapImage.setDisplaySize(rect.width, rect.height);
    this.worldMapImage.setDepth(-30);
    this.entities.lineStyle(7, 3618099, 0.32);
    for (let index = 0; index < projects.length - 1; index += 1) {
      const a = this.projectPoint(projects[index]);
      const b = this.projectPoint(projects[index + 1]);
      this.entities.lineBetween(a.x, a.y, b.x, b.y);
    }
    this.entities.lineStyle(4, 14738657, 0.7);
    for (let index = 0; index < projects.length - 1; index += 1) {
      const a = this.projectPoint(projects[index]);
      const b = this.projectPoint(projects[index + 1]);
      this.entities.lineBetween(a.x, a.y, b.x, b.y);
    }
    for (const project of projects) {
      const { x, y } = this.projectPoint(project);
      const selected = project.id === activeProjectId;
      this.entities.fillStyle(3106095, selected ? 0.32 : 0.22);
      this.entities.fillEllipse(x, y + 24, selected ? 96 : 72, selected ? 28 : 18);
      if (selected) {
        this.entities.fillStyle(15913338, 0.58);
        this.entities.fillCircle(x, y, 43);
        this.entities.lineStyle(5, 16774986, 1);
        this.entities.strokeCircle(x, y, 45);
      }
      const sprite = this.getSprite(this.projectImages, project.id, project.sprite);
      sprite.setVisible(true);
      sprite.setPosition(x, y - 4);
      sprite.setDisplaySize(selected ? 74 : 64, selected ? 74 : 64);
      sprite.setDepth(y + 10);
      this.drawWorldLabel(project, x, y, selected);
    }
  }
  drawWorldLabel(project, x, y, selected) {
    let labelGroup = this.worldLabels.get(project.id);
    if (!labelGroup) {
      const line = this.add.rectangle(0, 0, 2, 2, 0xead9ac, 0.76);
      const badge = this.add.rectangle(0, 0, 190, 34, 0x1f271e, 0.82);
      const label = this.add.text(0, 0, "", {
        fontFamily: "Inter, system-ui, sans-serif",
        fontSize: "14px",
        fontStyle: "700",
        color: "#f9f3dd",
        align: "center"
      });
      line.setOrigin(0, 0.5);
      badge.setStrokeStyle(1, 0xead9ac, 0.32);
      badge.setOrigin(0.5, 0.5);
      label.setOrigin(0.5, 0.5);
      this.worldLabels.set(project.id, { line, badge, label });
      labelGroup = this.worldLabels.get(project.id);
    }
    const rect = this.worldMapRect();
    const leftSide = project.mapX > 0.58;
    const labelX = Phaser.Math.Clamp(x + (leftSide ? -128 : 128), rect.x + 96, rect.x + rect.width - 96);
    const labelY = Phaser.Math.Clamp(y + (project.mapY > 0.62 ? -44 : 44), rect.y + 38, rect.y + rect.height - 38);
    const lineWidth = Math.max(22, Math.abs(labelX - x) - 46);
    labelGroup.line.setVisible(true);
    labelGroup.line.setPosition(leftSide ? labelX + 46 : x + 42, y);
    labelGroup.line.setSize(lineWidth, selected ? 3 : 2);
    labelGroup.line.setFillStyle(selected ? 0xffef8a : 0xead9ac, selected ? 0.9 : 0.62);
    labelGroup.line.setDepth(y + 8);
    labelGroup.badge.setVisible(true);
    labelGroup.badge.setPosition(labelX, labelY);
    labelGroup.badge.setSize(selected ? 204 : 184, selected ? 38 : 34);
    labelGroup.badge.setFillStyle(selected ? 0x2f352d : 0x1f271e, selected ? 0.94 : 0.78);
    labelGroup.badge.setDepth(y + 9);
    labelGroup.label.setVisible(true);
    labelGroup.label.setText(project.name);
    labelGroup.label.setPosition(labelX, labelY - 1);
    labelGroup.label.setFontSize(selected ? 15 : 13);
    labelGroup.label.setDepth(y + 10);
  }
  drawAvatarBackdrop() {
    const width = this.scale.width;
    const height = this.scale.height;
    const area = this.playArea();
    const centerX = area.left + area.width * 0.46;
    const cardWidth = Math.min(area.width * 0.5, 620);
    const cardHeight = Math.min(height * 0.34, 260);
    const cardTop = Math.max(118, height * 0.16);
    this.cameras.main.setBackgroundColor("#15191f");
    this.terrain.clear();
    this.terrain.fillStyle(1184568, 1);
    this.terrain.fillRect(0, 0, width, height);
    this.terrain.fillStyle(2572841, 1);
    this.terrain.fillRoundedRect(centerX - cardWidth / 2, cardTop, cardWidth, cardHeight, 22);
    this.terrain.lineStyle(3, 11487585, 0.24);
    this.terrain.strokeRoundedRect(centerX - cardWidth / 2, cardTop, cardWidth, cardHeight, 22);
    this.terrain.fillStyle(3106095, 0.28);
    this.terrain.fillEllipse(centerX, cardTop + cardHeight * 0.72, 150, 34);
    if (!this.avatarImage) {
      this.avatarImage = this.add.image(0, 0, "avatar-engineer");
      this.avatarImage.setOrigin(0.5, 0.5);
      this.spriteLayer.add(this.avatarImage);
    }
    this.avatarImage.setVisible(true);
    this.avatarImage.setPosition(centerX, cardTop + cardHeight * 0.54);
    this.avatarImage.setDisplaySize(118, 118);
    this.avatarImage.setDepth(height);
  }
  drawRaiders() {
    for (const raider of state.raiders) {
      const world = this.cellToWorld(raider.x, raider.y);
      const size = this.tileSize * 0.46;
      this.entities.fillStyle(1841946, 0.45);
      this.entities.fillEllipse(world.x + this.tileSize * 0.5, world.y + this.tileSize * 0.72, size, size * 0.32);
      const sprite = this.getSprite(this.raiderImages, raider.id, "raider");
      sprite.setVisible(true);
      sprite.setPosition(world.x + this.tileSize * 0.5, world.y + this.tileSize * 0.51);
      sprite.setDisplaySize(this.tileSize * 0.46, this.tileSize * 0.46);
      sprite.setDepth(world.y + this.tileSize);
      this.drawHealth(world.x + this.tileSize * 0.2, world.y + 4, this.tileSize * 0.6, raider.hp, 160);
    }
    this.pruneSprites(this.raiderImages, new Set(state.raiders.map((raider) => raider.id)));
  }
  drawProjectiles() {
    for (const projectile of state.projectiles) {
      const world = this.cellToWorld(projectile.x, projectile.y);
      const sprite = this.getSprite(this.projectileImages, projectile.id, "projectile");
      sprite.setVisible(true);
      sprite.setPosition(world.x + this.tileSize * 0.5, world.y + this.tileSize * 0.5);
      sprite.setDisplaySize(16, 16);
      sprite.setDepth(world.y + this.tileSize + 5);
      this.entities.lineStyle(2, 16769421, 0.45);
      this.entities.strokeCircle(
        world.x + this.tileSize * 0.5,
        world.y + this.tileSize * 0.5,
        11 + Math.sin(this.pulse * 12) * 3
      );
    }
    this.pruneSprites(this.projectileImages, new Set(state.projectiles.map((projectile) => projectile.id)));
  }
  getSprite(map, id, texture) {
    let sprite = map.get(id);
    if (!sprite) {
      sprite = this.add.image(0, 0, texture);
      sprite.setOrigin(0.5, 0.5);
      this.spriteLayer.add(sprite);
      map.set(id, sprite);
    }
    return sprite;
  }
  pruneSprites(map, activeIds) {
    for (const [id, sprite] of map.entries()) {
      if (!activeIds.has(id)) {
        sprite.destroy();
        map.delete(id);
      }
    }
  }
  drawBuilding(building) {
    const definition = BUILDINGS[building.kind];
    const world = this.cellToWorld(building.x, building.y);
    const size = definition.footprint * this.tileSize;
    const selected = state.selectedBuildingId === building.id;
    const bob = selected ? Math.sin(this.pulse * 5) * 1.5 : 0;
    this.entities.fillStyle(3106095, 0.18);
    this.entities.fillEllipse(world.x + size / 2, world.y + size * 0.82, size * 0.62, size * 0.16);
    const sprite = this.getSprite(this.buildingImages, building.id, buildingSprites[building.kind]);
    const spriteScale = building.kind === "townHall" ? 1.04 : 1.16;
    sprite.setVisible(true);
    sprite.setPosition(world.x + size * 0.5, world.y + size * 0.5 + bob);
    sprite.setDisplaySize(size * spriteScale, size * spriteScale);
    sprite.setDepth(world.y + size);
    if (building.kind === "goldMine" || building.kind === "elixirPump") {
      const sparkleColor = building.kind === "goldMine" ? 16769421 : 16740084;
      for (let index = 0; index < 3; index += 1) {
        const angle = this.pulse * 2 + index * 2.1 + building.x;
        this.entities.fillStyle(sparkleColor, 0.55 + Math.sin(this.pulse * 5 + index) * 0.2);
        this.entities.fillCircle(
          world.x + size * (0.5 + Math.cos(angle) * 0.22),
          world.y + size * (0.42 + Math.sin(angle) * 0.18),
          Math.max(2, size * 0.035)
        );
      }
    }
    if (selected) {
      this.entities.lineStyle(3, 16774986, 0.92);
      this.entities.strokeRoundedRect(world.x + 6, world.y + 6, size - 12, size - 12, 8);
      this.entities.lineStyle(1, 16777215, 0.65);
      this.entities.strokeRoundedRect(world.x + 10, world.y + 10, size - 20, size - 20, 6);
    }
    const maxHp = getBuildingHp(building.kind, building.level);
    if (selected || state.raidActive || building.hp < maxHp) {
      this.entities.fillStyle(definition.accent, 1);
      this.drawHealth(world.x + size * 0.12, world.y + 5, size * 0.76, building.hp, maxHp);
    }
    if (building.toolId) {
      this.drawToolMarker(building, world, size);
    }
  }
  drawToolMarker(building, world, size) {
    const tool = toolCatalog[building.toolId];
    if (!tool) return;
    let labelGroup = this.toolLabels.get(building.id);
    if (!labelGroup) {
      const panel = this.add.graphics();
      const logo = this.add.image(0, 0, `logo-${building.toolId}`);
      logo.setOrigin(0.5, 0.5);
      const label = this.add.text(0, 0, "", {
        fontFamily: "Inter, Arial, sans-serif",
        fontSize: "11px",
        fontStyle: "700",
        color: "#f9f3dd"
      });
      label.setOrigin(0, 0.5);
      const badge = this.add.text(0, 0, "", {
        fontFamily: "Inter, Arial, sans-serif",
        fontSize: "10px",
        fontStyle: "800",
        color: "#172316"
      });
      badge.setOrigin(0.5, 0.5);
      this.spriteLayer.add(panel);
      this.spriteLayer.add(logo);
      this.spriteLayer.add(label);
      this.spriteLayer.add(badge);
      labelGroup = { label, badge, logo, panel };
      this.toolLabels.set(building.id, labelGroup);
    }
    const onboarded = isToolOnboarded(building.toolId);
    labelGroup.logo.setTexture(`logo-${building.toolId}`);
    labelGroup.label.setText(tool.label);
    labelGroup.badge.setText(onboarded ? "OK" : "!");
    const pillHeight = 24;
    const statusWidth = onboarded ? 27 : 20;
    const maxWidth = building.kind === "townHall" ? 126 : 112;
    const textWidth = Math.min(labelGroup.label.width, maxWidth - statusWidth - 34);
    const pillWidth = Math.min(maxWidth, Math.max(70, textWidth + statusWidth + 34));
    const pillX = Phaser.Math.Clamp(world.x + size * 0.5 - pillWidth * 0.5, 8, this.scale.width - pillWidth - 8);
    const pillY = Math.max(8, world.y - 18);
    const depth = world.y + size + 24;
    labelGroup.panel.clear();
    labelGroup.panel.fillStyle(0x141a15, 0.92);
    labelGroup.panel.fillRoundedRect(pillX, pillY, pillWidth, pillHeight, 6);
    labelGroup.panel.lineStyle(1, 0xf9f3dd, 0.18);
    labelGroup.panel.strokeRoundedRect(pillX, pillY, pillWidth, pillHeight, 6);
    labelGroup.panel.fillStyle(onboarded ? 0x78d884 : 0xf5c84b, 1);
    labelGroup.panel.fillRoundedRect(pillX + pillWidth - statusWidth - 3, pillY + 4, statusWidth, pillHeight - 8, 4);
    labelGroup.panel.setVisible(true);
    labelGroup.panel.setDepth(depth - 2);
    labelGroup.logo.setVisible(true);
    labelGroup.logo.setPosition(pillX + 14, pillY + pillHeight * 0.5);
    labelGroup.logo.setDisplaySize(14, 14);
    labelGroup.logo.setDepth(depth);
    labelGroup.label.setVisible(true);
    labelGroup.label.setPosition(pillX + 27, pillY + pillHeight * 0.5);
    labelGroup.label.setDepth(depth);
    labelGroup.label.setCrop(0, 0, textWidth, pillHeight);
    labelGroup.badge.setStyle({ color: onboarded ? "#102011" : "#2d2412" });
    labelGroup.badge.setVisible(true);
    labelGroup.badge.setPosition(pillX + pillWidth - statusWidth * 0.5 - 3, pillY + pillHeight * 0.5);
    labelGroup.badge.setDepth(depth);
  }
  pruneToolLabels(activeIds) {
    for (const [id, labelGroup] of this.toolLabels.entries()) {
      if (!activeIds.has(id)) {
        labelGroup.panel.destroy();
        labelGroup.logo.destroy();
        labelGroup.label.destroy();
        labelGroup.badge.destroy();
        this.toolLabels.delete(id);
      }
    }
  }
  drawHealth(x, y, width, hp, maxHp) {
    this.entities.fillStyle(2105114, 0.78);
    this.entities.fillRoundedRect(x, y, width, 6, 3);
    this.entities.fillStyle(hp / maxHp > 0.4 ? 7919748 : 15756624, 1);
    this.entities.fillRoundedRect(x, y, Math.max(0, width * (hp / maxHp)), 6, 3);
  }
  drawWorkers() {
    const townHall = state.buildings.find((building) => building.kind === "townHall");
    if (!townHall) return;
    const workerCount = Math.min(5, Math.floor(state.resources.workers) + 1);
    while (this.workerImages.length < workerCount) {
      const sprite = this.add.image(0, 0, "worker");
      sprite.setOrigin(0.5, 0.5);
      this.spriteLayer.add(sprite);
      this.workerImages.push(sprite);
    }
    for (let index = workerCount; index < this.workerImages.length; index += 1) {
      this.workerImages[index].setVisible(false);
    }
    for (let index = 0; index < workerCount; index += 1) {
      const route = state.buildings[(index + Math.floor(this.pulse / 4)) % state.buildings.length] ?? townHall;
      const t = this.pulse * (0.45 + index * 0.04) + index * 1.7;
      const x = Phaser.Math.Linear(townHall.x + 1, route.x + 0.5, (Math.sin(t) + 1) / 2);
      const y = Phaser.Math.Linear(townHall.y + 1, route.y + 0.5, (Math.cos(t * 0.8) + 1) / 2);
      const world = this.cellToWorld(x, y);
      const bob = Math.sin(this.pulse * 9 + index) * 2;
      this.entities.fillStyle(1841946, 0.28);
      this.entities.fillEllipse(world.x + this.tileSize * 0.5, world.y + this.tileSize * 0.72, this.tileSize * 0.26, this.tileSize * 0.09);
      const sprite = this.workerImages[index];
      sprite.setVisible(true);
      sprite.setPosition(world.x + this.tileSize * 0.5, world.y + this.tileSize * 0.5 + bob);
      sprite.setDisplaySize(this.tileSize * 0.38, this.tileSize * 0.38);
      sprite.setDepth(world.y + this.tileSize + index);
    }
  }
  drawEffects() {
    for (const effect of this.effects) {
      const progress = effect.age / effect.duration;
      const world = this.cellToWorld(effect.x - 0.5, effect.y - 0.5);
      const cx = world.x + this.tileSize * 0.5;
      const cy = world.y + this.tileSize * 0.5;
      const alpha = 1 - progress;
      const radius = this.tileSize * (0.25 + progress * (effect.kind === "build" ? 0.9 : 0.55));
      this.entities.lineStyle(effect.kind === "deny" ? 4 : 3, effect.color, alpha);
      this.entities.strokeCircle(cx, cy, radius);
      if (effect.kind === "build") {
        for (let index = 0; index < 8; index += 1) {
          const angle = index * Math.PI / 4 + progress * 2;
          this.entities.fillStyle(effect.color, alpha);
          this.entities.fillCircle(cx + Math.cos(angle) * radius * 0.7, cy + Math.sin(angle) * radius * 0.7, 3);
        }
      }
    }
  }
  drawPlacementMarker() {
    if (!this.marker) return;
    this.marker.clear();
    const pointer = this.input.activePointer;
    const cell = this.hoverCell ?? this.pointerToCell(pointer);
    if (pointer.x === 0 || pointer.y === 0) return;
    if (cell.x < 0 || cell.y < 0 || cell.x >= state.gridWidth || cell.y >= state.gridHeight) return;
    const world = this.cellToWorld(cell.x, cell.y);
    if (!buildMode) {
      const building = this.findBuildingAt(cell.x, cell.y);
      this.marker.fillStyle(building ? BUILDINGS[building.kind].accent : 16380893, building ? 0.11 : 0.06);
      this.marker.fillRoundedRect(world.x + 8, world.y + 8, this.tileSize - 16, this.tileSize - 16, 6);
      this.marker.lineStyle(2, building ? BUILDINGS[building.kind].accent : 16380893, 0.46 + Math.sin(this.pulse * 6) * 0.12);
      this.marker.strokeRoundedRect(world.x + 8, world.y + 8, this.tileSize - 16, this.tileSize - 16, 6);
      return;
    }
    const definition = BUILDINGS[buildMode];
    const placement = canPlaceBuilding(state, buildMode, cell.x, cell.y);
    const size = definition.footprint * this.tileSize;
    this.marker.fillStyle(placement.ok ? 7919748 : 15756624, 0.28);
    this.marker.fillRoundedRect(world.x + 2, world.y + 2, size - 4, size - 4, 8);
    this.marker.lineStyle(3, placement.ok ? 7919748 : 15756624, 0.86);
    this.marker.strokeRoundedRect(world.x + 2, world.y + 2, size - 4, size - 4, 8);
    this.marker.fillStyle(definition.accent, 0.72);
    this.marker.fillCircle(world.x + size * 0.5, world.y + size * 0.5, 4 + Math.sin(this.pulse * 8) * 2);
  }
}
const formatAmount = (amount) => Math.floor(amount).toLocaleString();
const selectedBuilding = () => state.buildings.find((building) => building.id === state.selectedBuildingId);
const updateHud = () => {
  const resources = document.querySelector("#resources");
  const buildButtons = document.querySelector("#buildButtons");
  const inspectPanel = document.querySelector("#inspectPanel");
  const contextTitle = document.querySelector("#contextTitle");
  const villageLevel = document.querySelector("#villageLevel");
  const raidStatus = document.querySelector("#raidStatus");
  const raidMeter = document.querySelector("#raidMeter");
  const raidButton = document.querySelector("#raidButton");
  const buildTray = document.querySelector(".build-tray");
  const avatarPanel = document.querySelector("#avatarPanel");
  const projectSwitcher = document.querySelector("#projectSwitcher");
  const shell = document.querySelector(".game-shell");
  if (!resources || !buildButtons || !inspectPanel || !contextTitle || !villageLevel || !raidStatus || !raidMeter || !raidButton || !buildTray || !avatarPanel || !projectSwitcher) return;
  shell?.classList.toggle("avatar-view", activeView === "avatar");
  const project = activeProject();
  const townHall = state.buildings.find((building2) => building2.kind === "townHall");
  const header = viewHeaders[activeView] ?? viewHeaders.village;
  contextTitle.textContent = typeof header.title === "function" ? header.title(project, townHall) : header.title;
  villageLevel.textContent = header.subtitle(project, townHall);
  document.querySelectorAll(".view-button").forEach((button) => {
    button.setAttribute("aria-pressed", `${button.dataset.view === activeView}`);
  });
  if (projectSwitcher.dataset.signature !== `${activeProjectId}:${activeView}`) {
    projectSwitcher.innerHTML = `
      <small>OpenAI systems</small>
      ${projects.map((item) => `
        <button class="project-chip" type="button" data-project="${item.id}" aria-pressed="${item.id === activeProjectId}">
          <img src="/assets/sprites/${item.sprite}.svg" alt="" aria-hidden="true">
          <span class="project-chip-name">${logoImg(logoForText(item.name), "project-chip-logo")}<span class="project-chip-label">${item.name}</span></span>
          <b>${item.progress}%</b>
        </button>
      `).join("")}
    `;
    projectSwitcher.querySelectorAll(".project-chip").forEach((button) => {
      button.addEventListener("click", () => {
        const nextProjectId = button.dataset.project;
        setActiveProject(nextProjectId, nextProjectId === "payments-service" ? activeView : "world");
      });
    });
    projectSwitcher.dataset.signature = `${activeProjectId}:${activeView}`;
  }
  resources.innerHTML = Object.keys(state.resources).map(
    (resource) => `
        <div class="stat">
          <small style="color:${resourceColors[resource]}">
            <img src="${resourceIcons[resource]}" alt="" aria-hidden="true">
            ${resourceLabels[resource]}
          </small>
          <b>${formatAmount(state.resources[resource])}</b>
        </div>
      `
  ).join("");
  buildTray.classList.toggle("hidden", activeView !== "village" || !isVillageProject());
  inspectPanel.classList.toggle("hidden", activeView === "avatar");
  avatarPanel.classList.toggle("visible", activeView === "avatar");
  if (activeView === "avatar") {
    renderAvatarPanel(avatarPanel);
  }
  raidStatus.textContent = header.status(project, townHall);
  raidButton.disabled = state.raidActive;
  raidButton.textContent = state.raidActive ? "Reviewing..." : "Start review";
  raidButton.classList.toggle("hidden", activeView !== "village" || !isVillageProject());
  const meterWidth = activeView === "world" ? project.progress : activeView === "avatar" ? avatar.tasks.filter((task) => task.done).length / avatar.tasks.length * 100 : state.raidActive ? 100 : 100 - state.raidTimer / state.raidDuration * 100;
  raidMeter.style.width = `${Phaser.Math.Clamp(meterWidth, 0, 100)}%`;
  if (activeView === "avatar") {
    lastInspectSignature = "avatar:hidden";
    return;
  }
  if (!buildButtons.dataset.ready) {
    buildButtons.innerHTML = BUILD_ORDER.map((kind) => {
      const definition2 = BUILDINGS[kind];
      return `
        <button class="build-card" data-kind="${kind}" aria-pressed="false">
          <span class="building-icon"><img src="/assets/sprites/${buildingSprites[kind]}.svg" alt="" aria-hidden="true"></span>
          <span>
            <b>${definition2.name}</b>
            <span>${definition2.description}</span>
            <span class="cost">${costText(definition2.cost)}</span>
          </span>
        </button>
      `;
    }).join("");
    buildButtons.querySelectorAll(".build-card").forEach((button) => {
      button.addEventListener("click", () => {
        const kind = button.dataset.kind;
        buildMode = buildMode === kind ? null : kind;
        sceneBridge?.setBuildMode(buildMode);
        state.selectedBuildingId = null;
        lastInspectSignature = "";
        updateHud();
        flashMessage(buildMode ? `Placing ${BUILDINGS[kind].name}. Choose an open workspace slot.` : "Placement canceled.");
      });
    });
    buildButtons.dataset.ready = "true";
  }
  buildButtons.querySelectorAll(".build-card").forEach((button) => {
    const kind = button.dataset.kind;
    const definition2 = BUILDINGS[kind];
    const placement = canPlaceBuilding(state, kind, 0, 0);
    const affordable = placement.ok || placement.reason !== `Need ${costText(definition2.cost)}.`;
    button.disabled = !affordable;
    button.setAttribute("aria-pressed", `${buildMode === kind}`);
  });
  if (activeView === "world") {
    inspectPanel.classList.remove("hidden");
    const signature2 = `world:${activeProjectId}`;
    if (signature2 !== lastInspectSignature) {
      inspectPanel.innerHTML = `
        <h2>${project.name}</h2>
        <p>${project.summary}</p>
        <p>${logoChip(project.owner)} <span class="detail-divider">·</span> ${project.status}</p>
        <div class="tech-list">${project.stack.map((item) => logoChip(item)).join("")}</div>
      `;
      lastInspectSignature = signature2;
    }
    return;
  }
  if (!isVillageProject()) {
    inspectPanel.classList.remove("hidden");
    const signature2 = `locked:${activeProjectId}`;
    if (signature2 !== lastInspectSignature) {
      inspectPanel.innerHTML = `
        <h2>${project.villageName}</h2>
        <p>${project.summary}</p>
        <p>This OpenAI system is mapped in Portfolio view. A playable team workspace can be attached here next.</p>
      `;
      lastInspectSignature = signature2;
    }
    return;
  }
  const building = selectedBuilding();
  if (!building) {
    inspectPanel.classList.add("hidden");
    lastInspectSignature = `empty:${buildMode ?? "none"}`;
    return;
  }
  inspectPanel.classList.remove("hidden");
  const definition = BUILDINGS[building.kind];
  const stored = estimateStored(state, building);
  const upgradeCost = definition.upgradeCost(building.level);
  const canUpgrade = building.level < definition.maxLevel;
  const tool = building.toolId ? toolCatalog[building.toolId] : null;
  const signature = `${building.id}:${building.level}:${Math.floor(building.hp)}:${stored}:${canUpgrade}:${costText(upgradeCost)}:${tool?.status ?? "decor"}`;
  if (signature === lastInspectSignature) return;
  lastInspectSignature = signature;
  inspectPanel.innerHTML = `
    <h2>${definition.name} <small>Lv ${building.level}</small></h2>
    ${tool ? `<p><span class="inline-status ${isToolOnboarded(building.toolId) ? "onboarded" : "pending"}">${isToolOnboarded(building.toolId) ? "Onboarded" : "Not onboarded"}</span> ${logoChip(tool.name)} <span class="detail-divider">·</span> ${tool.buildingRole}</p>` : ""}
    <p>${definition.description}</p>
    <p>Resilience ${Math.max(0, Math.floor(building.hp))}/${getMaxHp(building)}</p>
    ${stored > 0 ? `<p>Capacity ready: ${stored}</p>` : ""}
    <div class="panel-actions">
      <button class="action-button" id="collectButton" ${stored > 0 ? "" : "disabled"}>Collect capacity</button>
      <button class="action-button" id="upgradeButton" ${canUpgrade ? "" : "disabled"}>
        ${canUpgrade ? `Scale (${costText(upgradeCost)})` : "Max level"}
      </button>
    </div>
  `;
  inspectPanel.querySelector("#collectButton")?.addEventListener("click", () => {
    collectFromBuilding(state, building.id);
    sceneBridge?.spawnEffect(building.x + 0.5, building.y + 0.5, definition.accent, "build");
    flashMessage(state.message);
    updateHud();
  });
  inspectPanel.querySelector("#upgradeButton")?.addEventListener("click", () => {
    const upgraded = upgradeBuilding(state, building.id);
    if (upgraded) sceneBridge?.spawnEffect(building.x + 0.5, building.y + 0.5, definition.accent, "build");
    flashMessage(state.message);
    updateHud();
  });
};
const renderAvatarPanel = (panel) => {
  const focusProject = projects.find((project) => project.id === avatar.focusProjectId) ?? activeProject();
  const completed = avatar.tasks.filter((task) => task.done).length;
  const signature = `avatar:${avatar.focusProjectId}:${completed}:${state.resources.gold}:${state.resources.elixir}:${state.resources.stone}:${state.resources.workers}`;
  if (panel.dataset.signature === signature) return;
  panel.innerHTML = `
    <div class="avatar-summary">
      <div class="avatar-card">
        <div class="avatar-portrait"><img src="/assets/sprites/avatar-engineer.svg" alt="" aria-hidden="true"></div>
        <div>
          <h2>${avatar.name}</h2>
          <p>${avatar.role} · Level ${avatar.level}</p>
          <p>${completed}/${avatar.tasks.length} OpenAI onboarding tasks complete</p>
        </div>
      </div>
      <div class="avatar-focus">
        <small>Current focus</small>
        <strong>${focusProject.name}</strong>
        <p>${focusProject.summary}</p>
      </div>
      <div class="avatar-progress">
        <span style="width:${avatar.tasks.length ? completed / avatar.tasks.length * 100 : 0}%"></span>
      </div>
    </div>
    <div class="task-list">
      ${avatar.tasks.map((task) => {
        const project = projects.find((item) => item.id === task.projectId) ?? focusProject;
        const reward = Object.entries(task.reward).map(([resource, amount]) => `${amount} ${resource}`).join(", ");
        return `
          <article class="task-card ${task.done ? "done" : ""}">
            ${logoImg(logoForText(task.tool), "task-icon task-logo") || `<img class="task-icon" src="/assets/sprites/${task.icon}.svg" alt="" aria-hidden="true">`}
            <div>
              <small>${logoChip(project.name)} <span class="detail-divider">·</span> ${logoChip(task.tool)}</small>
              <h3>${task.title}</h3>
              <p>${task.detail}</p>
              <div class="task-footer">
                <span>${reward}</span>
                <button class="action-button" type="button" data-task="${task.id}" ${task.done ? "disabled" : ""}>
                  ${task.done ? "Completed" : "Complete"}
                </button>
              </div>
            </div>
          </article>
        `;
      }).join("")}
    </div>
  `;
  panel.querySelectorAll("[data-task]").forEach((button) => {
    button.addEventListener("click", () => completeTask(button.dataset.task));
  });
  panel.dataset.signature = signature;
};
const completeTask = (taskId) => {
  const task = avatar.tasks.find((item) => item.id === taskId);
  if (!task || task.done) return;
  task.done = true;
  for (const [resource, amount] of Object.entries(task.reward)) {
    state.resources[resource] = Math.floor((state.resources[resource] ?? 0) + amount);
  }
  avatar.level = 1 + Math.floor(avatar.tasks.filter((item) => item.done).length / 2);
  flashMessage(`${task.title} complete. Capacity awarded.`);
  lastInspectSignature = "";
  updateHud();
};
const openToolOverlay = (toolId) => {
  const tool = toolCatalog[toolId];
  const overlay = document.querySelector("#toolOverlay");
  const content = document.querySelector("#toolOverlayContent");
  if (!tool || !overlay || !content) return;
  const onboarded = isToolOnboarded(toolId);
  content.innerHTML = `
    <div class="tool-header">
      <span class="tool-logo-mark">${logoImg(logoForText(tool.name), "tool-logo-img")}</span>
      <div>
        <small>${tool.buildingRole}</small>
        <h2>${tool.name}</h2>
        <span class="tool-status ${onboarded ? "onboarded" : "pending"}">${onboarded ? "Onboarded" : "Not onboarded"}</span>
      </div>
    </div>
    <p>${tool.summary}</p>
    <div class="tool-owner">Owner: ${tool.owner}</div>
    <h3>What to understand</h3>
    <ul>
      ${tool.learn.map((item) => `<li>${item}</li>`).join("")}
    </ul>
    <div class="tool-actions">
      <button class="action-button" type="button" id="markToolOnboarded" ${onboarded ? "disabled" : ""}>
        ${onboarded ? "Already onboarded" : "Mark onboarded"}
      </button>
    </div>
  `;
  overlay.classList.remove("hidden");
  content.querySelector("#markToolOnboarded")?.addEventListener("click", () => {
    tool.status = "onboarded";
    lastInspectSignature = "";
    sceneBridge?.drawScene();
    updateHud();
    flashMessage(`${tool.name} onboarding complete.`);
    openToolOverlay(toolId);
  });
};
const closeToolOverlay = () => {
  document.querySelector("#toolOverlay")?.classList.add("hidden");
};
const getMaxHp = (building) => Math.round(BUILDINGS[building.kind].baseHp * (1 + (building.level - 1) * 0.42));
const flashMessage = (message) => {
  const toast = document.querySelector("#toast");
  if (!toast) return;
  toast.textContent = message;
  toast.classList.add("show");
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => toast.classList.remove("show"), 1600);
};
document.querySelector("#cancelBuild")?.addEventListener("click", () => {
  buildMode = null;
  sceneBridge?.setBuildMode(null);
  updateHud();
});
document.querySelectorAll(".view-button").forEach((button) => {
  button.addEventListener("click", () => setActiveView(button.dataset.view));
});
document.querySelector("#toolOverlayClose")?.addEventListener("click", closeToolOverlay);
document.querySelector("#toolOverlay")?.addEventListener("click", (event) => {
  if (event.target?.id === "toolOverlay") closeToolOverlay();
});
document.querySelector("#buildCollapse")?.addEventListener("click", () => {
  const tray = document.querySelector(".build-tray");
  const button = document.querySelector("#buildCollapse");
  if (!tray || !button) return;
  buildTrayCollapsed = !buildTrayCollapsed;
  tray.classList.toggle("collapsed", buildTrayCollapsed);
  button.textContent = buildTrayCollapsed ? "+" : "−";
  button.title = buildTrayCollapsed ? "Expand build menu" : "Collapse build menu";
  button.setAttribute("aria-label", button.title);
  button.setAttribute("aria-expanded", `${!buildTrayCollapsed}`);
});
document.querySelector("#raidButton")?.addEventListener("click", () => {
  const started = triggerRaid(state);
  sceneBridge?.spawnEffect(state.gridWidth / 2, state.gridHeight / 2, started ? 15756624 : 16107595, started ? "build" : "tap");
  flashMessage(state.message);
  updateHud();
});
const config = {
  type: Phaser.AUTO,
  parent: "game",
  width: window.innerWidth,
  height: window.innerHeight,
  backgroundColor: "#102011",
  scale: {
    mode: Phaser.Scale.RESIZE,
    parent: "game",
    width: "100%",
    height: "100%"
  },
  render: {
    antialias: false,
    pixelArt: true
  },
  scene: [GameScene]
};
new Phaser.Game(config);
updateHud();
flashMessage(state.message);
