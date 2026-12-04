/* Panel de administración — La Cuenta Pendiente
   SPA sin dependencias. Todo el contenido del usuario se pinta con textContent (nunca innerHTML). */
"use strict";

/* ================= utilidades ================= */
const $ = (s, r = document) => r.querySelector(s);
const clone = (o) => (o == null ? o : JSON.parse(JSON.stringify(o)));
const KEYS = ["data", "base", "news", "credits", "prob", "jov", "textos"];
const pick = (c) => Object.fromEntries(KEYS.map((k) => [k, c?.[k]]));
const SLUG = { PP: "pp", PSOE: "psoe", Vox: "vox", Sumar: "sumar", Podemos: "podemos", ERC: "erc", Junts: "junts", "EH Bildu": "bildu", PNV: "pnv", BNG: "bng", CC: "cc", "Frente Amplio": "fa", "Democracia 21": "d21" };
const BYSLUG = Object.fromEntries(Object.entries(SLUG).map(([k, v]) => [v, k]));
const CRIT = { concrecion: [15, "Concreción", "¿Dice exactamente qué, cuánto y cuándo?"], coste_financiacion: [25, "Coste y financiación", "¿Explica cuánto cuesta y de dónde sale el dinero?"], viabilidad: [20, "Viabilidad", "¿Se puede hacer con las competencias, mayorías y reglas actuales?"], evidencia: [25, "Evidencia", "¿Hay estudios o experiencias que respalden el efecto prometido?"], historial: [15, "Historial", "¿El partido cumplió compromisos parecidos cuando pudo?"] };
const TEMAS = { vivienda: "Vivienda", empleo: "Empleo", fiscalidad: "Fiscalidad", financiacion_autonomica: "Financiación autonómica", coste_vida: "Coste de la vida", energia: "Energía", pensiones: "Pensiones", empresas: "Empresas", gasto_deuda: "Gasto y deuda", sectores: "Sectores", macro: "Macroeconomía", demografia: "Demografía", desigualdad: "Desigualdad", educacion: "Educación", productividad: "Productividad", sanidad: "Sanidad" };
const VEREDICTO = [["beneficia", "Beneficia"], ["mixto", "Mixto"], ["perjudica", "Perjudica"], ["incierto", "Incierto"]];
const NIVEL = [["alta", "Alta"], ["media", "Media"], ["baja", "Baja"]];
const TIPO_NOT = [["campana", "Campaña"], ["propuesta", "Propuesta"], ["dato", "Dato"], ["organismo", "Organismo"]];
const VALOR_JOV = [["ayuda", "Ayuda"], ["ayuda_poco", "Ayuda poco"], ["dudoso", "Dudoso"], ["puede_perjudicar", "Puede perjudicar"]];
const BIEN = { sanidad: "Sanidad", educacion: "Educación", pensiones: "Pensiones", dependencia: "Dependencia", rentas_desempleo: "Rentas y desempleo", vivienda: "Vivienda" };
const BASE_G = { macro: "Macroeconomía", cuentas_publicas: "Cuentas públicas", gasto_social: "Gasto social", recaudacion: "Recaudación", parametros: "Parámetros" };
const TEXTOS = [
  ["Portada", [["portada.antetitulo", "Antetítulo", true], ["portada.subtitulo", "Subtítulo"], ["portada.boton_principal", "Botón principal", true], ["portada.boton_secundario", "Botón secundario", true]]],
  ["Informe por partidos", [["informe.titulo", "Título", true], ["informe.entradilla", "Entradilla"]]],
  ["Noticias", [["noticias.titulo", "Título", true], ["noticias.entradilla", "Entradilla"]]],
  ["Los problemas de España", [["problemas.titulo", "Título", true]]],
  ["Jóvenes Pendientes", [["jovenes.antetitulo", "Antetítulo", true]]],
  ["Pie de página", [["pie.descripcion", "Descripción"]]],
];
const bi = () => ({ es: "", en: "" });
const words = (s) => (String(s || "").trim().match(/\S+/g) || []).length;
const fmtN = (n) => (n == null || isNaN(n) ? "—" : Number(n).toLocaleString("es-ES"));
const fmtDate = (iso, time = true) => {
  if (!iso) return "—";
  const d = new Date(iso);
  if (isNaN(d)) return String(iso);
  return d.toLocaleString("es-ES", { timeZone: "Europe/Madrid", day: "numeric", month: "short", year: "numeric", ...(time ? { hour: "2-digit", minute: "2-digit" } : {}) });
};
const ago = (d) => {
  const s = Math.round((Date.now() - new Date(d)) / 1000);
  if (s < 50) return "hace un momento";
  if (s < 3600) return `hace ${Math.round(s / 60)} min`;
  if (s < 86400) return `hace ${Math.round(s / 3600)} h`;
  return fmtDate(d, false);
};
const today = () => new Date().toLocaleDateString("sv-SE", { timeZone: "Europe/Madrid" });
const txt = (v) => (v && typeof v === "object" ? v.es || v.en || "" : v == null ? "" : String(v));
const LS = { get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch { return d; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} } };

let uid = 0;
function h(tag, a, ...kids) {
  const el = document.createElement(tag);
  if (a) for (const [k, v] of Object.entries(a)) {
    if (v == null || v === false) continue;
    if (k === "class") el.className = v;
    else if (k.startsWith("on") && typeof v === "function") el.addEventListener(k.slice(2), v);
    else if (["value", "checked", "disabled", "hidden", "selected", "open", "indeterminate"].includes(k)) el[k] = v;
    else el.setAttribute(k, v === true ? "" : v);
  }
  add(el, kids);
  return el;
}
function add(el, kids) {
  for (const k of kids.flat(Infinity)) {
    if (k == null || k === false || k === "") continue;
    el.append(k instanceof Node ? k : document.createTextNode(String(k)));
  }
  return el;
}
const ICONS = {
  home: '<path d="M3 10.5 12 3l9 7.5V21h-6v-6H9v6H3z"/>',
  party: '<path d="M4 21V4h11l-1.5 4L15 12H6"/>',
  news: '<path d="M4 5h13v14H6a2 2 0 0 1-2-2zM17 9h3v8a2 2 0 0 1-2 2M8 9h5M8 13h5M8 17h3"/>',
  alert: '<path d="M12 3 2 20h20zM12 10v4M12 17v.5"/>',
  young: '<circle cx="12" cy="7" r="3.5"/><path d="M5 21a7 7 0 0 1 14 0"/>',
  text: '<path d="M5 6V4h14v2M12 4v16M9 20h6"/>',
  table: '<path d="M3 5h18v14H3zM3 10h18M3 15h18M9 5v14"/>',
  chart: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
  history: '<path d="M3 12a9 9 0 1 0 3-6.7L3 8M3 3v5h5M12 7v5l3 3"/>',
  gear: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-2.9 1.2V21a2 2 0 0 1-4 0v-.1a1.7 1.7 0 0 0-2.9-1.2l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1A1.7 1.7 0 0 0 3 14H3a2 2 0 0 1 0-4h.1a1.7 1.7 0 0 0 1.2-2.9l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1A1.7 1.7 0 0 0 10 3.1V3a2 2 0 0 1 4 0v.1a1.7 1.7 0 0 0 2.9 1.2l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1A1.7 1.7 0 0 0 20.9 10H21a2 2 0 0 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
  eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  up: '<path d="m6 15 6-6 6 6"/>', down: '<path d="m6 9 6 6 6-6"/>',
  trash: '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>',
  plus: '<path d="M12 5v14M5 12h14"/>', search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
  ext: '<path d="M14 4h6v6M20 4l-9 9M18 14v6H4V6h6"/>', back: '<path d="m15 18-6-6 6-6"/>',
  menu: '<path d="M4 7h16M4 12h16M4 17h16"/>', upload: '<path d="M12 16V4M7 9l5-5 5 5M4 20h16"/>',
  undo: '<path d="M9 14 4 9l5-5M4 9h10a6 6 0 0 1 0 12h-3"/>', more: '<circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/>',
  image: '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="m21 17-5-5-9 8"/>',
  copy: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V4H4v12h4"/>', logout: '<path d="M15 4h4v16h-4M10 17l5-5-5-5M15 12H3"/>',
};
function ic(n) {
  const s = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  s.setAttribute("viewBox", "0 0 24 24"); s.setAttribute("fill", "none"); s.setAttribute("stroke", "currentColor");
  s.setAttribute("stroke-width", "1.8"); s.setAttribute("stroke-linecap", "round"); s.setAttribute("stroke-linejoin", "round"); s.setAttribute("aria-hidden", "true");
  s.innerHTML = ICONS[n] || ""; // cadenas fijas del propio panel
  return s;
}
const btn = (label, onclick, cls = "", icon, attrs = {}) => h("button", { type: "button", class: "btn " + cls, onclick, ...attrs }, icon && ic(icon), label);
const iconBtn = (icon, title, onclick) => h("button", { type: "button", class: "icon-btn", title, "aria-label": title, onclick }, ic(icon));
const pill = (t, cls = "") => h("span", { class: "pill " + cls }, t);

function toast(msg, err = false) {
  const t = h("div", { class: "toast" + (err ? " err" : ""), role: err ? "alert" : "status" }, msg);
  $("#toasts").append(t);
  setTimeout(() => t.remove(), err ? 7000 : 3800);
}

/* ================= API ================= */
async function gz(str) {
  const cs = new Blob([str]).stream().pipeThrough(new CompressionStream("gzip"));
  return new Uint8Array(await new Response(cs).arrayBuffer());
}
async function api(path, { method = "GET", body, gzip = false } = {}) {
  const headers = {};
  if (method !== "GET") { headers["x-lcp"] = "1"; headers["content-type"] = "application/json"; }
  if (body !== undefined && typeof body !== "string") body = JSON.stringify(body);
  if (gzip && body && "CompressionStream" in window) { body = await gz(body); headers["x-lcp-gzip"] = "1"; headers["content-type"] = "application/octet-stream"; }
  let r;
  try { r = await fetch(path, { method, headers, body, credentials: "same-origin", cache: "no-store" }); }
  catch { throw Object.assign(new Error("No hay conexión. Revisa internet y vuelve a intentarlo."), { status: 0 }); }
  let j = null;
  try { j = await r.json(); } catch {}
  if (r.status === 401 && !path.includes("a=login")) { showLogin(!!S.draft); throw Object.assign(new Error("La sesión ha caducado"), { status: 401 }); }
  if (!r.ok || (j && j.ok === false)) throw Object.assign(new Error(j?.error || `Error ${r.status}`), { status: r.status, data: j });
  return j;
}

/* ================= estado ================= */
const S = {
  pub: null, draft: null, baseVersion: null, hist: [], hasDraft: false,
  pending: false, saving: false, savedAt: null, saveErr: null, nChanges: 0, timer: null, chain: Promise.resolve(),
  en: LS.get("lcp-en", true),
};

async function load() {
  const j = await api("/api/contenido?panel=1");
  S.pub = j.publicado; S.hist = j.historial || [];
  if (j.borrador?.content) {
    S.draft = j.borrador.content; S.baseVersion = j.borrador.base_version; S.hasDraft = true; S.savedAt = j.borrador.saved_at;
  } else {
    S.draft = clone(pick(S.pub)); S.baseVersion = S.pub?.version; S.hasDraft = false; S.savedAt = null;
  }
  for (const k of KEYS) if (S.draft[k] == null && S.pub?.[k] != null) S.draft[k] = clone(S.pub[k]);
  if (!S.draft.textos) S.draft.textos = {};
  S.nChanges = diff(pick(S.pub), S.draft).length;
}

function changed() {
  S.pending = true;
  clearTimeout(S.timer);
  S.timer = setTimeout(save, 2200);
  status("dirty");
}
function save() {
  clearTimeout(S.timer);
  S.chain = S.chain.then(async () => {
    if (!S.pending) return;
    S.pending = false; S.saving = true; status();
    try {
      const n = diff(pick(S.pub), S.draft).length;
      if (!n && S.hasDraft) { await api("/api/contenido?borrador=1", { method: "DELETE" }); S.hasDraft = false; S.baseVersion = S.pub.version; }
      else if (n) { const r = await api("/api/contenido?borrador=1", { method: "PUT", body: { base_version: S.baseVersion, content: S.draft }, gzip: true }); S.savedAt = r.saved_at; S.hasDraft = true; }
      S.nChanges = n; S.saveErr = null;
    } catch (e) {
      S.pending = true; S.saveErr = e;
      if (e.status !== 401) toast("No se han podido guardar los cambios: " + e.message, true);
    }
    S.saving = false; status(); navCounts();
  });
  return S.chain;
}
const flush = () => save();
window.addEventListener("beforeunload", (e) => { if (S.pending || S.saving) { e.preventDefault(); e.returnValue = ""; } });

function status(force) {
  const el = $("#status");
  if (!el) return;
  let cls = "", t;
  if (S.saving) { cls = "saving"; t = "Guardando…"; }
  else if (S.saveErr) { cls = "error"; t = "Sin guardar"; }
  else if (force === "dirty" || S.pending) { cls = "dirty"; t = "Editando…"; }
  else if (S.nChanges) { cls = "dirty"; t = S.nChanges === 1 ? "1 cambio sin publicar" : `${S.nChanges} cambios sin publicar`; }
  else t = "Todo publicado";
  el.className = "status " + cls;
  el.replaceChildren(h("i"), h("span", null, t));
  el.title = S.savedAt && S.nChanges ? `Borrador guardado ${ago(S.savedAt)}. Nadie más lo ve hasta que publiques.` : "La web muestra exactamente lo que ves aquí.";
  const pb = $("#btn-pub"); if (pb) pb.disabled = !S.nChanges && !S.pending;
  const db = $("#btn-desc"); if (db) db.hidden = !S.nChanges && !S.pending;
}

