#!/usr/bin/env python3
"""Descarga los indicadores automáticos del atlas y construye docs/data/atlas.json.

Uso:  python scripts/actualizar.py            (todos)
      python scripts/actualizar.py paro ipc   (solo esos)

Fuentes: API JSON del INE y API de Eurostat. No necesita claves.
"""
import json, re, sys, time, unicodedata, urllib.request, urllib.parse, datetime
from pathlib import Path
import yaml

RAIZ = Path(__file__).resolve().parent.parent
CAT = RAIZ / "catalogo"
SERIES = RAIZ / "data" / "series"
DOCS = RAIZ / "docs" / "data"
UA = {"User-Agent": "atlas-impacto/1.0 (+https://github.com/caetanadealos-wq/atlas-impacto)"}


def get_json(url, intentos=4):
    for i in range(intentos):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=120) as r:
                return json.load(r)
        except Exception as e:  # red o servidor saturado: reintenta
            if i == intentos - 1:
                raise
            time.sleep(5 * (i + 1))


def norm(s):
    s = unicodedata.normalize("NFKD", s).encode("ascii", "ignore").decode().lower()
    return re.sub(r"[^a-z0-9]+", " ", s).strip()


def mapa_territorios():
    T = json.load(open(CAT / "territorios.json", encoding="utf-8"))
    m = {}
    for a in T["nacional"]["nombres"]:
        m.setdefault(norm(a), set()).add("ES")
    for k, v in T["ccaa"].items():
        for a in v["alias"]:
            m.setdefault(norm(a), set()).add("C" + k)
    for k, v in T["provincias"].items():
        for a in v["alias"]:
            m.setdefault(norm(a), set()).add("P" + k)
    return T, m


def territorio(nombre, M):
    """Devuelve los códigos (ES, Cxx, Pxx) del territorio que aparece en el nombre de la serie."""
    for tok in [t.strip() for t in nombre.split(".") if t.strip()]:
        c = M.get(norm(tok))
        if c:
            return c
    return set()


def periodo_ine(d):
    fk, anyo = d.get("FK_Periodo"), d.get("Anyo")
    if fk and 1 <= fk <= 12:
        return f"{anyo}-{fk:02d}"
    if fk and 19 <= fk <= 22:
        return f"{anyo}T{fk - 18}"
    if fk == 28:
        return f"{anyo}"
    f = datetime.datetime.utcfromtimestamp(d["Fecha"] / 1000 + 43200)
    return f"{f.year}-{f.month:02d}"


def bajar_ine(ind, M):
    url = f"https://servicios.ine.es/wstempus/js/ES/DATOS_TABLA/{ind['tabla']}?nult={ind.get('ultimos', 24)}"
    D = get_json(url)
    pat = re.compile(ind["filtro"])
    valores, nombres = {}, {}
    for s in D:
        if not pat.search(s["Nombre"]):
            continue
        cods = territorio(s["Nombre"], M)
        if not cods:
            print(f"   ! sin territorio: {s['Nombre']}")
            continue
        suma = ind.get("agregar") == "suma"
        for d in s.get("Data", []):
            if d.get("Valor") is None or d.get("Secreto"):
                continue
            p = periodo_ine(d)
            for c in cods:
                o = valores.setdefault(c, {})
                o[p] = round((o.get(p, 0) if suma else 0) + float(d["Valor"]) * ind.get("escala", 1), 3)
                nombres[c] = s["Nombre"]
    # comunidades de una sola provincia: el dato vale para las dos escalas
    for c, pr in UNIPROV.items():
        if "C" + c in valores and "P" + pr not in valores:
            valores["P" + pr] = dict(valores["C" + c])
        if "P" + pr in valores and "C" + c not in valores:
            valores["C" + c] = dict(valores["P" + pr])
    return valores, url


UNIPROV = {"03": "33", "04": "07", "06": "39", "13": "28", "14": "30", "15": "31", "17": "26", "18": "51", "19": "52"}


def bajar_eurostat(ind):
    q = [("geo", "ES"), ("geo", "EU27_2020"), ("lastTimePeriod", str(ind.get("ultimos", 24)))]
    q += [(k, v) for k, v in ind.get("parametros", {}).items()]
    url = f"https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data/{ind['dataset']}?" + urllib.parse.urlencode(q)
    J = get_json(url)
    dims, size = J["id"], J["size"]
    idx = {d: J["dimension"][d]["category"]["index"] for d in dims}
    pos_geo, pos_t = dims.index("geo"), dims.index("time")
    inv_geo = {v: k for k, v in idx["geo"].items()}
    inv_t = {v: k for k, v in idx["time"].items()}
    valores = {}
    for flat, v in J["value"].items():
        flat = int(flat)
        coords = []
        for s in reversed(size):
            coords.append(flat % s)
            flat //= s
        coords = coords[::-1]
        geo = inv_geo[coords[pos_geo]]
        t = inv_t[coords[pos_t]].replace("-Q", "T")
        valores.setdefault("ES" if geo == "ES" else "UE", {})[t] = round(float(v), 3)
    return valores, url


