/* HP の最初の画面：横スクロールのドット絵（build.py が HP にだけ入れる）。1文字=1ドットの絵はオリジナル。熱気球・ロケット・風車は Pixel Grove（CC0・img/px/） */
{
const run = document.getElementById("run"), cx = run.getContext("2d"), count = document.getElementById("count"), pause = document.getElementById("pause");
const C = {k:"#1f1238",w:"#fff6dc",y:"#ffcf3f",g:"#1f9d6b",l:"#63cf7f",n:"#7a4630",o:"#f08a34",v:"#7b3fc4",t:"#c9c8dc"};
// 主人公：つぎはぎの布の子（頭に毛糸玉・紫のつぎあて・緑のマフラー）。足だけ2枚
const BODY = ["......kk......",".....kyyk.....","...kkkyykkk...","..koooooovvk..",".koooooovvvvk.",".kowwooovwwvk.",".kowkooovwkvk.",".koooooooovvk.",".kooookkooook.",".kggggggggggk.","..kgllgggggk..","..koglooooook.","..kkooooookk.."];
const HERO = [[...BODY,"....kokkok....","....kk..kk...."],[...BODY,"...kok.kok....","...kk...kk...."]];
const BUTTON = [".kkkk.","kyyyyk","kykyyk","kyykyk","kyyyyk",".kkkk."];
const TREE = ["...kkkk...","..kllllk..",".kllgllgk.","kllllllggk","kgllgllggk",".kggggggk.","..kkkkkk..","....kn....","....kn....","...knnk..."];
const BUSH = ["..gg.gg..",".gllglllg","glllllllg","gggggggg."];
const CLOUD = ["...www....",".wwwwwww..","wwwwwwwwww",".tttttttt."];
const SKY = ["#3a63d8","#4d7fe8","#69a4f2","#92c8f4","#ffd9b0","#ffb79a"], CLOTH = ["#5b2a5e","#6d3568","#7f4070"];
const HERO_X = 36, SPEED = .9, STEP = 1000 / 60;

let W = 0, H = 0, ground = 0, dist = 0, y = 0, vy = 0, got = 0, last = 0, seen = true, frame = 0;
let on = !matchMedia("(prefers-reduced-motion:reduce)").matches;  // 動きを減らす設定の人には、止めた状態で始める
const HEIGHTS = [2, 2, 24, 34, 24, 2, 2], GAP = 30, buttons = [];  // 集めるボタンの高さの並びと間かく

// 横にこまが並んだ絵（1こまは正方形）。読みこめたら描き直す
const PX = {};
for (const n of ["balloon", "rocket", "windmill"]) { const im = new Image(); im.onload = () => { PX[n] = im; draw(); }; im.src = run.dataset.px + n + ".webp"; }

const rect = (c, x, y, w, h) => { cx.fillStyle = c; cx.fillRect(x, y, w, h); };
const mod = (a, n) => ((a % n) + n) % n;
function sprite(rows, X, Y) {
  X |= 0; Y |= 0;
  rows.forEach((row, j) => { for (let i = 0; i < row.length; i++) if (row[i] !== ".") rect(C[row[i]], X + i, Y + j, 1, 1); });
}
function resize() {
  const dot = parseFloat(getComputedStyle(run).getPropertyValue("--p")) || 3;  // 1ドットの大きさは style.css の --p に合わせる
  W = run.width = Math.ceil(run.clientWidth / dot); H = run.height = Math.ceil(run.clientHeight / dot); ground = H - 34;
  // 画面より長く並べて、右はしの外から出てくるようにする（高さの並び7こずつ足す）
  while (buttons.length * GAP < W + 60) HEIGHTS.forEach(h => buttons.push({x: 70 + buttons.length * GAP - dist % GAP, h, taken: false}));
}
function pic(name, X, Y, f) {
  const im = PX[name]; if (!im) return;
  const s = im.height;
  cx.drawImage(im, (f % (im.width / s)) * s, 0, s, s, X | 0, Y | 0, s, s);
}
const hillTop = (X, base, amp, wide) => base + Math.round(Math.sin(X / wide) * amp + Math.sin(X / wide * 2.3) * amp * .35);
function hills(speed, base, amp, color, edge, wide) {
  for (let x = 0; x < W; x++) {
    const X = x + (dist * speed | 0), top = hillTop(X, base, amp, wide);
    rect(color, x, top, 1, H - top); rect(edge, x, top, 1, 2);
    if (X % 7 < 4) rect(edge, x, top + 5, 1, 1);  // ぬい目
  }
}
function draw() {
  const band = Math.ceil(ground / SKY.length);
  SKY.forEach((c, i) => { rect(c, 0, i * band, W, band + 1); if (i) for (let x = i % 2; x < W; x += 2) rect(c, x, i * band - 1, 1, 1); });
  [14, 52, 30, 70, 22, 60].forEach((top, i) => sprite(CLOUD, (mod(i * 67 - dist * .12, 402) - 20) * W / 300, top));
  // 熱気球はゆっくり流れて上下にゆれる。ロケットはときどき左下から右上へ横切る（山のうしろから出る）
  pic("balloon", mod(W * .72 - dist * .06, W + 40) - 20, 10 + Math.round(Math.sin(dist / 45) * 2), dist / 5 | 0);
  const r = mod(dist + 110, 1500);
  if (r < 400) pic("rocket", r * 1.1 - 20, ground - 40 - r * .6, dist / 3 | 0);
  hills(.25, ground - 30, 9, "#8f6fd6", "#b79bee", 31);
  // 遠くの丘の風車小屋（丘といっしょに流れる）
  const far = dist * .25 | 0;
  for (let x = mod(100 - far, 240) - 240; x < W; x += 240) if (x > -20) pic("windmill", x, hillTop(x + 10 + far, ground - 30, 9, 31) - 18, dist / 4 | 0);
  hills(.5, ground - 12, 6, "#3d9fae", "#74d0cf", 19);
  const plants = Math.ceil((W + 30) / 159) * 3;  // 木1本としげみ2つで1組
  for (let i = 0; i < plants; i++) { const s = i % 3 ? BUSH : TREE; sprite(s, mod(i * 53 - dist, plants * 53) - 12, ground - s.length); }
  // 地面：ぬい目のある布のブロック
  for (let x = -(dist | 0) % 16, n = dist / 16 | 0; x < W; x += 16, n++) for (let r = 0; r < 3; r++) {
    const top = ground + r * 16;
    rect(CLOTH[(n * 2 + r) % 3], x, top, 16, 16);
    for (let d = 1; d < 16; d += 4) { rect("#d9a0b0", x + d, top + 15, 2, 1); rect("#d9a0b0", x + 15, top + d, 1, 2); }
  }
  rect("#1fa98a", 0, ground, W, 5); rect("#7ae6b4", 0, ground, W, 2);
  for (let x = -(dist | 0) % 6; x < W; x += 6) rect("#1fa98a", x, ground + 5, 3, 2);
  for (const b of buttons) if (!b.taken) sprite(BUTTON, b.x, ground - 8 - b.h);
  sprite(HERO[y < 0 ? 1 : (dist / 7 | 0) % 2], HERO_X, ground - 15 + y);
}
function move() {
  dist += SPEED;
  for (const b of buttons) {
    b.x -= SPEED;
    if (b.x < -8) { b.x += buttons.length * GAP; b.taken = false; }
    if (!b.taken && b.x > HERO_X - 4 && b.x < HERO_X + 12 && Math.abs(3 - b.h - y) < 11) { b.taken = true; count.textContent = ++got; }
  }
  if (y < 0 || vy < 0) { y += vy; vy += .17; if (y >= 0) y = vy = 0; }
}
function loop(now) {
  frame = requestAnimationFrame(loop);
  // 画面の速さ（60Hz・120Hz）がちがっても、同じ速さで走る
  let n = Math.min(4, Math.floor((now - last) / STEP + .05));
  if (n < 1) return;
  last = n === 4 ? now : last + n * STEP;
  while (n--) move();
  draw();
}
// 画面の外にあるとき・「とめる」を押したときは止める
function start() { cancelAnimationFrame(frame); if (seen && on) { last = performance.now(); frame = requestAnimationFrame(loop); } }
function jump() {
  if (!on) toggle();
  if (y >= 0) { vy = -3.3; y = -.1; }
}
function label() { pause.textContent = on ? pause.dataset.stop : pause.dataset.go; }
function toggle() { on = !on; label(); start(); }
run.addEventListener("pointerdown", jump);
document.getElementById("jump").addEventListener("click", jump);
pause.addEventListener("click", toggle);
resize(); draw(); label(); start();
addEventListener("resize", () => { resize(); draw(); });
new IntersectionObserver(e => { seen = e[e.length - 1].isIntersecting; start(); }).observe(run);
}