/* ================= comparación (qué cambia al publicar) ================= */
const MLAB = { titulo: "título", tema: "tema", descripcion: "descripción", ejemplo_facil: "ejemplo fácil", fuente_medida: "fuente", contexto_datos: "contexto", credibilidad: "credibilidad", impacto: "impacto", balance: "te da / te quita", bienestar: "bienestar", prevision: "previsión", serie: "gráficos de previsión", ejemplos: "ejemplos", precedente_ue: "precedentes UE", fuentes: "fuentes", id: "identificador" };
const PLAB = { nombre: "nombre", fecha_revision: "fecha de revisión", fuente_programa: "programa", perfil: "perfil", resumen_facil: "resumen y ejemplos" };
const S_ = JSON.stringify;
function diffArr(a = [], b = [], key, label, out, prefix, inner) {
  const ma = new Map(a.map((x, i) => [key(x, i), x])), mb = new Map(b.map((x, i) => [key(x, i), x]));
  for (const [k, x] of mb) {
    if (!ma.has(k)) out.push({ k: "nuevo", t: prefix + label(x) });
    else if (S_(ma.get(k)) !== S_(x)) inner ? inner(ma.get(k), x) : out.push({ k: "cambio", t: prefix + label(x) });
  }
  for (const [k, x] of ma) if (!mb.has(k)) out.push({ k: "borrado", t: prefix + label(x) });
}
const keysChanged = (a = {}, b = {}, lab) => [...new Set([...Object.keys(a || {}), ...Object.keys(b || {})])].filter((k) => S_(a?.[k]) !== S_(b?.[k])).map((k) => lab[k] || k.replace(/_/g, " "));
function diff(a, b) {
  const out = [];
  if (!a || !b) return out;
  diffArr(a.data, b.data, (p) => p.partido, (p) => p.partido, out, "Partido · ", (pa, pb) => {
    const pf = keysChanged({ ...pa, medidas: 0 }, { ...pb, medidas: 0 }, PLAB);
    if (pf.length) out.push({ k: "cambio", t: `${pb.partido} · ficha del partido (${pf.join(", ")})` });
    diffArr(pa.medidas, pb.medidas, (m, i) => m.id || "#" + i, (m) => txt(m.titulo) || m.id, out, pb.partido + " · ", (ma, mb) =>
      out.push({ k: "cambio", t: `${pb.partido} · ${txt(mb.titulo) || mb.id} (${keysChanged(ma, mb, MLAB).join(", ")})` }));
  });
  diffArr(a.news?.noticias, b.news?.noticias, (n, i) => n.id || "#" + i, (n) => txt(n.titular) || "(sin titular)", out, "Noticia · ");
  if (S_(a.prob?.intro) !== S_(b.prob?.intro)) out.push({ k: "cambio", t: "Problemas de España · introducción" });
  diffArr(a.prob?.problemas, b.prob?.problemas, (p, i) => p.id || "#" + i, (p) => txt(p.titulo), out, "Problema · ");
  for (const k of new Set([...Object.keys(a.jov || {}), ...Object.keys(b.jov || {})])) {
    if (S_(a.jov?.[k]) === S_(b.jov?.[k])) continue;
    const L = { intro: "introducción", criterio_valoracion: "criterio de valoración", cifras: "cifras", problemas: "problemas", medidas: "medidas", glosario: "glosario", fecha_revision: "fecha de revisión" };
    if (k === "medidas") diffArr(a.jov?.medidas, b.jov?.medidas, (m, i) => (m.medida_id || "") + "|" + txt(m.titulo) + "|" + (m.medida_id ? "" : i), (m) => `${m.partido || ""} · ${txt(m.titulo)}`, out, "Jóvenes · medida ");
    else if (k === "problemas") diffArr(a.jov?.problemas, b.jov?.problemas, (p, i) => p.id || "#" + i, (p) => txt(p.titulo), out, "Jóvenes · problema · ");
    else out.push({ k: "cambio", t: "Jóvenes Pendientes · " + (L[k] || k) });
  }
  for (const k of new Set([...Object.keys(a.textos || {}), ...Object.keys(b.textos || {})]))
    if (S_(a.textos?.[k]) !== S_(b.textos?.[k])) out.push({ k: "cambio", t: "Texto de la web · " + (TEXTOS.flatMap((g) => g[1].map((f) => [f[0], `${g[0]}: ${f[1].toLowerCase()}`])).find((f) => f[0] === k)?.[1] || k) });
  for (const g of new Set([...Object.keys(a.base || {}), ...Object.keys(b.base || {})])) {
    if (S_(a.base?.[g]) === S_(b.base?.[g])) continue;
    if (Array.isArray(b.base?.[g])) diffArr(a.base?.[g], b.base[g], (r, i) => r.clave || "#" + i, (r) => r.clave, out, `Datos base · ${BASE_G[g] || g} · `);
    else out.push({ k: "cambio", t: "Datos base · " + (g === "notas" ? "notas" : g === "fecha" ? "fecha de corte" : g) });
  }
  if (S_(a.credits) !== S_(b.credits)) out.push({ k: "cambio", t: "Créditos de las fotos" });
  return out;
}
function changesList(ch, max = 200) {
  const L = { nuevo: "nuevo", borrado: "borrado", cambio: "cambio" };
  return h("div", { class: "changes" }, ch.slice(0, max).map((c) => h("div", null, h("span", { class: "k " + c.k }, L[c.k]), h("span", null, c.t))), ch.length > max && h("div", { class: "muted" }, `… y ${ch.length - max} más`));
}

/* ================= campos de formulario ================= */
function grow(t) { if (!t.offsetParent) return; t.style.height = "auto"; t.style.height = t.scrollHeight + 2 + "px"; }
const growAll = (root) => root.querySelectorAll("textarea:not(.json)").forEach(grow);
function lab(text, help, id) { return h("label", id ? { for: id } : null, text, help && h("span", { class: "help" }, help)); }
function f(label, help, ...ctrl) { const id = "f" + ++uid; const c = ctrl.flat(); const first = c.find((x) => x?.matches?.("input,select,textarea")); if (first && !first.id) first.id = id; return h("div", { class: "f" }, label && lab(label, help, first ? first.id : null), c); }

// Texto bilingüe {es, en}. Admite que el valor actual sea un texto simple.
function fBi(obj, key, label, o = {}) {
  const get = () => obj[key];
  const val = (l) => { const v = get(); return v && typeof v === "object" ? v[l] || "" : l === "es" ? v || "" : ""; };
  const set = (l, s) => { let v = get(); if (!v || typeof v !== "object") { v = { es: typeof v === "string" ? v : "", en: "" }; obj[key] = v; } v[l] = s; changed(); };
  const mk = (l) => {
    const wc = h("span", { class: "wc" });
    const upd = (s) => { const n = words(s); wc.textContent = o.max ? `${n} / ${o.max} palabras` : `${n} palabras`; wc.classList.toggle("over", !!o.max && n > o.max); };
    const inp = o.short
      ? h("input", { type: "text", value: val(l), lang: l, oninput: (e) => { set(l, e.target.value); upd(e.target.value); } })
      : h("textarea", { rows: o.rows || 2, lang: l, value: val(l), oninput: (e) => { set(l, e.target.value); grow(e.target); upd(e.target.value); } });
    upd(val(l));
    return h("div", { class: "lang" }, h("span", null, l.toUpperCase()), inp, !o.short && wc);
  };
  return f(label, o.help, h("div", { class: "bi" }, mk("es"), mk("en")));
}
function fText(obj, key, label, o = {}) {
  return f(label, o.help, h("input", { type: o.type || "text", value: obj[key] ?? "", placeholder: o.ph, class: o.mono ? "mono" : null, oninput: (e) => { obj[key] = e.target.value; changed(); o.on && o.on(e.target.value); } }));
}
function parseNum(s) { s = String(s).trim().replace(/\s/g, ""); if (!s) return null; if (/^-?\d{1,3}(\.\d{3})+(,\d+)?$/.test(s)) s = s.replace(/\./g, ""); return Number(s.replace(",", ".")); }
function fNum(obj, key, label, o = {}) {
  const inp = h("input", { type: "text", inputmode: "decimal", value: obj[key] ?? "", class: "mono", oninput: (e) => { const n = parseNum(e.target.value); const bad = n != null && isNaN(n); e.target.setAttribute("aria-invalid", bad); if (!bad) { obj[key] = n; changed(); o.on && o.on(n); } } });
  return f(label, o.help, inp);
}
function fSelect(obj, key, label, opts, o = {}) {
  const cur = obj[key];
  const list = opts.some(([v]) => v === cur) || cur == null || cur === "" ? opts : [...opts, [cur, String(cur)]];
  const s = h("select", { onchange: (e) => { const v = list.find(([x]) => String(x) === e.target.value)?.[0]; obj[key] = v === "__null" ? null : v; changed(); o.on && o.on(obj[key]); } },
    o.empty && h("option", { value: "__null", selected: cur == null || cur === "" }, o.empty),
    list.map(([v, t]) => h("option", { value: String(v), selected: v === cur }, t)));
  return f(label, o.help, s);
}
function fCheck(obj, key, label, o = {}) {
  return h("label", { class: "checks" }, h("span", { class: "pill" + (obj[key] ? " acc" : "") }, h("input", { type: "checkbox", checked: !!obj[key], onchange: (e) => { obj[key] = e.target.checked; e.target.parentNode.classList.toggle("acc", e.target.checked); changed(); o.on && o.on(e.target.checked); } }), label));
}
function fEff(obj, key, label, o = {}) {
  const cls = { "-2": "n2", "-1": "n1", 0: "z", 1: "p1", 2: "p2" };
  const tip = { "-2": "Muy negativo", "-1": "Negativo", 0: "Neutro", 1: "Positivo", 2: "Muy positivo" };
  const wrap = h("div", { class: "eff", role: "group", "aria-label": label });
  const paint = () => wrap.querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", String(Number(b.dataset.v) === Number(obj[key]))));
  for (const v of [-2, -1, 0, 1, 2]) wrap.append(h("button", { type: "button", class: cls[v], "data-v": v, title: tip[v], onclick: () => { obj[key] = v; paint(); changed(); } }, v > 0 ? "+" + v : v < 0 ? "−" + -v : "0"));
  paint();
  return h("div", { class: "f" }, h("div", { class: "lab" }, label, o.help && h("span", { class: "help" }, o.help)), wrap);
}
function fChecks(obj, key, label, opts, o = {}) {
  const cur = () => (Array.isArray(obj[key]) ? obj[key] : []);
  return h("div", { class: "f" }, h("div", { class: "lab" }, label, o.help && h("span", { class: "help" }, o.help)),
    h("div", { class: "checks" }, opts.map(([v, t]) => {
      const on = cur().includes(v);
      return h("label", { class: on ? "on" : "" }, h("input", { type: "checkbox", checked: on, onchange: (e) => {
        const a = cur().filter((x) => x !== v);
        if (e.target.checked) a.push(v);
        obj[key] = opts.map(([x]) => x).filter((x) => a.includes(x)).concat(a.filter((x) => !opts.some(([y]) => y === x)));
        e.target.parentNode.classList.toggle("on", e.target.checked); changed();
      } }), t);
    })));
}
function fLink(obj, key, label = "Fuente", o = {}) {
  const tgt = () => { if (!obj[key] || typeof obj[key] !== "object") obj[key] = { titulo: "", url: "" }; return obj[key]; };
  const v = obj[key] || {};
  const open = h("a", { class: "icon-btn", href: v.url || "#", target: "_blank", rel: "noopener", title: "Abrir enlace", hidden: !/^https?:/.test(v.url || "") }, ic("ext"));
  return h("div", { class: "inline" },
    f(label + " · nombre", null, h("input", { type: "text", value: v.titulo || "", oninput: (e) => { tgt().titulo = e.target.value; changed(); } })),
    f(label + " · enlace", null, h("input", { type: "url", value: v.url || "", class: "mono", placeholder: "https://", oninput: (e) => { tgt().url = e.target.value.trim(); open.href = e.target.value; open.hidden = !/^https?:/.test(e.target.value); changed(); } })),
    o.dato && f("Qué dato se toma", null, h("input", { type: "text", value: v.dato || "", oninput: (e) => { tgt().dato = e.target.value; changed(); } })),
    open);
}
// Editor de listas: añadir, quitar, reordenar. title(item) da el encabezado; body(item) devuelve los campos.
function fList(obj, key, label, o) {
  const box = h("div", { class: "items" });
  const opened = new Set(o.openAll ? [] : []);
  const arr = () => { if (!Array.isArray(obj[key])) obj[key] = []; return obj[key]; };
  const draw = () => {
    const a = Array.isArray(obj[key]) ? obj[key] : [];
    box.replaceChildren(...a.map((it, i) => {
      const t = h("span", { class: "t" }, o.title(it, i) || o.empty || "(sin título)");
      const body = h("div", { class: "item-b", hidden: !(o.open || opened.has(it)) });
      if (!body.hidden) body.append(...[o.body(it, i, a)].flat());
      const toggle = () => { if (body.hidden && !body.childElementCount) body.append(...[o.body(it, i, a)].flat()); body.hidden = !body.hidden; body.hidden ? opened.delete(it) : opened.add(it); growAll(body); };
      const item = h("div", { class: "item", oninput: () => { t.textContent = o.title(it, i) || o.empty || "(sin título)"; } },
        h("div", { class: "item-h" },
          h("button", { type: "button", class: "icon-btn", title: "Abrir o cerrar", onclick: toggle }, ic("down")),
          t,
          i > 0 && iconBtn("up", "Subir", () => { a.splice(i - 1, 0, a.splice(i, 1)[0]); changed(); draw(); }),
          i < a.length - 1 && iconBtn("down", "Bajar", () => { a.splice(i + 1, 0, a.splice(i, 1)[0]); changed(); draw(); }),
          iconBtn("trash", "Quitar", () => confirmDo(`¿Quitar «${o.title(it, i) || "este elemento"}»?`, "Se quitará al publicar. Hasta entonces puedes descartar los cambios.", "Quitar", () => { a.splice(i, 1); changed(); draw(); }))),
        body);
      t.style.cursor = "pointer"; t.addEventListener("click", toggle);
      return item;
    }), a.length ? "" : h("div", { class: "muted", style: "font-size:13px" }, o.none || "Todavía no hay ninguno."));
    requestAnimationFrame(() => growAll(box));
  };
  draw();
  return h("div", { class: "f" }, h("div", { class: "lab" }, label, o.help && h("span", { class: "help" }, o.help)), box,
    h("div", null, btn(o.addLabel || "Añadir", () => { const it = o.make(); arr().push(it); opened.add(it); changed(); draw(); }, "sm", "plus")));
}
// Series de previsión: años + escenarios central/bajo/alto
function fSeries(s) {
  const wrap = h("div");
  const draw = () => {
    const yrs = s.anios || [];
    const rows = [["central", "Central"], ["bajo", "Bajo"], ["alto", "Alto"]];
    wrap.replaceChildren(h("div", { class: "tw" }, h("table", { class: "t" },
      h("thead", null, h("tr", null, h("th", null, "Escenario"), yrs.map((y) => h("th", { class: "n" }, y)))),
      h("tbody", null, rows.map(([k, t]) => h("tr", null, h("td", null, t), yrs.map((_, i) => h("td", { class: "n" }, h("input", { type: "text", inputmode: "decimal", class: "mono", value: s[k]?.[i] ?? "", style: "text-align:right;min-width:70px", oninput: (e) => { const n = parseNum(e.target.value); if (n == null || isNaN(n)) { e.target.setAttribute("aria-invalid", "true"); return; } e.target.removeAttribute("aria-invalid"); if (!Array.isArray(s[k])) s[k] = []; s[k][i] = n; changed(); } })))))))));
  };
  const yearsIn = h("input", { type: "text", class: "mono", value: (s.anios || []).join(", "), onchange: (e) => {
    const y = e.target.value.split(/[,;\s]+/).map((x) => parseInt(x, 10)).filter((x) => !isNaN(x));
    for (const k of ["central", "bajo", "alto"]) { const a = Array.isArray(s[k]) ? s[k] : []; s[k] = y.map((_, i) => (typeof a[i] === "number" ? a[i] : 0)); }
    s.anios = y; changed(); draw();
  } });
  draw();
  return [f("Años", "separados por comas", yearsIn), wrap];
}
// Puntos {x, y} de un gráfico
function fPoints(obj, key, label = "Puntos del gráfico") {
  const wrap = h("div");
  const draw = () => {
    const a = Array.isArray(obj[key]) ? obj[key] : [];
    wrap.replaceChildren(h("div", { class: "tw" }, h("table", { class: "t" },
      h("thead", null, h("tr", null, h("th", null, "Año o etiqueta"), h("th", { class: "n" }, "Valor"), h("th"))),
      h("tbody", null, a.map((p, i) => h("tr", null,
        h("td", null, h("input", { type: "text", value: p.x ?? "", oninput: (e) => { p.x = e.target.value; changed(); } })),
        h("td", { class: "n" }, h("input", { type: "text", inputmode: "decimal", class: "mono", style: "text-align:right", value: p.y ?? "", oninput: (e) => { const n = parseNum(e.target.value); if (n != null && !isNaN(n)) { p.y = n; changed(); } } })),
        h("td", { class: "n" }, iconBtn("trash", "Quitar fila", () => { a.splice(i, 1); changed(); draw(); }))))))),
      h("div", { style: "margin-top:8px" }, btn("Añadir punto", () => { if (!Array.isArray(obj[key])) obj[key] = []; const last = obj[key][obj[key].length - 1]; obj[key].push({ x: last && /^\d{4}$/.test(last.x) ? String(+last.x + 1) : "", y: null }); changed(); draw(); }, "sm", "plus")));
  };
  draw();
  return h("div", { class: "f" }, h("div", { class: "lab" }, label), wrap);
}
// Comparativa UE: [{etiqueta{es,en}, valor}]
function fBars(obj, key, label = "Barras") {
  const wrap = h("div");
  const draw = () => {
    const a = Array.isArray(obj[key]) ? obj[key] : [];
    const et = (it, l) => (it.etiqueta && typeof it.etiqueta === "object" ? it.etiqueta[l] || "" : l === "es" ? it.etiqueta || "" : "");
    const setEt = (it, l, v) => { if (!it.etiqueta || typeof it.etiqueta !== "object") it.etiqueta = { es: it.etiqueta || "", en: "" }; it.etiqueta[l] = v; changed(); };
    wrap.replaceChildren(h("div", { class: "tw" }, h("table", { class: "t" },
      h("thead", null, h("tr", null, h("th", null, "Etiqueta ES"), h("th", null, "Etiqueta EN"), h("th", { class: "n" }, "Valor"), h("th"))),
      h("tbody", null, a.map((it, i) => h("tr", null,
        h("td", null, h("input", { type: "text", value: et(it, "es"), oninput: (e) => setEt(it, "es", e.target.value) })),
        h("td", null, h("input", { type: "text", value: et(it, "en"), oninput: (e) => setEt(it, "en", e.target.value) })),
        h("td", { class: "n" }, h("input", { type: "text", inputmode: "decimal", class: "mono", style: "text-align:right;min-width:70px", value: it.valor ?? "", oninput: (e) => { const n = parseNum(e.target.value); if (n != null && !isNaN(n)) { it.valor = n; changed(); } } })),
        h("td", { class: "n" }, h("span", { style: "display:inline-flex" },
          i > 0 && iconBtn("up", "Subir", () => { a.splice(i - 1, 0, a.splice(i, 1)[0]); changed(); draw(); }),
          iconBtn("trash", "Quitar", () => { a.splice(i, 1); changed(); draw(); })))))))),
      h("div", { style: "margin-top:8px" }, btn("Añadir barra", () => { if (!Array.isArray(obj[key])) obj[key] = []; obj[key].push({ etiqueta: bi(), valor: null }); changed(); draw(); }, "sm", "plus")));
  };
  draw();
  return h("div", { class: "f" }, h("div", { class: "lab" }, label), wrap);
}
// Edición directa en JSON (para usuarios avanzados)
function fJson(get, set, label = "Edición avanzada (JSON)", help = "Cambia aquí cualquier campo que no tenga casilla propia. Si el texto no es JSON válido no se guarda.") {
  const msg = h("div", { class: "help muted", style: "font-size:12px" });
  const ta = h("textarea", { class: "json", spellcheck: "false", value: JSON.stringify(get(), null, 2) });
  ta.addEventListener("change", () => {
    try { const v = JSON.parse(ta.value); set(v); changed(); msg.textContent = "Guardado. Vuelve a abrir la página para ver los campos actualizados."; msg.style.color = "var(--pos)"; }
    catch (e) { msg.textContent = "No es JSON válido: " + e.message; msg.style.color = "var(--neg)"; }
  });
  return f(label, help, ta, msg);
}
function sec(title, hint, kids, o = {}) {
  const b = h("div", { class: "sec-b" });
  let built = false;
  const build = () => { if (built) return; built = true; add(b, [typeof kids === "function" ? kids() : kids]); };
  if (o.open) build();
  const d = h("details", { class: "card sec", open: !!o.open, id: o.id },
    h("summary", null, h("h3", null, title), hint && h("span", { class: "hint" }, hint), h("span", { class: "chev" }, ic("down"))), b);
  d.addEventListener("toggle", () => { if (d.open) { build(); requestAnimationFrame(() => growAll(b)); } });
  return d;
}
const callout = (cls, ...k) => h("div", { class: "callout " + cls }, k);

