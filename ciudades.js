// Dibujos de las ciudades: cada una tiene capas que se mueven a distinta velocidad
const rect = (x, y, w, h, c) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}"/>`;
const forma = (d, c) => `<path d="${d}" fill="${c}"/>`;
const capa = (vel, dentro) => `<svg data-vel="${vel}" viewBox="0 0 800 420" preserveAspectRatio="xMidYMax slice">${dentro}</svg>`;
const repetir = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join("");
const olas = (c) => repetir(16, (i) => rect((i * 137) % 780, 352 + ((i * 29) % 56), 30 + ((i * 17) % 40), 3, c));

// Ámsterdam
function casa(x, alto, color, tipo) {
  const y = 330 - alto;
  const tejados = [
    `M${x} ${y}v-14h14v-14h14v-14h20v14h14v14h14v14z`,
    `M${x} ${y}q2-22 18-24 2-22 20-22t20 22q16 2 18 24z`,
    `M${x} ${y}l38-44 38 44z`
  ];
  const ventanas = repetir(Math.floor((alto - 44) / 42), (f) => repetir(3, (c) =>
    rect(x + 8 + c * 22, y + 10 + f * 42, 16, 26, "#fff4dc") + rect(x + 10 + c * 22, y + 12 + f * 42, 12, 22, (f + c + x) % 3 ? "#28405e" : "#ffc95c")));
  return rect(x, y, 76, alto, color) + forma(tejados[tipo], color) + rect(x + 32, y - 22, 12, 16, "#28405e")
    + ventanas + rect(x + 28, 294, 20, 36, "#17304a") + rect(x + 68, y, 8, alto, "rgba(16,32,63,.16)");
}
const casas = [[10, 170, "#7d2c1c", 0], [88, 200, "#e0a34a", 1], [166, 160, "#2f5d62", 2], [244, 206, "#a23a22", 0], [322, 172, "#f3e2c4", 1], [400, 214, "#2b3a5c", 2], [478, 180, "#c95a30", 0], [556, 204, "#7a8f4e", 1], [634, 166, "#8c2f39", 2], [712, 196, "#d98a3d", 0]];
const amsterdam =
  capa(0.5, forma("M0 330V230h60v-30h50v40h70v-60h40v70h190V130l12-40 4-34 4 34 12 40v110h120v-50h60v30h90v-40h98v140z", "#e58f63"))
  + capa(0.2, rect(0, 330, 800, 90, "#1f6a80") + casas.map((c) => casa(...c)).join("") + rect(0, 326, 800, 10, "#5c3a2c"))
  + capa(0, rect(0, 334, 800, 90, "#1f6a80") + olas("#6fb9c4")
    + forma("M286 366h210q-6 34-30 34H318q-26 0-32-34z", "#10203f") + rect(320, 340, 130, 26, "#fff4dc")
    + repetir(5, (i) => rect(328 + i * 24, 346, 16, 14, "#28405e")) + rect(282, 362, 218, 7, "#e8452c"));

// Londres
const londres =
  capa(0.5, `<g fill="none" stroke="#7fa6c9" stroke-width="5"><circle cx="560" cy="190" r="104"/><circle cx="560" cy="190" r="94" stroke-width="2"/>`
    + repetir(12, (i) => `<path stroke-width="2" d="M560 190L${(560 + 98 * Math.cos(i * 0.5236)).toFixed(1)} ${(190 + 98 * Math.sin(i * 0.5236)).toFixed(1)}"/>`)
    + `<path d="M560 190l-46 146M560 190l46 146"/></g>`
    + repetir(16, (i) => `<circle cx="${(560 + 108 * Math.cos(i * 0.3927)).toFixed(1)}" cy="${(190 + 108 * Math.sin(i * 0.3927)).toFixed(1)}" r="7" fill="#fff"/>`)
    + forma("M0 336V250h70v-40h50v50h60V190h30l10-40 10 40h30v146zM660 336V240h50v-50h40v60h50v86z", "#9cc0da"))
  + capa(0.2, rect(0, 246, 330, 90, "#d9b26a") + rect(400, 266, 400, 70, "#d9b26a")
    + repetir(9, (i) => rect(i * 40 + 6, 216, 10, 120, "#b98d45") + forma(`M${i * 40 + 6} 216l5-22 5 22z`, "#6b5632") + rect(i * 40 + 22, 262, 14, 56, "#5e4a2a"))
    + repetir(10, (i) => rect(i * 40 + 412, 244, 10, 92, "#b98d45") + forma(`M${i * 40 + 412} 244l5-20 5 20z`, "#6b5632") + rect(i * 40 + 428, 282, 14, 40, "#5e4a2a"))
    + rect(332, 120, 66, 216, "#e6c480") + rect(382, 120, 16, 216, "#c79f56") + repetir(4, (i) => rect(341 + i * 14, 170, 5, 150, "#a37d3d"))
    + rect(324, 78, 82, 76, "#f0d59a") + rect(320, 72, 90, 8, "#6b5632") + rect(320, 152, 90, 7, "#6b5632")
    + forma("M328 72l14-28h46l14 28zM346 44l19-44 19 44z", "#35544f") + rect(363, -18, 4, 24, "#d9b26a")
    + `<circle cx="365" cy="115" r="30" fill="#fff" stroke="#35544f" stroke-width="5"/><path d="M365 95v20l13 9" fill="none" stroke="#10203f" stroke-width="5" stroke-linecap="round"/>`)
  + capa(0, rect(0, 340, 800, 84, "#3f7f9c") + olas("#8fc4d6") + rect(0, 326, 800, 18, "#46586e") + rect(0, 318, 800, 5, "#2d3b4e")
    + repetir(5, (i) => forma(`M${i * 170 - 10} 344h170q-6 40-30 76h-16q-6-50-54-50t-54 50H${i * 170 - 10}z`, "#5f738b"))
    + `<g data-bus>` + rect(300, 252, 126, 68, "#d9202b") + rect(300, 284, 126, 5, "#fff") + repetir(6, (i) => rect(307 + i * 19, 259, 15, 18, "#d8eefc")) + repetir(4, (i) => rect(307 + i * 19, 293, 15, 15, "#d8eefc"))
    + rect(392, 293, 26, 25, "#8d1019") + `<circle cx="324" cy="321" r="10" fill="#10203f"/><circle cx="398" cy="321" r="10" fill="#10203f"/></g>`);