MESES_ES = {m: i + 1 for i, m in enumerate(["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto",
                                             "septiembre", "octubre", "noviembre", "diciembre"])}


def num_es(v):
    v = (v or "").strip().replace("\xa0", "")
    if not v or v in ("-", ".", ".."):
        return None
    if v.startswith("<"):  # SEPE oculta valores pequeños ("<5"): cuenta la mitad
        return 2.0
    if "," in v and "." in v:
        v = v.replace(".", "").replace(",", ".")
    elif "," in v:
        v = v.replace(",", ".")
    try:
        return float(v)
    except ValueError:
        return None


def periodo_csv(v, fmt):
    v = v.strip()
    if fmt in ("yyyymm", "yyyymmdd"):
        return f"{v[:4]}-{v[4:6]}"
    if fmt == "mes_es":
        m, y = v.split()
        return f"{y}-{MESES_ES[norm(m)]:02d}"
    if fmt == "curso":
        return v[:4]
    if fmt == "anyo":
        return v[:4]
    return v


CSV_CACHE = {}


def bajar_csv(ind, M):
    """CSV de organismos (Seguridad Social, SEPE, Educación...). Suma filas por provincia y periodo,
    construye comunidades y total nacional sumando provincias, y opcionalmente calcula un porcentaje."""
    import csv, io
    cfg = ind["csv"]
    urls = cfg["urls"] if "urls" in cfg else [cfg["url"]]
    T = json.load(open(CAT / "territorios.json", encoding="utf-8"))
    p2c = {"P" + k: "C" + v["ccaa"] for k, v in T["provincias"].items()}
    num, den = {}, {}
    nac = set()
    for u in urls:
        req = urllib.request.Request(u, headers={"User-Agent": "Mozilla/5.0 (atlas-impacto)"})
        for intento in range(5):
            if u in CSV_CACHE:
                raw = CSV_CACHE[u]
                break
            try:
                raw = CSV_CACHE[u] = urllib.request.urlopen(req, timeout=300).read()
                break
            except Exception:
                if intento == 4:
                    raise
                time.sleep(10 * (intento + 1))
        txt = raw.decode(cfg.get("encoding", "utf-8-sig"), errors="replace").lstrip("\ufeff")
        lines = txt.splitlines()[cfg.get("skip", 0):]
        rd = csv.DictReader(lines, delimiter=cfg.get("sep", ","))
        rd.fieldnames = [f.strip() for f in rd.fieldnames]
        for row in rd:
            row = {k.strip() if k else k: v for k, v in row.items()}
            if cfg.get("filtro"):
                if any(row.get(k, "").strip() != v for k, v in cfg["filtro"].items()):
                    continue
            pv = row.get(cfg["periodo"]["col"])
            tv = row.get(cfg["territorio"]["col"])
            if not pv or tv is None:
                continue
            per = periodo_csv(pv, cfg["periodo"]["formato"])
            tipo = cfg["territorio"]["tipo"]
            tv = re.sub(r"\s*\(\d+\)\s*$", "", tv.strip())
            if norm(tv) in ("total nacional", "total", "espana", "nacional"):
                cod = "ES"
            elif tipo in ("num", "codprov"):
                m = re.match(r"^(\d+)", tv)
                if not m:
                    continue
                cod = "P%02d" % int(m.group(1))
            else:
                cs = territorio(tv, M)
                cod = sorted(cs)[0] if cs else None
                if not cod:
                    print(f"   ! sin territorio: {tv}")
                    continue
            if cod == "ES":
                nac.add(per)
            def suma(cols):
                vals = [num_es(row.get(c)) for c in cols]
                vals = [x for x in vals if x is not None]
                return sum(vals) if vals else None
            n = suma(cfg["valor"])
            if n is None:
                continue
            num.setdefault(cod, {}).setdefault(per, 0)
            num[cod][per] += n
            if cfg.get("den"):
                d = suma(cfg["den"])
                den.setdefault(cod, {}).setdefault(per, 0)
                den[cod][per] += d or 0
    # comunidades y total nacional a partir de provincias
    for tabla in ([num, den] if cfg.get("den") else [num]):
        for c, serie in list(tabla.items()):
            if c[0] != "P":
                continue
            cc = p2c.get(c)
            for per, v in serie.items():
                if cc and cfg.get("ccaa", True):
                    tabla.setdefault(cc, {}).setdefault(per, 0)
                    tabla[cc][per] += v
                if per not in nac:
                    tabla.setdefault("ES", {}).setdefault(per, 0)
                    tabla["ES"][per] += v
    valores = {}
    for c, serie in num.items():
        for per, v in serie.items():
            if cfg.get("den"):
                d = den.get(c, {}).get(per)
                if not d:
                    continue
                v = v / d * 100
            valores.setdefault(c, {})[per] = round(v * ind.get("escala", 1), 3)
    ult = sorted({p for s_ in valores.values() for p in s_})[-ind.get("ultimos", 36):]
    valores = {c: {p: v for p, v in s_.items() if p in ult} for c, s_ in valores.items()}
    if ind["nivel"] == "ccaa":
        valores = {c: s_ for c, s_ in valores.items() if c[0] != "P"}
    return valores, urls[-1]