/* ================= modal ================= */
function modal({ title, body, actions, wide }) {
  const prev = document.activeElement;
  const close = () => { m.remove(); document.removeEventListener("keydown", esc); prev?.focus?.(); };
  const esc = (e) => { if (e.key === "Escape") close(); };
  const m = h("div", { class: "modal", role: "dialog", "aria-modal": "true", onclick: (e) => { if (e.target === m) close(); } },
    h("div", { class: "modal-c", style: wide ? "width:min(860px,100%)" : null },
      h("div", { class: "modal-h" }, h("h2", null, title)),
      h("div", { class: "modal-b" }, body),
      h("div", { class: "modal-f" }, (actions || [btn("Cerrar", () => close())]).map((a) => (typeof a === "function" ? a(close) : a)))));
  document.addEventListener("keydown", esc);
  document.body.append(m);
  (m.querySelector("input,textarea") || m.querySelector(".modal-f .btn.pri") || m.querySelector(".modal-f .btn"))?.focus();
  requestAnimationFrame(() => growAll(m));
  return { close, el: m };
}
function confirmDo(title, text, okLabel, fn, danger = true) {
  modal({ title, body: h("p", { style: "margin:0" }, text), actions: [(c) => btn("Cancelar", c, "ghost"), (c) => btn(okLabel, () => { c(); fn(); }, danger ? "danger" : "pri")] });
}

