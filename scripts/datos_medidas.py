"""Conecta los datos nuevos del atlas con las medidas del Consejo de Ministros.
Añade a cada medida los datos de exposición (para el mapa) y los indicadores con los que se medirá,
y quita de 'pendientes' los datos que ya se descargan. Se puede ejecutar varias veces."""
import yaml, pathlib

RAIZ = pathlib.Path(__file__).resolve().parent.parent
F = RAIZ / "medidas" / "consejo_ministros.yaml"

def X(ind, sentido, lectura):
    return {"indicador": ind, "sentido": sentido, "lectura": lectura}

# id: (exposición que se añade, exposición que se quita, indicadores que se añaden, pendientes que se quitan)
D = {
 "cm-1006-vivienda": ([], [], ["retrasos_vivienda", "ejecuciones_pc"], []),
 "cm-1006-indefinidos": ([], [], ["retrasos_vivienda"], []),
 "cm-1006-seguro-agrario": ([X("afiliados_agrarios_pct", "alto", "Donde más gente trabaja en el campo, más explotaciones pueden asegurar sus cosechas."),
                             X("empleo_agrario", "alto", "Más peso de la agricultura en el empleo, más depende la provincia del seguro agrario.")], [],
                            ["afiliados_agrarios_pct", "empleo_agrario"], []),
 "cm-1013-autoconsumo": ([X("pobreza_energetica", "alto", "Donde más hogares no pueden calentar la casa, más ayuda abaratar la luz con autoconsumo.")], [],
                         ["pobreza_energetica"], []),
 "cm-1013-juventud": ([], [], ["paro_registrado_jov"], []),
 "cm-1013-contratacion": ([], [], ["paro_registrado", "afiliacion"], []),
 "cm-1020-seguridad-social": ([X("imv_mono_pc", "alto", "Donde hay más familias monoparentales con pocos recursos, más pesa el anticipo de la pensión de alimentos.")], [],
                              ["imv_monoparentales"], []),
 "cm-1020-tensionadas": ([], [], ["retrasos_vivienda"], []),
 "cm-1020-incendios": ([X("afiliados_agrarios_pct", "alto", "Más empleo en el campo, más explotaciones expuestas a perder la cosecha.")], [], ["empleo_agrario"], []),
 "cm-1027-pacto-toledo": ([X("pensiones_minimos", "alto", "Donde más pensiones se completan hasta el mínimo, más pensionistas con pensiones bajas.")], [],
                          ["pension_media", "pensiones_minimos"], []),
 "cm-1103-plan-veo": ([], [], ["imv_menores"], []),
 "cm-1103-formacion": ([], [], ["afiliacion", "contratos_indefinidos"], []),
 "cm-1110-familias": ([X("imv_mono_pc", "alto", "Más hogares monoparentales con el Ingreso Mínimo Vital, más familias que pueden pedir el título y sus ayudas.")], [],
                      ["imv_monoparentales", "gastos_imprevistos"], []),
 "cm-1110-dana": ([], [], ["autonomos"], []),
 "cm-1110-dependencia": ([X("dependencia_pc", "alto", "Donde más gente espera la ayuda en proporción a sus mayores, más se notará el dinero nuevo.")], [],
                         ["dependencia", "dependencia_pc", "cuidadores"], ["Lista de espera de la dependencia por comunidad (IMSERSO)"]),
 "cm-1110-agua": ([X("afiliados_agrarios_pct", "alto", "Más empleo agrario, más depende la provincia del agua de riego.")], [], ["empleo_agrario"], []),
 "cm-1117-smi": ([X("salarios_bajos", "alto", "Donde más asalariados están en los salarios más bajos, a más gente le sube el sueldo.")], ["pib_pc"],
                 ["salarios_bajos", "salario_medio", "afiliacion"], []),
 "cm-1117-irpf-smi": ([X("salarios_bajos", "alto", "Más asalariados con sueldos bajos, más gente que deja de pagar IRPF.")], [], ["salarios_bajos"], []),
 "cm-1117-funcionarios": ([X("estado_pc", "alto", "Donde hay más empleados del Estado por cada afiliado, más gente cobra la subida."),
                           X("empleo_publico", "alto", "Más peso del empleo público, más se nota en la economía local.")], [],
                          ["empleados_estado", "estado_pc", "empleo_publico"], []),
 "cm-1117-transparencia": ([X("brecha_salarial", "bajo", "Donde las mujeres cobran menos por cada 100 euros de los hombres, más margen tiene la transparencia salarial."),
                            X("temporalidad", "alto", "Más contratos temporales, más gente afectada por el periodo de prueba.")], [],
                           ["brecha_salarial", "temporalidad", "contratos_indefinidos"], ["Brecha salarial por comunidad (INE)"]),
 "cm-1120-ets2": ([X("pobreza_energetica", "alto", "Donde más hogares no pueden calentar la casa, más dura será una calefacción más cara.")], [], ["pobreza_energetica"], []),
 "cm-1124-banca": ([], [], ["retrasos_vivienda"], []),
 "cm-1124-autonomos": ([X("autonomos_pct", "alto", "Donde más pesan los autónomos en el empleo, más se nota la rebaja.")], ["autonomos_pc"],
                       ["autonomos", "autonomos_pct"], []),
 "cm-1124-transporte": ([X("bus_pc", "alto", "Donde más se usa el autobús urbano, más gente aprovechará el abono.")], [],
                        ["bus_pc", "viajeros_bus"], ["Viajeros de transporte urbano por comunidad (INE)"]),
 "cm-1124-credito": ([X("gastos_imprevistos", "alto", "Donde más hogares no pueden afrontar un imprevisto, más se recurre al crédito rápido."),
                      X("retrasos_vivienda", "alto", "Más retrasos en pagar la casa, más hogares endeudados.")], [],
                     ["gastos_imprevistos", "retrasos_vivienda"], []),
 "cm-1209-avales": ([], [], ["ejecuciones_pc"], []),
}

C = yaml.safe_load(open(F, encoding="utf-8"))
n = 0
for cons in C["consejos"]:
    for m in cons["medidas"]:
        if m["id"] not in D:
            continue
        add, quita, inds, pend = D[m["id"]]
        ex = [e for e in (m.get("exposicion") or []) if e["indicador"] not in quita]
        ya = {e["indicador"] for e in ex}
        ex += [e for e in add if e["indicador"] not in ya]
        m["exposicion"] = ex
        ev = m.setdefault("evaluacion", {})
        il = [i for i in (ev.get("indicadores") or []) if i not in quita]
        il += [i for i in inds if i not in il]
        ev["indicadores"] = il
        ev["pendientes"] = [p for p in (ev.get("pendientes") or []) if p not in pend]
        n += 1
yaml.safe_dump(C, open(F, "w", encoding="utf-8"), allow_unicode=True, sort_keys=False, width=200)
print(f"{n} medidas conectadas con los datos nuevos")
