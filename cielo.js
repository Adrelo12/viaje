// Cielo: nubes en profundidad, color según la zona y paso entre nubes
const MENOS_MOVIMIENTO = matchMedia("(prefers-reduced-motion: reduce)").matches;
const CIELOS = {
  cabina: [[58, 124, 196], [255, 214, 170], 1],
  amsterdam: [[255, 168, 96], [255, 226, 180], 0.55],
  londres: [[108, 186, 236], [224, 243, 252], 0.8],
  budapest: [[12, 18, 62], [112, 62, 128], 0.12],
  otro: [[92, 160, 240], [255, 208, 178], 0.7]
};
const cielo = document.getElementById("cielo");
const nubes = document.getElementById("nubes");
const pincel = cielo.getContext("2d");
const pincelNubes = nubes.getContext("2d");
let ancho = 0;
let alto = 0;
let colorCielo = CIELOS.cabina;
let velocidad = 1;
let viaje = null; // paso entre nubes en marcha

function medir() {
  const escala = Math.min(devicePixelRatio || 1, 1.5);
  ancho = innerWidth;
  alto = cielo.clientHeight;
  [cielo, nubes].forEach((c) => {
    c.width = ancho * escala;
    c.height = alto * escala;
    c.getContext("2d").setTransform(escala, 0, 0, escala, 0, 0);
  });
}
addEventListener("resize", medir);
medir();

// Tres nubes dibujadas una vez y reutilizadas
const modelos = [0, 1, 2].map((m) => {
  const c = document.createElement("canvas");
  c.width = 320;
  c.height = 180;
  const p = c.getContext("2d");
  for (let i = 0; i < 26; i++) {
    const x = 70 + ((i * 47 + m * 31) % 180);
    const r = 26 + ((i * 19 + m * 23) % 34) * (1 - Math.abs(x - 160) / 190);
    const y = 112 - ((i * 13 + m * 7) % 44) * (1 - Math.abs(x - 160) / 130);
    const g = p.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, "rgba(255,255,255,.6)");
    g.addColorStop(1, "rgba(255,255,255,0)");
    p.fillStyle = g;
    p.fillRect(x - r, y - r, r * 2, r * 2);
  }
  return c;
});
const crear = (n) => Array.from({ length: n }, (_, i) => ({ x: Math.random() * 3 - 1.5, y: Math.random() * 1.6 - 0.6, z: 0.15 + (i / n) * 0.85, m: i % 3 }));
const lejanas = crear(24);
const cercanas = crear(34);
const estrellas = Array.from({ length: 90 }, () => [Math.random(), Math.random() * 0.6, Math.random() * 1.4 + 0.5]);

function dibujarNubes(p, lista, paso, opacidad) {
  lista.sort((a, b) => b.z - a.z).forEach((n) => {
    n.z -= paso;
    if (n.z < 0.1) { n.z = 1; n.x = Math.random() * 3 - 1.5; n.y = Math.random() * 1.6 - 0.6; }
    const w = (Math.max(ancho, 600) * 0.3) / n.z;
    const x = ancho / 2 + (n.x * ancho * 0.4) / n.z;
    const y = alto * 0.5 + (n.y * alto * 0.3) / n.z;
    p.globalAlpha = opacidad * Math.min(1, (1 - n.z) * 4, (n.z - 0.1) * 6);
    p.drawImage(modelos[n.m], x - w / 2, y - w * 0.28, w, w * 0.56);
  });
  p.globalAlpha = 1;
}

let antes = 0;
function dibujar(ahora) {
  const dt = Math.min(50, ahora - antes) / 1000;
  antes = ahora;
  const [arriba, abajo, opacidad] = colorCielo;
  const g = pincel.createLinearGradient(0, 0, 0, alto);
  g.addColorStop(0, `rgb(${arriba.join()})`);
  g.addColorStop(1, `rgb(${abajo.join()})`);
  pincel.fillStyle = g;
  pincel.fillRect(0, 0, ancho, alto);
  const oscuro = Math.max(0, 1 - arriba[0] / 60) * Math.max(0, 1 - arriba[1] / 70);
  if (oscuro > 0) {
    pincel.fillStyle = "#fff";
    pincel.globalAlpha = Math.min(1, oscuro * 1.6);
    estrellas.forEach(([x, y, r]) => pincel.fillRect(x * ancho, y * alto, r, r));
    pincel.globalAlpha = 1;
  }
  dibujarNubes(pincel, lejanas, MENOS_MOVIMIENTO ? 0 : dt * 0.05 * velocidad, opacidad);
  velocidad += (1 - velocidad) * 0.06;

  if (viaje) {
    const t = (ahora - viaje) / 1700;
    pincelNubes.clearRect(0, 0, ancho, alto);
    if (t >= 1) viaje = null;
    else {
      const fuerza = Math.sin(Math.max(0, t) * Math.PI);
      dibujarNubes(pincelNubes, cercanas, dt * 0.9, Math.min(1, fuerza * 1.5));
      pincelNubes.globalAlpha = Math.max(0, Math.min(1, (fuerza - 0.6) * 3.4));
      pincelNubes.fillStyle = "#fff";
      pincelNubes.fillRect(0, 0, ancho, alto);
      pincelNubes.globalAlpha = 1;
    }
  }
  requestAnimationFrame(dibujar);
}
requestAnimationFrame(dibujar);

