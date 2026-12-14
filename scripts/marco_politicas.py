"""Marco de análisis de políticas públicas aplicado a cada medida del Consejo de Ministros.
Basado en: ciclo de las políticas públicas; tipología de Lowi (coerción); tipología de Wilson
(costes y beneficios); instrumentos NATO de Hood; mapa de actores (gubernamentales, no
gubernamentales, internacionales); implementación según Van Meter y Van Horn (grado de cambio y
consenso). Se ejecuta después de evaluacion_consejo.py."""
import yaml, pathlib, datetime

RAIZ = pathlib.Path(__file__).resolve().parent.parent
F = RAIZ / "medidas" / "consejo_ministros.yaml"
HOY = "2026-12-10"

# id: (lowi, wilson, hood[], nivel, cambio, actores_gob[], actores_nogob[], actores_int[], relacion)
# wilson: mayoritaria (coste y beneficio repartidos) | grupos (coste y beneficio concentrados)
#         clientelar (beneficio concentrado, coste repartido) | emprendedora (beneficio repartido, coste concentrado)
# relacion entre actores: cooperacion | competencia | conflicto
M = {
 "cm-1006-vivienda": ("regulatoria", "grupos", ["autoridad", "tesoro"], "multinivel", "profundo",
    ["Ministerio de Vivienda", "Hacienda (deducción)", "ICO", "Comunidades autónomas", "Juzgados (desahucios)"],
    ["Inquilinos", "Pequeños propietarios", "Fondos y grandes tenedores", "Bancos", "Sindicatos de inquilinos"], [], "conflicto"),
 "cm-1006-indefinidos": ("regulatoria", "grupos", ["autoridad"], "central", "profundo",
    ["Ministerio de Vivienda", "Congreso"], ["Inquilinos", "Propietarios", "Asociaciones de propietarios"], [], "conflicto"),
 "cm-1006-seguro-agrario": ("distributiva", "clientelar", ["tesoro"], "central", "marginal",
    ["Ministerio de Agricultura (ENESA)", "Agroseguro"], ["Agricultores y ganaderos", "Organizaciones agrarias", "Aseguradoras"], [], "cooperacion"),
 "cm-1013-ceuta": ("distributiva", "clientelar", ["tesoro"], "multinivel", "marginal",
    ["Hacienda", "Ciudad de Ceuta", "Interior"], ["Vecinos de Ceuta", "ONG de acogida"], ["Marruecos", "Unión Europea"], "cooperacion"),
 "cm-1013-autoconsumo": ("regulatoria", "emprendedora", ["autoridad"], "central", "marginal",
    ["Ministerio para la Transición Ecológica", "CNMC"], ["Hogares y comunidades de vecinos", "Pymes", "Distribuidoras eléctricas", "Instaladores"], ["Unión Europea (directivas de renovables)"], "competencia"),
 "cm-1013-juventud": ("distributiva", "clientelar", ["organizacion", "nodalidad"], "multinivel", "marginal",
    ["Ministerio de Juventud e Infancia", "Varios ministerios", "Comunidades autónomas"], ["Jóvenes", "Consejo de la Juventud"], ["Unión Europea (Plan de Recuperación)"], "cooperacion"),
 "cm-1013-contratacion": ("distributiva", "clientelar", ["tesoro"], "multinivel", "marginal",
    ["SEPE", "Ayuntamientos de Andalucía y Extremadura"], ["Personas en paro"], [], "cooperacion"),
 "cm-1020-seguridad-social": ("redistributiva", "clientelar", ["tesoro", "autoridad"], "central", "marginal",
    ["Ministerio de Inclusión y Seguridad Social", "INSS", "Fondo de Garantía de Pensiones de Alimentos"], ["Familias monoparentales", "Víctimas de violencia de género", "Parejas de hecho"], [], "cooperacion"),
 "cm-1020-tensionadas": ("distributiva", "clientelar", ["tesoro"], "multinivel", "marginal",
    ["Ministerio de Vivienda", "Cataluña, País Vasco, Navarra, Galicia y Asturias", "Ayuntamientos"], ["Inquilinos de zonas tensionadas", "Promotores de vivienda asequible"], [], "competencia"),
 "cm-1020-universitaria": ("distributiva", "clientelar", ["tesoro", "organizacion"], "multinivel", "marginal",
    ["Ministerio de Vivienda", "Universidades", "Comunidades autónomas"], ["Estudiantes", "Personal universitario"], [], "cooperacion"),
 "cm-1020-incendios": ("distributiva", "clientelar", ["tesoro"], "central", "marginal",
    ["Ministerio de Agricultura", "ENESA"], ["Agricultores afectados", "Organizaciones agrarias"], [], "cooperacion"),
 "cm-1027-zona-catastrofica": ("distributiva", "clientelar", ["autoridad"], "multinivel", "marginal",
    ["Interior (Protección Civil)", "Comunidades autónomas", "Ayuntamientos"], ["Vecinos y empresas afectados"], [], "cooperacion"),
 "cm-1027-pacto-toledo": ("constitutiva", "mayoritaria", ["tesoro"], "central", "marginal",
    ["Hacienda", "Seguridad Social"], ["Pensionistas"], [], "cooperacion"),
 "cm-1027-transporte-islas": ("distributiva", "clientelar", ["tesoro"], "multinivel", "marginal",
    ["Ministerio de Transportes", "Canarias, Baleares, Ceuta y Melilla"], ["Residentes", "Aerolíneas y navieras"], [], "cooperacion"),
 "cm-1103-urda": ("distributiva", "clientelar", ["tesoro", "autoridad"], "central", "marginal",
    ["Ministerio de Transportes", "Adif y Renfe", "Consorcio de Compensación de Seguros"], ["Víctimas y familias", "Viajeros"], [], "cooperacion"),
 "cm-1103-plan-veo": ("distributiva", "clientelar", ["tesoro"], "multinivel", "marginal",
    ["Ministerio de Sanidad", "Comunidades autónomas"], ["Familias con menores", "Ópticas"], [], "cooperacion"),
 "cm-1103-granada": ("distributiva", "clientelar", ["organizacion"], "central", "marginal",
    ["Hacienda", "Consorcio de Compensación de Seguros"], ["Propietarios", "Comunidades de vecinos"], [], "cooperacion"),
 "cm-1103-formacion": ("distributiva", "clientelar", ["tesoro"], "central", "marginal",
    ["SEPE", "Fundae"], ["Trabajadores", "Empresas", "Sindicatos y patronal"], [], "cooperacion"),
 "cm-1110-familias": ("redistributiva", "clientelar", ["autoridad", "tesoro"], "multinivel", "profundo",
    ["Ministerio de Derechos Sociales", "Hacienda", "Comunidades autónomas (expiden el título)"], ["Familias monoparentales", "Asociaciones de familias"], [], "cooperacion"),
 "cm-1110-dana": ("distributiva", "clientelar", ["tesoro"], "multinivel", "marginal",
    ["Hacienda", "Interior", "Comunitat Valenciana e Illes Balears", "Ayuntamientos"], ["Autónomos y pymes", "Agricultores", "Vecinos"], [], "cooperacion"),
 "cm-1110-dependencia": ("redistributiva", "clientelar", ["tesoro"], "multinivel", "marginal",
    ["Ministerio de Derechos Sociales", "IMSERSO", "Comunidades autónomas (gestionan)"], ["Personas dependientes", "Familias cuidadoras", "Empresas de cuidados"], [], "cooperacion"),
 "cm-1110-agua": ("distributiva", "clientelar", ["organizacion", "tesoro"], "multinivel", "marginal",
    ["Ministerio para la Transición Ecológica", "Acuamed (empresa pública)", "Comunidades autónomas"], ["Regantes", "Vecinos", "Constructoras"], ["Unión Europea (fondos)"], "cooperacion"),
 "cm-1117-smi": ("regulatoria", "grupos", ["autoridad"], "central", "marginal",
    ["Ministerio de Trabajo", "Inspección de Trabajo"], ["Trabajadores con sueldo bajo", "Sindicatos", "Patronal (CEOE, Cepyme)", "Empleadas de hogar"], [], "conflicto"),
 "cm-1117-irpf-smi": ("redistributiva", "clientelar", ["tesoro"], "central", "marginal",
    ["Hacienda", "Agencia Tributaria"], ["Asalariados con sueldo bajo"], [], "competencia"),
 "cm-1117-financiacion": ("constitutiva", "mayoritaria", ["tesoro"], "multinivel", "marginal",
    ["Hacienda", "Comunidades autónomas", "Ayuntamientos"], ["Usuarios de sanidad, educación y servicios sociales"], [], "competencia"),
 "cm-1117-funcionarios": ("distributiva", "clientelar", ["tesoro"], "central", "marginal",
    ["Hacienda (Función Pública)"], ["Empleados públicos", "Sindicatos de la función pública"], [], "cooperacion"),
 "cm-1117-transparencia": ("regulatoria", "emprendedora", ["autoridad", "nodalidad"], "central", "profundo",
    ["Ministerio de Trabajo", "Inspección de Trabajo"], ["Trabajadores y candidatos", "Empresas", "Sindicatos y patronal"], ["Unión Europea (directiva de transparencia salarial)"], "competencia"),
 "cm-1117-telecos": ("regulatoria", "emprendedora", ["autoridad"], "central", "marginal",
    ["Ministerio para la Transformación Digital", "CNMC"], ["Hogares rurales", "Familias con ingreso mínimo vital", "Operadoras"], ["Unión Europea (código de comunicaciones)"], "competencia"),
 "cm-1120-ets2": ("regulatoria", "emprendedora", ["autoridad", "tesoro"], "central", "profundo",
    ["Ministerio para la Transición Ecológica", "Hacienda"], ["Hogares", "Transportistas", "Distribuidores de combustibles"], ["Unión Europea (ETS2 y Fondo Social para el Clima)"], "conflicto"),
 "cm-1124-permisos": ("redistributiva", "clientelar", ["autoridad", "tesoro"], "central", "marginal",
    ["Ministerio de Trabajo", "Seguridad Social", "Congreso"], ["Madres y padres trabajadores", "Empresas"], ["Unión Europea (directiva de conciliación)"], "competencia"),
 "cm-1124-banca": ("redistributiva", "emprendedora", ["tesoro"], "multinivel", "marginal",
    ["Hacienda", "Comunidades autónomas que firmen acuerdos de vivienda", "Congreso"], ["Bancos (AEB, CECA)", "Inquilinos"], ["Banco Central Europeo"], "conflicto"),
 "cm-1124-autonomos": ("redistributiva", "clientelar", ["tesoro"], "central", "marginal",
    ["Hacienda", "Agencia Tributaria", "Congreso"], ["Autónomos", "ATA, UPTA"], [], "cooperacion"),
 "cm-1124-transporte": ("distributiva", "mayoritaria", ["tesoro"], "multinivel", "marginal",
    ["Ministerio de Transportes", "Renfe", "Comunidades y consorcios de transporte", "Congreso"], ["Usuarios del transporte público"], [], "cooperacion"),
 "cm-1124-credito": ("regulatoria", "emprendedora", ["autoridad"], "central", "profundo",
    ["Ministerio de Economía", "Banco de España", "Congreso"], ["Hogares endeudados", "Entidades de crédito rápido", "Fondos que compran deuda", "Asociaciones de consumidores"], ["Unión Europea (directiva de crédito al consumo)"], "conflicto"),
 "cm-1201-desastres": ("distributiva", "clientelar", ["tesoro"], "multinivel", "marginal",
    ["Política Territorial", "Ayuntamientos y diputaciones de 14 comunidades"], ["Vecinos"], [], "cooperacion"),
 "cm-1201-canarias": ("distributiva", "clientelar", ["tesoro"], "multinivel", "marginal",
    ["Ministerio de Transportes", "Gobierno de Canarias"], ["Usuarios de las carreteras canarias", "Constructoras"], [], "cooperacion"),
 "cm-1201-salud": ("distributiva", "clientelar", ["tesoro"], "central", "marginal",
    ["Instituto de Salud Carlos III"], ["Investigadores", "Hospitales"], [], "competencia"),
 "cm-1209-avales": ("distributiva", "clientelar", ["tesoro"], "multinivel", "marginal",
    ["Hacienda (autoriza)", "Castilla y León, Galicia y Canarias (avalan)"], ["Jóvenes compradores", "Bancos"], [], "cooperacion"),
 "cm-1209-canarias-migrantes": ("distributiva", "clientelar", ["organizacion", "tesoro"], "multinivel", "marginal",
    ["Ministerio de Inclusión", "Gobierno de Canarias", "Cabildos"], ["Migrantes", "ONG de acogida"], ["Unión Europea", "Países de origen"], "cooperacion"),
 "cm-1209-dana-ibi": ("distributiva", "clientelar", ["tesoro"], "multinivel", "marginal",
    ["Hacienda", "Ayuntamientos afectados"], ["Vecinos y negocios exentos del IBI"], [], "cooperacion"),
}

