/* =========================================================
   Product catalogue + procedural SVG artwork
   (swap `art()` for real <img> photos when the client shares them)
   ========================================================= */
(function () {
  let uid = 0;
  const P = {
    rosewood: ["#8e2b2b", "#b4473f", "#e3b04b", "#5f7d45"],
    sage: ["#5f7d45", "#87a06a", "#e8c98f", "#8e2b2b"],
    indigo: ["#2f3e6b", "#5d6fa3", "#d8b878", "#b0566f"],
    blush: ["#b0566f", "#d98a9a", "#e3b04b", "#5f7d45"],
    gold: ["#9c7a45", "#d8b878", "#8e2b2b", "#4f6b3a"],
    ochre: ["#c4793b", "#e0a660", "#6e1a17", "#5f7d45"],
  };
  const BG = ["#efe3cc", "#e9dcc4", "#e4d3b6", "#f1e6d2", "#e7d8bf", "#ece0ca"];

  // ---------- motif helpers ----------
  const flower = (x, y, r, c1, c2, n = 6, rot = 0) => {
    let s = `<g transform="translate(${x} ${y}) rotate(${rot})">`;
    for (let i = 0; i < n; i++)
      s += `<ellipse cx="0" cy="${-r * 0.62}" rx="${r * 0.36}" ry="${r * 0.62}" fill="${c1}" opacity=".92" transform="rotate(${(360 / n) * i})"/>`;
    s += `<circle r="${r * 0.3}" fill="${c2}"/></g>`;
    return s;
  };
  const leaf = (x, y, s, rot, c) =>
    `<path d="M0 0 C ${s * 0.5} ${-s * 0.4}, ${s * 0.9} ${-s * 0.2}, ${s} 0 C ${s * 0.9} ${s * 0.2}, ${s * 0.5} ${s * 0.4}, 0 0 Z" fill="${c}" transform="translate(${x} ${y}) rotate(${rot})"/>`;
  const knots = (pts, c) => pts.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3.4" fill="${c}"/>`).join("");
  const run = (d, c, w = 2) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-dasharray="7 5" stroke-linecap="round"/>`;

  const defs = (id, bg) => `
    <defs>
      <pattern id="w${id}" width="5" height="5" patternUnits="userSpaceOnUse"><path d="M0 2.5h5M2.5 0v5" stroke="#000" stroke-opacity=".05" stroke-width=".5"/></pattern>
      <radialGradient id="v${id}" cx="50%" cy="40%" r="75%"><stop offset="0" stop-color="#fff" stop-opacity=".35"/><stop offset="1" stop-color="#000" stop-opacity=".18"/></radialGradient>
      <linearGradient id="h${id}" x1="0" x2="1" y1="0" y2="1"><stop offset="0" stop-color="#c49a64"/><stop offset=".5" stop-color="#8a5a2f"/><stop offset="1" stop-color="#b7864f"/></linearGradient>
      <filter id="s${id}" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="0" dy="10" stdDeviation="10" flood-color="#3a2414" flood-opacity=".35"/></filter>
    </defs>
    <rect width="400" height="500" fill="${bg}"/>
    <rect width="400" height="500" fill="url(#w${id})"/>`;

  const hoopWrap = (id, inner, linen = "#f7efdf") => `
    <g filter="url(#s${id})">
      <circle cx="200" cy="250" r="150" fill="${linen}"/>
      <circle cx="200" cy="250" r="150" fill="url(#w${id})"/>
      ${inner}
      <circle cx="200" cy="250" r="154" fill="none" stroke="url(#h${id})" stroke-width="12"/>
      <circle cx="200" cy="250" r="162" fill="none" stroke="url(#h${id})" stroke-width="5" opacity=".85"/>
      <rect x="188" y="84" width="24" height="18" rx="3" fill="#8a5a2f"/>
      <rect x="193" y="78" width="14" height="9" rx="2" fill="#c9a36b"/>
    </g>`;

  // ---------- artwork per kind ----------
  const KINDS = {
    hoopFloral(id, c) {
      return hoopWrap(id, `
        ${run("M200 370 C 195 320, 210 290, 200 240 S 190 180, 202 150", c[3], 3)}
        ${leaf(200, 320, 46, 200, c[3])}${leaf(202, 290, 46, -20, c[3])}${leaf(198, 230, 40, 210, c[3])}
        ${flower(202, 150, 34, c[0], c[2], 7)}
        ${flower(150, 250, 22, c[1], c[2], 6, 15)}
        ${flower(252, 220, 24, c[1], c[0], 5)}
        ${knots([[160, 180], [245, 290], [150, 310], [250, 160], [230, 340]], c[2])}`);
    },
    hoopWreath(id, c) {
      let s = "";
      for (let i = 0; i < 14; i++) {
        const a = (i / 14) * Math.PI * 2, x = 200 + Math.cos(a) * 95, y = 250 + Math.sin(a) * 95;
        s += leaf(x, y, 30, (a * 180) / Math.PI + 70, i % 2 ? c[3] : "#87a06a");
      }
      [0, 3, 7, 10].forEach((i) => { const a = (i / 14) * Math.PI * 2; s += flower(200 + Math.cos(a) * 95, 250 + Math.sin(a) * 95, 14, c[0], c[2]); });
      return hoopWrap(id, `${s}<text x="200" y="268" text-anchor="middle" font-family="Pinyon Script" font-size="56" fill="${c[0]}">home</text>`);
    },
    hoopMandala(id, c) {
      let s = "";
      for (let r = 0; r < 3; r++) {
        const n = 8 + r * 4, rad = 30 + r * 36;
        for (let i = 0; i < n; i++) s += `<ellipse cx="200" cy="${250 - rad}" rx="${7 + r * 2}" ry="${16 + r * 3}" fill="none" stroke="${c[r % 3]}" stroke-width="2.4" transform="rotate(${(360 / n) * i} 200 250)"/>`;
      }
      return hoopWrap(id, `${s}<circle cx="200" cy="250" r="16" fill="${c[0]}"/><circle cx="200" cy="250" r="7" fill="${c[2]}"/>${run("M200 250 m-130 0 a130 130 0 1 0 260 0 a130 130 0 1 0 -260 0", c[0], 1.6)}`);
    },
    hoopBirds(id, c) {
      const bird = (x, y, f, col) => `<g transform="translate(${x} ${y}) scale(${f} 1)"><path d="M0 0 C 10 -22, 40 -24, 48 -4 L 64 -12 L 56 4 C 44 20, 10 18, 0 0 Z" fill="${col}"/><path d="M14 -4 C 22 -16, 36 -12, 38 -2" fill="none" stroke="#f7efdf" stroke-width="2" stroke-dasharray="3 3"/><circle cx="8" cy="-4" r="2.4" fill="#2a1d16"/></g>`;
      return hoopWrap(id, `${run("M70 300 C 140 280, 260 280, 330 300", c[3], 3)}
        ${leaf(110, 292, 26, -40, c[3])}${leaf(290, 292, 26, 220, c[3])}${leaf(180, 284, 22, -60, "#87a06a")}
        ${bird(150, 270, 1, c[0])}${bird(250, 270, -1, c[1])}
        <path d="M200 210 c -8 -12 -26 -6 -18 8 l 18 16 l 18 -16 c 8 -14 -10 -20 -18 -8z" fill="${c[0]}"/>
        ${knots([[160, 200], [240, 190], [200, 170]], c[2])}`);
    },
    hoopMonogram(id, c, p) {
      const L = (p && p.letter) || "A";
      return hoopWrap(id, `${flower(130, 170, 18, c[1], c[2])}${flower(270, 330, 18, c[1], c[2])}
        ${leaf(150, 182, 30, 30, c[3])}${leaf(250, 318, 30, 210, c[3])}
        <text x="200" y="300" text-anchor="middle" font-family="Pinyon Script" font-size="160" fill="${c[0]}">${L}</text>
        ${run("M110 340 C 160 370, 240 370, 290 340", c[2], 1.6)}`);
    },
    namesHoop(id, c, p) {
      const a = (p && p.a) || "Aarav", b = (p && p.b) || "Meera", d = (p && p.date) || "14 · 02 · 2026";
      let wreath = "";
      for (let i = 0; i < 9; i++) { const ang = Math.PI * (0.15 + (i / 8) * 0.7); wreath += leaf(200 + Math.cos(ang) * 118, 250 + Math.sin(ang) * 118, 26, (ang * 180) / Math.PI + 80, i % 2 ? c[3] : "#87a06a"); }
      return hoopWrap(id, `
        ${wreath}${flower(200, 368, 14, c[0], c[2])}${flower(108, 330, 10, c[1], c[2])}${flower(292, 330, 10, c[1], c[2])}
        <path d="M200 162 c -8 -12 -26 -6 -18 8 l 18 16 l 18 -16 c 8 -14 -10 -20 -18 -8z" fill="${c[0]}"/>
        <text x="200" y="236" text-anchor="middle" font-family="Pinyon Script" font-size="${a.length > 9 ? 36 : 46}" fill="${c[0]}" class="n1">${esc(a)}</text>
        <text x="200" y="268" text-anchor="middle" font-family="Pinyon Script" font-size="28" fill="${c[2]}">&amp;</text>
        <text x="200" y="310" text-anchor="middle" font-family="Pinyon Script" font-size="${b.length > 9 ? 36 : 46}" fill="${c[0]}" class="n2">${esc(b)}</text>
        <text x="200" y="338" text-anchor="middle" font-family="Jost" font-size="12" letter-spacing="4" fill="#4a3a2e" class="nd">${esc(d)}</text>`);
    },
    familyTree(id, c) {
      let s = run("M200 380 C 196 330, 204 300, 200 260", "#6b4a2e", 5);
      [[200, 260, 150, 210], [200, 260, 250, 210], [200, 280, 130, 270], [200, 280, 270, 270], [200, 240, 200, 170]].forEach(([x1, y1, x2, y2]) => (s += `<path d="M${x1} ${y1} Q ${(x1 + x2) / 2} ${y2 + 20} ${x2} ${y2}" fill="none" stroke="#6b4a2e" stroke-width="3"/>`));
      const nodes = [[150, 205, "Papa"], [250, 205, "Maa"], [128, 268, "Ria"], [272, 268, "Dev"], [200, 165, "Nani"]];
      nodes.forEach(([x, y, n], i) => { s += `<circle cx="${x}" cy="${y}" r="24" fill="${i % 2 ? c[1] : c[3]}" opacity=".25"/>` + leaf(x - 30, y + 6, 18, 200, c[3]) + `<text x="${x}" y="${y + 6}" text-anchor="middle" font-family="Pinyon Script" font-size="22" fill="${c[0]}">${n}</text>`; });
      return hoopWrap(id, s + knots([[170, 320], [230, 330], [210, 300]], c[2]));
    },
    babyFrame(id, c) {
      return `<g filter="url(#s${id})"><rect x="70" y="90" width="260" height="320" fill="#6b4a2e"/><rect x="82" y="102" width="236" height="296" fill="#f7efdf"/><rect x="82" y="102" width="236" height="296" fill="url(#w${id})"/>
        ${run("M96 116 h208 v268 h-208 z", c[1], 1.6)}
        <text x="200" y="200" text-anchor="middle" font-family="Jost" font-size="11" letter-spacing="5" fill="#7a6656">WELCOME</text>
        <text x="200" y="262" text-anchor="middle" font-family="Pinyon Script" font-size="62" fill="${c[0]}">Kiaan</text>
        <text x="200" y="300" text-anchor="middle" font-family="Jost" font-size="11" letter-spacing="3" fill="#4a3a2e">3.2 KG · 6:42 AM</text>
        ${flower(140, 340, 14, c[1], c[2])}${flower(260, 340, 14, c[1], c[2])}${leaf(152, 350, 24, 20, c[3])}${leaf(248, 350, 24, 160, c[3])}
        <path d="M200 145 l 6 12 13 2 -10 9 3 13 -12 -7 -12 7 3 -13 -10 -9 13 -2z" fill="${c[2]}"/></g>`;
    },
    cushion(id, c) {
      let border = "";
      for (let i = 0; i < 9; i++) border += flower(100 + i * 25, 120, 7, i % 2 ? c[0] : c[1], c[2], 5) + flower(100 + i * 25, 380, 7, i % 2 ? c[0] : c[1], c[2], 5);
      return `<g filter="url(#s${id})"><path d="M78 98 Q 200 84 322 98 Q 336 250 322 402 Q 200 416 78 402 Q 64 250 78 98 Z" fill="${c[3] === "#5f7d45" ? "#efe4cf" : "#f2e7d3"}"/>
        <path d="M78 98 Q 200 84 322 98 Q 336 250 322 402 Q 200 416 78 402 Q 64 250 78 98 Z" fill="url(#v${id})"/>
        ${border}${run("M96 140 H304 M96 360 H304", c[0], 1.6)}
        ${flower(200, 250, 46, c[0], c[2], 8)}${flower(200, 250, 26, c[1], c[2], 8, 22)}
        ${leaf(140, 250, 40, 180, c[3])}${leaf(260, 250, 40, 0, c[3])}${leaf(200, 190, 34, -90, c[3])}${leaf(200, 310, 34, 90, c[3])}
        ${knots([[150, 200], [250, 200], [150, 300], [250, 300]], c[2])}
        <circle cx="78" cy="98" r="7" fill="${c[2]}"/><circle cx="322" cy="98" r="7" fill="${c[2]}"/><circle cx="78" cy="402" r="7" fill="${c[2]}"/><circle cx="322" cy="402" r="7" fill="${c[2]}"/></g>`;
    },
    runner(id, c) {
      let m = "";
      for (let i = 0; i < 5; i++) m += flower(200, 120 + i * 65, 16, i % 2 ? c[1] : c[0], c[2], 6, i * 10) + leaf(170, 120 + i * 65, 20, 180, c[3]) + leaf(230, 120 + i * 65, 20, 0, c[3]);
      let fr = ""; for (let i = 0; i < 9; i++) fr += `<line x1="${124 + i * 19}" y1="440" x2="${124 + i * 19}" y2="468" stroke="${c[2]}" stroke-width="2"/>`;
      return `<g filter="url(#s${id})"><rect x="120" y="50" width="160" height="390" fill="#f4eada"/><rect x="120" y="50" width="160" height="390" fill="url(#w${id})"/>${run("M134 64 V426 M266 64 V426", c[0], 2)}${m}</g>${fr}`;
    },
    tapestry(id, c) {
      let s = ""; for (let r = 0; r < 4; r++) for (let k = 0; k < 3; k++) s += `<path d="M${120 + k * 80} ${120 + r * 60} l 40 25 l -40 25 l -40 -25 z" fill="none" stroke="${(r + k) % 2 ? c[0] : c[1]}" stroke-width="3"/><circle cx="${120 + k * 80}" cy="${145 + r * 60}" r="5" fill="${c[2]}"/>`;
      let tas = ""; for (let i = 0; i < 7; i++) tas += `<path d="M${95 + i * 35} 380 v40" stroke="${i % 2 ? c[0] : c[2]}" stroke-width="4"/><circle cx="${95 + i * 35}" cy="424" r="5" fill="${i % 2 ? c[0] : c[2]}"/>`;
      return `<line x1="60" y1="92" x2="340" y2="92" stroke="#6b4a2e" stroke-width="8" stroke-linecap="round"/><path d="M90 92 L200 50 L310 92" fill="none" stroke="#6b4a2e" stroke-width="1.5"/>
        <g filter="url(#s${id})"><rect x="80" y="92" width="240" height="290" fill="#efe2c9"/><rect x="80" y="92" width="240" height="290" fill="url(#w${id})"/>${s}${run("M92 104 h216 v266 h-216z", c[3], 1.6)}</g>${tas}`;
    },
    mirror(id, c) {
      let s = "";
      for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2; s += `<circle cx="${200 + Math.cos(a) * 128}" cy="${250 + Math.sin(a) * 128}" r="10" fill="#f8f2e4" stroke="${c[0]}" stroke-width="3"/><circle cx="${200 + Math.cos(a) * 128}" cy="${250 + Math.sin(a) * 128}" r="5" fill="#cfd8dc"/>`; }
      for (let i = 0; i < 24; i++) { const a = (i / 24) * Math.PI * 2; s += `<path d="M${200 + Math.cos(a) * 92} ${250 + Math.sin(a) * 92} L${200 + Math.cos(a) * 108} ${250 + Math.sin(a) * 108}" stroke="${c[2]}" stroke-width="4" stroke-linecap="round"/>`; }
      return `<g filter="url(#s${id})"><circle cx="200" cy="250" r="150" fill="#f1e6d2"/><circle cx="200" cy="250" r="150" fill="none" stroke="${c[0]}" stroke-width="5"/>${s}
        <circle cx="200" cy="250" r="80" fill="#b9c6cc"/><circle cx="200" cy="250" r="80" fill="url(#v${id})"/><path d="M160 210 l40 -20 M150 240 l70 -40" stroke="#fff" stroke-width="5" opacity=".6" stroke-linecap="round"/></g>`;
    },
    coasters(id, c) {
      const one = (x, y, i) => `<g transform="translate(${x} ${y})"><circle r="62" fill="#f2e7d3"/><circle r="62" fill="url(#w${id})"/><circle r="54" fill="none" stroke="${c[i % 3]}" stroke-width="2" stroke-dasharray="6 4"/>${flower(0, 0, 24, c[(i + 1) % 3], c[2], 6, i * 20)}</g>`;
      return `<g filter="url(#s${id})">${one(140, 190, 0)}${one(262, 210, 1)}${one(150, 320, 2)}${one(268, 340, 0)}</g>`;
    },
    lamp(id, c) {
      return `<g filter="url(#s${id})"><path d="M130 130 L270 130 L320 300 L80 300 Z" fill="#f3e6cc"/><path d="M130 130 L270 130 L320 300 L80 300 Z" fill="url(#w${id})"/>
        <path d="M130 130 L270 130 L320 300 L80 300 Z" fill="url(#v${id})" opacity=".6"/>
        ${flower(200, 215, 28, c[0], c[2], 7)}${leaf(160, 225, 30, 160, c[3])}${leaf(240, 225, 30, 20, c[3])}
        ${run("M96 286 H304 M138 144 H262", c[1], 2)}${knots([[130, 200], [270, 200], [120, 260], [280, 260]], c[2])}
        <rect x="190" y="300" width="20" height="90" fill="#8a5a2f"/><ellipse cx="200" cy="400" rx="70" ry="14" fill="#6b4a2e"/></g>`;
    },
    giftBox(id, c) {
      return `<g filter="url(#s${id})"><rect x="90" y="210" width="220" height="190" fill="${c[0]}"/><rect x="80" y="180" width="240" height="44" fill="${c[1]}"/>
        <rect x="90" y="210" width="220" height="190" fill="url(#v${id})"/>
        <rect x="186" y="180" width="28" height="220" fill="${c[2]}"/><path d="M200 180 C 150 110, 110 150, 150 178 Z M200 180 C 250 110, 290 150, 250 178 Z" fill="${c[2]}"/>
        <circle cx="200" cy="180" r="12" fill="#8a6a3a"/>
        <g transform="translate(250 330) rotate(-8)"><rect x="-40" y="-24" width="80" height="48" fill="#f7efdf"/><text x="0" y="6" text-anchor="middle" font-family="Pinyon Script" font-size="22" fill="${c[0]}">for you</text></g></g>`;
    },
    hamper(id, c) {
      let weave = ""; for (let i = 0; i < 8; i++) weave += `<path d="M${80 + i * 32} 270 v130" stroke="#8a5a2f" stroke-width="2" opacity=".5"/>`;
      for (let j = 0; j < 4; j++) weave += `<path d="M76 ${290 + j * 30} H324" stroke="#6b4a2e" stroke-width="2" opacity=".4"/>`;
      return `<g filter="url(#s${id})"><path d="M110 270 C 110 140, 290 140, 290 270" fill="none" stroke="#8a5a2f" stroke-width="10"/>
        <rect x="140" y="200" width="44" height="80" fill="${c[0]}"/><rect x="190" y="180" width="54" height="100" fill="#f2e7d3"/>${flower(217, 225, 14, c[1], c[2])}<circle cx="268" cy="250" r="26" fill="${c[1]}"/>
        <path d="M70 270 H330 L310 410 H90 Z" fill="#c49a64"/>${weave}<path d="M70 270 H330 L310 410 H90 Z" fill="url(#v${id})"/>
        <rect x="70" y="262" width="260" height="16" fill="${c[2]}"/></g>`;
    },
    potli(id, c) {
      return `<g filter="url(#s${id})"><path d="M150 170 C 90 230, 90 400, 200 410 C 310 400, 310 230, 250 170 Z" fill="${c[0]}"/><path d="M150 170 C 90 230, 90 400, 200 410 C 310 400, 310 230, 250 170 Z" fill="url(#v${id})"/>
        <path d="M140 150 Q 200 190 260 150 L 250 175 Q 200 205 150 175 Z" fill="${c[1]}"/>
        ${run("M118 260 Q 200 290 282 260", c[2], 2.4)}${flower(200, 330, 26, c[2], c[1], 8)}${knots([[150, 310], [250, 310], [170, 370], [230, 370]], c[2])}
        <path d="M160 160 C 150 110, 120 110, 120 140 M240 160 C 250 110, 280 110, 280 140" fill="none" stroke="${c[2]}" stroke-width="3"/><circle cx="120" cy="146" r="8" fill="${c[2]}"/><circle cx="280" cy="146" r="8" fill="${c[2]}"/></g>`;
    },
    journal(id, c) {
      return `<g filter="url(#s${id})" transform="rotate(-4 200 250)"><rect x="100" y="90" width="210" height="300" rx="6" fill="${c[0]}"/><rect x="100" y="90" width="22" height="300" fill="#00000022"/>
        <rect x="140" y="130" width="140" height="190" fill="#f2e7d3"/><rect x="140" y="130" width="140" height="190" fill="url(#w${id})"/>
        ${flower(210, 205, 30, c[1], c[2], 7)}${leaf(180, 240, 30, 140, c[3])}${leaf(240, 240, 30, 40, c[3])}
        <text x="210" y="298" text-anchor="middle" font-family="Pinyon Script" font-size="26" fill="${c[0]}">Musings</text>
        <path d="M300 220 h30 v-20 h-30" fill="${c[2]}"/><rect x="100" y="90" width="210" height="300" rx="6" fill="url(#v${id})"/></g>`;
    },
    bookmark(id, c) {
      const bm = (x, rot, i) => `<g transform="translate(${x} 250) rotate(${rot})"><path d="M-32 -150 H32 V140 L0 112 L-32 140 Z" fill="#f2e7d3"/><path d="M-32 -150 H32 V140 L0 112 L-32 140 Z" fill="url(#w${id})"/>${run("M-24 -140 V120 M24 -140 V120", c[i], 1.4)}${flower(0, -80, 16, c[i], c[2])}${leaf(0, -50, 30, 90, c[3])}${flower(0, 40, 10, c[(i + 1) % 2], c[2])}<path d="M0 -150 C 6 -180, 20 -190, 10 -210" fill="none" stroke="${c[i]}" stroke-width="2"/></g>`;
      return `<g filter="url(#s${id})">${bm(140, -8, 0)}${bm(200, 0, 1)}${bm(260, 8, 0)}</g>`;
    },
    keychain(id, c) {
      return `<g filter="url(#s${id})"><circle cx="200" cy="120" r="34" fill="none" stroke="#9c7a45" stroke-width="7"/><path d="M200 154 v40" stroke="#9c7a45" stroke-width="6"/>
        <circle cx="200" cy="290" r="96" fill="${c[0]}"/><circle cx="200" cy="290" r="84" fill="#f2e7d3"/><circle cx="200" cy="290" r="84" fill="url(#w${id})"/>
        <text x="200" y="312" text-anchor="middle" font-family="Pinyon Script" font-size="72" fill="${c[0]}">S</text>${knots([[150, 250], [250, 250], [160, 340], [240, 340]], c[2])}${run("M200 290 m-74 0 a74 74 0 1 0 148 0 a74 74 0 1 0 -148 0", c[1], 1.4)}</g>`;
    },
    handkerchief(id, c) {
      return `<g filter="url(#s${id})" transform="rotate(6 200 250)"><rect x="90" y="140" width="220" height="220" fill="#faf4e8"/><rect x="90" y="140" width="220" height="220" fill="url(#w${id})"/>
        ${run("M102 152 h196 v196 h-196z", c[1], 1.6)}${flower(250, 300, 20, c[0], c[2])}${leaf(222, 314, 26, 160, c[3])}${leaf(270, 278, 24, -40, c[3])}
        <text x="150" y="200" font-family="Pinyon Script" font-size="34" fill="${c[0]}">R.K.</text></g>
        <g transform="rotate(-6 200 250) translate(20 30)" opacity=".85"><rect x="90" y="300" width="220" height="40" fill="${c[2]}" opacity=".5"/></g>`;
    },
    anniversaryFrame(id, c) {
      return `<g filter="url(#s${id})"><rect x="60" y="80" width="280" height="340" fill="#9c7a45"/><rect x="70" y="90" width="260" height="320" fill="#c9a36b"/><rect x="84" y="104" width="232" height="292" fill="#f7efdf"/><rect x="84" y="104" width="232" height="292" fill="url(#w${id})"/>
        <text x="200" y="160" text-anchor="middle" font-family="Jost" font-size="11" letter-spacing="5" fill="#7a6656">TEN YEARS OF</text>
        <text x="200" y="230" text-anchor="middle" font-family="Pinyon Script" font-size="64" fill="${c[0]}">us</text>
        <circle cx="168" cy="300" r="28" fill="none" stroke="${c[2]}" stroke-width="3"/><circle cx="232" cy="300" r="28" fill="none" stroke="${c[2]}" stroke-width="3"/>
        <text x="200" y="370" text-anchor="middle" font-family="Jost" font-size="11" letter-spacing="3" fill="#4a3a2e">12 · 12 · 2016</text>${flower(120, 360, 10, c[1], c[2])}${flower(280, 360, 10, c[1], c[2])}</g>`;
    },
    cityMap(id, c) {
      let s = ""; for (let i = 0; i < 6; i++) s += `<path d="M${110 + i * 36} 120 C ${100 + i * 36} 200, ${130 + i * 36} 300, ${110 + i * 36} 380" fill="none" stroke="#c9b48e" stroke-width="2"/>`;
      for (let i = 0; i < 6; i++) s += `<path d="M90 ${140 + i * 44} C 180 ${130 + i * 44}, 220 ${160 + i * 44}, 310 ${140 + i * 44}" fill="none" stroke="#c9b48e" stroke-width="2"/>`;
      return hoopWrap(id, `${s}${run("M120 330 C 160 280, 200 300, 230 240 S 270 180, 280 170", c[0], 3)}
        <path d="M120 330 m0 -22 c -14 0 -14 22 0 32 c 14 -10 14 -32 0 -32z" fill="${c[1]}"/><path d="M280 170 c -10 -14 -28 -6 -20 8 l 20 18 l 20 -18 c 8 -14 -10 -22 -20 -8z" fill="${c[0]}"/>
        <text x="200" y="385" text-anchor="middle" font-family="Pinyon Script" font-size="26" fill="${c[0]}">where it began</text>`);
    },
    petPortrait(id, c) {
      return hoopWrap(id, `<path d="M150 200 L132 150 L178 182 Z M250 200 L268 150 L222 182 Z" fill="#a07850"/>
        <ellipse cx="200" cy="250" rx="72" ry="66" fill="#c49a64"/><ellipse cx="200" cy="278" rx="38" ry="28" fill="#e9d4b0"/>
        <circle cx="176" cy="240" r="7" fill="#2a1d16"/><circle cx="224" cy="240" r="7" fill="#2a1d16"/><ellipse cx="200" cy="266" rx="10" ry="7" fill="#2a1d16"/>
        <path d="M200 273 v8 M200 281 c -6 6 -12 4 -14 0 M200 281 c 6 6 12 4 14 0" fill="none" stroke="#2a1d16" stroke-width="2"/>
        <path d="M150 316 Q 200 340 250 316" fill="none" stroke="${c[0]}" stroke-width="8"/><circle cx="200" cy="334" r="9" fill="${c[2]}"/>
        <text x="200" y="384" text-anchor="middle" font-family="Pinyon Script" font-size="30" fill="${c[0]}">Bruno</text>`);
    },
    vowsHoop(id, c) {
      return hoopWrap(id, `${flower(200, 140, 18, c[0], c[2])}${leaf(170, 146, 26, 170, c[3])}${leaf(230, 146, 26, 10, c[3])}
        <g font-family="Pinyon Script" fill="${c[0]}" text-anchor="middle"><text x="200" y="210" font-size="26">I choose you,</text><text x="200" y="246" font-size="26">today, tomorrow</text><text x="200" y="282" font-size="26">&amp; every day</text><text x="200" y="318" font-size="26">after.</text></g>
        ${run("M140 340 Q 200 360 260 340", c[2], 1.6)}`);
    },
  };

  function esc(s) { return String(s).replace(/[&<>"']/g, (m) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m])); }

  function art(kind, pal = "rosewood", bgIdx = 0, params) {
    const id = "a" + uid++;
    const c = P[pal] || P.rosewood;
    return `<svg viewBox="0 0 400 500" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid slice" role="img">${defs(id, BG[bgIdx % BG.length])}${KINDS[kind](id, c, params)}</svg>`;
  }

  // ---------- catalogue (40 products) ----------
  // custom:true → shows names/date/thread personalisation
  const L = [
    // EMBROIDERY (12)
    ["Rosewood Garden Hoop", "embroidery", 2450, "hoopFloral", "rosewood", "A climbing rose and wildflower sprig, stitched in long-and-short shading on Belgian linen. 8-inch beech hoop.", "Bestseller"],
    ["Sage Meadow Hoop", "embroidery", 2250, "hoopFloral", "sage", "Soft sage stems and buttery blooms — a quiet piece for reading corners.", ""],
    ["Indigo Night Bloom", "embroidery", 2650, "hoopFloral", "indigo", "Indigo petals with antique-gold French knots, inspired by Lucknowi chikankari.", "New"],
    ["Mandala Meditation Hoop", "embroidery", 2850, "hoopMandala", "gold", "Three concentric rings of lazy-daisy petals. Takes our artisans nearly 30 hours.", ""],
    ["Blush Mandala Hoop", "embroidery", 2850, "hoopMandala", "blush", "A blush-and-gold mandala that glows warmly under evening lamps.", ""],
    ["Lovebirds on a Vine", "embroidery", 2950, "hoopBirds", "rosewood", "Two satin-stitched birds share a single heart. A favourite engagement gift.", "Bestseller"],
    ["Ochre Lovebirds", "embroidery", 2950, "hoopBirds", "ochre", "The lovebirds, reimagined in turmeric and terracotta threads.", ""],
    ["Home Wreath Hoop", "embroidery", 2350, "hoopWreath", "sage", "A leafy wreath framing a single hand-lettered word: home.", ""],
    ["Golden Wreath Hoop", "embroidery", 2350, "hoopWreath", "gold", "Gold-thread leaves for a housewarming that feels like an heirloom.", ""],
    ["Monogram Rose Hoop", "embroidery", 2150, "hoopMonogram", "rosewood", "One hand-drawn initial, flanked by roses. Choose your letter at checkout.", "", true, { letter: "R" }],
    ["Indigo Monogram Hoop", "embroidery", 2150, "hoopMonogram", "indigo", "A crisp indigo initial framed by tiny blooms.", "", true, { letter: "M" }],
    ["Chikankari Linen Handkerchief", "embroidery", 950, "handkerchief", "blush", "Fine cotton-linen kerchief with corner florals and hand-stitched initials.", "", true],
    // HOME DÉCOR (10)
    ["Haveli Rose Cushion Cover", "decor", 1850, "cushion", "rosewood", "18×18 in. cotton-linen with a central medallion and flower border. Zip closure.", "Bestseller"],
    ["Sage Courtyard Cushion Cover", "decor", 1850, "cushion", "sage", "Cool greens for summer verandas.", ""],
    ["Indigo Courtyard Cushion Cover", "decor", 1950, "cushion", "indigo", "Indigo and gold — pairs beautifully with dark wood.", ""],
    ["Garden Path Table Runner", "decor", 3450, "runner", "rosewood", "72-inch runner with five hand-embroidered blooms and running-stitch borders.", ""],
    ["Ochre Harvest Table Runner", "decor", 3450, "runner", "ochre", "Warm turmeric tones made for festive tables.", "New"],
    ["Rajwada Wall Tapestry", "decor", 4950, "tapestry", "rosewood", "A woven-look diamond tapestry with hand-tied tassels, on a sheesham rod.", ""],
    ["Lippan Mirror — Rosewood", "decor", 3250, "mirror", "rosewood", "Kutch-inspired clay & mirror-work frame, 14-inch diameter.", "Bestseller"],
    ["Lippan Mirror — Indigo", "decor", 3250, "mirror", "indigo", "The Lippan mirror in deep indigo with gold detailing.", ""],
    ["Embroidered Coaster Set (4)", "decor", 1150, "coasters", "blush", "Four felt-backed embroidered coasters in a cloth pouch.", ""],
    ["Phool Lampshade", "decor", 2750, "lamp", "ochre", "Hand-embroidered linen shade that throws a warm floral glow.", "New"],
    // GIFTING (9)
    ["Keepsake Gift Box", "gifting", 1650, "giftBox", "rosewood", "A curated box: mini hoop, potli, scented sachet and a hand-written card.", "Bestseller"],
    ["Sage Keepsake Gift Box", "gifting", 1650, "giftBox", "sage", "The keepsake box in calming sage.", ""],
    ["Festive Celebration Hamper", "gifting", 4250, "hamper", "ochre", "Cane basket with embroidered runner, coasters, candle and dry-fruit potli.", "Festive"],
    ["Wedding Trousseau Hamper", "gifting", 6950, "hamper", "rosewood", "A heritage hamper for the bride: potlis, kerchiefs, mirror and a vows hoop.", ""],
    ["Zari Potli Bag", "gifting", 1350, "potli", "rosewood", "Silk potli with zari flower and tasselled drawstrings — for shagun or jewellery.", ""],
    ["Indigo Potli Bag", "gifting", 1350, "potli", "indigo", "Indigo silk with gold flower; a return-gift favourite.", ""],
    ["Embroidered Linen Journal", "gifting", 1450, "journal", "rosewood", "A5 handmade-paper journal with an embroidered linen cover panel.", ""],
    ["Botanical Bookmark Trio", "gifting", 650, "bookmark", "sage", "Three hand-embroidered linen bookmarks with silk tassels.", ""],
    ["Initial Keychain", "gifting", 550, "keychain", "blush", "A small embroidered initial in a brass bezel. Choose any letter.", "", true],
    // CUSTOMISED (9)
    ["Couple Names Wedding Hoop", "custom", 3250, "namesHoop", "rosewood", "Both your names, your wedding date and a leaf wreath, hand-lettered in thread.", "Most loved", true, {}],
    ["Couple Names Hoop — Sage", "custom", 3250, "namesHoop", "sage", "The signature names hoop in soft sage and cream.", "", true, { a: "Kabir", b: "Ritika", date: "02 · 11 · 2025" }],
    ["Couple Names Hoop — Indigo", "custom", 3250, "namesHoop", "indigo", "Indigo lettering with gold leaves for a modern home.", "", true, { a: "Arjun", b: "Zoya", date: "21 · 06 · 2024" }],
    ["Our Vows Hoop", "custom", 3650, "vowsHoop", "rosewood", "A line from your vows — or a song, or a letter — stitched in script.", "", true],
    ["Family Tree Hoop", "custom", 4450, "familyTree", "sage", "Up to eight family names on a hand-stitched tree. A grandparents' favourite.", "", true],
    ["Where We Met — Map Hoop", "custom", 3850, "cityMap", "rosewood", "A stitched map tracing the path from where you met to where you live.", "New", true],
    ["Pet Portrait Hoop", "custom", 3950, "petPortrait", "ochre", "Send us a photo; we'll stitch your companion with their name.", "", true],
    ["Baby Birth Announcement Frame", "custom", 3450, "babyFrame", "blush", "Name, weight and time of birth in a framed embroidered keepsake.", "", true],
    ["Anniversary Rings Frame", "custom", 3650, "anniversaryFrame", "gold", "Two linked rings, the years together and the date, framed in carved wood.", "", true],
  ];

  const CATS = {
    embroidery: { name: "Embroidery", blurb: "Heirloom hoops & hand-stitched linens" },
    decor: { name: "Home Décor", blurb: "Cushions, runners, mirrors & lamps" },
    gifting: { name: "Gifting", blurb: "Boxes, hampers & potlis ready to give" },
    custom: { name: "Customised Gifts", blurb: "Your names, your dates, our needle" },
  };

  const products = L.map((r, i) => ({
    id: "p" + (i + 1),
    name: r[0], cat: r[1], price: r[2], kind: r[3], pal: r[4], desc: r[5], badge: r[6],
    custom: !!r[7] || r[1] === "custom",
    params: r[8], bg: i,
  }));

  window.KA = { products, CATS, art, esc };
})();
