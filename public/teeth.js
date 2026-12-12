// Draws the tooth map. The view is like a mirror: your left side is on the left.
// Numbers follow the FDI system that dentists use: first digit is the quarter, second is the tooth.
const TEETH = (() => {
  // From the back of the mouth to the middle: third molar (8) ... central incisor (1).
  const UPPER = [42, 46, 50, 37, 37, 36, 32, 42];
  const LOWER = [42, 47, 50, 35, 34, 32, 28, 27];
  const DEPTH = { 8: 46, 7: 50, 6: 52, 5: 45, 4: 44, 3: 41, 2: 33, 1: 34 };

  function arch(widths, quarters, cx, cy, a, b, up) {
    const numbers = [
      ...widths.map((w, i) => ({ id: `${quarters[0]}${8 - i}`, w })),
      ...[...widths].reverse().map((w, i) => ({ id: `${quarters[1]}${i + 1}`, w })),
    ];
    const at = (t) => [cx - a * Math.cos(t), cy + (up ? -1 : 1) * b * Math.sin(t)];
    // Walk along the curve in small steps to place teeth by real distance.
    const steps = 2000, dist = [0];
    for (let i = 1; i <= steps; i++) {
      const [x1, y1] = at(Math.PI * (i - 1) / steps), [x2, y2] = at(Math.PI * i / steps);
      dist.push(dist[i - 1] + Math.hypot(x2 - x1, y2 - y1));
    }
    const scale = dist[steps] / widths.reduce((s, w) => s + 2 * w, 0);
    let walked = 0;
    return numbers.map(({ id, w }) => {
      const width = w * scale, middle = walked + width / 2;
      walked += width;
      const i = Math.min(steps - 1, dist.findIndex((d) => d >= middle));
      const [x, y] = at(Math.PI * i / steps), [x2, y2] = at(Math.PI * (i + 1) / steps);
      return { id, x, y, up, w: width - 3, h: DEPTH[id[1]], angle: Math.atan2(y2 - y, x2 - x) * 180 / Math.PI };
    });
  }

  return [
    ...arch(UPPER, [2, 1], 300, 292, 218, 238, true),
    ...arch(LOWER, [3, 4], 300, 352, 206, 222, false),
  ];
})();

function drawTeeth(svg, onPick) {
  const grooves = (t) => {
    const n = +t.id[1], w = t.w, h = t.h, out = t.up ? -1 : 1;
    if (n >= 6) return `M${-w * .27} ${-h * .05}Q0 ${h * .1} ${w * .27} ${-h * .05}M0 ${-h * .26}Q${w * .07} 0 0 ${h * .27}`;
    if (n >= 4) return `M${-w * .24} 0Q0 ${out * h * .12} ${w * .24} 0`;
    return `M${-w * .24} ${-out * h * .18}Q0 ${-out * h * .3} ${w * .24} ${-out * h * .18}`;
  };
  const tooth = (t, i) => {
    const round = +t.id[1] >= 6 ? .36 : +t.id[1] >= 4 ? .44 : .4, out = t.up ? -1 : 1;
    return `<g class="tooth" data-id="${t.id}" transform="translate(${t.x.toFixed(1)} ${t.y.toFixed(1)}) rotate(${t.angle.toFixed(1)})">
      <g class="pop" style="animation-delay:${(i % 16) * 22}ms">
        <rect class="hit" x="${-t.w / 2 - 2}" y="${-t.h / 2 - 8}" width="${t.w + 4}" height="${t.h + 16}"/>
        <rect class="crown" x="${-t.w / 2}" y="${-t.h / 2}" width="${t.w}" height="${t.h}" rx="${t.w * round}"/>
        <path class="groove" d="${grooves(t)}"/>
        <ellipse class="shine" cx="${-t.w * .14}" cy="${out * t.h * .29}" rx="${t.w * .2}" ry="${t.h * .07}"/>
      </g></g>`;
  };
  svg.innerHTML = `
    <defs>
      <linearGradient id="gum" x2="0" y2="1"><stop stop-color="#f9b8ae"/><stop offset=".5" stop-color="#ee8f84"/><stop offset="1" stop-color="#f7aaa0"/></linearGradient>
      <radialGradient id="enamel" cx=".42" cy=".34" r=".8"><stop stop-color="#fff"/><stop offset=".62" stop-color="#f6f8f6"/><stop offset="1" stop-color="#cddcd9"/></radialGradient>
      <filter id="soft" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="0" dy="14" stdDeviation="14" flood-color="#9c3f38" flood-opacity=".28"/></filter>
      <filter id="lift" x="-10%" y="-10%" width="120%" height="120%"><feDropShadow dx="0" dy="3" stdDeviation="2.5" flood-color="#8c322c" flood-opacity=".45"/></filter>
    </defs>
    <g fill="none" stroke="url(#gum)" stroke-width="86" stroke-linecap="round" filter="url(#soft)">
      <path d="M82 284A218 232 0 0 1 518 284"/><path d="M94 360A206 216 0 0 0 506 360"/>
    </g>
    <g fill="none" stroke="#fff" stroke-opacity=".4" stroke-width="5" stroke-linecap="round">
      <path d="M62 200A250 262 0 0 1 190 47"/>
    </g>
    <g filter="url(#lift)">${TEETH.map(tooth).join("")}</g>`;
  svg.addEventListener("click", (e) => {
    const hit = e.target.closest(".tooth");
    if (hit) onPick(hit.dataset.id);
  });
}
