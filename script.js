// Configuración
const URL_GUARDAR = "https://btwqjpnielcacnnecahu.supabase.co/functions/v1/guardar-viaje";
const MAX_DIAS = 4;
const DIAS_ANTELACION = 14;
const FECHA_MAX = new Date(2027, 5, 30); // 30 de junio de 2027

const $ = (id) => document.getElementById(id);
const hoy = new Date();
const FECHA_MIN = new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate() + DIAS_ANTELACION);

let destino = "";
let tema = "";
let ida = null;
let vuelta = null;
let mes = new Date(FECHA_MIN.getFullYear(), FECHA_MIN.getMonth(), 1);

// Fechas
const sumarDias = (fecha, n) => new Date(fecha.getFullYear(), fecha.getMonth(), fecha.getDate() + n);
const contarDias = (a, b) => Math.round((b - a) / 86400000) + 1;
const textoDias = (n) => (n === 1 ? "1 día" : n + " días");
const fechaLarga = (f) => f.toLocaleDateString("es-ES", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
const fechaCorta = (f) => f.toLocaleDateString("es-ES", { weekday: "short", day: "numeric", month: "long" });
const aTexto = (f) => f.getFullYear() + "-" + String(f.getMonth() + 1).padStart(2, "0") + "-" + String(f.getDate()).padStart(2, "0");
const aFecha = (t) => { const [a, m, d] = t.split("-").map(Number); return new Date(a, m - 1, d); };

// Cambiar de paso
function mostrarPaso(id) {
  ["paso-destino", "paso-fechas", "paso-final"].forEach((p) => { $(p).hidden = p !== id; });
  const enDestino = id === "paso-destino";
  document.body.classList.toggle("noche-cielo", !enDestino && tema === "budapest");
  if (enDestino) {
    irACiudad(tema || "amsterdam", false);
    alDeslizar();
  } else {
    colorCielo = CIELOS[tema] || CIELOS.otro;
    scrollTo({ top: 0, behavior: "instant" });
    $(id).querySelector("h1").focus({ preventScroll: true });
  }
}

function irAFechas(nombre, clase) {
  destino = nombre;
  tema = clase;
  atravesarNubes(() => {
    $("nombre-destino").textContent = nombre;
    pintarCalendario();
    mostrarPaso("paso-fechas");
  });
}

// Paso 1: destino
document.querySelectorAll("[data-destino]").forEach((boton) => {
  boton.addEventListener("click", () => irAFechas(boton.dataset.destino, boton.closest("article").id));
});

$("form-otro").addEventListener("submit", (e) => {
  e.preventDefault();
  const texto = $("otro-destino").value.trim();
  const valido = texto.length >= 2;
  $("aviso-otro").textContent = valido ? "" : "Escribe un destino para continuar.";
  if (valido) {
    $("otro-destino").blur();
    irAFechas(texto, "otro");
  }
});

// Paso 2: calendario
function pintarCalendario() {
  const titulo = mes.toLocaleDateString("es-ES", { month: "long", year: "numeric" });
  $("titulo-mes").textContent = titulo[0].toUpperCase() + titulo.slice(1);
  $("mes-anterior").disabled = mes <= FECHA_MIN;
  $("mes-siguiente").disabled = new Date(mes.getFullYear(), mes.getMonth() + 1, 1) > FECHA_MAX;

  const fin = vuelta || ida;
  const total = new Date(mes.getFullYear(), mes.getMonth() + 1, 0).getDate();
  $("dias").replaceChildren();
  for (let n = 1; n <= total; n++) {
    const fecha = new Date(mes.getFullYear(), mes.getMonth(), n);
    const boton = document.createElement("button");
    const elegido = ida && fecha >= ida && fecha <= fin;
    boton.type = "button";
    boton.textContent = n;
    boton.dataset.dia = n;
    boton.setAttribute("aria-label", fechaLarga(fecha));
    boton.setAttribute("aria-pressed", String(Boolean(elegido)));
    boton.disabled = fecha < FECHA_MIN || fecha > FECHA_MAX;
    if (n === 1) boton.style.gridColumnStart = ((fecha.getDay() + 6) % 7) + 1;
    if (elegido) {
      boton.classList.add("elegido");
      if (+fecha === +ida) boton.classList.add("primero");
      if (+fecha === +fin) boton.classList.add("ultimo");
    }
    boton.addEventListener("click", () => elegirDia(fecha));
    $("dias").append(boton);
  }

  if (!ida) $("resumen").textContent = "Elige el día de ida.";
  else if (!vuelta) $("resumen").textContent = "Ida: " + fechaCorta(ida) + ". Ahora elige la vuelta.";
  else $("resumen").textContent = "Del " + fechaCorta(ida) + " al " + fechaCorta(vuelta) + " (" + textoDias(contarDias(ida, vuelta)) + ")";
  $("confirmar").disabled = !vuelta;
}

function elegirDia(fecha) {
  $("aviso-fechas").textContent = "";
  if (!ida || vuelta || fecha < ida) {
    ida = fecha;
    vuelta = null;
  } else if (contarDias(ida, fecha) > MAX_DIAS) {
    $("aviso-fechas").textContent = "Son " + MAX_DIAS + " días como mucho: la vuelta puede ser hasta el " + fechaCorta(sumarDias(ida, MAX_DIAS - 1)) + ".";
  } else {
    vuelta = fecha;
  }
  pintarCalendario();
  $("dias").querySelector('[data-dia="' + fecha.getDate() + '"]').focus();
}

function moverMes(n) {
  mes = new Date(mes.getFullYear(), mes.getMonth() + n, 1);
  pintarCalendario();
}
$("mes-anterior").addEventListener("click", () => moverMes(-1));
$("mes-siguiente").addEventListener("click", () => moverMes(1));
$("volver-destino").addEventListener("click", () => atravesarNubes(() => mostrarPaso("paso-destino")));

// Guardar
$("confirmar").addEventListener("click", async () => {
  const boton = $("confirmar");
  const viaje = { destino: destino, ida: aTexto(ida), vuelta: aTexto(vuelta) };
  boton.disabled = true;
  boton.textContent = "Guardando...";
  $("aviso-fechas").textContent = "";
  try {
    const respuesta = await fetch(URL_GUARDAR, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(viaje)
    });
    if (!respuesta.ok) throw new Error();
    try { localStorage.setItem("viaje", JSON.stringify({ ...viaje, tema: tema })); } catch (e) { /* sin almacenamiento */ }
    atravesarNubes(() => mostrarBillete(viaje));
  } catch (e) {
    $("aviso-fechas").textContent = "No se ha podido guardar. Revisa tu conexión y vuelve a intentarlo.";
  }
  boton.disabled = false;
  boton.textContent = "Confirmar viaje";
});

// Paso 3: billete
function mostrarBillete(viaje) {
  const a = aFecha(viaje.ida);
  const b = aFecha(viaje.vuelta);
  $("billete-destino").textContent = viaje.destino;
  $("billete-ida").textContent = fechaLarga(a);
  $("billete-vuelta").textContent = fechaLarga(b);
  $("billete-dias").textContent = textoDias(contarDias(a, b));
  // Código de barras decorativo
  $("codigo").replaceChildren();
  for (let i = 0; i < 61; i++) {
    const barra = document.createElement("i");
    barra.style.flexGrow = 1 + ((i * 7 + viaje.destino.length * i) % 4);
    $("codigo").append(barra);
  }
  mostrarPaso("paso-final");
}

$("cambiar").addEventListener("click", () => {
  ida = null;
  vuelta = null;
  atravesarNubes(() => mostrarPaso("paso-destino"));
});

// Si ya eligió antes en este móvil, se le enseña su billete
try {
  const guardado = JSON.parse(localStorage.getItem("viaje"));
  if (guardado) {
    tema = guardado.tema;
    mostrarBillete(guardado);
  }
} catch (e) { /* empieza desde el principio */ }
