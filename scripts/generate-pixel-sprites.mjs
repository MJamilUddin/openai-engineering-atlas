import { mkdirSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { join } from "node:path";

const outDir = fileURLToPath(new URL("../public/assets/sprites/", import.meta.url));
mkdirSync(outDir, { recursive: true });

const px = (x, y, w, h, fill, opacity = 1) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}"${opacity < 1 ? ` opacity="${opacity}"` : ""}/>`;

const sprite = (size, rects) => `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" shape-rendering="crispEdges">
  <rect width="${size}" height="${size}" fill="none"/>
  ${rects.join("\n  ")}
</svg>
`;

const worldMap = () => `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="960" height="540" viewBox="0 0 960 540">
  <defs>
    <pattern id="paper" width="40" height="40" patternUnits="userSpaceOnUse">
      <rect width="40" height="40" fill="#c7a875"/>
      <rect x="0" y="0" width="40" height="2" fill="#d7bd8d" opacity="0.35"/>
      <rect x="0" y="0" width="2" height="40" fill="#9c7a4b" opacity="0.18"/>
      <rect x="11" y="9" width="4" height="3" fill="#82623f" opacity="0.16"/>
      <rect x="28" y="23" width="3" height="5" fill="#f2d8a5" opacity="0.16"/>
    </pattern>
    <filter id="softShadow" x="-20%" y="-20%" width="140%" height="140%">
      <feDropShadow dx="0" dy="3" stdDeviation="3" flood-color="#2b1d16" flood-opacity="0.45"/>
    </filter>
  </defs>
  <rect width="960" height="540" fill="#304e52"/>
  <rect width="960" height="540" fill="#44686a" opacity="0.78"/>
  <g opacity="0.16" fill="none" stroke="#172c31" stroke-width="2">
    <path d="M48 50 C180 130 244 276 226 512"/>
    <path d="M15 165 C210 184 368 298 426 540"/>
    <path d="M672 0 C584 156 590 336 690 540"/>
    <path d="M0 420 C196 328 378 318 574 392 C710 444 826 414 960 358"/>
    <path d="M80 0 L760 540"/>
    <path d="M380 0 L920 390"/>
  </g>
  <g transform="translate(66 318)" opacity="0.28" fill="none" stroke="#1a2a2c" stroke-width="3">
    <circle cx="0" cy="0" r="72"/>
    <circle cx="0" cy="0" r="44"/>
    <path d="M0 -86 L13 -14 L86 0 L13 14 L0 86 L-13 14 L-86 0 L-13 -14 Z"/>
    <path d="M0 -72 V72 M-72 0 H72"/>
  </g>
  <g filter="url(#softShadow)">
    <path d="M194 107 L271 68 L360 82 L420 134 L511 102 L639 124 L733 187 L805 284 L758 388 L641 439 L536 405 L419 452 L315 399 L203 407 L128 320 L145 207 Z" fill="url(#paper)" stroke="#3b2a21" stroke-width="7"/>
    <path d="M196 110 L268 72 L356 88 L418 140 L509 110 L634 130 L726 190 L796 286 L750 383 L640 430 L536 397 L420 443 L318 391 L210 398 L138 316 L154 210 Z" fill="none" stroke="#f0d6a6" stroke-width="3" opacity="0.36"/>
  </g>
  <g stroke="#3b2a21" stroke-width="4" opacity="0.78">
    <path d="M272 70 L318 170 L260 260 L202 406" fill="none"/>
    <path d="M418 140 L390 260 L420 444" fill="none"/>
    <path d="M512 106 L542 210 L536 398" fill="none"/>
    <path d="M636 130 L594 250 L640 430" fill="none"/>
    <path d="M726 190 L636 282 L752 382" fill="none"/>
  </g>
  <g opacity="0.9">
    <path d="M156 212 C254 174 316 178 417 141 L509 108 C554 148 585 178 638 132 L727 190 C690 232 646 253 593 250 C530 247 483 264 391 260 C300 256 247 258 138 316 Z" fill="#b76b4c" opacity="0.74"/>
    <path d="M138 316 C247 258 302 257 391 260 L420 444 L318 391 L210 398 Z" fill="#5f8a65" opacity="0.74"/>
    <path d="M391 260 C485 264 526 247 593 250 L640 430 L536 397 L420 444 Z" fill="#d1a84d" opacity="0.76"/>
    <path d="M593 250 C648 253 690 231 727 190 L796 286 L750 383 L640 430 Z" fill="#7c6ba4" opacity="0.74"/>
    <path d="M268 72 L356 88 L418 140 C316 178 254 174 156 212 L196 110 Z" fill="#7196a5" opacity="0.72"/>
    <path d="M509 108 L634 130 C585 178 554 148 509 108 Z" fill="#9b8f64" opacity="0.62"/>
  </g>
  <g fill="none" stroke-linecap="round" stroke-linejoin="round">
    <path d="M204 308 C292 270 335 296 402 260 C480 218 518 250 594 238 C664 228 704 254 758 286" stroke="#e3c99a" stroke-width="6" opacity="0.72"/>
    <path d="M244 382 C326 345 382 350 438 326 C506 288 550 310 620 296 C672 285 706 318 748 342" stroke="#e3c99a" stroke-width="5" opacity="0.58"/>
    <path d="M298 94 C344 154 318 214 368 264 C402 300 390 356 426 432" stroke="#7eb1b1" stroke-width="7" opacity="0.78"/>
    <path d="M594 136 C574 202 608 242 592 304 C584 344 606 386 640 427" stroke="#7eb1b1" stroke-width="7" opacity="0.78"/>
    <path d="M180 210 C292 206 384 208 482 176 C574 145 662 168 748 220" stroke="#3f2a1f" stroke-width="2" stroke-dasharray="8 10" opacity="0.5"/>
  </g>
  <g fill="#efe0bd" stroke="#5b4632" stroke-width="3" opacity="0.72">
    <path d="M694 138 l15 26 l15 -26 Z"/>
    <path d="M722 158 l15 26 l15 -26 Z"/>
    <path d="M754 184 l15 26 l15 -26 Z"/>
    <path d="M690 338 l14 24 l14 -24 Z"/>
    <path d="M716 356 l14 24 l14 -24 Z"/>
    <path d="M306 344 l13 22 l13 -22 Z"/>
    <path d="M332 360 l13 22 l13 -22 Z"/>
  </g>
  <g fill="#2f5f42" opacity="0.55">
    <rect x="232" y="138" width="5" height="8"/><rect x="246" y="128" width="5" height="8"/><rect x="260" y="148" width="5" height="8"/>
    <rect x="448" y="318" width="5" height="8"/><rect x="462" y="306" width="5" height="8"/><rect x="476" y="326" width="5" height="8"/>
    <rect x="574" y="286" width="5" height="8"/><rect x="588" y="276" width="5" height="8"/><rect x="602" y="296" width="5" height="8"/>
    <rect x="646" y="204" width="5" height="8"/><rect x="660" y="194" width="5" height="8"/><rect x="674" y="214" width="5" height="8"/>
  </g>
  <g fill="#7d2e24" opacity="0.55">
    <rect x="250" y="226" width="10" height="7"/><rect x="354" y="208" width="10" height="7"/><rect x="498" y="252" width="10" height="7"/>
    <rect x="620" y="218" width="10" height="7"/><rect x="666" y="326" width="10" height="7"/><rect x="358" y="374" width="10" height="7"/>
  </g>
  <g opacity="0.34" fill="none" stroke="#2b1d16" stroke-width="2">
    <path d="M170 128 h220"/>
    <path d="M214 446 h418"/>
    <path d="M822 94 v300"/>
    <path d="M120 92 v340"/>
  </g>
  <rect x="18" y="16" width="924" height="508" fill="none" stroke="#1b1411" stroke-width="9" opacity="0.55"/>
  <rect x="28" y="26" width="904" height="488" fill="none" stroke="#f2d8a5" stroke-width="2" opacity="0.18"/>
</svg>
`;

