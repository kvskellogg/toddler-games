// Characters and the things they catch. Everything is drawn in code (no image files).
//
// Each character draws itself in its own coordinates: feet on y = 0, facing right (+x),
// about 140 units tall. Each item draws itself centred on (0, 0) at size L.
// o = { t: seconds, fur: {fur, shade} (per player, used by the bunny), rising: bool,
//       munching: bool, chew: 0..1 mouth movement }

const TAU = Math.PI * 2;
let ctx = null;
export function useContext(c) { ctx = c; }

function E(x, y, rx, ry, rot, col) { ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(x, y, rx, ry, rot, 0, TAU); ctx.fill(); }
function C(x, y, r, col) { ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); }
function R(x, y, w, h, r, col) { ctx.fillStyle = col; ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.fill(); }
function L(points, col, w) {
  ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineCap = "round"; ctx.lineJoin = "round";
  ctx.beginPath(); ctx.moveTo(points[0], points[1]);
  for (let i = 2; i < points.length; i += 4) ctx.quadraticCurveTo(points[i], points[i + 1], points[i + 2], points[i + 3]);
  ctx.stroke();
}
function eye(x, y, r = 5) { C(x, y, r, "#222"); C(x + r * 0.35, y - r * 0.35, r * 0.38, "#fff"); }
function happyEye(x, y, r = 5) { ctx.strokeStyle = "#222"; ctx.lineWidth = 2.5; ctx.lineCap = "round"; ctx.beginPath(); ctx.arc(x, y + 1, r, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke(); }
function mouth(x, y, o, w = 6) {
  ctx.strokeStyle = "#6b3a3a"; ctx.lineWidth = 2;
  if (o.munching) { ctx.fillStyle = "#7a2b2b"; ctx.beginPath(); ctx.ellipse(x, y, w * 0.6, 1.5 + o.chew * 4, 0, 0, TAU); ctx.fill(); }
  else { ctx.beginPath(); ctx.arc(x, y - w * 0.5, w, Math.PI * 0.2, Math.PI * 0.8); ctx.stroke(); }
}
function crown(x, y, w, h) {   // a small golden mukut
  const g = "#f5c518", d = "#c99700";
  ctx.fillStyle = g; ctx.beginPath();
  ctx.moveTo(x - w / 2, y); ctx.lineTo(x - w / 2, y - h * 0.55); ctx.lineTo(x - w / 4, y - h * 0.35);
  ctx.lineTo(x, y - h); ctx.lineTo(x + w / 4, y - h * 0.35); ctx.lineTo(x + w / 2, y - h * 0.55); ctx.lineTo(x + w / 2, y);
  ctx.closePath(); ctx.fill();
  R(x - w / 2 - 2, y - 5, w + 4, 7, 3, d);
  C(x, y - h * 0.45, h * 0.12, "#e3263b"); C(x - w / 3, y - 2, 2.5, "#1fa36b"); C(x + w / 3, y - 2, 2.5, "#1d6fd8");
}

// ---------------- characters ----------------

function bunny(o) {
  const F = o.fur.fur, D = o.fur.shade, ch = o.chew;
  C(-44, -38, 13, "#fff");                                   // tail
  E(-14, -6, 30, 11, 0, D);                                  // back foot
  E(-8, -42, 42, 36, -0.15, F);                              // body
  ctx.globalAlpha *= 0.6; E(8, -34, 20, 22, 0, "#fff"); ctx.globalAlpha /= 0.6;
  E(22, -5, 16, 8, 0, D);                                    // front foot
  const ew = Math.sin(o.t * 3) * 0.08 + (o.rising ? -0.25 : 0);
  for (const [ex, rot] of [[18, -0.25 + ew], [34, 0.15 + ew]]) {
    ctx.save(); ctx.translate(ex, -96); ctx.rotate(rot);
    E(0, -34, 11, 36, 0, F); E(0, -32, 5.5, 27, 0, "#ffb3c7");
    ctx.restore();
  }
  C(30, -84, 30, F);                                         // head
  E(40, -74, 8 + ch * 5, 6 + ch * 4, 0, "#ffc2d1");          // cheek
  eye(40, -92, 5.5);
  C(58, -82, 5, "#ff7aa2");                                  // nose
  mouth(53, -71, o, 5);
}

function elephantBody(o, skin, dark, ganesha) {
  const flap = Math.sin(o.t * 4) * 0.12;
  L([-52, -62, -66, -48, -62, -32], dark, 4);                // tail
  R(-46, -34, 20, 34, 8, dark); R(14, -34, 20, 34, 8, dark);  // far legs
  R(-30, -34, 20, 34, 8, skin); R(30, -34, 20, 34, 8, skin);  // near legs
  E(-5, -58, 56, 40, 0, skin);                               // body
  if (ganesha) {                                             // yellow dhoti, red sash, round tummy
    ctx.save(); ctx.beginPath(); ctx.ellipse(-5, -58, 56, 40, 0, 0, TAU); ctx.clip();
    R(-70, -52, 140, 40, 0, "#ffc928"); R(-70, -55, 140, 8, 0, "#d8282f"); ctx.restore();
    E(10, -66, 22, 20, 0, skin);
  }
  C(45, -84, 31, skin);                                      // head
  ctx.save(); ctx.translate(24, -86); ctx.rotate(-0.2 + flap);
  E(0, 0, 21, 29, 0, dark); E(0, 0, 13, 20, 0, ganesha ? "#ffd1b8" : "#e9b4c2");   // ear
  ctx.restore();
  // trunk: curls up to the mouth while eating
  if (o.munching) L([66, -78, 96, -92, 86, -116], skin, 15);
  else L([66, -76, 90, -50, 80, -22], skin, 15);
  E(66, -62, 4, 10, 0.6, "#fffaf0");                         // tusk
  eye(56, -92, 4.5);
  C(62, -72, 6, "#f3a9bd");                                  // cheek
  if (ganesha) {
    crown(44, -112, 34, 30);
    L([46, -96, 49, -100, 52, -96], "#d8282f", 3);           // tilak
  }
}
function elephant(o) { elephantBody(o, "#9aa3b5", "#7d8598", false); }
// Baby Ganesha: standing up and dancing, big ears, curly hair, crown with a peacock feather.
function ganesha(o) {
  const S = "#f7e6d2", Sd = "#e9cfb4", gold = "#f5c518", ch = o.chew;
  const sway = Math.sin(o.t * 3.2), step = Math.max(0, Math.sin(o.t * 3.2));
  ctx.save(); ctx.rotate(sway * 0.05);
  // tail with a little tuft
  L([-20, -44, -38, -46, -42, -30], Sd, 4); C(-42, -28, 5, "#c0703a");
  // back arm, waving down and out
  L([-14, -80, -30, -78 + sway * 6, -36, -62 + sway * 6], S, 11);
  R(-41, -68 + sway * 6, 10, 5, 2, gold); C(-37, -60 + sway * 6, 6.5, S);
  // legs: one foot lifts while dancing
  E(-10, -14 - step * 8, 10, 14, 0, S); E(13, -14, 10, 14, 0, S);
  E(-8, -3 - step * 10, 12, 6, 0, Sd); E(16, -3, 12, 6, 0, Sd);
  R(-18, -12 - step * 9, 16, 3, 1.5, gold); R(5, -10, 16, 3, 1.5, gold);   // anklets
  // yellow dhoti
  const dg = ctx.createLinearGradient(0, -56, 0, -18); dg.addColorStop(0, "#ffd84a"); dg.addColorStop(1, "#e8a200");
  ctx.fillStyle = dg; ctx.beginPath();
  ctx.moveTo(-27, -54); ctx.lineTo(28, -54); ctx.quadraticCurveTo(32, -30, 22, -20);
  ctx.quadraticCurveTo(2, -14, -20, -20); ctx.quadraticCurveTo(-32, -30, -27, -54); ctx.fill();
  L([-2, -50, 2, -36, -2, -22], "#c98a00", 2);                    // fold
  R(-28, -57, 57, 6, 3, gold);                                    // waist band
  // round tummy and chest
  E(2, -70, 26, 22, 0, S);
  E(8, -66, 13, 12, 0, "rgba(255,255,255,0.35)");
  // gold necklace with a red jewel
  ctx.strokeStyle = gold; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(4, -96, 18, Math.PI * 0.2, Math.PI * 0.8); ctx.stroke();
  C(4, -78, 3.5, "#e3263b");
  // front arm raised up, dancing
  const up = o.munching ? 0 : sway * 6;
  L([16, -84, 32, -92 - up, 38, -108 - up], S, 11);
  R(32, -104 - up, 11, 5, 2, gold); C(40, -112 - up, 6.5, S);
  // big ears (behind the head), orange like the picture
  for (const [ex, ey, rot] of [[-20, -112, -0.35], [36, -116, 0.35]]) {
    ctx.save(); ctx.translate(ex, ey); ctx.rotate(rot + Math.sin(o.t * 4) * 0.1);
    E(0, 0, 15, 21, 0, "#f26b2c"); E(0, 1, 9, 14, 0, "#ff9a5a");
    ctx.restore();
  }
  // head
  C(8, -114, 29, S);
  // curly black hair on top
  for (let k = 0; k < 6; k++) C(-12 + k * 8, -138 + Math.abs(k - 2.5) * 1.6, 8, "#1b1b2a");
  // golden crown and peacock feather
  crown(8, -144, 30, 22);
  L([8, -164, 4, -176, 0, -188], "#2e8b57", 2.5);
  ctx.save(); ctx.translate(0, -188); ctx.rotate(-0.3 + Math.sin(o.t * 2) * 0.08);
  E(0, 0, 8, 13, 0, "#1fa36b"); E(0, 1, 5, 8, 0, "#1d4fd8"); C(0, 2, 2.6, "#ffd23f");
  ctx.restore();
  // red Om tilak on the forehead
  ctx.fillStyle = "#d8282f"; ctx.font = "bold 13px 'Noto Sans Devanagari', sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.fillText("ॐ", 9, -126); ctx.textAlign = "start"; ctx.textBaseline = "alphabetic";
  // eyes and rosy cheeks
  eye(-1, -114, 4.2); eye(19, -114, 4.2);
  C(-6, -102, 5 + ch * 2, "#ffb8c6"); C(26, -102, 5 + ch * 2, "#ffb8c6");
  // one small tusk
  E(17, -97, 2.5, 6, 0.4, "#fffaf0");
  // trunk: curls out to the side, or up to the mouth while eating a modak
  const trunk = o.munching ? [9, -106, 32, -106, 32, -86] : [9, -106, 10, -78, 32, -80];
  const tx = trunk[4], ty = trunk[5];
  L(trunk, "#d9b896", 14); C(tx + 3, ty - 4, 6.5, "#d9b896");      // soft outline
  L(trunk, S, 11); C(tx + 3, ty - 4, 5, S);                        // trunk and curled tip
  L(trunk, "#ff8fa8", 2.5);
  mouth(2, -95, o, 5);
  ctx.restore();
}

function monkeyBody(o, fur, face, hanuman) {
  const swing = Math.sin(o.t * 3) * 0.2;
  L([-28, -44, -78, -40 + swing * 20, -62, -88], fur, 7);      // tail
  if (hanuman) C(-62, -88, 4, "#f5c518");
  R(-25, -34, 16, 32, 7, fur); R(5, -34, 16, 32, 7, fur);    // legs
  E(-17, -3, 13, 6, 0, face); E(13, -3, 13, 6, 0, face);     // feet
  E(-5, -58, 30, 30, 0, fur);                                // body
  E(2, -54, 18, 21, 0, face);                                // tummy
  if (hanuman) { R(-30, -42, 52, 14, 6, "#d8282f"); R(-30, -44, 52, 4, 2, "#f5c518"); }
  // arm: up to the mouth while eating
  if (o.munching) L([12, -72, 34, -70, 34, -92], fur, 10); else L([12, -72, 30, -64, 34, -46], fur, 10);
  if (hanuman) {                                             // golden gada over the shoulder
    ctx.save(); ctx.translate(-14, -70); ctx.rotate(-0.5);
    R(-3, -50, 6, 56, 3, "#b8860b"); C(0, -58, 15, "#f5c518"); R(-15, -60, 30, 4, 2, "#c99700"); C(0, -73, 4, "#f5c518");
    ctx.restore();
  }
  C(10, -102, 28, fur);                                      // head
  C(-16, -102, 10, fur); C(-16, -102, 6, face);              // ear
  E(20, -96, 21, 19, 0, face);                               // face
  eye(16, -104, 4); eye(31, -104, 4);
  E(26, -94, 3, 2, 0, "#6b3a3a");                            // nose
  mouth(25, -84, o, 7);
  if (hanuman) {
    crown(8, -124, 34, 30);
    L([22, -112, 24, -118, 26, -112], "#d8282f", 3);         // tilak
  }
}
function monkey(o) { monkeyBody(o, "#8a5a36", "#f1cfa5", false); }
function hanuman(o) { monkeyBody(o, "#ef7a2e", "#f8d2a6", true); }

function krishna(o) {
  const B = "#4f86e0", Bd = "#3a6cc0", ch = o.chew;
  R(-14, -36, 12, 36, 6, Bd); R(4, -36, 12, 36, 6, B);       // legs
  L([-14, -6, -8, -4, -2, -6], "#f5c518", 2.5); L([4, -6, 10, -4, 16, -6], "#f5c518", 2.5);  // anklets
  ctx.fillStyle = "#ffd23f"; ctx.beginPath();                // yellow dhoti
  ctx.moveTo(-22, -64); ctx.lineTo(22, -64); ctx.lineTo(27, -26); ctx.lineTo(-27, -26); ctx.closePath(); ctx.fill();
  R(-23, -66, 46, 7, 3, "#e8571a");                          // sash
  E(0, -78, 20, 17, 0, B);                                   // chest
  for (let k = 0; k < 7; k++) C(-14 + k * 4.7, -74 + Math.sin(k / 6 * Math.PI) * 8, 2.6, ["#ff5d8f", "#ffd23f", "#fff"][k % 3]);  // garland
  // flute (bansuri), lowered to eat butter
  ctx.save(); ctx.translate(12, -86); ctx.rotate(o.munching ? 0.6 : -0.15);
  R(0, -3, 44, 6, 3, "#8a5a2b"); for (let k = 0; k < 4; k++) C(12 + k * 7, 0, 1.4, "#3a2210"); R(36, -3, 4, 6, 0, "#f5c518");
  ctx.restore();
  C(16, -85, 5.5, B); C(38, -90, 5.5, B);                    // hands
  E(-6, -114, 28, 27, 0, "#1b1b2a");                         // hair (behind the head)
  C(8, -110, 26, B);                                         // head
  E(2, -132, 25, 9, 0, "#1b1b2a");                           // fringe
  R(-17, -148, 48, 11, 4, "#f5c518"); C(7, -143, 3, "#e3263b");   // crown band
  // peacock feather
  L([18, -148, 22, -162, 30, -178], "#2e8b57", 2.5);
  ctx.save(); ctx.translate(30, -178); ctx.rotate(0.35 + Math.sin(o.t * 2) * 0.08);
  E(0, 0, 9, 15, 0, "#1fa36b"); E(0, 1, 5.5, 9, 0, "#1d4fd8"); C(0, 2, 3, "#ffd23f");
  ctx.restore();
  eye(15, -110, 4.5); eye(28, -110, 4.5);
  E(27, -99, 5 + ch * 2, 3.5, 0, "#ff9ec0");                 // cheek
  mouth(22, -95, o, 5);
  L([20, -124, 21, -119, 22, -124], "#fff", 2.5);            // tilak
  if (o.munching) E(30, -92, 6, 4, 0, "#fffbe6");            // butter on the face
}

function frog(o) {
  ctx.save(); ctx.scale(1.25, 1.25);
  const G = "#5cc24a", D = "#3e9a33";
  E(-24, -12, 26, 12, 0, D);                                 // back leg
  E(0, -34, 40, 30, 0, G);                                   // body
  E(8, -28, 24, 18, 0, "#c9f29b");                           // tummy
  E(28, -4, 11, 5, 0, D);                                    // front foot
  C(6, -64, 13, G); C(28, -64, 13, G);                       // eye bumps
  C(6, -64, 9, "#fff"); C(28, -64, 9, "#fff"); C(8, -64, 4.5, "#222"); C(30, -64, 4.5, "#222");
  if (o.munching) L([24, -40, 50, -50 - o.chew * 10, 64, -44], "#ff6f91", 5);   // tongue
  else { ctx.strokeStyle = "#2b6e22"; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(20, -52, 16, Math.PI * 0.15, Math.PI * 0.85); ctx.stroke(); }
  C(34, -46, 4, "#ff9ec0");
  ctx.restore();
}

// ---------------- items ----------------

function carrot(L_) {
  const Lh = L_;
  ctx.fillStyle = "#3cb043";
  for (const ang of [-0.5, 0, 0.5]) { ctx.save(); ctx.translate(0, -Lh * 0.5); ctx.rotate(ang);
    ctx.beginPath(); ctx.ellipse(0, -Lh * 0.25, Lh * 0.09, Lh * 0.28, 0, 0, TAU); ctx.fill(); ctx.restore(); }
  const cg = ctx.createLinearGradient(-Lh * 0.25, 0, Lh * 0.25, 0); cg.addColorStop(0, "#e8650d"); cg.addColorStop(0.5, "#ff9a3c"); cg.addColorStop(1, "#d9570a");
  ctx.fillStyle = cg; ctx.beginPath(); ctx.moveTo(-Lh * 0.24, -Lh * 0.5); ctx.quadraticCurveTo(0, -Lh * 0.62, Lh * 0.24, -Lh * 0.5);
  ctx.quadraticCurveTo(Lh * 0.12, Lh * 0.2, 0, Lh * 0.6); ctx.quadraticCurveTo(-Lh * 0.12, Lh * 0.2, -Lh * 0.24, -Lh * 0.5); ctx.fill();
  ctx.strokeStyle = "#b84a05"; ctx.lineWidth = 2;
  for (const yy of [-0.25, 0, 0.25]) { ctx.beginPath(); ctx.moveTo(-Lh * 0.16 * (1 - yy), Lh * yy); ctx.lineTo(-Lh * 0.04, Lh * yy + 3); ctx.stroke(); }
}
function coconut(s) {
  const r = s * 0.42;
  C(0, 0, r, "#7a4a26");
  ctx.strokeStyle = "#5c3518"; ctx.lineWidth = 2;
  for (let k = -2; k <= 2; k++) { ctx.beginPath(); ctx.arc(0, 0, r * 0.85, -1.2 + k * 0.5, -0.9 + k * 0.5); ctx.stroke(); }
  C(-r * 0.25, -r * 0.35, r * 0.11, "#3a2210"); C(r * 0.12, -r * 0.42, r * 0.11, "#3a2210"); C(-r * 0.04, -r * 0.15, r * 0.11, "#3a2210");
  E(-r * 0.4, r * 0.25, r * 0.2, r * 0.12, -0.6, "rgba(255,255,255,0.25)");
}
function sun(s, t) {
  const r = s * 0.36;
  ctx.save(); ctx.rotate(t * 0.8);
  ctx.fillStyle = "#ffb300";
  for (let k = 0; k < 12; k++) { ctx.rotate(TAU / 12); ctx.beginPath(); ctx.moveTo(-r * 0.22, -r * 1.05); ctx.lineTo(0, -r * 1.55); ctx.lineTo(r * 0.22, -r * 1.05); ctx.fill(); }
  ctx.restore();
  const g = ctx.createRadialGradient(-r * 0.3, -r * 0.3, r * 0.1, 0, 0, r); g.addColorStop(0, "#fff6b0"); g.addColorStop(1, "#ffc61a");
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fill();
  happyEye(-r * 0.32, -r * 0.1, r * 0.16); happyEye(r * 0.32, -r * 0.1, r * 0.16);
  ctx.strokeStyle = "#b35c00"; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(0, r * 0.1, r * 0.35, Math.PI * 0.2, Math.PI * 0.8); ctx.stroke();
  C(-r * 0.55, r * 0.2, r * 0.13, "#ff9a7a"); C(r * 0.55, r * 0.2, r * 0.13, "#ff9a7a");
}
function butter(s) {   // a clay pot of makhan
  const r = s * 0.38;
  E(0, r * 0.25, r, r * 0.85, 0, "#b5562b");
  E(-r * 0.35, r * 0.05, r * 0.18, r * 0.4, 0.3, "rgba(255,255,255,0.18)");
  R(-r * 0.62, -r * 0.62, r * 1.24, r * 0.3, r * 0.12, "#9a4521");
  R(-r * 0.75, r * 0.05, r * 1.5, r * 0.14, r * 0.07, "#e3263b");
  E(0, -r * 0.68, r * 0.55, r * 0.32, 0, "#fffbe6");          // butter on top
  E(r * 0.35, -r * 0.45, r * 0.12, r * 0.25, 0, "#fffbe6");   // a drip
  C(-r * 0.12, -r * 0.82, r * 0.12, "#fff");
}
function banana(s) {
  const r = s * 0.45;
  ctx.fillStyle = "#ffd93b"; ctx.beginPath();
  ctx.moveTo(-r, -r * 0.5); ctx.quadraticCurveTo(-r * 0.2, r * 1.1, r, -r * 0.5);
  ctx.quadraticCurveTo(0, r * 0.1, -r, -r * 0.5); ctx.fill();
  ctx.strokeStyle = "#d9a800"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-r * 0.75, -r * 0.25); ctx.quadraticCurveTo(-r * 0.1, r * 0.65, r * 0.75, -r * 0.25); ctx.stroke();
  C(-r, -r * 0.5, r * 0.09, "#6b4a1a"); C(r, -r * 0.5, r * 0.09, "#6b4a1a");
}
function fly(s, t) {
  const r = s * 0.25, flap = Math.sin(t * 40) * 0.5;
  ctx.save(); ctx.globalAlpha *= 0.7;
  E(-r * 0.4, -r * 0.9, r * 0.55, r * 0.9, -0.6 + flap, "#cfe9ff"); E(r * 0.4, -r * 0.9, r * 0.55, r * 0.9, 0.6 - flap, "#cfe9ff");
  ctx.restore();
  E(0, 0, r * 0.8, r, 0, "#2d2d3a"); C(-r * 0.35, -r * 0.7, r * 0.35, "#fff"); C(r * 0.35, -r * 0.7, r * 0.35, "#fff");
  C(-r * 0.3, -r * 0.66, r * 0.16, "#222"); C(r * 0.4, -r * 0.66, r * 0.16, "#222");
}
function modak(s) {
  const r = s * 0.4;
  ctx.fillStyle = "#fff1d0"; ctx.beginPath();
  ctx.moveTo(0, -r * 1.1); ctx.quadraticCurveTo(r * 1.1, r * 0.1, r * 0.75, r * 0.7);
  ctx.quadraticCurveTo(0, r * 0.95, -r * 0.75, r * 0.7); ctx.quadraticCurveTo(-r * 1.1, r * 0.1, 0, -r * 1.1); ctx.fill();
  ctx.strokeStyle = "#e0c48f"; ctx.lineWidth = 2;
  for (const k of [-0.5, -0.2, 0.2, 0.5]) { ctx.beginPath(); ctx.moveTo(0, -r * 1.05); ctx.quadraticCurveTo(k * r * 1.2, -r * 0.1, k * r * 1.4, r * 0.75); ctx.stroke(); }
  E(-r * 0.3, -r * 0.1, r * 0.12, r * 0.3, 0.3, "rgba(255,255,255,0.7)");
}