def aprobacion(m):
    f = m.get("forma", "")
    if "Decreto-ley" in f:
        base = "Real decreto-ley: lo aprueba el Consejo de Ministros, entra en vigor al publicarse y el Congreso tiene 30 días hábiles para convalidarlo o derogarlo. Con las Cortes disueltas, vota la Diputación Permanente."
    elif "tramitación urgente" in f:
        base = "El Consejo de Ministros autoriza la tramitación urgente de un real decreto, que deberá aprobar más adelante. No pasa por el Congreso."
    elif "Real Decreto" in f:
        base = "Real decreto: norma reglamentaria del Consejo de Ministros. No pasa por el Congreso."
    elif "Plan" in f:
        base = "Plan aprobado por acuerdo del Consejo de Ministros. Sin votación parlamentaria."
    else:
        base = "Acuerdo del Consejo de Ministros. Sin votación parlamentaria."
    return base

def ciclo(m):
    e = m.get("estado"); ev = m.get("evaluacion", {})
    if e == "derogado": return "terminacion"
    if e == "en_tramite": return "formulacion"
    if e == "pendiente": return "legitimacion"
    efe = m.get("efectos") or m.get("vigor")
    if efe and efe > HOY: return "legitimada"
    if ev.get("fase") == "ex_ante": return "legitimada"
    return "implementacion"