// Budapest
const torre = (x, y, w) => rect(x, y, w, 336 - y, "#ffd98c") + rect(x + w - 5, y, 5, 336 - y, "#d99a45") + forma(`M${x - 3} ${y}L${x + w / 2} ${y - 52}L${x + w + 3} ${y}z`, "#a8432f") + rect(x + w / 2 - 3, y + 14, 6, 24, "#7a3d1e");
const parlamento = rect(110, 252, 580, 84, "#f7c56b") + rect(110, 246, 580, 8, "#fff0c4")
  + repetir(29, (i) => forma(`M${118 + i * 20} 336v-46q5-12 10 0v46z`, "#8a4a22") + rect(120 + i * 20, 262, 6, 14, "#a8602b"))
  + forma("M110 246l24-24h200v24zM466 246v-24h200l24 24z", "#a8432f")
  + torre(120, 196, 18) + torre(200, 206, 16) + torre(278, 180, 20) + torre(502, 180, 20) + torre(584, 206, 16) + torre(662, 196, 18)
  + rect(338, 172, 124, 164, "#ffd98c") + rect(338, 166, 124, 8, "#fff0c4") + repetir(6, (i) => forma(`M${348 + i * 19} 226v-34q5-10 10 0v34z`, "#8a4a22")) + repetir(6, (i) => forma(`M${348 + i * 19} 336v-70q5-12 10 0v70z`, "#8a4a22"))
  + forma("M344 166q0-84 56-90 56 6 56 90z", "#b84a33") + forma("M400 76q56 6 56 90h-24q0-70-32-90z", "#8f3525")
  + `<path d="M372 164q2-60 26-84M400 164V78M428 164q-2-60-26-84" fill="none" stroke="#ffc46b" stroke-width="3"/>`
  + rect(392, 54, 16, 26, "#ffd98c") + forma("M390 54l10-46 10 46z", "#a8432f") + torre(326, 156, 14) + torre(460, 156, 14);
const budapest =
  capa(0.5, forma("M0 336V250q90-70 200-40t190 10 180-50 230 60v106z", "#2c2558") + repetir(26, (i) => rect((i * 83) % 800, 262 + ((i * 31) % 60), 4, 4, "#ffc46b")))
  + capa(0.12, rect(0, 330, 800, 90, "#131a4a") + parlamento)
  + capa(0, rect(0, 336, 800, 90, "#131a4a") + repetir(34, (i) => rect(120 + ((i * 71) % 550), 342 + ((i * 23) % 70), 8 + ((i * 13) % 26), 3, i % 3 ? "#f7b75a" : "#b8623c"))
    + forma("M300 384h190l-16 22H322z", "#070c28") + rect(330, 368, 120, 16, "#e9e4f5") + repetir(8, (i) => rect(336 + i * 14, 372, 8, 7, "#ffc46b")));

// Otro destino: globo con un avión
const tierra = forma("M20 150q30-46 84-34 40 8 24 46-10 26-36 34-4 40-26 52-20-30-22-52-36-14-24-46zM96 268q40-14 56 16 6 34-24 74-22-10-26-44-14-26-6-46zM232 142q34-36 92-24 60-6 104 26-6 34-44 34-10 32-40 22-22-28-56-16-46-10-56-42zM250 214q44-12 72 14 2 44-28 84-22-6-26-42-26-22-18-56zM392 306q34-16 54 8-2 26-30 26-26-8-24-34z", "#7fc36a");
const otro = capa(0, `<clipPath id="bola"><circle cx="400" cy="300" r="210"/></clipPath><circle cx="400" cy="300" r="224" fill="#fff" opacity=".35"/><circle cx="400" cy="300" r="210" fill="#2f86d6"/><g clip-path="url(#bola)"><g transform="translate(190 60)"><g class="giro">${tierra}<g transform="translate(460 0)">${tierra}</g></g></g><path d="M400 90a210 210 0 0 1 0 420 260 260 0 0 0 0-420z" fill="#10203f" opacity=".22"/></g>`)
  + capa(0.3, `<path d="M210 250Q400 60 600 240" fill="none" stroke="#fff" stroke-width="5" stroke-dasharray="4 14" stroke-linecap="round"/><g transform="translate(470 164) rotate(12)">` + forma("M-46-7h62q24 0 30 9-8 8-30 8h-62l-16-26h12z", "#fff") + forma("M-8 4h22l-26 38h-12z", "#e8452c") + forma("M-6-7h18l-22-24h-10z", "#c9d3de") + `</g>`);

const ARTE = { amsterdam: amsterdam, londres: londres, budapest: budapest, otro: otro };
document.querySelectorAll("[data-arte]").forEach((d) => { d.innerHTML = ARTE[d.dataset.arte]; });