// ---------------- the cast ----------------
// eat: which sound plays when it eats. call: what the voice says when you switch.
export const CHARACTERS = {
  bunny:    { name: "Bunny",    draw: bunny,    item: "carrot",    items: "carrots",     drawItem: carrot,  eat: "crunch",  glow: "255,220,120",
              call: "You're a bunny! Hop hop! Catch the carrots!" },
  elephant: { name: "Elephant", draw: elephant, item: "coconut",   items: "coconuts",    drawItem: coconut, eat: "trumpet", glow: "255,230,180",
              call: "You're an elephant! Stomp stomp! Catch the coconuts!" },
  hanuman:  { name: "Hanuman",  draw: hanuman,  item: "sun",       items: "suns",        drawItem: sun,     eat: "sparkle", glow: "255,200,60",
              call: "Jai Hanuman! Jump high and catch the sun!" },
  krishna:  { name: "Krishna",  draw: krishna,  item: "butter pot", items: "butter pots", drawItem: butter, eat: "yum",     glow: "255,250,220",
              call: "You're little Krishna! Catch the butter!" },
  ganesha:  { name: "Ganesha",  draw: ganesha,  item: "modak",     items: "modaks",      drawItem: modak,   eat: "yum",     glow: "255,240,200",
              call: "Ganpati Bappa Morya! Catch the modaks!" },
  monkey:   { name: "Monkey",   draw: monkey,   item: "banana",    items: "bananas",     drawItem: banana,  eat: "crunch",  glow: "255,240,150",
              call: "You're a monkey! Ooh ooh aah aah! Catch the bananas!" },
  frog:     { name: "Frog",     draw: frog,     item: "fly",       items: "flies",       drawItem: fly,     eat: "slurp",   glow: "200,240,255",
              call: "You're a frog! Ribbit! Jump and catch the flies!" },
};
export const CHARACTER_KEYS = Object.keys(CHARACTERS);