def consenso(m):
    e = m.get("estado"); f = m.get("forma", "")
    if m["id"] in ("cm-1006-vivienda",): return "bajo"
    if e == "derogado": return "bajo"
    if e == "pendiente": return "en_duda"
    if "Decreto-ley" in f and e == "convalidado": return "suficiente"
    return "sin_votacion"

def prevision(cambio, cons, rel="cooperacion"):
    # Van Meter y Van Horn: más éxito si el cambio es marginal y el consenso alto
    if rel == "conflicto" and cons not in ("bajo", "en_duda"):
        return ("exigente", "Cambio " + ("marginal" if cambio == "marginal" else "profundo") + ", pero con actores enfrentados: el consenso entre quienes la aplican y los afectados es bajo.")
    if cons in ("bajo",) and cambio == "profundo": return ("difícil", "Cambio profundo con poco consenso: el escenario más difícil para implementar.")
    if cons == "en_duda": return ("incierta", "Depende de la convalidación del 22 de diciembre.")
    if cambio == "marginal" and cons in ("suficiente", "sin_votacion"): return ("favorable", "Cambio marginal sobre lo que ya existe y sin oposición que lo bloquee.")
    if cambio == "profundo": return ("exigente", "Cambio profundo: exige adaptación de quienes la aplican y de los afectados.")
    return ("favorable", "Cambio marginal sobre lo que ya existe.")

