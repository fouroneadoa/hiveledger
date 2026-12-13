// HIVELEDGER art: one bright meadow world, drawn in code. Sun from upper
// right, long shadows to lower left, hand grain over everything, three depth
// layers (far hills, flower field, foreground blooms) in every scene.
export const INK = '#3a2a12';
export function rr(g, x, y, w, h, r) {
  g.beginPath(); g.moveTo(x + r, y);
  g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath();
}
export function panel(g, x, y, w, h, fill = 'rgba(255,250,230,0.94)', edge = INK) {
  g.save(); g.shadowColor = 'rgba(90,60,10,0.35)'; g.shadowBlur = 0; g.shadowOffsetX = 5; g.shadowOffsetY = 6;
  rr(g, x, y, w, h, 14); g.fillStyle = fill; g.fill(); g.restore();
  rr(g, x, y, w, h, 14); g.strokeStyle = edge; g.lineWidth = 3; g.stroke();
}
export function text(g, s, x, y, size, color = INK, align = 'left', weight = 800) {
  g.fillStyle = color; g.textAlign = align; g.textBaseline = 'alphabetic';
  g.font = `${weight} ${size}px Georgia, 'Times New Roman', serif`;
  g.fillText(s, x, y);
}
export function wrap(g, s, x, y, maxW, size, lh, color = INK, align = 'left', weight = 700) {
  g.font = `${weight} ${size}px Georgia, serif`;
  const words = s.split(' '); let line = '', yy = y;
  for (const w of words) {
    if (g.measureText(line + ' ' + w).width > maxW && line) { text(g, line, x, yy, size, color, align, weight); yy += lh; line = w; }
    else line = line ? line + ' ' + w : w;
  }
  if (line) text(g, line, x, yy, size, color, align, weight);
  return yy;
}
let grainSeed = 12345;
const grnd = () => { grainSeed = (grainSeed * 1664525 + 1013904223) >>> 0; return grainSeed / 4294967296; };
export function grain(g, w, h, n = 900) {
  grainSeed = 987654;
  g.save();
  for (let i = 0; i < n; i++) {
    g.fillStyle = grnd() > 0.5 ? 'rgba(120,85,20,0.10)' : 'rgba(255,255,240,0.12)';
    g.fillRect(grnd() * w, grnd() * h, 2.2, 1.4);
  }
  g.restore();
}
export function meadow(g, w, h, opts = {}) {
  const sky = g.createLinearGradient(0, 0, 0, h * 0.62);
  sky.addColorStop(0, opts.rain ? '#9db8c8' : '#7ec8f2');
  sky.addColorStop(0.7, opts.rain ? '#c3d4dc' : '#cdeffd');
  sky.addColorStop(1, '#fff3c4');
  g.fillStyle = sky; g.fillRect(0, 0, w, h);
  // sun upper right with rays, the one light source of the whole game
  const sx = w - 130, sy = 92;
  g.save(); g.translate(sx, sy);
  g.strokeStyle = 'rgba(255,190,40,0.55)'; g.lineWidth = 7; g.lineCap = 'round';
  for (let i = 0; i < 12; i++) {
    const a = i / 12 * Math.PI * 2;
    g.beginPath(); g.moveTo(Math.cos(a) * 58, Math.sin(a) * 58);
    g.lineTo(Math.cos(a) * 86, Math.sin(a) * 86); g.stroke();
  }
  const sunG = g.createRadialGradient(-12, -12, 8, 0, 0, 52);
  sunG.addColorStop(0, '#fff7ae'); sunG.addColorStop(1, '#ffb52e');
  g.fillStyle = sunG; g.beginPath(); g.arc(0, 0, 50, 0, 7); g.fill();
  g.restore();
  // clouds, lit from the sun side
  cloud(g, 190, 84, 1); cloud(g, 560, 58, 0.75); cloud(g, 880, 118, 0.9);
  // far hills (atmospheric, pale) then near field (saturated)
  hill(g, w, h * 0.52, '#a8d98a', 26); hill(g, w, h * 0.60, '#7cc45e', 40);
  const field = g.createLinearGradient(0, h * 0.58, 0, h);
  field.addColorStop(0, '#69b84a'); field.addColorStop(1, '#3f8a2e');
  g.fillStyle = field; g.fillRect(0, h * 0.62, w, h * 0.38);
  flowerField(g, w, h, opts.rain);
  if (opts.rain) rainStreaks(g, w, h);
}
function cloud(g, x, y, s) {
  g.save(); g.translate(x, y); g.scale(s, s);
  g.fillStyle = 'rgba(255,255,255,0.95)';
  [[0, 0, 46], [42, 8, 34], [-44, 10, 32], [8, -18, 36]].forEach(([cx, cy, r]) => {
    g.beginPath(); g.arc(cx, cy, r, 0, 7); g.fill();
  });
  g.fillStyle = 'rgba(190,215,235,0.8)';
  g.beginPath(); g.ellipse(0, 22, 62, 16, 0, 0, 7); g.fill();
  g.restore();
}
function hill(g, w, base, color, amp) {
  g.fillStyle = color; g.beginPath(); g.moveTo(0, base);
  for (let x = 0; x <= w; x += 80) g.quadraticCurveTo(x + 40, base - amp - ((x * 7) % 23), x + 80, base);
  g.lineTo(w, base + 90); g.lineTo(0, base + 90); g.closePath(); g.fill();
}
const PETALS = ['#ff5d8f', '#ffd23e', '#ffffff', '#b388ff', '#ff8a3d', '#ff4d4d'];
function flowerField(g, w, h, rain) {
  grainSeed = 4242;
  for (let i = 0; i < 260; i++) {
    const x = grnd() * w, y = h * 0.63 + Math.pow(grnd(), 1.4) * h * 0.36;
    const s = 3 + (y / h) * 9;
    g.strokeStyle = 'rgba(30,90,25,0.7)'; g.lineWidth = 2;
    g.beginPath(); g.moveTo(x, y + s * 1.6); g.lineTo(x + 2, y); g.stroke();
    g.fillStyle = PETALS[i % PETALS.length];
    for (let p = 0; p < 5; p++) {
      const a = p / 5 * Math.PI * 2;
      g.beginPath(); g.arc(x + Math.cos(a) * s * 0.62, y + Math.sin(a) * s * 0.62, s * 0.52, 0, 7); g.fill();
    }
    g.fillStyle = '#ffbe0b'; g.beginPath(); g.arc(x, y, s * 0.42, 0, 7); g.fill();
  }
  // foreground grass blades, darker, framing the bottom corners
  g.strokeStyle = 'rgba(24,80,20,0.85)'; g.lineWidth = 4; g.lineCap = 'round';
  for (let i = 0; i < 46; i++) {
    const x = (i / 46) * w + ((i * 37) % 19), tall = 26 + ((i * 53) % 44);
    g.beginPath(); g.moveTo(x, h); g.quadraticCurveTo(x - 8, h - tall * 0.6, x - 18, h - tall); g.stroke();
  }
}
function rainStreaks(g, w, h) {
  g.strokeStyle = 'rgba(220,240,255,0.75)'; g.lineWidth = 3; g.lineCap = 'round';
  grainSeed = 777;
  for (let i = 0; i < 130; i++) {
    const x = grnd() * w, y = grnd() * h * 0.8;
    g.beginPath(); g.moveTo(x, y); g.lineTo(x - 9, y + 30); g.stroke();
  }
}
// The giant hive: stacked golden combs hanging from the Old Oak branch.
export function giantHive(g, cx, top, scale = 1) {
  g.save(); g.translate(cx, top); g.scale(scale, scale);
  // oak branch with leaves
  g.strokeStyle = '#6b4423'; g.lineWidth = 34; g.lineCap = 'round';
  g.beginPath(); g.moveTo(-330, -46); g.quadraticCurveTo(-80, -6, 190, -30); g.stroke();
  g.lineWidth = 16; g.beginPath(); g.moveTo(-190, -30); g.quadraticCurveTo(-240, -96, -310, -118); g.stroke();
  leafCluster(g, -300, -120, 1.1); leafCluster(g, 180, -64, 1); leafCluster(g, -60, -88, 0.8);
  // rope + shadow side first (light from upper right)
  g.strokeStyle = '#8a6a35'; g.lineWidth = 8;
  g.beginPath(); g.moveTo(0, -18); g.lineTo(0, 26); g.stroke();
  const bands = [[118, 30], [158, 74], [182, 122], [172, 172], [138, 218], [92, 256]];
  bands.forEach(([halfW, y], i) => {
    const grad = g.createLinearGradient(-halfW, y, halfW, y);
    grad.addColorStop(0, '#c47f12'); grad.addColorStop(0.45, '#f2a81d');
    grad.addColorStop(0.78, '#ffd23e'); grad.addColorStop(1, '#ffdf7a');
    g.fillStyle = grad;
    g.beginPath(); g.ellipse(0, y, halfW, 40, 0, 0, 7); g.fill();
    g.strokeStyle = 'rgba(122,74,8,0.85)'; g.lineWidth = 4; g.stroke();
    // comb cells, hex-ish dots following the band
    g.fillStyle = 'rgba(146,90,10,0.5)';
    for (let x = -halfW + 22; x < halfW - 10; x += 26) {
      g.beginPath(); g.arc(x + (i % 2) * 9, y + 8, 6.5, 0, 7); g.fill();
    }
  });
  // entrance hole with warm glow + honey drip
  const glow = g.createRadialGradient(28, 196, 4, 28, 196, 52);
  glow.addColorStop(0, '#5a3405'); glow.addColorStop(0.6, '#8a5510'); glow.addColorStop(1, 'rgba(255,190,40,0)');
  g.fillStyle = glow; g.beginPath(); g.arc(28, 196, 52, 0, 7); g.fill();
  g.fillStyle = '#4a2a04'; g.beginPath(); g.ellipse(28, 196, 30, 24, 0, 0, 7); g.fill();
  g.strokeStyle = '#ffb52e'; g.lineWidth = 7; g.lineCap = 'round';
  g.beginPath(); g.moveTo(-64, 252); g.lineTo(-64, 292); g.stroke();
  g.fillStyle = '#ffb52e'; g.beginPath(); g.arc(-64, 300, 10, 0, 7); g.fill();
  g.restore();
}
function leafCluster(g, x, y, s) {
  g.save(); g.translate(x, y); g.scale(s, s);
  const greens = ['#3f8a2e', '#57a83e', '#79c95c', '#2e6b22'];
  grainSeed = x * 3 + y;
  for (let i = 0; i < 26; i++) {
    const a = grnd() * Math.PI * 2, r = grnd() * 62;
    g.fillStyle = greens[i % 4];
    g.beginPath(); g.ellipse(Math.cos(a) * r, Math.sin(a) * r * 0.62, 30, 17, a, 0, 7); g.fill();
  }
  g.restore();
}
// Bramble Bear reaching for the hive: big, brown, one huge paw.
export function bear(g, x, y, s = 1, flip = 1) {
  g.save(); g.translate(x, y); g.scale(s * flip, s);
  g.fillStyle = 'rgba(60,40,10,0.30)';
  g.beginPath(); g.ellipse(-30, 196, 150, 26, 0, 0, 7); g.fill();
  const fur = g.createLinearGradient(-120, -160, 140, 180);
  fur.addColorStop(0, '#8a5a33'); fur.addColorStop(0.6, '#6f4525'); fur.addColorStop(1, '#54331a');
  g.fillStyle = fur;
  g.beginPath(); g.ellipse(0, 60, 118, 138, 0.12, 0, 7); g.fill(); // body
  g.beginPath(); g.ellipse(26, 96, 74, 92, 0.1, 0, 7); // belly
  g.fillStyle = '#a97a4b'; g.fill();
  g.fillStyle = fur;
  g.beginPath(); g.arc(58, -104, 74, 0, 7); g.fill(); // head
  g.beginPath(); g.arc(6, -162, 27, 0, 7); g.fill(); // ears
  g.beginPath(); g.arc(112, -158, 27, 0, 7); g.fill();
  g.fillStyle = '#d9b48c';
  g.beginPath(); g.arc(6, -162, 14, 0, 7); g.fill();
  g.beginPath(); g.arc(112, -158, 14, 0, 7); g.fill();
  g.beginPath(); g.ellipse(102, -78, 42, 31, 0.2, 0, 7); g.fill(); // muzzle
  g.fillStyle = '#2b1a0c';
  g.beginPath(); g.ellipse(132, -92, 15, 11, 0.2, 0, 7); g.fill(); // nose
  g.beginPath(); g.arc(74, -122, 9, 0, 7); g.fill(); // eye
  g.fillStyle = '#fff'; g.beginPath(); g.arc(77, -125, 3, 0, 7); g.fill();
  // reaching arm toward the hive (upper left in local space)
  g.strokeStyle = '#6f4525'; g.lineWidth = 58; g.lineCap = 'round';
  g.beginPath(); g.moveTo(-52, -6); g.quadraticCurveTo(-150, -70, -196, -148); g.stroke();
  g.fillStyle = '#7d5230'; g.beginPath(); g.arc(-202, -158, 42, 0, 7); g.fill();
  g.strokeStyle = '#e8dcc4'; g.lineWidth = 9;
  [-26, -6, 14].forEach(dx => {
    g.beginPath(); g.moveTo(-202 + dx, -190); g.lineTo(-212 + dx, -222); g.stroke();
  });
  // standing legs
  g.fillStyle = '#5d3a1f';
  g.beginPath(); g.ellipse(-64, 182, 44, 30, 0, 0, 7); g.fill();
  g.beginPath(); g.ellipse(74, 186, 46, 30, 0, 0, 7); g.fill();
  // bramble vines + berries on the shoulder
  g.strokeStyle = '#2e6b22'; g.lineWidth = 7;
  g.beginPath(); g.moveTo(-96, -60); g.quadraticCurveTo(-40, -118, 30, -96); g.stroke();
  g.fillStyle = '#7b2d8b';
  [[-70, -86], [-34, -104], [2, -98]].forEach(([bx, by]) => { g.beginPath(); g.arc(bx, by, 10, 0, 7); g.fill(); });
  g.restore();
}
export function wasp(g, x, y, s = 1) {
  g.save(); g.translate(x, y); g.scale(s, s);
  g.fillStyle = 'rgba(60,40,10,0.25)';
  g.beginPath(); g.ellipse(6, 128, 92, 16, 0, 0, 7); g.fill();
  // wings, translucent, swept back
  g.fillStyle = 'rgba(220,242,255,0.72)';
  g.beginPath(); g.ellipse(-38, -88, 86, 30, -0.65, 0, 7); g.fill();
  g.beginPath(); g.ellipse(44, -92, 92, 32, 0.55, 0, 7); g.fill();
  g.strokeStyle = 'rgba(120,170,200,0.8)'; g.lineWidth = 3;
  g.beginPath(); g.ellipse(44, -92, 92, 32, 0.55, 0, 7); g.stroke();
  // striped abdomen, pointed stinger
  const ab = g.createLinearGradient(-70, 0, 90, 0);
  ab.addColorStop(0, '#f7b731'); ab.addColorStop(1, '#e08a00');
  g.fillStyle = ab;
  g.beginPath(); g.ellipse(18, 34, 86, 62, 0.5, 0, 7); g.fill();
  g.save(); g.beginPath(); g.ellipse(18, 34, 86, 62, 0.5, 0, 7); g.clip();
  g.fillStyle = '#332211';
  [-30, 8, 46].forEach(dx => { g.save(); g.translate(dx, 34); g.rotate(0.5); g.fillRect(-13, -80, 26, 160); g.restore(); });
  g.restore();
  g.fillStyle = '#332211';
  g.beginPath(); g.moveTo(88, 78); g.lineTo(138, 118); g.lineTo(70, 96); g.closePath(); g.fill();
  // thorax + head with angry eyes and jaws
  g.fillStyle = '#4a3319'; g.beginPath(); g.arc(-38, -18, 46, 0, 7); g.fill();
  g.fillStyle = '#f7b731'; g.beginPath(); g.arc(-92, -52, 40, 0, 7); g.fill();
  g.fillStyle = '#332211';
  g.beginPath(); g.ellipse(-104, -62, 13, 19, 0.4, 0, 7); g.fill();
  g.beginPath(); g.ellipse(-76, -66, 11, 16, -0.3, 0, 7); g.fill();
  g.strokeStyle = '#332211'; g.lineWidth = 7; g.lineCap = 'round';
  g.beginPath(); g.moveTo(-120, -84); g.lineTo(-92, -74); g.stroke();
  g.beginPath(); g.moveTo(-62, -86); g.lineTo(-82, -74); g.stroke();
  g.lineWidth = 8;
  g.beginPath(); g.moveTo(-118, -30); g.quadraticCurveTo(-140, -14, -128, 2); g.stroke();
  g.beginPath(); g.moveTo(-70, -26); g.quadraticCurveTo(-58, -8, -72, 4); g.stroke();
  // dangling legs
  g.strokeStyle = '#4a3319'; g.lineWidth = 9;
  [[-60, 18, -96, 74], [-30, 26, -44, 88], [2, 30, 8, 92]].forEach(([x1, y1, x2, y2]) => {
    g.beginPath(); g.moveTo(x1, y1); g.quadraticCurveTo((x1 + x2) / 2 - 16, (y1 + y2) / 2, x2, y2); g.stroke();
  });
  g.restore();
}
export function bee(g, x, y, s = 1, flip = 1) {
  g.save(); g.translate(x, y); g.scale(s * flip, s);
  g.fillStyle = 'rgba(225,245,255,0.8)';
  g.beginPath(); g.ellipse(-4, -20, 22, 11, -0.6, 0, 7); g.fill();
  g.beginPath(); g.ellipse(12, -22, 20, 10, 0.5, 0, 7); g.fill();
  const body = g.createLinearGradient(-24, 0, 26, 0);
  body.addColorStop(0, '#ffd23e'); body.addColorStop(1, '#f2a81d');
  g.fillStyle = body; g.beginPath(); g.ellipse(0, 0, 27, 20, 0, 0, 7); g.fill();
  g.save(); g.beginPath(); g.ellipse(0, 0, 27, 20, 0, 0, 7); g.clip();
  g.fillStyle = '#332211'; g.fillRect(-12, -22, 9, 44); g.fillRect(4, -22, 9, 44);
  g.restore();
  g.fillStyle = '#332211'; g.beginPath(); g.arc(24, -4, 4.5, 0, 7); g.fill();
  g.beginPath(); g.moveTo(-27, 0); g.lineTo(-38, 3); g.lineTo(-27, 7); g.closePath(); g.fill();
  g.restore();
}
export function honeyJar(g, x, y, s = 1) {
  g.save(); g.translate(x, y); g.scale(s, s);
  g.fillStyle = 'rgba(255,240,200,0.55)';
  rr(g, -30, -42, 60, 84, 16); g.fill();
  const honey = g.createLinearGradient(0, -30, 0, 42);
  honey.addColorStop(0, '#ffcf3f'); honey.addColorStop(1, '#e08a00');
  g.fillStyle = honey; rr(g, -26, -18, 52, 56, 12); g.fill();
  g.fillStyle = '#8a5a33'; rr(g, -34, -56, 68, 18, 7); g.fill();
  g.fillStyle = 'rgba(255,255,255,0.65)'; rr(g, -20, -34, 10, 62, 5); g.fill();
  g.restore();
}