def fin_periodo(p):
    """Fecha (AAAA-MM) en que termina un periodo, para emparejar series de distinta frecuencia."""
    if "T" in p:
        y, q = p.split("T"); return f"{y}-{int(q)*3:02d}"
    if len(p) == 4:
        return f"{p}-12"
    return p


def derivar(ind):
    """Cociente entre dos series ya descargadas (por habitante, porcentajes...)."""
    cfg = ind["derivado"]
    num = json.load(open(SERIES / f"{cfg['num']}.json", encoding="utf-8"))["valores"]
    den = json.load(open(SERIES / f"{cfg['den']}.json", encoding="utf-8"))["valores"]
    f = cfg.get("factor", 1)
    out = {}
    for c, serie in num.items():
        if c not in den:
            continue
        dp = sorted(den[c].items(), key=lambda kv: fin_periodo(kv[0]))
        ps = sorted(serie, key=fin_periodo)
        for i, p in enumerate(ps):
            v = serie[p]
            if cfg.get("acumular12"):
                if i < 11:
                    continue
                v = sum(serie[q] for q in ps[i - 11:i + 1])
            cand = [dv for dp_, dv in dp if fin_periodo(dp_) <= fin_periodo(p)] or [dp[0][1]]
            if cand[-1]:
                out.setdefault(c, {})[p] = round(v / cand[-1] * f, 3)
    return out, f"derivado de {cfg['num']} / {cfg['den']}"


def guardar_serie(ind, valores, url):
    periodos = sorted({p for v in valores.values() for p in v})
    out = {"id": ind["id"], "nombre": ind["nombre"], "unidad": ind.get("unidad"), "nivel": ind["nivel"],
           "frecuencia": ind["frecuencia"], "fuente": ind["fuente"], "url": url,
           "descargado": datetime.date.today().isoformat(), "periodos": periodos,
           "valores": {k: valores[k] for k in sorted(valores)}}
    SERIES.mkdir(parents=True, exist_ok=True)
    json.dump(out, open(SERIES / f"{ind['id']}.json", "w", encoding="utf-8"), ensure_ascii=False, indent=0)
    return out


def ultimo_hasta(serie, limite=None):
    """Último periodo con dato a escala nacional (o en cualquier territorio) no posterior a 'limite'."""
    ps = serie["periodos"]
    if limite:
        ps = [p for p in ps if p[:len(limite)] <= limite or p <= limite]
    return ps[-1] if ps else None