const files = {
  "engineering-world-map.svg": worldMap(),
  "terrain-grass.svg": sprite(32, [
    px(0, 0, 32, 32, "#5f9b4d"),
    px(0, 0, 32, 4, "#74b65b"),
    px(0, 28, 32, 4, "#487c3e"),
    px(4, 7, 3, 2, "#8ac96a"),
    px(12, 5, 2, 4, "#84c764"),
    px(22, 8, 4, 2, "#4f873f"),
    px(6, 20, 5, 2, "#4b7e3b"),
    px(16, 18, 2, 5, "#8fcf70"),
    px(25, 23, 3, 2, "#8ac96a"),
    px(18, 10, 2, 2, "#b8bd85"),
    px(9, 25, 2, 2, "#d0c597")
  ]),
  "town-hall.svg": sprite(64, [
    px(14, 28, 36, 24, "#8b735f"),
    px(18, 32, 28, 16, "#aa9277"),
    px(10, 22, 44, 8, "#5b392d"),
    px(16, 14, 32, 10, "#b94735"),
    px(20, 8, 24, 8, "#df6f3d"),
    px(26, 4, 12, 4, "#f2bd52"),
    px(28, 38, 8, 14, "#4a2d24"),
    px(21, 35, 6, 6, "#f4c45a"),
    px(38, 35, 6, 6, "#f4c45a"),
    px(12, 50, 40, 6, "#55433b"),
    px(8, 56, 48, 4, "#2f352d"),
    px(48, 13, 4, 14, "#e4c95d"),
    px(52, 15, 7, 5, "#c83d34")
  ]),
  "gold-mine.svg": sprite(32, [
    px(5, 14, 22, 12, "#7b5135"),
    px(8, 10, 16, 7, "#a8703e"),
    px(12, 15, 8, 10, "#2b2324"),
    px(4, 24, 24, 4, "#493626"),
    px(6, 8, 4, 18, "#5e3d2c"),
    px(22, 8, 4, 18, "#5e3d2c"),
    px(9, 6, 14, 4, "#b98245"),
    px(18, 20, 4, 4, "#f3c34d"),
    px(22, 18, 4, 5, "#ffd966"),
    px(15, 23, 5, 3, "#d9902f")
  ]),
  "elixir-pump.svg": sprite(32, [
    px(8, 18, 16, 8, "#695b64"),
    px(10, 10, 12, 12, "#9c4da1"),
    px(12, 7, 8, 5, "#e06bd5"),
    px(13, 11, 6, 8, "#ff96df", 0.85),
    px(6, 22, 20, 4, "#403942"),
    px(5, 13, 5, 3, "#b5c1c7"),
    px(22, 13, 5, 3, "#b5c1c7"),
    px(15, 4, 2, 5, "#d2dde1"),
    px(18, 6, 3, 2, "#f7c8ef")
  ]),
  "cannon.svg": sprite(32, [
    px(8, 21, 17, 5, "#5d493b"),
    px(9, 25, 5, 3, "#2b2423"),
    px(20, 25, 5, 3, "#2b2423"),
    px(12, 15, 12, 8, "#4f5c68"),
    px(17, 11, 12, 5, "#2f3842"),
    px(25, 9, 5, 5, "#1f2630"),
    px(14, 13, 8, 4, "#9ba6ad"),
    px(7, 18, 5, 5, "#8b6141"),
    px(4, 26, 24, 2, "#302622")
  ]),
  "wall.svg": sprite(32, [
    px(3, 17, 26, 9, "#81766b"),
    px(5, 12, 22, 6, "#9c9183"),
    px(7, 8, 18, 5, "#b3a797"),
    px(3, 25, 26, 3, "#514b45"),
    px(8, 13, 2, 5, "#645d55"),
    px(17, 12, 2, 6, "#645d55"),
    px(24, 18, 2, 7, "#645d55"),
    px(11, 21, 2, 4, "#645d55"),
    px(6, 9, 19, 1, "#d1c6ad", 0.7)
  ]),
  "barracks.svg": sprite(32, [
    px(6, 15, 20, 11, "#72513b"),
    px(4, 11, 24, 6, "#bd563b"),
    px(8, 7, 16, 5, "#e18346"),
    px(13, 18, 6, 8, "#3d2d27"),
    px(8, 19, 4, 5, "#b68a55"),
    px(21, 19, 3, 5, "#b68a55"),
    px(4, 25, 24, 3, "#392a25"),
    px(24, 7, 2, 9, "#d6c16f"),
    px(26, 8, 4, 4, "#6fb36b")
  ]),
  "raider.svg": sprite(24, [
    px(8, 9, 8, 8, "#9c6844"),
    px(7, 6, 10, 5, "#2e3440"),
    px(9, 4, 6, 3, "#b8c0c8"),
    px(9, 11, 2, 2, "#15191f"),
    px(14, 11, 2, 2, "#15191f"),
    px(8, 16, 8, 4, "#733b32"),
    px(6, 18, 4, 3, "#4b2e2a"),
    px(14, 18, 4, 3, "#4b2e2a"),
    px(5, 13, 3, 5, "#6c7784"),
    px(16, 13, 4, 2, "#d0d6dc")
  ]),
  "worker.svg": sprite(24, [
    px(8, 10, 8, 7, "#8f593d"),
    px(7, 7, 10, 4, "#e0a245"),
    px(9, 5, 6, 3, "#f2c55b"),
    px(10, 12, 2, 2, "#1f2328"),
    px(14, 12, 2, 2, "#1f2328"),
    px(8, 17, 8, 4, "#326f4a"),
    px(5, 14, 4, 2, "#b8794e"),
    px(16, 14, 4, 2, "#b8794e"),
    px(9, 21, 3, 2, "#3d2f28"),
    px(14, 21, 3, 2, "#3d2f28")
  ]),
  "projectile.svg": sprite(16, [
    px(5, 5, 6, 6, "#f5cf4b"),
    px(7, 3, 4, 2, "#fff08a"),
    px(3, 7, 2, 3, "#f08a38"),
    px(11, 7, 2, 3, "#b9422f"),
    px(6, 11, 4, 2, "#b9422f")
  ]),
  "gold-icon.svg": sprite(24, [
    px(6, 8, 12, 8, "#d9912f"),
    px(8, 6, 9, 4, "#ffd766"),
    px(5, 15, 14, 3, "#8b5b26"),
    px(9, 9, 5, 2, "#fff08a")
  ]),
  "elixir-icon.svg": sprite(24, [
    px(9, 4, 6, 4, "#f4a4e8"),
    px(7, 8, 10, 10, "#b545a6"),
    px(9, 10, 6, 6, "#ee73d4"),
    px(11, 5, 2, 13, "#ffd0f4", 0.65)
  ]),
  "stone-icon.svg": sprite(24, [
    px(5, 11, 14, 7, "#879197"),
    px(8, 7, 9, 5, "#b5bfc4"),
    px(6, 17, 12, 3, "#555f64"),
    px(12, 8, 2, 9, "#717b81")
  ]),
  "workers-icon.svg": sprite(24, [
    px(8, 7, 8, 7, "#8f593d"),
    px(7, 5, 10, 3, "#e0a245"),
    px(7, 14, 10, 5, "#326f4a"),
    px(5, 17, 14, 2, "#253329")
  ]),
  "project-payments.svg": sprite(48, [
    px(8, 31, 32, 6, "#2f352d"),
    px(10, 23, 28, 10, "#7b5135"),
    px(13, 17, 22, 8, "#b94735"),
    px(17, 12, 14, 6, "#df6f3d"),
    px(20, 7, 8, 5, "#f2bd52"),
    px(21, 25, 7, 8, "#3d2d27"),
    px(12, 35, 24, 4, "#55433b"),
    px(32, 16, 4, 13, "#d6c16f"),
    px(36, 18, 7, 4, "#f5c84b"),
    px(6, 28, 5, 5, "#ffd766"),
    px(37, 29, 5, 5, "#d9912f")
  ]),
  "project-identity.svg": sprite(48, [
    px(9, 33, 30, 5, "#2f352d"),
    px(12, 23, 24, 12, "#81766b"),
    px(15, 16, 18, 8, "#b3a797"),
    px(18, 10, 12, 7, "#d1c6ad"),
    px(22, 5, 4, 8, "#f2bd52"),
    px(18, 24, 4, 4, "#43515d"),
    px(26, 24, 4, 4, "#43515d"),
    px(21, 30, 6, 5, "#3d2d27"),
    px(8, 18, 5, 12, "#6c7784"),
    px(35, 18, 5, 12, "#6c7784"),
    px(31, 7, 5, 5, "#78d884")
  ]),
  "project-data.svg": sprite(48, [
    px(9, 35, 30, 4, "#2f352d"),
    px(14, 25, 20, 10, "#4f5c68"),
    px(16, 18, 16, 8, "#6f818d"),
    px(18, 11, 12, 8, "#9ba6ad"),
    px(19, 8, 10, 3, "#d2dde1"),
    px(12, 30, 24, 2, "#d2dde1", 0.55),
    px(20, 14, 3, 3, "#78d884"),
    px(26, 14, 3, 3, "#f5c84b"),
    px(20, 22, 8, 2, "#e66bce"),
    px(8, 20, 5, 14, "#326f4a"),
    px(35, 23, 5, 11, "#326f4a")
  ]),
  "project-deploy.svg": sprite(48, [
    px(8, 34, 32, 5, "#2f352d"),
    px(13, 22, 22, 13, "#5d493b"),
    px(10, 17, 28, 7, "#bd563b"),
    px(16, 11, 16, 7, "#e18346"),
    px(22, 6, 4, 6, "#f2bd52"),
    px(20, 25, 8, 10, "#3d2d27"),
    px(36, 10, 4, 22, "#6c7784"),
    px(40, 12, 5, 5, "#c83d34"),
    px(5, 28, 8, 4, "#f08a38"),
    px(32, 28, 8, 4, "#f5cf4b")
  ]),
  "avatar-engineer.svg": sprite(64, [
    px(21, 31, 22, 20, "#386f4c"),
    px(17, 49, 30, 5, "#253329"),
    px(23, 16, 18, 17, "#9c6844"),
    px(21, 12, 22, 7, "#2e3440"),
    px(26, 8, 12, 5, "#e0a245"),
    px(24, 23, 4, 4, "#15191f"),
    px(36, 23, 4, 4, "#15191f"),
    px(29, 29, 7, 2, "#5b392d"),
    px(14, 33, 8, 4, "#b8794e"),
    px(42, 33, 8, 4, "#b8794e"),
    px(18, 54, 8, 4, "#3d2f28"),
    px(38, 54, 8, 4, "#3d2f28"),
    px(26, 35, 12, 4, "#78d884"),
    px(29, 40, 6, 6, "#f5c84b")
  ]),
  "task-repo.svg": sprite(24, [
    px(5, 5, 14, 15, "#314331"),
    px(7, 3, 10, 4, "#78d884"),
    px(8, 9, 8, 2, "#d2dde1"),
    px(8, 13, 10, 2, "#a9b3b7"),
    px(8, 17, 6, 2, "#f5c84b"),
    px(4, 19, 16, 2, "#1f2c20")
  ]),
  "task-terminal.svg": sprite(24, [
    px(4, 5, 16, 14, "#15191f"),
    px(4, 5, 16, 3, "#4f5c68"),
    px(7, 10, 3, 2, "#78d884"),
    px(10, 12, 3, 2, "#78d884"),
    px(14, 15, 4, 2, "#d2dde1"),
    px(5, 19, 14, 2, "#0d140d")
  ]),
  "task-deploy.svg": sprite(24, [
    px(5, 15, 14, 4, "#5d493b"),
    px(7, 11, 10, 5, "#bd563b"),
    px(9, 7, 6, 5, "#e18346"),
    px(11, 4, 2, 4, "#f5cf4b"),
    px(16, 6, 3, 9, "#6c7784"),
    px(19, 7, 3, 3, "#c83d34"),
    px(4, 18, 16, 2, "#302622")
  ])
};

for (const [name, contents] of Object.entries(files)) {
  writeFileSync(join(outDir, name), contents);
}

console.log(`Wrote ${Object.keys(files).length} sprites to ${outDir}`);