def main():
    d = yaml.safe_load(open(F, encoding="utf-8"))
    falt = []
    for c in d["consejos"]:
        for m in c["medidas"]:
            if m["id"] not in M:
                falt.append(m["id"]); continue
            lowi, wilson, hood, nivel, cambio, gob, nogob, inter, rel = M[m["id"]]
            cons = consenso(m)
            pv, pvt = prevision(cambio, cons, rel)
            m["marco"] = dict(ciclo=ciclo(m), lowi=lowi, wilson=wilson, hood=hood, nivel=nivel, cambio=cambio,
                              consenso=cons, prevision=pv, prevision_txt=pvt, aprobacion=aprobacion(m), relacion=rel,
                              actores=dict(gubernamentales=gob, no_gubernamentales=nogob, internacionales=inter))
    d["periodo"]["contexto"] = {
      "titulo": "Decretar con las Cortes disueltas",
      "parrafos": [
        "La convocatoria de elecciones abrió lo que Kingdon llama una ventana de oportunidad: problemas en la agenda (vivienda, salarios, cuidados), soluciones preparadas y un calendario político que empujaba a decidir. Entre el 6 de octubre y el 24 de noviembre el Gobierno aprobó 18 decretos-ley, uno cada tres días.",
        "La legitimación cambió de escenario. Con las Cortes disueltas, los decretos-ley los vota la Diputación Permanente, un órgano reducido que mantiene la proporción de los grupos. Convalidó 13 y derogó uno; el de vivienda se salvó por un voto.",
        "Desde las elecciones del 29 de noviembre, el Gobierno está en funciones. La Ley del Gobierno limita su actividad al despacho ordinario de los asuntos públicos, salvo urgencia o interés general acreditados. Por eso los Consejos del 1 y el 9 de diciembre se limitan a emergencias, avales y operaciones de deuda.",
        "La mayoría de las medidas las aplicarán otras administraciones. En {MULTI} de las {TOTAL}, la implementación es multinivel: el Estado paga o regula, pero ejecutan las comunidades, los ayuntamientos o agencias como el SEPE, el ICO o el IMSERSO. Ahí está el principal riesgo de que el resultado se aleje de lo previsto."
      ]}
    ms0 = [m for c in d["consejos"] for m in c["medidas"] if "marco" in m]
    d["periodo"]["contexto"]["parrafos"] = [p.replace("{MULTI}", str(sum(1 for m in ms0 if m["marco"]["nivel"] == "multinivel"))).replace("{TOTAL}", str(len(ms0))) for p in d["periodo"]["contexto"]["parrafos"]]
    cab = open(F, encoding="utf-8").read().split("\nperiodo:")[0] + "\n"
    open(F, "w", encoding="utf-8").write(cab + yaml.safe_dump(d, allow_unicode=True, sort_keys=False, width=4000))
    ms = [m for c in d["consejos"] for m in c["medidas"]]
    import collections
    print("faltan:", falt)
    for k in ("ciclo", "lowi", "wilson", "nivel", "consenso", "prevision"):
        print(k, dict(collections.Counter(m["marco"][k] for m in ms if "marco" in m)))
    print("hood", dict(collections.Counter(h for m in ms if "marco" in m for h in m["marco"]["hood"])))

if __name__ == "__main__":
    main()