def construir(indicadores, compromisos, config):
    pp = str(config["gobierno"]["punto_partida"])  # p. ej. "2026-12"
    bloques = []
    for ind in indicadores:
        f = SERIES / f"{ind['id']}.json"
        if not ind.get("automatico") or ind.get("auxiliar") or not f.exists():
            continue
        s = json.load(open(f, encoding="utf-8"))
        ult = s["periodos"][-1] if s["periodos"] else None
        # punto de partida: último dato publicado no posterior al mes de referencia
        def antes(p):
            if "T" in p:
                y, q = p.split("T"); return f"{y}-{int(q)*3:02d}" <= pp
            if len(p) == 4:
                return f"{p}-12" <= pp
            return p <= pp
        previos = [p for p in s["periodos"] if antes(p)]
        base = previos[-1] if previos else None
        bloques.append({k: ind.get(k) for k in ("id", "nombre", "area", "unidad", "frecuencia", "nivel", "mejor", "pregunta", "medidas", "operacion", "fuente", "tipo", "nota")}
                       | {"tabla": ind.get("tabla") or ind.get("dataset"), "url": s["url"], "descargado": s["descargado"],
                          "ultimo": ult, "punto_partida": base, "periodos": s["periodos"], "valores": s["valores"]})
    pendientes = [{k: i.get(k) for k in ("id", "nombre", "area", "frecuencia", "nivel", "fuente", "pregunta", "medidas")}
                  for i in indicadores if not i.get("automatico") and not i.get("auxiliar")]
    fuentes = yaml.safe_load(open(CAT / "fuentes.yaml", encoding="utf-8"))
    atlas = {"generado": datetime.datetime.now(datetime.timezone.utc).strftime("%Y-%m-%dT%H:%MZ"), "gobierno": config["gobierno"],
             "indicadores": bloques, "pendientes": pendientes, "compromisos": compromisos,
             "prov_ccaa": {"P" + k: "C" + v["ccaa"] for k, v in json.load(open(CAT / "territorios.json", encoding="utf-8"))["provincias"].items()},
             "nombres": {**{"C" + k: v["nombre"] for k, v in json.load(open(CAT / "territorios.json", encoding="utf-8"))["ccaa"].items()},
                         **{"P" + k: v["nombre"] for k, v in json.load(open(CAT / "territorios.json", encoding="utf-8"))["provincias"].items()}, "ES": "España"},
             "fuentes": {f["id"]: {"nombre": f["nombre"], "web": f.get("web") or f.get("datos_abiertos")} for f in fuentes}}
    cm = RAIZ / "medidas" / "consejo_ministros.yaml"
    if cm.exists():
        atlas["consejo"] = yaml.safe_load(open(cm, encoding="utf-8"))
    DOCS.mkdir(parents=True, exist_ok=True)
    json.dump(atlas, open(DOCS / "atlas.json", "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
    return atlas


def main(solo):
    config = yaml.safe_load(open(RAIZ / "config.yaml", encoding="utf-8"))
    indicadores = yaml.safe_load(open(CAT / "indicadores.yaml", encoding="utf-8"))
    compromisos = yaml.safe_load(open(RAIZ / "medidas" / "compromisos.yaml", encoding="utf-8"))
    _, M = mapa_territorios()
    errores = []
    for ind in indicadores:
        if not ind.get("automatico") or (solo and ind["id"] not in solo):
            continue
        try:
            if ind.get("derivado"):
                continue
            if ind.get("estatico"):
                valores, url = {k: dict(v) for k, v in ind["estatico"]["valores"].items()}, ind["estatico"]["url"]
                if "rellenar" in ind["estatico"]:  # territorios sin dato = valor por defecto (p. ej. 0 MW)
                    per = next(iter(next(iter(valores.values()))))
                    for k in json.load(open(CAT / "territorios.json", encoding="utf-8"))["provincias"]:
                        valores.setdefault("P" + k, {per: ind["estatico"]["rellenar"]})
            elif ind["fuente"] == "ine":
                valores, url = bajar_ine(ind, M)
            elif ind.get("csv"):
                valores, url = bajar_csv(ind, M)
            elif ind["fuente"] == "eurostat":
                valores, url = bajar_eurostat(ind)
            else:
                continue
            if not valores:
                raise ValueError("el filtro no encontró ninguna serie")
            s = guardar_serie(ind, valores, url)
            print(f"ok  {ind['id']:22s} {len(s['valores']):3d} territorios  último {s['periodos'][-1]}")
        except Exception as e:
            errores.append(ind["id"])
            print(f"ERR {ind['id']}: {e}")
        time.sleep(1)
    for ind in indicadores:
        if ind.get("derivado") and (not solo or ind["id"] in solo or ind["derivado"]["num"] in solo or ind["derivado"]["den"] in solo):
            try:
                valores, url = derivar(ind)
                s = guardar_serie(ind, valores, url)
                print(f"ok  {ind['id']:22s} {len(s['valores']):3d} territorios  último {s['periodos'][-1]} (derivado)")
            except Exception as e:
                errores.append(ind["id"]); print(f"ERR {ind['id']}: {e}")
    atlas = construir(indicadores, compromisos, config)
    print(f"atlas.json: {len(atlas['indicadores'])} indicadores con datos, {len(atlas['pendientes'])} pendientes")
    if errores:
        print("Fallaron:", ", ".join(errores))
        # no rompe la ejecución: se conservan los datos anteriores de esos indicadores


if __name__ == "__main__":
    main(set(sys.argv[1:]))