// Atraviesa las nubes y cambia de pantalla cuando todo está blanco
function atravesarNubes(alLlegar) {
  if (MENOS_MOVIMIENTO) { alLlegar(); return; }
  viaje = performance.now();
  velocidad = 14;
  setTimeout(alLlegar, 850);
}

// Animación ligada al scroll
const mezclar = (a, b, t) => a + (b - a) * t;
const zonas = ["cabina", "amsterdam", "londres", "budapest", "otro"];
const pared = document.getElementById("pared");
const despegue = document.getElementById("despegue");
const articulos = zonas.slice(1).map((z) => document.getElementById(z));
let scrollAntes = 0;

function alDeslizar() {
  if (document.getElementById("paso-destino").hidden) return;
  const h = innerHeight;
  velocidad = Math.min(12, velocidad + Math.abs(scrollY - scrollAntes) * 0.02);
  scrollAntes = scrollY;

  // Atravesar la ventanilla
  const t = Math.min(1, Math.max(0, scrollY / (despegue.offsetHeight - h || 1)));
  if (!MENOS_MOVIMIENTO) {
    pared.style.transform = `scale(${1 + t * t * 7})`;
    pared.style.opacity = Math.min(1, (1 - t) * 5);
    document.getElementById("cabina-texto").style.opacity = Math.max(0, 1 - t * 4);
  }
  document.getElementById("cabina-texto").style.visibility = t > 0.3 ? "hidden" : "visible";
  document.getElementById("menu").classList.toggle("visible", t > 0.6);

  // Color del cielo entre una zona y la siguiente
  let lugar = 0;
  articulos.forEach((a, i) => {
    const p = Math.min(1, Math.max(0, 1 - a.getBoundingClientRect().top / h));
    if (p > 0) lugar = i + p;
    document.querySelector(`[data-ir="${a.id}"]`).classList.toggle("activo", a.getBoundingClientRect().top < h / 2 && a.getBoundingClientRect().bottom > h / 2);
    if (MENOS_MOVIMIENTO) return;
    const avance = Math.min(1, Math.max(0, (h - a.getBoundingClientRect().top) / a.offsetHeight));
    a.querySelectorAll("[data-vel]").forEach((c) => { c.style.transform = `translateY(${(1 - p) * 60 * (1 + c.dataset.vel * 2) - avance * c.dataset.vel * 40}px)`; });
    const bus = a.querySelector("[data-bus]");
    if (bus) bus.style.transform = `translateX(${avance * 420 - 270}px)`;
  });
  const i = Math.min(zonas.length - 2, Math.floor(lugar));
  const a = CIELOS[zonas[i]];
  const b = CIELOS[zonas[i + 1]];
  const f = lugar - i;
  colorCielo = [a[0].map((v, n) => Math.round(mezclar(v, b[0][n], f))), a[1].map((v, n) => Math.round(mezclar(v, b[1][n], f))), mezclar(a[2], b[2], f)];
}
addEventListener("scroll", alDeslizar, { passive: true });
addEventListener("resize", alDeslizar);

function irACiudad(id, suave) {
  const a = document.getElementById(id);
  const extra = Math.max(0, a.offsetHeight - innerHeight) * 0.5;
  scrollTo({ top: a.getBoundingClientRect().top + scrollY + extra, behavior: suave && !MENOS_MOVIMIENTO ? "smooth" : "instant" });
}
document.querySelectorAll("[data-ir]").forEach((b) => b.addEventListener("click", () => irACiudad(b.dataset.ir, true)));
document.getElementById("despegar").addEventListener("click", () => irACiudad("amsterdam", true));
alDeslizar();