/* ================= estructura ================= */
const NAV = [
  ["Contenido", [["#/", "Inicio", "home"], ["#/promesas", "Promesas del Gobierno", "party", () => S.draft?.base?.gobierno?.compromisos?.length], ["#/gobierno", "Gobierno y recomendaciones", "chart"], ["#/noticias", "Noticias", "news", () => S.draft?.news?.noticias?.length], ["#/imagenes", "Fotos", "image"], ["#/datos", "Datos base", "table"]]],
  ["Archivo 29-N", [["#/partidos", "Partidos y medidas", "party", () => S.draft?.data?.length], ["#/problemas", "Problemas de España", "alert"], ["#/jovenes", "Jóvenes Pendientes", "young"], ["#/textos", "Textos de la web", "text"]]],
  ["Seguimiento", [["/atlas-privado/", "Atlas privado", "chart"], ["#/visitas", "Visitas", "chart"], ["#/historial", "Historial", "history"], ["#/ajustes", "Ajustes", "gear"]]],
];
function shell() {
  const side = h("aside", { class: "side", id: "side" },
    h("a", { class: "logo", href: "#/" }, "La Cuenta ", h("em", null, "Pendiente")),
    h("div", { class: "tag" }, "Panel de edición"),
    h("nav", { class: "nav", "aria-label": "Secciones" }, NAV.map(([g, items]) => [h("div", { class: "nav-h" }, g), items.map(([href, t, icn, cnt]) => h("a", { href, "data-cnt": cnt ? "1" : null }, ic(icn), t, cnt && h("span", { class: "cnt" })))])),
    h("div", { class: "side-foot" },
      h("a", { href: "/", target: "_blank", rel: "noopener" }, "Ver la web ↗"),
      h("button", { type: "button", onclick: logout }, "Cerrar sesión")));
  const top = h("header", { class: "top" }, h("div", { class: "top-in" },
    h("button", { type: "button", class: "burger", "aria-label": "Menú", onclick: () => $(".shell").classList.toggle("menu-open") }, ic("menu")),
    h("nav", { class: "crumbs", id: "crumbs", "aria-label": "Ruta" }),
    h("div", { class: "top-act" },
      h("span", { class: "status", id: "status", role: "status" }),
      btn("Descartar", discard, "ghost hide-sm", "undo", { id: "btn-desc", hidden: true }),
      btn("Vista previa", preview, "hide-sm", "eye"),
      btn("Publicar", openPublish, "pri", "upload", { id: "btn-pub" }))));
  const app = $("#app");
  app.replaceChildren(h("div", { class: "shell" }, side, h("div", { class: "main" }, top, h("main", { class: "content", id: "content" }))));
  side.addEventListener("click", (e) => { if (e.target.closest("a")) $(".shell").classList.remove("menu-open"); });
  document.addEventListener("click", (e) => { const sh = $(".shell"); if (sh?.classList.contains("menu-open") && !e.target.closest(".side,.burger")) sh.classList.remove("menu-open"); });
  navCounts(); status();
}
function navCounts() {
  document.querySelectorAll(".nav a").forEach((a) => {
    const item = NAV.flatMap((g) => g[1]).find((x) => x[0] === a.getAttribute("href"));
    const c = a.querySelector(".cnt"); if (c && item?.[3]) c.textContent = item[3]() ?? "";
  });
}
function crumbs(list) {
  const el = $("#crumbs");
  el.replaceChildren(...list.flatMap(([t, href], i) => [i ? h("span", { "aria-hidden": "true" }, "/") : null, href && i < list.length - 1 ? h("a", { href }, t) : h("b", null, t)]).filter(Boolean));
  document.title = `${list[list.length - 1][0]} · Panel · La Cuenta Pendiente`;
}
function pageHead(title, desc, ...acts) {
  return h("div", { class: "page-h" }, h("div", null, h("h1", { class: "page-t" }, title), desc && h("p", null, desc)), acts.length ? h("div", { class: "acts" }, acts) : null);
}
function langToggle() {
  const seg = h("div", { class: "seg", role: "group", "aria-label": "Idiomas visibles" });
  const paint = () => { seg.querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", String((b.dataset.v === "1") === S.en))); $("#content")?.classList.toggle("en-off", !S.en); };
  seg.append(h("button", { type: "button", "data-v": "0", onclick: () => { S.en = false; LS.set("lcp-en", false); paint(); } }, "Solo ES"), h("button", { type: "button", "data-v": "1", onclick: () => { S.en = true; LS.set("lcp-en", true); paint(); requestAnimationFrame(() => growAll($("#content"))); } }, "ES + EN"));
  requestAnimationFrame(paint);
  return seg;
}

/* ================= router ================= */
const routes = [
  [/^#?\/?$/, pInicio],
  [/^#\/promesas$/, pPromesas],
  [/^#\/promesas\/([\w-]+)$/, pPromesa],
  [/^#\/gobierno$/, pGobierno],
  [/^#\/partidos$/, pPartidos],
  [/^#\/partidos\/([\w-]+)$/, pPartido],
  [/^#\/partidos\/([\w-]+)\/medida\/([\w.-]+)$/, pMedida],
  [/^#\/noticias$/, pNoticias],
  [/^#\/noticias\/([\w-]+)$/, pNoticia],
  [/^#\/problemas$/, pProblemas],
  [/^#\/problemas\/([\w-]+)$/, pProblema],
  [/^#\/jovenes$/, pJovenes],
  [/^#\/textos$/, pTextos],
  [/^#\/imagenes$/, pImagenes],
  [/^#\/datos$/, pDatos],
  [/^#\/visitas$/, pVisitas],
  [/^#\/historial$/, pHistorial],
  [/^#\/ajustes$/, pAjustes],
];
let lastRoute = null;
function render() {
  if (!S.draft) return;
  const hash = location.hash || "#/";
  const c = $("#content");
  c.replaceChildren();
  c.classList.toggle("en-off", !S.en);
  document.querySelectorAll(".nav a").forEach((a) => { const hr = a.getAttribute("href"); a.toggleAttribute("aria-current", false); if (hr === "#/" ? hash === "#/" || hash === "#" : hash.startsWith(hr)) a.setAttribute("aria-current", "page"); });
  let found = false;
  for (const [re, fn] of routes) {
    const m = hash.match(re);
    if (m) { found = true; try { fn(c, ...m.slice(1).map(decodeURIComponent)); } catch (e) { console.error(e); c.replaceChildren(callout("neg", "Esta página ha fallado al cargar: " + e.message)); } break; }
  }
  if (!found) { crumbs([["No encontrado"]]); c.append(h("div", { class: "empty" }, "Esta página no existe. ", h("a", { href: "#/" }, "Volver al inicio"))); }
  if (lastRoute !== hash) window.scrollTo(0, 0);
  lastRoute = hash;
  requestAnimationFrame(() => growAll(c));
}
window.addEventListener("hashchange", () => { if (S.pending) save(); render(); });

/* ================= páginas ================= */
function credTotal(m) { const cr = m.credibilidad?.criterios || {}; let t = 0; for (const [k, [w]] of Object.entries(CRIT)) t += ((Number(cr[k]?.nota) || 0) / 10) * w; return Math.round(t); }
const credCls = (n) => (n >= 60 ? "pos" : n >= 40 ? "warn" : "neg");
const partyOpts = () => { const d = (S.draft?.data || []).map((p) => p.partido); return (d.length ? d : Object.keys(SLUG)).map((k) => [k, k]); };
const findParty = (slug) => S.draft.data.find((p) => SLUG[p.partido] === slug || p.partido === slug);

function pInicio(c) {
  crumbs([["Inicio"]]);
  const pub = S.pub || {}, meta = pub.meta || {};
  const ms = S.draft.data.reduce((n, p) => n + (p.medidas?.length || 0), 0);
  const kV = h("div", { class: "v" }, h("span", { class: "spin" }));
  const kVs = h("div", { class: "s" }, "últimos 7 días");
  c.append(
    pageHead("Hola, Caetana", "Desde aquí editas todo lo que aparece en la web. Los cambios se guardan solos como borrador y solo los ve la gente cuando pulsas «Publicar»."),
    h("div", { class: "grid g4", style: "margin-bottom:16px" },
      h("div", { class: "card kpi" }, h("div", { class: "l" }, "Visitas"), kV, kVs),
      h("div", { class: "card kpi" }, h("div", { class: "l" }, "Promesas que seguimos"), h("div", { class: "v" }, fmtN(S.draft.base?.gobierno?.compromisos?.length || 0)), h("div", { class: "s" }, `${(S.draft.base?.gobierno?.compromisos || []).filter((x) => x.estado !== "prometida").length} ya con avances`)),
      h("div", { class: "card kpi" }, h("div", { class: "l" }, "Noticias"), h("div", { class: "v" }, fmtN(S.draft.news?.noticias?.length)), h("div", { class: "s" }, "la más reciente: " + (S.draft.news?.noticias?.[0]?.fecha || "—"))),
      h("div", { class: "card kpi" }, h("div", { class: "l" }, "Última publicación"), h("div", { class: "v", style: "font-size:20px;padding:4px 0" }, meta.published_at ? ago(meta.published_at) : "—"), h("div", { class: "s" }, meta.autor === "panel" ? "desde el panel" : meta.autor ? "actualización automática" : ""))));
  api("/api/visitas?dias=7").then((v) => { kV.textContent = fmtN(v.dias.reduce((a, d) => a + d.vistas, 0)); kVs.textContent = `${fmtN(v.dias.reduce((a, d) => a + d.visitantes, 0))} visitantes · últimos 7 días`; }).catch(() => { kV.textContent = "—"; });

  const ch = diff(pick(S.pub), S.draft);
  c.append(h("div", { class: "grid g2" },
    h("div", { class: "card" }, h("div", { class: "card-h" }, h("h2", null, "Cambios sin publicar"), ch.length ? pill(ch.length, "warn") : pill("ninguno", "pos")),
      h("div", { class: "card-b" }, ch.length
        ? [changesList(ch, 12), h("div", { style: "display:flex;gap:8px;margin-top:12px;flex-wrap:wrap" }, btn("Publicar", openPublish, "pri", "upload"), btn("Vista previa", preview, "", "eye"), btn("Descartar", discard, "ghost", "undo"))]
        : h("p", { class: "muted", style: "margin:0" }, "La web está al día con lo que hay en el panel."))),
    h("div", { class: "card" }, h("div", { class: "card-h" }, h("h2", null, "Últimas publicaciones"), h("a", { href: "#/historial", class: "btn ghost sm" }, "Ver todo")),
      h("div", { class: "list" }, S.hist.slice(0, 6).map((v) => h("div", { class: "row" },
        h("div", null, h("div", { class: "t" }, v.nota || (v.autor === "panel" ? "Cambios desde el panel" : "Actualización automática diaria")), h("div", { class: "d" }, fmtDate(v.published_at))),
        h("div", { class: "r" }, pill(v.autor === "panel" ? "Tú" : v.autor === "automatico" ? "Automática" : v.autor, v.autor === "panel" ? "acc" : "")))), !S.hist.length && h("div", { class: "empty" }, "Todavía no hay publicaciones.")))));
  c.append(h("div", { class: "card", style: "margin-top:16px" }, h("div", { class: "card-h" }, h("h2", null, "Accesos rápidos")),
    h("div", { class: "card-b", style: "display:flex;gap:8px;flex-wrap:wrap" },
      h("a", { class: "btn", href: "#/promesas" }, ic("party"), "Cambiar el estado de una promesa"),
      h("a", { class: "btn", href: "#/gobierno" }, ic("chart"), "Gobierno y recomendaciones"),
      h("a", { class: "btn", href: "#/noticias" }, ic("plus"), "Añadir una noticia"),
      h("a", { class: "btn", href: "#/visitas" }, ic("chart"), "Ver visitas"))));
}

function pPartidos(c) {
  crumbs([["Partidos y medidas"]]);
  c.append(pageHead("Partidos y medidas", "Elige un partido para editar su ficha o sus medidas. La credibilidad se recalcula sola a partir de las cinco notas."));
  c.append(h("div", { class: "card list" }, S.draft.data.map((p) => {
    const ms = p.medidas || [];
    const avg = ms.length ? Math.round(ms.reduce((a, m) => a + credTotal(m), 0) / ms.length) : null;
    return h("a", { class: "row", href: `#/partidos/${SLUG[p.partido] || encodeURIComponent(p.partido)}` },
      h("div", null, h("div", { class: "t" }, p.partido, h("span", { class: "muted", style: "font-weight:400" }, " · " + txt(p.nombre))), h("div", { class: "d" }, `${ms.length} medidas · revisado ${p.fecha_revision || "—"}`)),
      h("div", { class: "r" }, avg != null && h("span", { title: "Credibilidad media" }, pill("credibilidad media " + avg, credCls(avg)))));
  })));
}

function pPartido(c, slug) {
  const p = findParty(slug);
  if (!p) return c.append(h("div", { class: "empty" }, "No encuentro ese partido."));
  crumbs([["Partidos y medidas", "#/partidos"], [p.partido]]);
  const tab = sessionStorage.getItem("lcp-tab-" + slug) || "medidas";
  c.append(pageHead(p.partido, txt(p.nombre), langToggle(), btn("Nueva medida", () => {
    const m = newMeasure(p); p.medidas.push(m); changed(); location.hash = `#/partidos/${slug}/medida/${m.id}`;
  }, "pri", "plus")));
  const tabs = h("div", { class: "tabs", role: "tablist" });
  const body = h("div");
  const show = (t) => {
    sessionStorage.setItem("lcp-tab-" + slug, t);
    tabs.querySelectorAll("button").forEach((b) => b.setAttribute("aria-selected", String(b.dataset.t === t)));
    body.replaceChildren(t === "medidas" ? partyMeasures(p, slug) : partySheet(p));
    requestAnimationFrame(() => growAll(body));
  };
  tabs.append(h("button", { type: "button", role: "tab", "data-t": "medidas", onclick: () => show("medidas") }, `Medidas (${p.medidas.length})`), h("button", { type: "button", role: "tab", "data-t": "ficha", onclick: () => show("ficha") }, "Ficha del partido"));
  c.append(tabs, body);
  show(tab);
}
function partyMeasures(p, slug) {
  const q = h("input", { type: "search", placeholder: "Buscar medida…", "aria-label": "Buscar medida" });
  const list = h("div", { class: "card list" });
  const draw = () => {
    const s = q.value.trim().toLowerCase();
    const ms = p.medidas.filter((m) => !s || (txt(m.titulo) + " " + m.id + " " + (TEMAS[m.tema] || m.tema)).toLowerCase().includes(s));
    list.replaceChildren(...ms.map((m) => {
      const t = credTotal(m);
      return h("a", { class: "row", href: `#/partidos/${slug}/medida/${encodeURIComponent(m.id)}` },
        h("div", null, h("div", { class: "t" }, txt(m.titulo) || "(sin título)"), h("div", { class: "d" }, h("span", { class: "mono" }, m.id), " · ", TEMAS[m.tema] || m.tema || "sin tema", " · impacto ", (VEREDICTO.find((v) => v[0] === m.impacto?.veredicto)?.[1] || "—").toLowerCase())),
        h("div", { class: "r" }, h("span", { class: "score", title: "Credibilidad" }, t), pill(t >= 60 ? "creíble" : t >= 40 ? "dudosa" : "poco creíble", credCls(t))));
    }), ms.length ? "" : h("div", { class: "empty" }, "No hay medidas con ese texto."));
  };
  q.addEventListener("input", draw);
  draw();
  return h("div", null, h("div", { class: "toolbar" }, h("div", { class: "search" }, ic("search"), q)), list);
}
function partySheet(p) {
  const pf = p.perfil || (p.perfil = {});
  const rf = p.resumen_facil || (p.resumen_facil = {});
  const biItem = (label) => ({ title: (it) => txt(it), body: (it, i, a) => fBi(a, i, label, { rows: 2 }), make: bi, addLabel: "Añadir" });
  return h("div", null,
    sec("Datos generales", "nombre, programa y fecha", () => [
      fBi(p, "nombre", "Nombre completo", { short: true }),
      h("div", { class: "inline" }, fText(p, "fecha_revision", "Fecha de revisión", { type: "date" }),
        fSelect(p.fuente_programa || (p.fuente_programa = {}), "vigencia", "Vigencia del programa", [["programa_2023", "Programa de 2023"], ["programa_2026", "Programa de 2026"], ["anuncios_2026", "Anuncios de 2026"]])),
      fLink(p, "fuente_programa", "Programa electoral"),
    ], { open: true }),
    sec("Perfil económico", "resumen, enfoque y coste", () => [
      fBi(pf, "resumen", "Resumen", { rows: 5 }),
      fBi(pf, "enfoque", "Enfoque", { rows: 3 }),
      fBi(pf, "coste_titular", "Coste en una frase", { rows: 2 }),
      fBi(pf, "coste_detalle", "Coste en detalle", { rows: 4 }),
      h("div", { class: "inline" },
        fText(pf, "coste_neto_anual", "Coste neto anual (texto)"),
        fNum(pf.coste_rango || (pf.coste_rango = { min: 0, max: 0, unidad: "M€/año" }), "min", "Mínimo (M€/año)", { help: "negativo = ahorra" }),
        fNum(pf.coste_rango, "max", "Máximo (M€/año)")),
      fSelect(pf.cumple_reglas_ue || (pf.cumple_reglas_ue = { valor: "dudoso", texto: bi() }), "valor", "¿Cumple las reglas fiscales de la UE?", [["si", "Sí"], ["dudoso", "Dudoso"], ["no", "No"]]),
      fBi(pf.cumple_reglas_ue, "texto", "Explicación", { rows: 3 }),
      fBi(pf, "datos_contexto", "Contexto político", { rows: 3 }),
    ]),
    sec("Fortalezas, debilidades y preguntas", null, () => [
      fList(pf, "fortalezas", "Fortalezas", biItem("Fortaleza")),
      fList(pf, "debilidades", "Debilidades", biItem("Debilidad")),
      fList(pf, "preguntas_clave", "Preguntas clave", biItem("Pregunta")),
    ]),
    sec("Resumen corto y ejemplos", "lo que se ve en la lista de partidos", () => [
      fBi(rf, "corto", "Resumen muy corto", { rows: 2, help: "una línea" }),
      fBi(rf, "en_una_frase", "En una frase", { rows: 2 }),
      fList(rf, "que_quiere", "Qué quiere", biItem("Punto")),
      fBi(rf, "quien_gana", "Quién gana", { rows: 2 }),
      fBi(rf, "quien_pierde", "Quién pierde", { rows: 2 }),
      fBi(rf, "la_pega", "La pega", { rows: 2 }),
      fList(rf, "ejemplos", "Ejemplos de personas", exampleList()),
    ]),
    sec("Avanzado", "editar la ficha en JSON", () => [fJson(() => ({ ...p, medidas: undefined }), (v) => { const ms = p.medidas; for (const k of Object.keys(p)) delete p[k]; Object.assign(p, v, { medidas: ms }); }, "Ficha del partido (sin las medidas)")]),
  );
}
function exampleList() {
  return { title: (it) => txt(it.perfil), body: (it) => [fBi(it, "perfil", "Persona", { rows: 2 }), fBi(it, "efecto", "Qué le pasa", { rows: 3 }), h("div", { class: "inline" }, fNum(it, "cifra", "Cifra", { help: "opcional" }), fText(it, "unidad", "Unidad", { ph: "€/año" }))], make: () => ({ perfil: bi(), efecto: bi(), cifra: null, unidad: null }), addLabel: "Añadir ejemplo" };
}
function newMeasure(p) {
  const all = new Set(S.draft.data.flatMap((x) => (x.medidas || []).map((m) => m.id)));
  const slug = SLUG[p.partido] || p.partido.toLowerCase().replace(/\W+/g, "");
  let n = (p.medidas?.length || 0) + 1, id;
  do id = `${slug}-${String(n++).padStart(2, "0")}`; while (all.has(id));
  const crit = Object.fromEntries(Object.keys(CRIT).map((k) => [k, { nota: 5, just: bi() }]));
  return {
    id, tema: "fiscalidad", titulo: bi(), descripcion: bi(), ejemplo_facil: bi(), fuente_medida: { titulo: "", url: "" }, contexto_datos: bi(),
    credibilidad: { total: 50, criterios: crit }, impacto: { veredicto: "incierto", beneficiados: bi(), perjudicados: bi(), riesgos: bi() },
    fuentes: [], prevision: { horizonte: "2027-2030", escenario: bi(), indicadores: [], confianza: "baja", supuestos: bi() },
    bienestar: Object.fromEntries(Object.keys(BIEN).map((k) => [k, { efecto: 0, texto: bi() }])),
    balance: { te_da: bi(), te_quita: bi(), crecimiento: { efecto: 0, texto: bi() }, cuentas_publicas: { efecto: 0, texto: bi(), coste_anual: "" } },
    precedente_ue: { existe: false, casos: [], similitud: null, lectura: bi() }, serie: [], ejemplos: [],
  };
}

function pMedida(c, slug, id) {
  const p = findParty(slug);
  const m = p?.medidas.find((x) => x.id === id);
  if (!m) return c.append(h("div", { class: "empty" }, "No encuentro esa medida. ", h("a", { href: `#/partidos/${slug}` }, "Volver al partido")));
  crumbs([["Partidos", "#/partidos"], [p.partido, `#/partidos/${slug}`], [txt(m.titulo) || m.id]]);
  const idx = p.medidas.indexOf(m);
  const nav = h("span", { style: "display:inline-flex;gap:4px" },
    idx > 0 && h("a", { class: "btn sm ghost", href: `#/partidos/${slug}/medida/${encodeURIComponent(p.medidas[idx - 1].id)}`, title: "Medida anterior" }, "← Anterior"),
    idx < p.medidas.length - 1 && h("a", { class: "btn sm ghost", href: `#/partidos/${slug}/medida/${encodeURIComponent(p.medidas[idx + 1].id)}`, title: "Medida siguiente" }, "Siguiente →"));
  const jovRefs = (S.draft.jov?.medidas || []).filter((x) => x.medida_id === m.id);
  c.append(pageHead(txt(m.titulo) || "Nueva medida", `${p.partido} · ${m.id}`, nav, langToggle(),
    btn("Borrar medida", () => confirmDo("¿Borrar esta medida?", jovRefs.length ? `Ojo: aparece también en Jóvenes Pendientes (${jovRefs.length}). Allí se quedará sin enlace. Se borra al publicar.` : "Desaparecerá de la web cuando publiques. Hasta entonces puedes descartar los cambios.", "Borrar", () => { p.medidas.splice(p.medidas.indexOf(m), 1); changed(); location.hash = `#/partidos/${slug}`; }), "danger", "trash")));

  const cr = (m.credibilidad ||= { total: 0, criterios: {} });
  cr.criterios ||= {};
  const totB = h("b"), totT = h("span", { class: "muted" });
  const paintTot = () => { const t = credTotal(m); cr.total = t; totB.textContent = t; totT.textContent = t >= 60 ? "Creíble" : t >= 40 ? "Dudosa" : "Poco creíble"; };
  paintTot();
  const noteF = (k) => {
    const [w, label, help] = CRIT[k];
    const o = (cr.criterios[k] ||= { nota: 5, just: bi() });
    const out = h("output", null, o.nota);
    return h("div", { class: "item" }, h("div", { class: "item-b" },
      h("div", { class: "f" }, h("div", { class: "lab" }, `${label} · pesa ${w}`, h("span", { class: "help" }, help)),
        h("div", { class: "note" }, h("input", { type: "range", min: 0, max: 10, step: 1, value: o.nota ?? 5, "aria-label": label, oninput: (e) => { o.nota = Number(e.target.value); out.textContent = o.nota; paintTot(); changed(); } }), out)),
      fBi(o, "just", "Por qué esta nota", { rows: 2 })));
  };
  const pv = (m.prevision ||= {});
  const bal = (m.balance ||= {});
  const pr = (m.precedente_ue ||= { existe: false, casos: [] });
  const temaOpts = Object.entries(TEMAS).filter(([k]) => !["macro", "demografia", "desigualdad", "educacion", "productividad", "sanidad"].includes(k));

  c.append(
    sec("Lo básico", "título, tema y explicación", () => [
      fBi(m, "titulo", "Título", { short: true }),
      h("div", { class: "inline" }, fSelect(m, "tema", "Tema", temaOpts), fText(m, "id", "Identificador", { mono: true, help: "no lo cambies si la medida sale en Jóvenes", on: (v) => { jovRefs.forEach((r) => { r.medida_id = v; }); } })),
      fBi(m, "descripcion", "Qué propone", { rows: 4 }),
      fBi(m, "ejemplo_facil", "Ejemplo fácil", { rows: 3, help: "un caso concreto con cifras, como se lo contarías a un amigo" }),
      fBi(m, "contexto_datos", "Datos de contexto", { rows: 3 }),
      fLink(m, "fuente_medida", "Dónde lo propone"),
    ], { open: true }),
    sec("Credibilidad", "cinco notas de 0 a 10", () => [
      h("div", { class: "total" }, totB, h("span", null, "sobre 100 · "), totT, h("span", { class: "muted", style: "margin-left:auto;font-size:12px" }, "Se calcula sola con las notas y sus pesos")),
      Object.keys(CRIT).map(noteF),
    ]),
    sec("Impacto", "a quién beneficia y a quién perjudica", () => [
      fSelect(m.impacto ||= {}, "veredicto", "Veredicto", VEREDICTO),
      fBi(m.impacto, "beneficiados", "A quién beneficia", { rows: 3 }),
      fBi(m.impacto, "perjudicados", "A quién perjudica", { rows: 3 }),
      fBi(m.impacto, "riesgos", "Riesgos", { rows: 3 }),
    ]),
    sec("Te da / te quita", "balance personal, crecimiento y cuentas", () => [
      fBi(bal, "te_da", "Te da", { rows: 3 }), fBi(bal, "te_quita", "Te quita", { rows: 3 }),
      fEff(bal.crecimiento ||= { efecto: 0 }, "efecto", "Efecto en el crecimiento", { help: "de −2 a +2" }), fBi(bal.crecimiento, "texto", "Explicación", { rows: 2 }),
      fEff(bal.cuentas_publicas ||= { efecto: 0 }, "efecto", "Efecto en las cuentas públicas"), fText(bal.cuentas_publicas, "coste_anual", "Coste anual", { ph: "Entre 4.200 y 7.200 millones" }), fBi(bal.cuentas_publicas, "texto", "Explicación", { rows: 2 }),
    ]),
    sec("Bienestar", "sanidad, educación, pensiones…", () => Object.entries(BIEN).map(([k, t]) => {
      const b = ((m.bienestar ||= {})[k] ||= { efecto: 0, texto: bi() });
      return h("div", { class: "item" }, h("div", { class: "item-b" }, fEff(b, "efecto", t), fBi(b, "texto", "Por qué", { rows: 2 })));
    })),
    sec("Previsión 2027–2030", "escenario, supuestos e indicadores", () => [
      h("div", { class: "inline" }, fText(pv, "horizonte", "Horizonte"), fSelect(pv, "confianza", "Confianza", NIVEL)),
      fBi(pv, "escenario", "Escenario", { rows: 5 }), fBi(pv, "supuestos", "Supuestos", { rows: 3 }),
      fList(pv, "indicadores", "Indicadores", { title: (it) => txt(it.indicador), body: (it) => [fBi(it, "indicador", "Indicador", { short: true }), fText(it, "efecto", "Efecto"), fBi(it, "fuente_supuesto", "De dónde sale", { rows: 2 })], make: () => ({ indicador: bi(), efecto: "", fuente_supuesto: bi() }), addLabel: "Añadir indicador" }),
    ]),
    sec("Gráficos de previsión", `${(m.serie || []).length} series`, () => [
      fList(m, "serie", "Series", { title: (it) => `${txt(it.indicador)}${it.unidad ? " (" + it.unidad + ")" : ""}`, body: (it) => [fBi(it, "indicador", "Qué mide", { short: true }), fText(it, "unidad", "Unidad", { ph: "M€" }), fSeries(it), fBi(it, "calculo", "Cómo se calcula", { rows: 3 })], make: () => ({ indicador: bi(), unidad: "M€", anios: [2027, 2028, 2029, 2030], central: [0, 0, 0, 0], bajo: [0, 0, 0, 0], alto: [0, 0, 0, 0], calculo: bi() }), addLabel: "Añadir serie" }),
    ]),
    sec("Ejemplos de personas", `${(m.ejemplos || []).length}`, () => [fList(m, "ejemplos", "Ejemplos", exampleList())]),
    sec("Precedentes en la UE", pr.existe ? `${(pr.casos || []).length} casos` : "sin precedentes", () => [
      h("div", { class: "inline" }, fCheck(pr, "existe", "Hay precedentes en otros países"), fSelect(pr, "similitud", "Parecido con la propuesta", NIVEL, { empty: "—" })),
      fBi(pr, "lectura", "Qué nos enseñan", { rows: 3 }),
      fList(pr, "casos", "Casos", { title: (it) => [it.pais, it.anio].filter(Boolean).join(" · "), body: (it) => [
        h("div", { class: "inline" }, fText(it, "pais", "País"), fText(it, "codigo", "Código", { ph: "NL", mono: true }), fText(it, "anio", "Año o periodo"), fSelect(it, "efecto", "Resultado", [["positivo", "Positivo"], ["mixto", "Mixto"], ["negativo", "Negativo"], ["incierto", "Incierto"]])),
        fBi(it, "que_se_hizo", "Qué se hizo", { rows: 3 }), fBi(it, "impacto", "Qué pasó", { rows: 3 }),
        fList(it, "fuentes", "Fuentes", { title: (s) => s.titulo, body: (s, i, a) => fLink(a, i, "Fuente"), make: () => ({ titulo: "", url: "" }), addLabel: "Añadir fuente" }),
      ], make: () => ({ pais: "", codigo: "", anio: "", que_se_hizo: bi(), impacto: bi(), efecto: "incierto", fuentes: [] }), addLabel: "Añadir caso" }),
    ]),
    sec("Fuentes", `${(m.fuentes || []).length}`, () => [fList(m, "fuentes", "Fuentes", { title: (s) => s.titulo, body: (s, i, a) => fLink(a, i, "Fuente", { dato: true }), make: () => ({ titulo: "", url: "", dato: "" }), addLabel: "Añadir fuente" })]),
    sec("Avanzado", "editar la medida en JSON", () => [fJson(() => m, (v) => { for (const k of Object.keys(m)) delete m[k]; Object.assign(m, v); })]),
  );
}

/* ---------- noticias ---------- */
const temaAll = () => Object.entries(TEMAS);
function pNoticias(c) {
  crumbs([["Noticias"]]);
  const nn = (S.draft.news ||= { noticias: [] }).noticias ||= [];
  c.append(pageHead("Noticias", "Las noticias se ordenan solas por fecha al publicar. Pon siempre el enlace al medio original.", btn("Añadir noticia", () => {
    const n = { id: "n" + Math.random().toString(36).slice(2, 8), fecha: today(), medio: "", url: "", titular: bi(), resumen: bi(), partidos: [], tema: "vivienda", tipo: "campana" };
    nn.unshift(n); changed(); location.hash = "#/noticias/" + n.id;
  }, "pri", "plus")));
  const q = h("input", { type: "search", placeholder: "Buscar por titular o medio…", "aria-label": "Buscar noticia" });
  let tipo = "";
  const seg = h("div", { class: "seg" }, [["", "Todas"], ...TIPO_NOT].map(([v, t]) => h("button", { type: "button", "aria-pressed": String(v === tipo), onclick: (e) => { tipo = v; seg.querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", String(b === e.target))); draw(); } }, t)));
  const list = h("div", { class: "card list" });
  const draw = () => {
    const s = q.value.trim().toLowerCase();
    const items = [...nn].sort((a, b) => String(b.fecha).localeCompare(String(a.fecha))).filter((n) => (!tipo || n.tipo === tipo) && (!s || (txt(n.titular) + " " + n.medio).toLowerCase().includes(s)));
    list.replaceChildren(...items.map((n) => h("a", { class: "row", href: "#/noticias/" + encodeURIComponent(n.id) },
      h("div", null, h("div", { class: "t" }, txt(n.titular) || "(sin titular)"), h("div", { class: "d" }, `${n.fecha || "sin fecha"} · ${n.medio || "sin medio"}${n.partidos?.length ? " · " + n.partidos.join(", ") : ""}`)),
      h("div", { class: "r" }, pill(TIPO_NOT.find((t) => t[0] === n.tipo)?.[1] || n.tipo || "—"), TEMAS[n.tema] && h("span", { class: "hide-sm" }, TEMAS[n.tema])))), items.length ? "" : h("div", { class: "empty" }, "No hay noticias con ese filtro."));
  };
  q.addEventListener("input", draw);
  draw();
  c.append(h("div", { class: "toolbar" }, h("div", { class: "search" }, ic("search"), q), seg), list);
}
function pNoticia(c, id) {
  const nn = S.draft.news?.noticias || [];
  const n = nn.find((x) => x.id === id);
  if (!n) return c.append(h("div", { class: "empty" }, "No encuentro esa noticia. ", h("a", { href: "#/noticias" }, "Volver")));
  crumbs([["Noticias", "#/noticias"], [txt(n.titular) || "Nueva noticia"]]);
  c.append(pageHead(txt(n.titular) || "Nueva noticia", null, langToggle(), btn("Borrar", () => confirmDo("¿Borrar esta noticia?", "Desaparecerá de la web cuando publiques.", "Borrar", () => { nn.splice(nn.indexOf(n), 1); changed(); location.hash = "#/noticias"; }), "danger", "trash")));
  c.append(h("div", { class: "card" }, h("div", { class: "card-b", style: "display:grid;gap:18px" },
    h("div", { class: "inline" }, fText(n, "fecha", "Fecha", { type: "date" }), fText(n, "medio", "Medio", { ph: "El País" }), fSelect(n, "tipo", "Tipo", TIPO_NOT), fSelect(n, "tema", "Tema", temaAll())),
    f("Enlace a la noticia", null, h("input", { type: "url", class: "mono", value: n.url || "", placeholder: "https://", oninput: (e) => { n.url = e.target.value.trim(); changed(); } })),
    fBi(n, "titular", "Titular", { rows: 2, max: 22 }),
    fBi(n, "resumen", "Resumen", { rows: 4, max: 80, help: "qué ha pasado y por qué importa, sin opinar" }),
    fChecks(n, "partidos", "Partidos a los que afecta", partyOpts()))),
  h("div", { style: "margin-top:14px" }, h("a", { class: "btn ghost", href: "#/noticias" }, ic("back"), "Todas las noticias")));
}

/* ---------- problemas ---------- */
function pProblemas(c) {
  crumbs([["Problemas de España"]]);
  const pr = (S.draft.prob ||= { problemas: [] });
  c.append(pageHead("Los problemas de España", "Cada problema tiene una explicación, una cifra clave, un gráfico y una comparación con la UE.", langToggle()));
  c.append(sec("Introducción de la página", "texto escrito por ti", () => [fBi(pr, "intro", "Introducción", { rows: 3 }), fText(pr, "fecha_revision", "Fecha de revisión", { type: "date" })]));
  c.append(h("div", { class: "card list" }, (pr.problemas || []).map((q) => h("a", { class: "row", href: "#/problemas/" + encodeURIComponent(q.id) },
    h("div", null, h("div", { class: "t" }, txt(q.titulo)), h("div", { class: "d" }, txt(q.facil).slice(0, 140) + (txt(q.facil).length > 140 ? "…" : ""))),
    h("div", { class: "r" }, q.cifra_clave?.valor != null && h("span", { class: "score" }, fmtN(q.cifra_clave.valor)))))));
}
function fuentesList(obj, key = "fuentes") { return fList(obj, key, "Fuentes", { title: (s) => s.titulo, body: (s, i, a) => fLink(a, i, "Fuente"), make: () => ({ titulo: "", url: "" }), addLabel: "Añadir fuente" }); }
function serieBlock(o, label = "Gráfico de evolución") {
  return [h("div", { class: "inline" }, fText(o, "unidad", "Unidad")), fBi(o, "titulo", label, { short: true }), fPoints(o, "puntos"), fLink(o, "fuente", "Fuente del gráfico")];
}
function compBlock(o) { return [fBi(o, "titulo", "Título de la comparación", { short: true }), fText(o, "unidad", "Unidad"), fBars(o, "items", "Países"), fLink(o, "fuente", "Fuente de la comparación")]; }
function pProblema(c, id) {
  const q = S.draft.prob?.problemas?.find((x) => x.id === id);
  if (!q) return c.append(h("div", { class: "empty" }, "No encuentro ese problema."));
  crumbs([["Problemas de España", "#/problemas"], [txt(q.titulo)]]);
  c.append(pageHead(txt(q.titulo), null, langToggle()));
  const ck = (q.cifra_clave ||= {});
  c.append(
    sec("Explicación", "textos escritos por ti", () => [
      fBi(q, "titulo", "Título", { short: true }),
      fBi(q, "facil", "Explicado fácil", { rows: 3 }),
      fBi(q, "explicacion", "Explicación", { rows: 8 }),
      fBi(q, "perfil_mas_afectado", "A quién afecta más", { rows: 3 }),
    ], { open: true }),
    sec("Cifra clave", ck.valor != null ? `${fmtN(ck.valor)} ${ck.unidad || ""}` : null, () => [h("div", { class: "inline" }, fNum(ck, "valor", "Valor"), fText(ck, "unidad", "Unidad")), fBi(ck, "texto", "Qué significa", { rows: 2 }), fLink(ck, "fuente", "Fuente")]),
    sec("Gráfico de evolución", null, () => serieBlock(q.serie ||= { puntos: [] })),
    sec("Comparación con la UE", null, () => compBlock(q.comparativa_ue ||= { items: [] })),
    sec("A quién afecta", `${(q.perfiles || []).length} perfiles`, () => [fList(q, "perfiles", "Perfiles", { title: (it) => txt(it.perfil), body: (it) => [fBi(it, "perfil", "Quién", { short: true }), fBi(it, "dato", "El dato", { rows: 2 }), fSelect(it, "intensidad", "Cuánto le afecta", [[1, "Poco"], [2, "Bastante"], [3, "Mucho"]])], make: () => ({ perfil: bi(), dato: bi(), intensidad: 2 }), addLabel: "Añadir perfil" })]),
    sec("Partidos que lo abordan", null, () => [fChecks(q, "partidos_que_lo_abordan", "Partidos", partyOpts())]),
    sec("Fuentes", `${(q.fuentes || []).length}`, () => [fuentesList(q)]),
  );
}

/* ---------- jóvenes ---------- */
function pJovenes(c) {
  crumbs([["Jóvenes Pendientes"]]);
  const j = (S.draft.jov ||= {});
  c.append(pageHead("Jóvenes Pendientes", "La sección para gente joven: problemas, cifras y qué propone cada partido, explicado fácil.", langToggle()));
  const probOpts = (j.problemas || []).map((p) => [p.id, txt(p.titulo)]);
  const measuresOf = (party) => (S.draft.data.find((p) => p.partido === party)?.medidas || []).map((m) => [m.id, `${m.id} · ${txt(m.titulo)}`]);
  c.append(
    sec("Presentación", "texto escrito por ti", () => [fBi(j, "intro", "Introducción", { rows: 3 }), fBi(j, "criterio_valoracion", "Cómo valoramos las medidas", { rows: 4 }), fText(j, "fecha_revision", "Fecha de revisión", { type: "date" })], { open: true }),
    sec("Cifras destacadas", `${(j.cifras || []).length}`, () => [fList(j, "cifras", "Cifras", { title: (it) => `${fmtN(it.valor)} ${it.unidad || ""} · ${txt(it.texto)}`, body: (it) => [h("div", { class: "inline" }, fNum(it, "valor", "Valor"), fText(it, "unidad", "Unidad")), fBi(it, "texto", "Qué es", { rows: 2 }), fBi(it, "comparacion", "Comparación", { rows: 2 }), fLink(it, "fuente", "Fuente")], make: () => ({ valor: null, unidad: "", texto: bi(), comparacion: bi(), fuente: { titulo: "", url: "" } }), addLabel: "Añadir cifra" })]),
    sec("Problemas", `${(j.problemas || []).length}`, () => [fList(j, "problemas", "Problemas", { title: (it) => txt(it.titulo), body: (it) => [
      fText(it, "id", "Identificador", { mono: true, help: "sin espacios; lo usan las medidas" }), fBi(it, "titulo", "Título", { short: true }), fBi(it, "facil", "Explicado fácil", { rows: 3 }), fBi(it, "ejemplo", "Ejemplo", { rows: 4 }),
      sec("Gráfico de evolución", null, () => serieBlock(it.serie ||= { puntos: [] })), sec("Comparación con la UE", null, () => compBlock(it.comparativa_ue ||= { items: [] })), fuentesList(it),
    ], make: () => ({ id: "problema-" + Math.random().toString(36).slice(2, 6), titulo: bi(), facil: bi(), ejemplo: bi(), serie: { titulo: bi(), unidad: "", puntos: [] }, comparativa_ue: { titulo: bi(), unidad: "", items: [] }, fuentes: [] }), addLabel: "Añadir problema" })]),
    sec("Medidas para jóvenes", `${(j.medidas || []).length}`, () => [fList(j, "medidas", "Medidas", { title: (it) => `${it.partido || "?"} · ${txt(it.titulo)}`, body: (it) => {
      const linkSel = h("div");
      const drawLink = () => linkSel.replaceChildren(fSelect(it, "medida_id", "Medida de la ficha del partido", measuresOf(it.partido), { empty: "Sin enlazar", on: (v) => { const m = S.draft.data.flatMap((p) => p.medidas).find((x) => x.id === v); if (m) { it.credibilidad = credTotal(m); credOut.textContent = "Credibilidad copiada de la medida: " + it.credibilidad; } } }));
      const credOut = h("div", { class: "help muted", style: "font-size:12px" }, it.medida_id ? `Credibilidad: ${it.credibilidad ?? "—"}` : "");
      drawLink();
      return [h("div", { class: "inline" }, fSelect(it, "partido", "Partido", partyOpts(), { on: drawLink }), fSelect(it, "problema", "Problema", probOpts), fSelect(it, "valoracion", "Valoración", VALOR_JOV)),
        linkSel, credOut,
        fBi(it, "titulo", "Título", { short: true }), fBi(it, "facil", "Explicado fácil", { rows: 2 }), fBi(it, "a_quien", "A quién le sirve", { rows: 3 }), fBi(it, "pega", "La pega", { rows: 2 }), fLink(it, "fuente", "Fuente")];
    }, make: () => ({ partido: "PP", titulo: bi(), facil: bi(), a_quien: bi(), pega: bi(), valoracion: "dudoso", problema: probOpts[0]?.[0] || "", medida_id: null, credibilidad: null, fuente: { titulo: "", url: "" } }), addLabel: "Añadir medida" })]),
    sec("Glosario", `${(j.glosario || []).length} palabras`, () => [fList(j, "glosario", "Palabras", { title: (it) => txt(it.palabra), body: (it) => [fBi(it, "palabra", "Palabra", { short: true }), fBi(it, "significa", "Qué significa", { rows: 2 })], make: () => ({ palabra: bi(), significa: bi() }), addLabel: "Añadir palabra" })]),
  );
}

/* ---------- textos ---------- */
function pTextos(c) {
  crumbs([["Textos de la web"]]);
  const t = (S.draft.textos ||= {});
  c.append(pageHead("Textos de la web", "Títulos y frases fijas de la web. Si dejas uno vacío, se usa el texto original.", langToggle()));
  for (const [g, fields] of TEXTOS) c.append(sec(g, null, () => fields.map(([k, label, short]) => fBi(t, k, label, { short, rows: 3 })), { open: true }));
}

/* ---------- fotos ---------- */
const IMG_USO = {
  hero: "Portada · foto grande de arriba (también al compartir en redes)",
  jovenes_portada: "Jóvenes Pendientes · foto de cabecera",
  macro: "Cabecera de Análisis comparado y de Problemas de España. También sale en cualquier tema sin foto propia",
  congreso: "Cabecera de la página de un partido que no tenga foto propia",
  p_pp: "Cabecera de la página de PP",
  p_psoe: "Cabecera de la página de PSOE",
  p_vox: "Cabecera de la página de Vox",
  p_sumar: "Cabecera de la página de Frente Amplio",
  p_podemos: "Cabecera de la página de Podemos",
  p_erc: "Cabecera de la página de ERC",
  p_junts: "Cabecera de la página de Junts",
  p_pnv: "Cabecera de la página de PNV",
  p_bildu: "Cabecera de la página de EH Bildu",
  p_bng: "Cabecera de la página de BNG",
  p_cc: "Cabecera de la página de CC",
  p_d21: "Cabecera de la página de Democracia 21",
  gasto_deuda: "Cabecera del tema Gasto y deuda y de Metodología",
  financiacion_autonomica: "Cabecera del tema Financiación autonómica y de Noticias",
  fiscalidad: "Cabecera del tema Fiscalidad",
  empleo: "Cabecera del tema Empleo y salarios",
  pensiones: "Cabecera del tema Pensiones",
  vivienda: "Cabecera del tema Vivienda",
  energia: "Cabecera del tema Energía",
  empresas: "Cabecera del tema Empresas y autónomos",
  sectores: "Cabecera del tema Sectores productivos",
  coste_vida: "Cabecera del tema Coste de vida",
};
const IMG_ORDER = Object.keys(IMG_USO);
const kb = (n) => (n > 1048576 ? (n / 1048576).toFixed(1).replace(".", ",") + " MB" : Math.round(n / 1024) + " KB");

async function prepImage(file, { maxW = 2000, bw = true, q = 0.82 } = {}) {
  let bmp;
  try { bmp = await createImageBitmap(file, { imageOrientation: "from-image" }); }
  catch { throw new Error("No se puede leer este archivo. Prueba con una foto JPG o PNG."); }
  const sc = Math.min(1, maxW / bmp.width);
  const w = Math.round(bmp.width * sc), hh = Math.round(bmp.height * sc);
  const cv = document.createElement("canvas"); cv.width = w; cv.height = hh;
  const cx = cv.getContext("2d");
  cx.fillStyle = "#fff"; cx.fillRect(0, 0, w, hh);
  cx.drawImage(bmp, 0, 0, w, hh);
  if (bw) {
    const d = cx.getImageData(0, 0, w, hh), a = d.data;
    for (let k = 0; k < a.length; k += 4) { const y = 0.2126 * a[k] + 0.7152 * a[k + 1] + 0.0722 * a[k + 2]; a[k] = a[k + 1] = a[k + 2] = y; }
    cx.putImageData(d, 0, 0);
  }
  const blob = await new Promise((res) => cv.toBlob(res, "image/jpeg", q));
  return { blob, w, h: hh, src: cv.toDataURL("image/jpeg", 0.6), ow: bmp.width, oh: bmp.height };
}
async function sendImage(nombre, blob, w, hh) {
  let r;
  try { r = await fetch(`/api/imagen?nombre=${encodeURIComponent(nombre)}&w=${w}&h=${hh}`, { method: "POST", headers: { "x-lcp": "1", "content-type": "application/octet-stream" }, body: blob, credentials: "same-origin" }); }
  catch { throw new Error("No hay conexión. Revisa internet y vuelve a intentarlo."); }
  const j = await r.json().catch(() => null);
  if (r.status === 401) { showLogin(true); throw new Error("La sesión ha caducado"); }
  if (!r.ok || !j?.ok) throw new Error(j?.error || `Error ${r.status}`);
  return j;
}

function pImagenes(c) {
  crumbs([["Fotos"]]);
  const cr = (S.draft.credits ||= {});
  const list = h("div", { class: "imgs" }, h("div", { class: "empty" }, "Cargando fotos…"));
  c.append(pageHead("Fotos", "Cambia las fotos de las cabeceras de la web. La foto nueva sale en la web en unos minutos, sin pulsar Publicar. Los créditos (autor y licencia) sí van al borrador y se publican con el resto."),
    callout("", "Consejo: usa fotos horizontales de al menos 1.600 píxeles de ancho. El panel las reduce y las pasa a blanco y negro, como el resto de la web. Las cabeceras se recortan por arriba y por abajo, así que deja lo importante en el centro."),
    list);
  let info = {};
  const paint = () => {
    const names = IMG_ORDER;
    list.replaceChildren(...names.map((n) => imgCard(n, info[n], cr, reload)));
  };
  const reload = async () => {
    try { const j = await api("/api/imagen"); info = Object.fromEntries(j.imagenes.map((x) => [x.nombre, x])); }
    catch (e) { if (e.status !== 401) toast("No se ha podido cargar la lista de fotos: " + e.message, true); }
    if (c.isConnected) paint();
  };
  reload();
}

function imgCard(n, meta, cr, reload) {
  const v = meta?.updated ? "?v=" + encodeURIComponent(meta.updated) : "";
  const credit = () => (cr[n] ||= { titulo: "", autor: "", licencia: "", licencia_url: "", fuente: "", proveedor: "" });
  const c0 = cr[n] || {};
  const fileIn = h("input", { type: "file", accept: "image/jpeg,image/png,image/webp", hidden: true, onchange: (e) => { const fl = e.target.files[0]; e.target.value = ""; if (fl) uploadFlow(n, fl, meta, reload); } });
  const credBody = () => {
    const o = credit();
    const fx = (k, label, ph, mono) => f(label, null, h("input", { type: k.includes("url") || k === "fuente" ? "url" : "text", value: o[k] || "", placeholder: ph || "", class: mono ? "mono" : null, oninput: (e) => { credit()[k] = e.target.value.trim(); changed(); } }));
    return [h("div", { class: "inline" }, fx("titulo", "Título de la foto"), fx("autor", "Autor")),
      h("div", { class: "inline" }, fx("licencia", "Licencia", "BY-SA 4.0"), fx("licencia_url", "Enlace de la licencia", "https://creativecommons.org/…", true)),
      h("div", { class: "inline" }, fx("fuente", "Página original de la foto", "https://commons.wikimedia.org/…", true), fx("proveedor", "Banco de fotos", "wikimedia"))];
  };
  return h("div", { class: "card imgc" },
    h("div", { class: "imgc-pic" }, meta ? h("img", { src: `/img/${n}.jpg${v}`, alt: "", loading: "lazy" }) : h("span", null, "Sin foto")),
    h("div", { class: "imgc-b" },
      h("div", { class: "imgc-t" }, h("b", { class: "mono" }, n + ".jpg"), meta && h("span", { class: "hint" }, [meta.w && meta.h ? `${meta.w}×${meta.h}` : "", meta.size ? kb(meta.size) : "", meta.updated && !meta.original ? "cambiada el " + new Date(meta.updated).toLocaleString("es-ES", { dateStyle: "short", timeStyle: "short" }) : ""].filter(Boolean).join(" · "))),
      h("p", { class: "imgc-u" }, IMG_USO[n] || "Foto sin uso fijo en la plantilla"),
      h("p", { class: "imgc-c" }, c0.autor ? `${c0.titulo || "Foto"} · ${c0.autor}${c0.licencia ? " · " + c0.licencia : ""}` : "Sin créditos"),
      h("div", { class: "acts" },
        fileIn,
        btn("Cambiar foto", () => fileIn.click(), "pri sm", "upload"),
        meta?.deshacer && btn("Volver a la anterior", () => confirmDo("Volver a la foto anterior", `La web volverá a mostrar la foto que había antes en ${n}.jpg.`, "Volver a la anterior", async () => {
          try { await api(`/api/imagen?nombre=${n}&deshacer=1`, { method: "POST" }); toast("Foto recuperada. Se verá en la web en unos minutos."); reload(); }
          catch (e) { if (e.status !== 401) toast("No se ha podido recuperar: " + e.message, true); }
        }, false), "ghost sm", "undo")),
      sec("Créditos", "autor, licencia y enlace", credBody)));
}

async function uploadFlow(n, file, meta, reload) {
  if (!/^image\//.test(file.type)) return toast("Ese archivo no es una foto.", true);
  if (file.size > 30 * 1048576) return toast("La foto pesa demasiado. Elige una de menos de 30 MB.", true);
  const opt = { bw: true, maxW: n === "hero" ? 2400 : 2000 };
  let cur = null;
  const prevBox = h("div", { class: "imgc-cmp" }, h("div", { class: "empty" }, "Preparando la foto…"));
  const note = h("p", { class: "hint", style: "margin:8px 0 0" });
  const draw = async () => {
    try {
      cur = await prepImage(file, opt);
      prevBox.replaceChildren(
        h("figure", null, meta ? h("img", { src: `/img/${n}.jpg?v=${encodeURIComponent(meta.updated || "")}`, alt: "Foto actual" }) : h("div", { class: "empty" }, "Sin foto"), h("figcaption", null, "Ahora")),
        h("figure", null, h("img", { src: cur.src, alt: "Foto nueva" }), h("figcaption", null, "Nueva")));
      const warn = [];
      if (cur.ow < 1200) warn.push("Es pequeña y puede verse borrosa en pantallas grandes.");
      if (cur.oh > cur.ow) warn.push("Es vertical. En las cabeceras se verá solo la franja central.");
      note.textContent = `Se subirá a ${cur.w}×${cur.h} píxeles, ${kb(cur.blob.size)}. ` + warn.join(" ");
      note.classList.toggle("warn", warn.length > 0);
    } catch (e) { prevBox.replaceChildren(callout("neg", e.message)); cur = null; }
  };
  const bw = h("input", { type: "checkbox", checked: true, onchange: (e) => { opt.bw = e.target.checked; draw(); } });
  const m = modal({
    title: "Cambiar " + n + ".jpg", wide: true,
    body: [h("p", { style: "margin:0 0 10px" }, IMG_USO[n] || ""), prevBox, note,
      h("label", { class: "check", style: "margin-top:12px" }, bw, " Pasar a blanco y negro, como el resto de fotos de la web"),
      callout("", "La foto se cambia en la web nada más subirla, sin pasar por Publicar. Si te arrepientes, tendrás el botón «Volver a la anterior». Recuerda poner el autor y la licencia en Créditos.")],
    actions: [(cl) => btn("Cancelar", cl, "ghost"), (cl) => btn("Subir foto", async (e) => {
      if (!cur) return;
      const b = e.currentTarget; b.disabled = true; b.textContent = "Subiendo…";
      try { await sendImage(n, cur.blob, cur.w, cur.h); cl(); toast("Foto cambiada. Se verá en la web en unos minutos."); reload(); }
      catch (err) { b.disabled = false; b.textContent = "Subir foto"; toast("No se ha podido subir: " + err.message, true); }
    }, "pri", "upload")],
  });
  draw();
  return m;
}

/* ---------- datos base ---------- */
function pDatos(c) {
  crumbs([["Datos base"]]);
  const b = (S.draft.base ||= {});
  const groups = Object.keys(b).filter((k) => Array.isArray(b[k]));
  let g = sessionStorage.getItem("lcp-base") || groups[0];
  if (!groups.includes(g)) g = groups[0];
  c.append(pageHead("Datos base", "Las cifras oficiales en las que se apoyan los cálculos: PIB, deuda, gasto, recaudación… Cambia el valor y la fuente cuando salga un dato nuevo."));
  c.append(h("div", { class: "card", style: "margin-bottom:14px" }, h("div", { class: "card-b inline" }, fText(b, "fecha", "Fecha de corte de los datos", { type: "date" }))));
  const tabs = h("div", { class: "tabs", role: "tablist" });
  const q = h("input", { type: "search", placeholder: "Buscar dato…", "aria-label": "Buscar dato" });
  const box = h("div");
  const draw = () => {
    tabs.querySelectorAll("button").forEach((x) => x.setAttribute("aria-selected", String(x.dataset.g === g)));
    const rows = b[g] || [];
    const s = q.value.trim().toLowerCase();
    const inp = (r, k, o = {}) => h("input", { type: "text", value: r[k] ?? "", class: o.mono ? "mono" : null, inputmode: o.num ? "decimal" : null, style: o.num ? "text-align:right;min-width:90px" : null, "aria-label": k, oninput: (e) => {
      if (o.num) { const n = parseNum(e.target.value); if (n == null || isNaN(n)) { e.target.setAttribute("aria-invalid", "true"); return; } e.target.removeAttribute("aria-invalid"); r[k] = n; }
      else if (o.int) r[k] = /^\d+$/.test(e.target.value) ? Number(e.target.value) : e.target.value;
      else r[k] = e.target.value;
      changed();
    } });
    box.replaceChildren(h("div", { class: "card" }, h("div", { class: "tw" }, h("table", { class: "t" },
      h("thead", null, h("tr", null, h("th", null, "Dato"), h("th", { class: "n" }, "Valor"), h("th", null, "Unidad"), h("th", null, "Año"), h("th", null, "Fuente"), h("th", null, "Verificación"), h("th"))),
      h("tbody", null, rows.filter((r) => !s || (r.clave + " " + r.fuente + " " + (r.nota || "")).toLowerCase().includes(s)).map((r) => h("tr", null,
        h("td", { style: "min-width:200px" }, h("div", { class: "mono", style: "font-size:12.5px" }, r.clave), r.nota && h("div", { class: "muted", style: "font-size:11.5px" }, r.nota)),
        h("td", { class: "n" }, inp(r, "valor", { num: true, mono: true })),
        h("td", { style: "width:90px" }, inp(r, "unidad")),
        h("td", { style: "width:80px" }, inp(r, "año", { int: true, mono: true })),
        h("td", { style: "min-width:220px" }, inp(r, "fuente")),
        h("td", null, h("select", { onchange: (e) => { r.verificacion = e.target.value; changed(); }, style: "border:1px solid transparent;background:none" }, ["oficial", "prensa"].map((v) => h("option", { value: v, selected: r.verificacion === v }, v)))),
        h("td", { class: "n" }, h("span", { style: "display:inline-flex" }, /^https?:/.test(r.url || "") && h("a", { class: "icon-btn", href: r.url, target: "_blank", rel: "noopener", title: "Abrir fuente" }, ic("ext")), iconBtn("more", "Más detalles", () => rowModal(r, rows, draw)))))))))),
      h("div", { style: "margin-top:10px" }, btn("Añadir dato", () => { const r = { clave: "nuevo_dato", valor: 0, unidad: "", año: new Date().getFullYear(), fuente: "", url: "", verificacion: "oficial", nota: "" }; rows.push(r); changed(); draw(); rowModal(r, rows, draw); }, "sm", "plus")));
  };
  groups.forEach((k) => tabs.append(h("button", { type: "button", role: "tab", "data-g": k, onclick: () => { g = k; sessionStorage.setItem("lcp-base", k); draw(); } }, BASE_G[k] || k)));
  q.addEventListener("input", draw);
  c.append(tabs, h("div", { class: "toolbar" }, h("div", { class: "search" }, ic("search"), q)), box);
  draw();
  c.append(sec("Notas sobre los datos", null, () => [f("Notas", null, h("textarea", { rows: 3, value: typeof b.notas === "string" ? b.notas : JSON.stringify(b.notas), oninput: (e) => { b.notas = e.target.value; grow(e.target); changed(); } }))]));
}
function rowModal(r, rows, redraw) {
  modal({ title: r.clave || "Dato", body: [
    fText(r, "clave", "Nombre interno", { mono: true, help: "los cálculos lo buscan por este nombre: no lo cambies si ya existe" }),
    fText(r, "url", "Enlace a la fuente", { type: "url", mono: true }),
    fText(r, "nota", "Nota"),
  ], actions: [(cl) => btn("Borrar dato", () => { cl(); confirmDo("¿Borrar este dato?", "Si algún cálculo lo usa, dejará de encontrarlo.", "Borrar", () => { rows.splice(rows.indexOf(r), 1); changed(); redraw(); }); }, "danger", "trash"), (cl) => btn("Hecho", () => { cl(); redraw(); }, "pri")] });
}

/* ---------- visitas ---------- */
function pageLabel(p) {
  const L = { portada: "Portada", informe: "Informe por partidos", problemas: "Los problemas de España", jovenes: "Jóvenes Pendientes", noticias: "Noticias", metodo: "Metodología" };
  if (L[p]) return L[p];
  if (BYSLUG[p]) return "Partido · " + BYSLUG[p];
  if (p?.startsWith("tema-")) return "Tema · " + (TEMAS[p.slice(5).replace(/-/g, "_")] || p.slice(5));
  return p || "Portada";
}
function pVisitas(c) {
  crumbs([["Visitas"]]);
  let dias = LS.get("lcp-dias", 30);
  const seg = h("div", { class: "seg" }, [7, 30, 90].map((d) => h("button", { type: "button", "aria-pressed": String(d === dias), onclick: (e) => { dias = d; LS.set("lcp-dias", d); seg.querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", String(b === e.currentTarget))); go(); } }, `${d} días`)));
  c.append(pageHead("Visitas", "Se cuentan sin cookies y sin guardar datos personales: no hace falta aviso de cookies. Los robots no cuentan.", seg));
  const box = h("div", null, h("div", { class: "loading" }, h("span", { class: "spin" }), "Cargando visitas…"));
  c.append(box);
  const go = async () => {
    let v;
    try { v = await api("/api/visitas?dias=" + dias); } catch (e) { box.replaceChildren(callout("neg", "No se han podido cargar las visitas: " + e.message)); return; }
    const tot = v.dias.reduce((a, d) => a + d.vistas, 0), vis = v.dias.reduce((a, d) => a + d.visitantes, 0);
    const hoy = v.dias[v.dias.length - 1] || { vistas: 0, visitantes: 0 };
    const bars = (obj, label, fmt = (k) => k) => {
      const e = Object.entries(obj || {}).sort((a, b) => b[1] - a[1]).slice(0, 10);
      const max = e[0]?.[1] || 1;
      return h("div", { class: "card" }, h("div", { class: "card-h" }, h("h3", null, label)), h("div", { class: "card-b" }, e.length ? h("div", { class: "bars" }, e.map(([k, n]) => h("div", { class: "bar-row" }, h("span", { class: "lab", title: fmt(k) }, fmt(k)), h("span", { class: "tr" }, h("i", { style: `width:${Math.max(2, (n / max) * 100)}%` })), h("span", { class: "n" }, fmtN(n))))) : h("div", { class: "muted" }, "Sin datos todavía.")));
    };
    const PAIS = (k) => { try { return new Intl.DisplayNames(["es"], { type: "region" }).of(k) || k; } catch { return k; } };
    box.replaceChildren(
      h("div", { class: "grid g4", style: "margin-bottom:16px" },
        h("div", { class: "card kpi" }, h("div", { class: "l" }, "Páginas vistas"), h("div", { class: "v" }, fmtN(tot)), h("div", { class: "s" }, `últimos ${dias} días`)),
        h("div", { class: "card kpi" }, h("div", { class: "l" }, "Visitantes"), h("div", { class: "v" }, fmtN(vis)), h("div", { class: "s" }, "suma de visitantes distintos cada día")),
        h("div", { class: "card kpi" }, h("div", { class: "l" }, "Media diaria"), h("div", { class: "v" }, fmtN(Math.round((tot / dias) * 10) / 10)), h("div", { class: "s" }, "páginas vistas")),
        h("div", { class: "card kpi" }, h("div", { class: "l" }, "Hoy"), h("div", { class: "v" }, fmtN(hoy.vistas)), h("div", { class: "s" }, `${fmtN(hoy.visitantes)} visitantes`))),
      h("div", { class: "card", style: "margin-bottom:16px" }, h("div", { class: "card-h" }, h("h3", null, "Evolución"), h("span", { class: "muted", style: "font-size:12px" }, "barras: páginas vistas · línea: visitantes")), h("div", { class: "card-b chart" }, chartSvg(v.dias))),
      h("div", { class: "grid g2" }, bars(v.paginas, "Páginas más vistas", pageLabel), bars(v.origenes, "De dónde llegan", (k) => (k === "(directo)" || !k ? "Directo o desconocido" : k)), bars(v.paises, "Países", PAIS), h("div", { class: "grid" }, bars(v.dispositivos, "Dispositivos", (k) => ({ movil: "Móvil", ordenador: "Ordenador", tablet: "Tableta" })[k] || k), bars(v.idiomas, "Idioma de la web", (k) => ({ es: "Español", en: "Inglés" })[k] || k))));
  };
  go();
}
function chartSvg(dias) {
  const W = 900, H = 220, pl = 36, pr = 8, pt = 10, pb = 26;
  const max = Math.max(4, ...dias.map((d) => d.vistas));
  const step = (W - pl - pr) / Math.max(1, dias.length);
  const y = (v) => pt + (H - pt - pb) * (1 - v / max);
  const NS = "http://www.w3.org/2000/svg";
  const el = (t, a, text) => { const e = document.createElementNS(NS, t); for (const [k, v] of Object.entries(a)) e.setAttribute(k, v); if (text != null) e.textContent = text; return e; };
  const s = el("svg", { viewBox: `0 0 ${W} ${H}`, role: "img", "aria-label": "Gráfico de visitas por día" });
  for (const f of [0, 0.5, 1]) { const v = Math.round(max * f); s.append(el("line", { x1: pl, x2: W - pr, y1: y(v), y2: y(v), stroke: "var(--line)" }), el("text", { x: pl - 6, y: y(v) + 3, "text-anchor": "end" }, v)); }
  dias.forEach((d, i) => {
    const x = pl + i * step;
    const r = el("rect", { x: x + step * 0.15, y: y(d.vistas), width: Math.max(1, step * 0.7), height: Math.max(0, H - pb - y(d.vistas)), rx: 2, fill: "var(--accent)", opacity: 0.35 });
    r.append(el("title", {}, `${d.d}: ${d.vistas} páginas vistas, ${d.visitantes} visitantes`));
    s.append(r);
    const every = Math.ceil(dias.length / 8);
    if ((i % every === 0 && dias.length - 1 - i >= every / 2) || i === dias.length - 1) s.append(el("text", { x: x + step / 2, y: H - 8, "text-anchor": "middle" }, d.d.slice(8, 10) + "/" + d.d.slice(5, 7)));
  });
  s.append(el("polyline", { points: dias.map((d, i) => `${pl + i * step + step / 2},${y(d.visitantes)}`).join(" "), fill: "none", stroke: "var(--accent)", "stroke-width": 2, "stroke-linejoin": "round" }));
  return s;
}

/* ---------- historial ---------- */
function pHistorial(c) {
  crumbs([["Historial"]]);
  c.append(pageHead("Historial", "Las últimas 40 versiones publicadas, tuyas y de la actualización automática. Puedes ver qué cambió en cada una y volver a cualquiera."));
  const box = h("div", { class: "card list" }, h("div", { class: "loading", style: "min-height:160px" }, h("span", { class: "spin" })));
  c.append(box);
  api("/api/historial").then(({ versiones }) => {
    box.replaceChildren(...versiones.map((v, i) => h("div", { class: "row" },
      h("div", null,
        h("div", { class: "t" }, v.nota || (v.autor === "panel" ? "Cambios desde el panel" : "Actualización automática diaria")),
        h("div", { class: "d" }, fmtDate(v.published_at), v.conflictos ? ` · ${v.conflictos} cambios combinados con otra versión` : "")),
      h("div", { class: "r" },
        i === 0 ? pill("En la web", "pos") : null,
        pill(v.autor === "panel" ? "Tú" : v.autor === "automatico" ? "Automática" : v.autor, v.autor === "panel" ? "acc" : ""),
        btn("Qué cambió", () => showVersionDiff(v, versiones[i + 1]), "sm ghost"),
        i > 0 && btn("Volver a esta", () => restore(v), "sm", "undo")))), versiones.length ? "" : h("div", { class: "empty" }, "Todavía no hay versiones."));
  }).catch((e) => box.replaceChildren(callout("neg", e.message)));
}
async function showVersionDiff(v, prev) {
  const m = modal({ title: "Qué cambió · " + fmtDate(v.published_at), body: h("div", { class: "loading", style: "min-height:120px" }, h("span", { class: "spin" })), wide: true });
  try {
    if (!prev) { m.el.querySelector(".modal-b").replaceChildren(h("p", null, "Es la versión más antigua que se conserva, así que no hay con qué compararla.")); return; }
    const [a, b] = await Promise.all([api("/api/historial?v=" + encodeURIComponent(prev.version)), api("/api/historial?v=" + encodeURIComponent(v.version))]);
    const ch = diff(pick(a.content), pick(b.content));
    m.el.querySelector(".modal-b").replaceChildren(ch.length ? changesList(ch) : h("p", null, "No hubo cambios de contenido (solo se volvió a publicar)."));
  } catch (e) { m.el.querySelector(".modal-b").replaceChildren(callout("neg", e.message)); }
}
function restore(v) {
  confirmDo("¿Volver a esta versión?", `La web volverá a mostrar el contenido publicado el ${fmtDate(v.published_at)}. Se guarda como una publicación nueva, así que podrás deshacerlo igual.${S.nChanges ? " Tus cambios sin publicar se conservan como borrador." : ""}`, "Volver a esta versión", async () => {
    const t = progressModal("Restaurando la versión…");
    try {
      const r = await api("/api/publicar", { method: "POST", body: { restaurar: v.version } });
      await waitDeploy(r.deploy_id, t);
      await reloadState();
      t.close(); toast("Listo. La web muestra de nuevo esa versión."); render();
    } catch (e) { t.close(); toast("No se ha podido restaurar: " + e.message, true); }
  }, false);
}

/* ---------- ajustes ---------- */
function pAjustes(c) {
  crumbs([["Ajustes"]]);
  c.append(pageHead("Ajustes"));
  const pw = { actual: "", nueva: "", rep: "" };
  const msg = h("div", { style: "font-size:13px;min-height:18px" });
  const form = h("form", { class: "card-b", style: "display:grid;gap:14px;max-width:420px", onsubmit: async (e) => {
    e.preventDefault();
    msg.style.color = "var(--neg)";
    if (pw.nueva.length < 10) return (msg.textContent = "La nueva contraseña debe tener al menos 10 caracteres.");
    if (pw.nueva !== pw.rep) return (msg.textContent = "Las dos contraseñas nuevas no coinciden.");
    try { await api("/api/auth?a=password", { method: "POST", body: { actual: pw.actual, nueva: pw.nueva } }); form.reset(); msg.style.color = "var(--pos)"; msg.textContent = "Contraseña cambiada. Se ha cerrado la sesión en los demás dispositivos."; }
    catch (err) { msg.textContent = err.message; }
  } },
    f("Contraseña actual", null, h("input", { type: "password", autocomplete: "current-password", required: true, oninput: (e) => (pw.actual = e.target.value) })),
    f("Nueva contraseña", "mínimo 10 caracteres; mejor tres o cuatro palabras", h("input", { type: "password", autocomplete: "new-password", required: true, minlength: 10, oninput: (e) => (pw.nueva = e.target.value) })),
    f("Repite la nueva contraseña", null, h("input", { type: "password", autocomplete: "new-password", required: true, oninput: (e) => (pw.rep = e.target.value) })),
    msg, h("div", null, h("button", { type: "submit", class: "btn pri" }, "Cambiar contraseña")));
  c.append(h("div", { class: "grid g2" },
    h("div", { class: "card" }, h("div", { class: "card-h" }, h("h2", null, "Contraseña")), form),
    h("div", { class: "grid", style: "align-content:start" },
      h("div", { class: "card" }, h("div", { class: "card-h" }, h("h2", null, "Copia de seguridad")), h("div", { class: "card-b", style: "display:grid;gap:10px" },
        h("p", { class: "muted", style: "margin:0" }, "Descarga todo el contenido publicado en un archivo. Además, el historial guarda las últimas 40 versiones."),
        h("div", null, btn("Descargar copia", () => {
          const a = h("a", { href: URL.createObjectURL(new Blob([JSON.stringify(S.pub, null, 1)], { type: "application/json" })), download: `cuenta-pendiente-${today()}.json` });
          document.body.append(a); a.click(); a.remove();
        }, "", "down")))),
      h("div", { class: "card" }, h("div", { class: "card-h" }, h("h2", null, "Sesión")), h("div", { class: "card-b", style: "display:grid;gap:10px" },
        h("p", { class: "muted", style: "margin:0" }, "La sesión dura 7 días en este navegador. Si usas un ordenador que no es tuyo, ciérrala al terminar."),
        h("div", null, btn("Cerrar sesión", logout, "", "logout")))))));
}

/* ================= acciones globales ================= */
function progressModal(text) {
  const t = h("span", null, text);
  const m = modal({ title: "Un momento", body: h("div", { class: "loading", style: "min-height:110px" }, h("span", { class: "spin" }), t), actions: [] });
  return { close: m.close, set: (s) => (t.textContent = s) };
}
async function waitDeploy(id, prog) {
  if (!id) return;
  for (let i = 0; i < 60; i++) {
    const r = await api("/api/publicar?deploy=" + id).catch(() => ({ state: "?" }));
    if (r.state === "ready") return;
    if (r.state === "error") throw new Error(r.error || "Netlify no ha podido publicar");
    prog?.set(i < 4 ? "Subiendo la nueva versión…" : "Netlify la está poniendo en marcha…");
    await new Promise((res) => setTimeout(res, 1500));
  }
}
async function reloadState() {
  const keep = S.pending ? S.draft : null;
  await load();
  if (keep) { S.draft = keep; changed(); }
  navCounts(); status();
}
async function openPublish() {
  await flush();
  const ch = diff(pick(S.pub), S.draft);
  if (!ch.length) return toast("No hay cambios que publicar.");
  const nota = { v: "" };
  const merged = S.baseVersion && S.pub && S.baseVersion !== S.pub.version;
  const m = modal({ title: `Publicar ${ch.length === 1 ? "1 cambio" : ch.length + " cambios"}`, wide: true, body: [
    h("p", { style: "margin:0", class: "muted" }, "Esto es lo que cambiará en la web. Tarda unos segundos."),
    changesList(ch),
    merged && callout("warn", "La web se ha actualizado desde que empezaste a editar (seguramente la actualización automática). Se combinarán los dos cambios; si los dos tocan lo mismo, se queda lo tuyo."),
    f("Nota para el historial", "opcional", h("input", { type: "text", maxlength: 300, placeholder: "Ej.: corrijo la cifra de vivienda del PSOE", oninput: (e) => (nota.v = e.target.value) })),
    h("div", { id: "pub-err" }),
  ], actions: [(c) => btn("Cancelar", c, "ghost"), (c) => btn("Publicar ahora", () => doPublish(c, nota.v, m), "pri", "upload")] });
}
async function doPublish(close, nota, m) {
  const b = m.el.querySelector(".modal-f .btn.pri");
  b.disabled = true; b.replaceChildren(h("span", { class: "spin", style: "width:14px;height:14px;border-color:rgba(255,255,255,.4);border-top-color:#fff" }), "Publicando…");
  try {
    await flush();
    const r = await api("/api/publicar", { method: "POST", body: { usar_borrador: true, nota } });
    b.lastChild.textContent = "Poniéndolo en la web…";
    await waitDeploy(r.deploy_id, { set: (s) => (b.lastChild.textContent = s) });
    await reloadState();
    close();
    toast(r.conflictos?.length ? `Publicado. Se combinaron ${r.conflictos.length} cambios con la actualización automática; se ha quedado lo tuyo.` : "Publicado. Ya está en la web.");
    render();
  } catch (e) {
    b.disabled = false; b.replaceChildren(ic("upload"), "Volver a intentar");
    const box = m.el.querySelector("#pub-err");
    box.replaceChildren(callout("neg", h("b", null, e.message), e.data?.errores && h("ul", { style: "margin:6px 0 0;padding-left:18px" }, e.data.errores.map((x) => h("li", null, x)))));
    box.scrollIntoView({ block: "nearest" });
  }
}
async function preview() {
  const w = window.open("about:blank", "_blank");
  await flush();
  const url = S.nChanges ? "/api/pagina?borrador=1" : "/";
  if (w) w.location.href = url; else location.href = url;
}
function discard() {
  confirmDo("¿Descartar los cambios?", "Se perderán todos los cambios que no has publicado y el panel volverá a mostrar lo que hay en la web. No se puede deshacer.", "Descartar", async () => {
    clearTimeout(S.timer); S.pending = false;
    try { await S.chain; await api("/api/contenido?borrador=1", { method: "DELETE" }); await reloadState(); render(); toast("Cambios descartados."); }
    catch (e) { toast(e.message, true); }
  });
}
async function logout() {
  if (S.pending) await flush();
  try { await api("/api/auth?a=logout", { method: "POST" }); } catch {}
  S.draft = null; showLogin(false);
}

/* ================= acceso ================= */
function showLogin(expired) {
  if ($(".login")) return;
  const err = h("div", { class: "err", role: "alert" }, expired ? "La sesión ha caducado. Vuelve a entrar; tus cambios siguen aquí." : "");
  const inp = h("input", { type: "password", id: "pw", autocomplete: "current-password", required: true });
  const b = h("button", { type: "submit", class: "btn pri" }, "Entrar");
  const view = h("div", { class: "login" }, h("form", { class: "login-card", onsubmit: async (e) => {
    e.preventDefault(); b.disabled = true; err.textContent = "";
    try {
      await api("/api/auth?a=login", { method: "POST", body: { password: inp.value } });
      view.remove();
      if (expired && S.draft) { $("#app").hidden = false; if (S.pending) save(); else status(); }
      else await boot();
    } catch (x) { err.textContent = x.message; b.disabled = false; inp.select(); }
  } },
    h("div", { class: "logo" }, "La Cuenta ", h("em", null, "Pendiente")),
    h("p", null, "Panel de edición"),
    h("label", { for: "pw" }, "Contraseña"), inp, b, err,
    h("small", null, "Si la olvidas, pide que te la restablezcan desde Netlify.")));
  if (!expired) $("#app").replaceChildren();
  else $("#app").hidden = true;
  document.body.append(view);
  inp.focus();
}
async function boot() {
  $("#app").hidden = false;
  $("#app").replaceChildren(h("div", { class: "loading" }, h("span", { class: "spin" }), "Cargando el contenido…"));
  try { await load(); }
  catch (e) { if (e.status === 401) return; $("#app").replaceChildren(h("div", { class: "loading" }, callout("neg", "No se ha podido cargar el panel: " + e.message), btn("Reintentar", boot))); return; }
  shell();
  render();
}


/* ================= Gobierno y promesas (web posterior al 29-N) ================= */
const G_IND = [["paro", "Tasa de paro"], ["paro_juvenil", "Paro de los menores de 25 años"], ["ipc", "Inflación (IPC general)"], ["ipc_alimentos", "Precio de los alimentos"], ["precio_vivienda", "Precio de la vivienda"], ["alquiler", "Precio del alquiler"], ["compraventas", "Compraventas de viviendas"], ["hipotecas", "Hipotecas sobre viviendas"], ["viviendas_turisticas", "Viviendas turísticas"], ["nacimientos", "Nacimientos en lo que va de año"], ["pobreza", "Riesgo de pobreza o exclusión (AROPE)"], ["renta_hogar", "Renta neta media por hogar"], ["pib_pc", "PIB por habitante"], ["empresas", "Empresas activas"], ["jovenes_pct", "Peso de la población de 16 a 34 años"], ["mayores_pct", "Peso de la población de 65 y más años"], ["natalidad", "Nacimientos por cada 1.000 adultos (últimos 12 meses)"], ["compraventas_pc", "Compraventas de viviendas por cada 1.000 adultos"], ["hipotecas_pc", "Hipotecas sobre viviendas por cada 1.000 adultos"], ["empresas_pc", "Empresas por cada 1.000 adultos"], ["autonomos_pc", "Empresas sin asalariados por cada 1.000 adultos"], ["peso_alimentos", "Peso de la alimentación en el gasto de los hogares"], ["peso_energia", "Peso de la luz y el gas en el gasto de los hogares"], ["vt_pct", "Viviendas turísticas sobre el total de viviendas"], ["nuclear_mw", "Potencia nuclear instalada"], ["deuda_publica", "Deuda pública"], ["ipc_electricidad", "Precio de la electricidad (IPCA)"], ["paro_ue", "Paro (comparable con la UE)"], ["afiliacion", "Afiliados a la Seguridad Social y autónomos (pendiente)"], ["paro_registrado", "Paro registrado y contratos (pendiente)"], ["incapacidad_temporal", "Bajas por incapacidad temporal (pendiente)"], ["viviendas_iniciadas", "Viviendas iniciadas y terminadas (pendiente)"], ["listas_espera", "Listas de espera quirúrgica y de consultas (pendiente)"], ["dependencia", "Personas en lista de espera de la dependencia (pendiente)"], ["escolarizacion_0_3", "Niños de 0 a 2 años escolarizados (pendiente)"], ["precio_luz", "Precio mayorista de la electricidad (pendiente)"], ["deficit_ccaa", "Déficit y deuda de las comunidades (pendiente)"], ["recaudacion", "Recaudación tributaria por impuesto (pendiente)"], ["renta_municipal", "Renta media por persona y municipio (pendiente)"], ["ingreso_minimo", "Hogares con Ingreso Mínimo Vital (pendiente)"], ["pension_media", "Pensión media de jubilación (pendiente)"], ["reserva_hidrica", "Agua embalsada (pendiente)"]];
const G_EST = [["prometida", "Prometida"], ["anunciada", "Anunciada"], ["en_tramite", "En trámite"], ["aprobada", "Aprobada (BOE)"], ["en_vigor", "En vigor"], ["descartada", "Descartada"]];
const G_AREAS = { fiscalidad: "Impuestos", energia: "Energía", coste_vida: "Coste de la vida", empresas: "Empresas y autónomos", vivienda: "Vivienda", empleo: "Empleo", sectores: "Agua y sectores", gasto_deuda: "Gasto y deuda", pensiones: "Pensiones", sanidad: "Sanidad", cuidados: "Dependencia", familia: "Familia", desigualdad: "Pobreza y renta", crecimiento: "Crecimiento", macro: "Economía" };
const gov = () => { const b = (S.draft.base ||= {}); const g = (b.gobierno ||= {}); g.compromisos ||= []; g.recomendaciones ||= []; return g; };
const estCls = (e) => (e === "aprobada" || e === "en_vigor" ? "pos" : e === "descartada" ? "neg" : e === "prometida" ? "" : "acc");
const estTxt = (e) => (G_EST.find(([k]) => k === e) || [e, e])[1];
const hoyISO = () => new Date().toISOString().slice(0, 10);

function pPromesas(c) {
  crumbs([["Promesas del Gobierno"]]);
  const g = gov();
  c.append(pageHead("Promesas del Gobierno", "Las medidas económicas de los programas del PP y de Vox que sigue la web. Cambia el estado cuando el Gobierno la anuncie, la tramite o salga en el BOE.",
    btn("Añadir promesa", () => { const n = { id: "gob-" + String(g.compromisos.filter((x) => /^gob-/.test(x.id)).length + 1).padStart(2, "0"), partido: "Gobierno", titulo: "", area: "fiscalidad", estado: "anunciada", fecha_estado: hoyISO(), meta: null, norma: null, descripcion: "", fuente: { titulo: "", url: "" }, coincide: null, ficha_29n: null, credibilidad_29n: null, indicadores: [], exposicion: [], recomendaciones: [] }; g.compromisos.push(n); changed(); location.hash = "#/promesas/" + n.id; }, "pri", "plus")));
  if (!g.compromisos.length) return c.append(callout("warn", "Todavía no hay promesas cargadas."));
  const q = h("input", { type: "search", placeholder: "Buscar promesa…", "aria-label": "Buscar promesa" });
  const fp = h("select", { "aria-label": "Partido" }, h("option", { value: "" }, "Todos los partidos"), [...new Set(g.compromisos.map((x) => x.partido))].map((p) => h("option", { value: p }, p)));
  const fe = h("select", { "aria-label": "Estado" }, h("option", { value: "" }, "Todos los estados"), G_EST.map(([k, t]) => h("option", { value: k }, t)));
  const counts = h("div", { class: "grid g4", style: "margin-bottom:14px" }, G_EST.slice(0, 4).map(([k, t]) => h("div", { class: "card kpi" }, h("div", { class: "l" }, t), h("div", { class: "v" }, fmtN(g.compromisos.filter((x) => x.estado === k).length)))));
  const list = h("div", { class: "card list" });
  const draw = () => {
    const s = q.value.trim().toLowerCase();
    list.replaceChildren(...g.compromisos.filter((x) => (!fp.value || x.partido === fp.value) && (!fe.value || x.estado === fe.value) && (!s || (x.titulo + " " + x.id).toLowerCase().includes(s))).map((x) =>
      h("a", { class: "row", href: "#/promesas/" + encodeURIComponent(x.id) },
        h("div", null, h("div", { class: "t" }, x.titulo || "(sin título)"), h("div", { class: "d" }, `${x.partido} · ${G_AREAS[x.area] || x.area} · ${x.id}${x.coincide ? " · coincide con " + x.coincide : ""}`)),
        h("div", { class: "r" }, pill(estTxt(x.estado), estCls(x.estado)), x.fecha_estado && h("span", { class: "muted", style: "font-size:12px;margin-left:8px" }, x.fecha_estado)))));
  };
  [q, fp, fe].forEach((el) => el.addEventListener("input", draw));
  c.append(counts, h("div", { class: "toolbar" }, h("div", { class: "search" }, ic("search"), q), fp, fe), list);
  draw();
}

function pPromesa(c, id) {
  const g = gov();
  const x = g.compromisos.find((y) => y.id === id);
  if (!x) return c.append(h("div", { class: "empty" }, "No encuentro esa promesa. ", h("a", { href: "#/promesas" }, "Volver")));
  crumbs([["Promesas del Gobierno", "#/promesas"], [x.titulo || x.id]]);
  x.fuente ||= { titulo: "", url: "" }; x.exposicion ||= []; x.recomendaciones ||= []; x.indicadores ||= [];
  c.append(pageHead(x.titulo || "Nueva promesa", `${x.partido} · ${x.id}`,
    btn("Ver en la web", () => window.open("/#/compromiso/" + encodeURIComponent(x.id), "_blank"), "ghost", "eye"),
    btn("Borrar", () => confirmDo("¿Borrar esta promesa?", "Desaparecerá de la web cuando publiques.", "Borrar", () => { g.compromisos.splice(g.compromisos.indexOf(x), 1); changed(); location.hash = "#/promesas"; }), "danger", "trash")));
  const opt = (arr) => arr.map(([v, t]) => [v, t]);
  c.append(sec("Estado", "Lo que más cambiará: cuándo se anuncia, se tramita o se aprueba", () => [
    h("div", { class: "grid g3" },
      fSelect(x, "estado", "Estado", G_EST, { on: () => { x.fecha_estado = hoyISO(); render(); } }),
      fText(x, "fecha_estado", "Fecha del cambio", { type: "date" }),
      fText(x, "norma", "Norma o acuerdo (URL del BOE)", { ph: "https://www.boe.es/…", mono: true })),
    fText(x, "meta", "Meta con cifra o fecha", { ph: "Un millón de viviendas en la legislatura" }),
  ], { open: true }));
  c.append(sec("La promesa", null, () => [
    fText(x, "titulo", "Título corto"),
    h("div", { class: "grid g3" },
      fSelect(x, "partido", "Partido", [["PP", "PP"], ["Vox", "Vox"], ["Gobierno", "Gobierno"], ["PP y Vox", "PP y Vox"]]),
      fSelect(x, "area", "Tema", Object.entries(G_AREAS)),
      fSelect(x, "coincide", "Coincide con", g.compromisos.filter((y) => y !== x).map((y) => [y.id, `${y.id} · ${y.titulo}`]), { empty: "Ninguna" })),
    f("Qué promete", "Puedes poner **negritas** y dejar una línea en blanco entre párrafos.", h("textarea", { rows: 5, value: x.descripcion || "", oninput: (e) => { x.descripcion = e.target.value; grow(e.target); changed(); } })),
    h("div", { class: "grid g2" }, fText(x.fuente, "titulo", "Fuente: título"), fText(x.fuente, "url", "Fuente: enlace", { mono: true })),
    h("div", { class: "grid g2" },
      fSelect(x, "ficha_29n", "Ficha del análisis del 29-N", S.draft.data.flatMap((p) => (p.medidas || []).map((m) => [m.id, `${p.partido} · ${txt(m.titulo)}`])), { empty: "Sin ficha", on: (v) => { const m = S.draft.data.flatMap((p) => p.medidas || []).find((mm) => mm.id === v); x.credibilidad_29n = m ? credTotal(m) : null; } }),
      fNum(x, "credibilidad_29n", "Credibilidad antes del 29-N (0-100)")),
  ], { open: true }));
  c.append(sec("Recomendaciones clave", "Una por línea", () => [
    f(null, null, h("textarea", { rows: 4, value: (x.recomendaciones || []).join("\n"), oninput: (e) => { x.recomendaciones = e.target.value.split("\n").map((s) => s.trim()).filter(Boolean); grow(e.target); changed(); } })),
  ], { open: true }));
  const expBox = h("div");
  const drawExp = () => expBox.replaceChildren(h("div", { class: "card" }, h("div", { class: "tw" }, h("table", { class: "t" },
    h("thead", null, h("tr", null, h("th", null, "Dato"), h("th", null, "Más impacto donde es"), h("th", null, "Cómo se lee"), h("th"))),
    h("tbody", null, x.exposicion.map((e, i) => h("tr", null,
      h("td", { style: "min-width:220px" }, h("select", { onchange: (ev) => { e.indicador = ev.target.value; changed(); } }, G_IND.map(([v, t]) => h("option", { value: v, selected: v === e.indicador }, t)))),
      h("td", null, h("select", { onchange: (ev) => { e.sentido = ev.target.value; changed(); } }, [["alto", "más alto"], ["bajo", "más bajo"]].map(([v, t]) => h("option", { value: v, selected: v === e.sentido }, t)))),
      h("td", { style: "min-width:280px" }, h("textarea", { rows: 2, value: e.lectura || "", oninput: (ev) => { e.lectura = ev.target.value; grow(ev.target); changed(); } })),
      h("td", { class: "n" }, iconBtn("trash", "Quitar", () => { x.exposicion.splice(i, 1); changed(); drawExp(); })))))))),
    h("div", { style: "margin-top:10px" }, btn("Añadir dato de impacto", () => { x.exposicion.push({ indicador: G_IND[0][0], sentido: "alto", lectura: "" }); changed(); drawExp(); }, "", "plus")));
  c.append(sec("Impacto por territorio", "Datos del atlas que dicen dónde se notaría más la promesa", () => [h("p", { class: "muted", style: "margin-top:0" }, "El mapa ordena provincias o comunidades de 0 a 100 con cada dato y hace la media. Elige si el impacto es mayor donde el dato es más alto o más bajo."), expBox, (drawExp(), null)]));
  c.append(sec("Datos para medir el efecto", "Indicadores del atlas que dirán si funciona", () => [
    fChecks(x, "indicadores", null, G_IND),
  ]));
  c.append(h("div", { style: "margin-top:14px" }, h("a", { class: "btn ghost", href: "#/promesas" }, ic("back"), "Todas las promesas")));
}

function pGobierno(c) {
  crumbs([["Gobierno y recomendaciones"]]);
  const g = gov();
  g.programas ||= {};
  c.append(pageHead("Gobierno y recomendaciones", "El estado de la formación de Gobierno que sale en la portada, el punto de partida con el que se compara todo y las recomendaciones clave."));
  c.append(sec("Formación del Gobierno", null, () => [
    f("Situación", "Una o dos frases. Sale en la portada.", h("textarea", { rows: 3, value: g.estado || "", oninput: (e) => { g.estado = e.target.value; grow(e.target); changed(); } })),
    h("div", { class: "grid g3" },
      fText(g, "investidura", "Fecha de la investidura", { type: "date" }),
      fText(g, "presidente", "Presidente del Gobierno", { ph: "Alberto Núñez Feijóo" }),
      fText(g, "punto_partida", "Punto de partida (AAAA-MM)", { mono: true, help: "El mes anterior a la toma de posesión. Todo se compara con el último dato de ese mes." })),
  ], { open: true }));
  const recBox = h("div");
  const drawRec = () => recBox.replaceChildren(...g.recomendaciones.map((r, i) => h("div", { class: "card", style: "margin-bottom:10px" }, h("div", { class: "card-b" },
    fText(r, "titulo", `Recomendación ${i + 1}: título`),
    f("Texto", null, h("textarea", { rows: 3, value: r.texto || "", oninput: (e) => { r.texto = e.target.value; grow(e.target); changed(); } })),
    h("div", { style: "display:flex;gap:8px" },
      i > 0 && btn("Subir", () => { g.recomendaciones.splice(i - 1, 0, g.recomendaciones.splice(i, 1)[0]); changed(); drawRec(); }, "ghost sm", "up"),
      btn("Quitar", () => { g.recomendaciones.splice(i, 1); changed(); drawRec(); }, "ghost sm", "trash"))))),
    btn("Añadir recomendación", () => { g.recomendaciones.push({ titulo: "", texto: "" }); changed(); drawRec(); }, "", "plus"));
  c.append(sec("Recomendaciones clave de la portada", null, () => [recBox, (drawRec(), null)], { open: true }));
  c.append(sec("Programas electorales", "Enlaces de la página de promesas", () => ["PP", "Vox"].map((p) => { g.programas[p] ||= { titulo: "", url: "" }; return h("div", { class: "grid g2" }, fText(g.programas[p], "titulo", `${p}: título`), fText(g.programas[p], "url", `${p}: enlace`, { mono: true })); })));
}

boot();
