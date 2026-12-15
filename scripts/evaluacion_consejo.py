"""Añade a medidas/consejo_ministros.yaml las normas del BOE, las medidas nuevas y el análisis
de política pública de cada medida (fase de evaluación, problema, objetivo, instrumento, lógica,
criterios, riesgos, indicadores y juicio). Ejecutar una vez tras editar EVAL."""
import yaml, pathlib

RAIZ = pathlib.Path(__file__).resolve().parent.parent
F = RAIZ / "medidas" / "consejo_ministros.yaml"
BOE = "https://www.boe.es/diario_boe/txt.php?id="

# --- normas del BOE (publicación, entrada en vigor, efectos) ---
NORMA = {
 "cm-1006-vivienda": ("Real Decreto-ley 29/2026", "BOE-A-2026-20823", "2026-10-07", "2026-10-08", None),
 "cm-1006-indefinidos": ("Real Decreto-ley 28/2026", "BOE-A-2026-20822", "2026-10-07", "2026-11-15", None),
 "cm-1013-ceuta": ("Real Decreto-ley 30/2026", "BOE-A-2026-21318", "2026-10-14", "2026-10-15", None),
 "cm-1013-autoconsumo": ("Reales Decretos 1063, 1064 y 1065/2026", "BOE-A-2026-24925", "2026-11-27", "2026-11-28", None),
 "cm-1020-seguridad-social": ("Real Decreto-ley 31/2026", "BOE-A-2026-21872", "2026-10-21", "2026-10-21", None),
 "cm-1020-tensionadas": ("Real Decreto 851/2026", "BOE-A-2026-21951", "2026-10-22", "2026-10-23", None),
 "cm-1020-universitaria": ("Real Decreto 850/2026", "BOE-A-2026-21950", "2026-10-22", "2026-10-23", None),
 "cm-1020-incendios": ("Real Decreto 849/2026", "BOE-A-2026-21948", "2026-10-22", "2026-10-23", None),
 "cm-1103-urda": ("Real Decreto-ley 32/2026", "BOE-A-2026-23104", "2026-11-04", "2026-11-04", None),
 "cm-1110-familias": ("Real Decreto-ley 35/2026", "BOE-A-2026-23604", "2026-11-11", "2026-11-12", None),
 "cm-1110-dana": ("Real Decreto-ley 33/2026", "BOE-A-2026-23602", "2026-11-11", "2026-11-12", None),
 "cm-1110-dependencia": ("Real Decreto-ley 36/2026", "BOE-A-2026-23605", "2026-11-11", "2026-11-12", None),
 "cm-1117-smi": ("Real Decreto 1013/2026", "BOE-A-2026-24189", "2026-11-19", "2027-01-01", "2027-01-01"),
 "cm-1117-irpf-smi": ("Real Decreto-ley 38/2026", "BOE-A-2026-24120", "2026-11-18", "2026-11-19", "2027-01-01"),
 "cm-1117-financiacion": ("Real Decreto-ley 38/2026", "BOE-A-2026-24120", "2026-11-18", "2027-01-01", "2027-01-01"),
 "cm-1117-funcionarios": ("Real Decreto-ley 37/2026", "BOE-A-2026-24119", "2026-11-18", "2026-11-19", "2027-01-01"),
 "cm-1117-transparencia": ("Real Decreto-ley 39/2026", "BOE-A-2026-24121", "2026-11-18", "2026-11-19", None),
 "cm-1117-telecos": ("Real Decreto 1026/2026", "BOE-A-2026-24190", "2026-11-19", "2027-01-01", "2027-01-01"),
 "cm-1120-ets2": ("Real Decreto-ley 41/2026", "BOE-A-2026-24438", "2026-11-21", "2026-11-22", "2028-01-01"),
 "cm-1124-permisos": ("Real Decreto-ley 42/2026", "BOE-A-2026-24700", "2026-11-25", "2026-11-26", "2027-03-01"),
 "cm-1124-banca": ("Real Decreto-ley 43/2026", "BOE-A-2026-24701", "2026-11-25", "2026-11-26", "2027-01-01"),
 "cm-1124-autonomos": ("Real Decreto-ley 43/2026", "BOE-A-2026-24701", "2026-11-25", "2026-11-26", "2027-01-01"),
 "cm-1124-credito": ("Real Decreto-ley 44/2026", "BOE-A-2026-24702", "2026-11-25", "2026-11-26", None),
 "cm-1124-transporte": ("Real Decreto-ley 45/2026", "BOE-A-2026-24703", "2026-11-25", "2026-11-26", "2027-01-01"),
}
CONVALIDA = {  # resolución del Congreso publicada en el BOE
 "Real Decreto-ley 29/2026": ("convalidado", "2026-11-12", "BOE-A-2026-23755"),
 "Real Decreto-ley 28/2026": ("derogado", "2026-11-12", "BOE-A-2026-23754"),
 "Real Decreto-ley 30/2026": ("convalidado", "2026-11-18", "BOE-A-2026-24291"),
 "Real Decreto-ley 31/2026": ("convalidado", "2026-11-18", "BOE-A-2026-24292"),
 "Real Decreto-ley 32/2026": ("convalidado", "2026-11-18", "BOE-A-2026-24293"),
 "Real Decreto-ley 33/2026": ("convalidado", "2026-11-18", "BOE-A-2026-24294"),
 "Real Decreto-ley 35/2026": ("convalidado", "2026-11-18", "BOE-A-2026-24296"),
 "Real Decreto-ley 36/2026": ("convalidado", "2026-11-18", "BOE-A-2026-24297"),
 "Real Decreto-ley 37/2026": ("convalidado", "2026-11-26", "BOE-A-2026-25020"),
 "Real Decreto-ley 38/2026": ("convalidado", "2026-11-26", "BOE-A-2026-25021"),
 "Real Decreto-ley 39/2026": ("convalidado", "2026-11-26", "BOE-A-2026-25022"),
 "Real Decreto-ley 41/2026": ("convalidado", "2026-11-26", "BOE-A-2026-25024"),
}

# --- medidas nuevas ---
NUEVAS = {
 "2026-11-10": [dict(
    id="cm-1110-dependencia", titulo="Más dinero para la dependencia", forma="Real Decreto-ley", tema="cuidados",
    cifra="7.240 M€", cifra_txt="de gasto del Estado en dependencia en 2027, récord según el Gobierno",
    que="Sube las cuantías del nivel mínimo que paga el Estado por cada persona dependiente y fija el nivel acordado con las comunidades para 2027.",
    quien="Personas en situación de dependencia y sus familias", estado="convalidado",
    vigilar="Si baja la lista de espera y el tiempo hasta recibir la ayuda en cada comunidad.",
    exposicion=[{"indicador": "mayores_pct", "sentido": "alto", "lectura": "Más mayores de 65, más personas dependientes."}])],
}
NUEVO_CONSEJO = dict(
  fecha="2026-12-09", titulo="Vivienda para jóvenes y Canarias",
  nota="Segundo Consejo en funciones. Sin decretos-ley: avales, emergencias y operaciones de deuda de las comunidades.",
  fuentes=["https://www.lamoncloa.gob.es/consejodeministros/referencias/Paginas/2026/20261209-referencia-rueda-de-prensa-ministros.aspx?qfr=16",
           "https://www.lamoncloa.gob.es/consejodeministros/resumenes/Paginas/2026/091226-rueda-prensa-ministros.aspx"],
  medidas=[
   dict(id="cm-1209-avales", titulo="Avales para la primera vivienda de jóvenes", forma="Acuerdo", tema="vivienda",
        cifra="113 M€", cifra_txt="en garantías de Castilla y León para 2026 y 2027, más 35 en Canarias y 5 en Galicia",
        que="El Estado autoriza a tres comunidades a avalar hipotecas de primera vivienda: menores de 40 en Castilla y León, menores de 46 en Galicia y vivienda asequible en Canarias.",
        quien="Jóvenes que compran su primera vivienda", estado="aprobado",
        vigilar="Cuántas hipotecas se firman con aval y si suben los precios donde se aplica.",
        reparto={"C07": 113.0, "C05": 35.0, "C12": 5.0},
        exposicion=[{"indicador": "hipotecas_pc", "sentido": "alto", "lectura": "Más hipotecas por habitante, más uso potencial del aval."},
                    {"indicador": "jovenes_pct", "sentido": "alto", "lectura": "Más jóvenes."}]),
   dict(id="cm-1209-canarias-migrantes", titulo="Atención humanitaria a migrantes en Canarias", forma="Acuerdo de emergencia", tema="territorios",
        cifra="17,8 M€", cifra_txt="para la atención a personas llegadas por mar",
        que="Gasto de emergencia del Ministerio de Inclusión para acogida y atención básica.",
        quien="Migrantes llegados a Canarias", estado="aprobado",
        vigilar="Plazas de acogida ocupadas y tiempo de estancia.", reparto={"C05": 17.8}),
   dict(id="cm-1209-dana-ibi", titulo="Compensar a los ayuntamientos de la DANA de 2024", forma="Acuerdo", tema="emergencias",
        cifra="5 M€", cifra_txt="para cubrir las exenciones de IBI y del impuesto de actividades económicas",
        que="Compensa a los ayuntamientos lo que dejaron de ingresar por las exenciones a afectados. 26 de los 78 aún no lo han pedido.",
        quien="Ayuntamientos afectados por la DANA de octubre de 2024", estado="aprobado",
        vigilar="Cuántos ayuntamientos lo reclaman.", zonas=["P46"], zonas_txt="Municipios afectados de la provincia de Valencia"),
  ])

# --- análisis de política pública ---
# fase: implantacion (en vigor y produciendo efectos: evaluación de principio de medida)
#       ex_ante (aún no produce efectos o puede decaer: evaluación previa)
#       sin_efecto (derogada antes de aplicarse)
# criterios: pertinencia (¿responde a un problema medido?), diseno (focalización y coherencia), evaluabilidad (¿hay datos y punto de partida?)
E = {}
def ev(i, fase, problema, objetivo, instrumento, logica, pert, dis, evb, riesgos, indic, lectura, juicio, pend=None, datos=None):
    E[i] = dict(fase=fase, problema=problema, objetivo=objetivo, instrumento=instrumento, logica=logica,
                criterios=dict(pertinencia=pert, diseno=dis, evaluabilidad=evb), riesgos=riesgos,
                indicadores=indic, pendientes=pend or [], primera_lectura=lectura, juicio=juicio,
                **({"primeros_datos": datos} if datos else {}))

ev("cm-1006-vivienda", "implantacion",
   "El alquiler sube por encima de los salarios: los precios de la vivienda crecen un 11,9 % anual y el 16,7 % de los hogares paga un alquiler de mercado.",
   "Proteger a los inquilinos actuales y abaratar el acceso a la primera vivienda.",
   "Mixto: regulación (prórrogas, límites, antidesahucios), beneficio fiscal (deducción del 10 % del alquiler) y crédito público (línea ICO).",
   "Si el inquilino puede quedarse más tiempo y deduce parte de la renta, baja su esfuerzo; si el comprador joven accede a crédito sin interés, compra antes y sale del alquiler.",
   "alta", "media", "media",
   ["La deducción puede trasladarse al precio si la oferta no crece.", "La línea ICO empuja la demanda de compra en un mercado sin oferta suficiente.", "Los límites pueden retirar viviendas del alquiler de larga duración."],
   ["alquiler", "precio_vivienda", "hogares_alquiler", "compraventas_pc", "hipotecas_pc"],
   "Marzo de 2027, con las compraventas e hipotecas de enero; el índice de alquiler del INE de 2026 no llega hasta finales de 2027.",
   "Es la medida más ambiciosa del periodo y ataca un problema que los datos confirman. El riesgo está en el diseño: dos de sus tres palancas (deducción y crédito) aumentan la demanda sin tocar la oferta. Su éxito se juzgará por el precio del alquiler y no por el número de beneficiarios.",
   ["Préstamos ICO concedidos y a qué edades y rentas", "Desahucios suspendidos (CGPJ)"],
   "En vigor desde el 8 de octubre y convalidado por un voto el 12 de noviembre. Aún no hay datos de uso de la línea ICO ni de la deducción, que se aplicará en la renta de 2026.")
ev("cm-1006-indefinidos", "sin_efecto",
   "La inestabilidad de los contratos de alquiler.", "Prorrogar de forma automática los contratos al vencer.",
   "Regulación del contrato de arrendamiento.",
   "Si el contrato se renueva solo, el inquilino no afronta subidas ni mudanzas forzosas.",
   "alta", "baja", "baja",
   ["Retirada de viviendas del mercado de alquiler.", "Inseguridad jurídica para los propietarios pequeños."],
   ["hogares_alquiler"], "No procede.",
   "Iba a entrar en vigor el 15 de noviembre, pero el Congreso lo derogó el 12. No llegó a aplicarse un solo día, así que no hay nada que evaluar más allá del diseño.")
ev("cm-1006-seguro-agrario", "implantacion",
   "Borrascas e incendios han dañado cosechas y el seguro agrario es caro para muchos productores.",
   "Abaratar la prima para que más explotaciones se aseguren.",
   "Gasto: subvención de la prima.",
   "Si la prima baja, más agricultores se aseguran y el Estado paga menos ayudas de emergencia después.",
   "alta", "alta", "baja",
   ["Que las ayudas lleguen después de la campaña y no cambien la decisión de asegurarse."],
   [], "Con el informe anual de Agroseguro sobre la campaña 2026.",
   "Medida bien diseñada y con lógica de prevención: subvencionar el seguro sale más barato que pagar daños sin cubrir. Falta un dato territorial público para medir su efecto.",
   ["Superficie y explotaciones aseguradas por provincia (Agroseguro, ENESA)"])
ev("cm-1013-ceuta", "implantacion",
   "Ceuta afronta una crisis migratoria con miles de llegadas y un presupuesto municipal insuficiente.",
   "Garantizar los servicios esenciales de la ciudad.", "Transferencia financiera extraordinaria.",
   "Si la ciudad recibe liquidez, mantiene los servicios mientras dura la crisis.",
   "alta", "media", "baja",
   ["Que sea un parche sin financiación estable para una crisis que continúa."],
   [], "Con la liquidación del presupuesto de Ceuta de 2026.",
   "Respuesta de emergencia razonable. No resuelve la financiación estructural de la ciudad, y los datos del 7 de diciembre (3.974 plazas de acogida ocupadas y 3.896 menores atendidos) indican que la presión sigue.",
   ["Gasto de la ciudad en servicios de acogida", "Plazas de acogida ocupadas"])
ev("cm-1013-autoconsumo", "implantacion",
   "El autoconsumo y las comunidades energéticas crecen sin reglas claras de conexión y reparto.",
   "Facilitar que vecinos y pymes produzcan y compartan energía renovable.", "Regulación.",
   "Si conectarse a la red y compartir energía es más fácil, más hogares instalan placas y baja su factura.",
   "media", "alta", "media",
   ["Que la burocracia de las distribuidoras siga frenando las conexiones."],
   ["peso_energia", "ipc_electricidad"], "Con el registro de autoconsumo del Ministerio para la Transición Ecológica en 2027.",
   "Las tres normas se aprobaron el 26 de noviembre y están en vigor. Es una medida de largo plazo: su efecto en la factura no se verá hasta que haya instalaciones nuevas.",
   ["Potencia de autoconsumo instalada por provincia", "Comunidades energéticas inscritas"])
ev("cm-1013-juventud", "implantacion",
   "El paro de los menores de 25 años es del 23,3 %, más del doble que el general.",
   "Coordinar las políticas de empleo, vivienda y protección para jóvenes hasta 2028.", "Planificación.",
   "Si los ministerios coordinan sus programas, llegan mejor a los jóvenes.",
   "alta", "baja", "media",
   ["Un plan sin presupuesto propio corre el riesgo de quedarse en una lista de intenciones."],
   ["paro_juvenil", "jovenes_pct"], "Enero de 2027, con la EPA del cuarto trimestre.",
   "El problema es real, pero un plan de acción no es una medida: su eficacia dependerá de los programas que lo concreten.")
ev("cm-1013-contratacion", "ex_ante",
   "Las borrascas dañaron municipios de Andalucía y Extremadura con paro alto.",
   "Que los ayuntamientos contraten a personas paradas para las reparaciones.", "Gasto: subvención al empleo público temporal.",
   "Si el SEPE paga los contratos, los ayuntamientos reparan antes y se reduce el paro local mientras duran las obras.",
   "media", "media", "media",
   ["Empleo temporal sin efecto duradero en el paro."],
   ["paro"], "Cuando se publique el real decreto y empiecen los contratos.",
   "El Consejo solo autorizó la tramitación urgente; el real decreto aún no está en el BOE. Toca evaluar el diseño: es útil para reconstruir, pero su efecto en el paro será temporal.")
ev("cm-1020-seguridad-social", "implantacion",
   "Muchas familias con un solo adulto no cobran la pensión de alimentos y el riesgo de pobreza afecta al 25,7 % de la población.",
   "Ampliar la protección social a situaciones que no estaban cubiertas.", "Prestaciones de la Seguridad Social.",
   "Si el Estado adelanta la pensión impagada y cubre nuevas bajas, las familias afectadas tienen ingresos más estables.",
   "alta", "alta", "media",
   ["Bajo uso por desconocimiento de las nuevas prestaciones."],
   ["pobreza", "fin_de_mes"], "Junio de 2027, con la Encuesta de Condiciones de Vida de 2026 (solo recogerá dos meses de la medida).",
   "Medida focalizada y barata en relación con su efecto. Cubre huecos concretos del sistema. Para evaluarla hacen falta los datos de solicitudes, que la Seguridad Social no publica por provincia.",
   ["Solicitudes del anticipo del Fondo de Garantía de Pensiones de Alimentos", "Bajas por menopausia concedidas"])
ev("cm-1020-tensionadas", "implantacion",
   "En las zonas tensionadas el alquiler crece más rápido que la renta.",
   "Financiar vivienda asequible en los 317 municipios declarados tensionados.", "Transferencia a comunidades.",
   "Si hay más vivienda asequible en esos municipios, baja la presión sobre el alquiler.",
   "alta", "media", "media",
   ["Cataluña concentra dos tercios del dinero porque es la que más zonas ha declarado: premia la declaración, no la necesidad."],
   ["alquiler", "hogares_alquiler"], "Con el índice del alquiler del INE (anual) y los datos municipales del Sistema Estatal de Referencia.",
   "Coherente con la Ley de Vivienda, pero el reparto depende de qué comunidades declaran zonas tensionadas. 180 millones es poco para cambiar el mercado, aunque sirve de ensayo.",
   ["Viviendas asequibles financiadas por municipio"])
ev("cm-1020-universitaria", "implantacion",
   "Los estudiantes desplazados compiten con las familias por el alquiler en las ciudades universitarias.",
   "Crear unas 2.000 plazas de alojamiento universitario.", "Gasto: inversión.",
   "Si hay más residencias, menos estudiantes buscan piso y se alivia el alquiler en esas ciudades.",
   "media", "alta", "baja",
   ["2.000 plazas son pocas frente a la demanda."],
   [], "Cuando las plazas estén listas, previsiblemente el curso 2027-2028.",
   "Bien enfocada pero de escala pequeña. Su efecto en el alquiler general será difícil de medir.",
   ["Plazas de residencia universitaria por provincia"])
ev("cm-1020-incendios", "implantacion",
   "Los incendios de 2026 dañaron explotaciones agrarias.", "Compensar daños y abaratar el seguro.", "Gasto: ayudas directas.",
   "Si se compensa a tiempo, las explotaciones no cierran.", "alta", "media", "baja",
   ["Ayudas que llegan tarde."], [], "Con el pago de las ayudas.",
   "Medida de emergencia, de importe pequeño (9 millones). Se evalúa por la rapidez del pago más que por su efecto.")
ev("cm-1027-zona-catastrofica", "implantacion",
   "La DANA «Adam» dejó siete muertos y daños en 45 territorios.", "Abrir la vía a ayudas a familias, empresas y ayuntamientos.",
   "Declaración administrativa que habilita ayudas.", "Si se declara la zona, se pueden pagar ayudas con procedimientos rápidos.",
   "alta", "alta", "media", ["Tramitación lenta de las ayudas."], [], "A los tres meses, con el balance de ayudas pagadas.",
   "Paso previo necesario. Se completa con el decreto de 182 millones del 10 de noviembre.")
ev("cm-1027-pacto-toledo", "implantacion",
   "La Seguridad Social tiene déficit y el 21 % de la población supera los 65 años.",
   "Pasar al Estado gastos que no son pensiones contributivas, como recomienda el Pacto de Toledo.", "Transferencia presupuestaria.",
   "Si el Estado asume gastos impropios, las cuentas de la Seguridad Social se equilibran sin tocar pensiones.",
   "alta", "alta", "media", ["Mueve el déficit de un balance a otro sin reducirlo."],
   ["mayores_pct", "deuda_publica"], "Con el cierre de las cuentas públicas de 2026 (marzo de 2027).",
   "Es contabilidad pública más que una medida con efecto en los ciudadanos: no cambia ninguna pensión.")
ev("cm-1027-transporte-islas", "implantacion",
   "Los residentes en islas y en Ceuta y Melilla dependen del avión y el barco.", "Mantener los descuentos al transporte.",
   "Gasto: subvención.", "Si el descuento se mantiene, el coste de desplazarse no sube.", "alta", "media", "baja",
   ["Subvenciones al billete que pueden acabar en el precio."], [], "Con las cifras de pasajeros residentes de 2026.",
   "Gasto recurrente que se cubre con el Fondo de Contingencia porque los presupuestos están prorrogados.")
ev("cm-1103-urda", "implantacion",
   "El accidente ferroviario de Urda dejó víctimas y cortó la alta velocidad entre Madrid y Andalucía.",
   "Ayudar a las víctimas y limitar el coste del transporte alternativo.", "Gasto y regulación de precios.",
   "Si se adelantan ayudas e indemnizaciones, las familias no esperan años a los seguros.", "alta", "alta", "baja",
   [], [], "Con la reapertura de la línea.", "Respuesta rápida y bien acotada. Se evalúa por plazos de pago.")
ev("cm-1103-plan-veo", "implantacion",
   "Las gafas no están en la sanidad pública y pesan más en los hogares con menos renta.",
   "Que ningún menor se quede sin gafas por dinero.", "Transferencia: ayuda de 100 euros por menor.",
   "Si la ayuda cubre parte del coste, más familias de renta baja corrigen la visión de sus hijos y mejora su rendimiento escolar.",
   "media", "media", "baja",
   ["Ayuda universal y no ligada a la renta: llega también a quien no la necesita."],
   ["renta_hogar", "natalidad"], "Con el balance de solicitudes de 2026.",
   "Útil pero poco focalizada. Sería más eficaz si dependiera de la renta.", ["Ayudas concedidas por provincia"])
ev("cm-1103-granada", "implantacion",
   "Los terremotos de Granada causaron 72.000 reclamaciones al Consorcio de Seguros.", "Agilizar las tasaciones de daños.",
   "Gasto: refuerzo administrativo.", "Si hay más peritos, se cobran antes las indemnizaciones.", "alta", "alta", "media", [], [],
   "Con los plazos de pago del Consorcio.", "Medida de gestión. Se evalúa por el tiempo de tramitación.")
ev("cm-1103-formacion", "implantacion",
   "El paro está en el 10,2 % y la formación en las empresas no llega igual a todas las provincias.",
   "Ampliar la formación para el empleo.", "Gasto.", "Si más trabajadores se forman, mejora su empleabilidad.",
   "media", "media", "baja", ["Formación que no se ajusta a lo que piden las empresas."], ["paro"],
   "Con la memoria de Fundae de 2026.", "Ampliación de crédito sin cambios de diseño. Difícil de evaluar sin datos de resultados por curso.")
ev("cm-1110-familias", "implantacion",
   "Las familias con un solo adulto tienen el mayor riesgo de pobreza y no tenían reconocimiento oficial común en toda España.",
   "Reconocer a las familias monoparentales y equiparar las de dos hijos con las numerosas.", "Mixto: reconocimiento legal, beneficios fiscales y prestaciones.",
   "Si tienen un título oficial, acceden a los mismos descuentos y ayudas que las familias numerosas, y baja su riesgo de pobreza.",
   "alta", "alta", "media",
   ["Que las comunidades tarden en expedir el título y los beneficios no lleguen."],
   ["pobreza", "fin_de_mes", "renta_hogar"], "Junio de 2027 (ECV 2026), aunque el efecto pleno se verá en la ECV de 2027.",
   "Una de las medidas mejor justificadas del periodo: el problema está medido, la población está bien definida y la medida actúa sobre ella. Su eficacia depende de que el título se expida rápido.",
   ["Títulos de familia monoparental expedidos por comunidad", "Hogares monoparentales en riesgo de pobreza (ECV)"],
   "En vigor desde el 12 de noviembre y convalidado el 18. Aún no hay títulos expedidos publicados.")
ev("cm-1110-dana", "implantacion",
   "La DANA de octubre dañó negocios, cosechas y servicios municipales.", "Ayudar a reabrir negocios y reparar daños.",
   "Gasto: ayudas directas a tanto alzado.", "Si la ayuda llega rápido, los negocios no cierran.", "alta", "media", "media",
   ["Ayudas iguales para daños muy distintos."], ["empresas_pc"], "A los tres meses, con las ayudas pagadas.",
   "Las ayudas a tanto alzado (5.000 y 10.000 euros) son rápidas pero poco precisas. Se evaluará por el porcentaje pagado y el cierre de empresas en las zonas afectadas.",
   ["Ayudas pagadas por municipio"])
ev("cm-1110-dependencia", "implantacion",
   "Miles de personas esperan meses para recibir la ayuda a la que tienen derecho; la lista de espera bajó un 22,7 % en un año, pero sigue alta.",
   "Financiar más a las comunidades por cada persona dependiente para acortar la espera.", "Transferencia a comunidades.",
   "Si el Estado paga más por persona atendida, las comunidades resuelven más expedientes.",
   "alta", "media", "media",
   ["Que el dinero sustituya gasto autonómico en lugar de sumarse."],
   ["mayores_pct"], "Cada mes, con las estadísticas del IMSERSO.",
   "Bien orientada y con un indicador claro: la lista de espera. Gran parte del dinero llega en 2027, así que el efecto se verá el año que viene.",
   ["Lista de espera de la dependencia por comunidad (IMSERSO)", "Tiempo medio de tramitación"])
ev("cm-1110-agua", "implantacion",
   "El Mediterráneo y Canarias sufren escasez de agua.", "Ampliar desaladoras y obras hidráulicas.", "Inversión pública.",
   "Si hay más agua desalada, baja la dependencia de las lluvias y de los trasvases.", "alta", "media", "baja",
   ["Coste de la energía de las desaladoras y precio final del agua."], [], "Cuando entren en servicio las obras (años).",
   "Inversión de largo plazo. Hoy solo se puede evaluar el calendario de obra.")
ev("cm-1117-smi", "ex_ante",
   "El salario mínimo pierde poder de compra con la inflación en el 4,1 %.", "Subirlo un 5,3 %, hasta 1.286 euros al mes en 14 pagas.",
   "Regulación del salario.", "Si sube el sueldo mínimo, suben los ingresos de los trabajadores peor pagados; si la subida es mayor que la productividad, algunas empresas contratan menos.",
   "alta", "media", "alta",
   ["Menos contratación en provincias con sueldos y productividad bajos.", "Más economía sumergida en el empleo del hogar y el campo."],
   ["paro", "renta_hogar", "pib_pc", "ipc"], "Abril de 2027, con la EPA del primer trimestre; la afiliación mensual da una pista antes.",
   "La subida real ronda el 1,2 % tras la inflación. El riesgo está en el territorio: pesa más donde la renta y el PIB por habitante son bajos. Es la medida con mejor punto de partida para evaluar.")
ev("cm-1117-irpf-smi", "ex_ante",
   "Con la subida del salario mínimo, quienes lo cobran empezarían a pagar IRPF.", "Que el salario mínimo siga sin tributar.",
   "Beneficio fiscal: deducción.", "Si no tributan, la subida bruta llega entera al bolsillo.", "alta", "alta", "media",
   ["Coste recaudatorio y escalón fiscal para quien gana algo más."], ["renta_hogar"], "Con la campaña de la renta de 2027, en 2028.",
   "Coherente con la subida del salario mínimo. Su efecto real se verá cuando se declare la renta de 2027.")
ev("cm-1117-financiacion", "ex_ante",
   "Las comunidades pagan sanidad, educación y dependencia y necesitan saber con qué dinero cuentan en 2027.",
   "Anticipar 170.529 millones a las comunidades, un 8,1 % más.", "Financiación territorial.",
   "Si saben lo que recibirán, pueden planificar el gasto aunque no haya presupuestos.", "alta", "media", "media",
   ["Sin presupuestos generales, se actualiza con los datos de recaudación previstos."], ["deuda_publica"],
   "Con la liquidación de 2027, en 2029.", "Gestión ordinaria necesaria con presupuestos prorrogados.")
ev("cm-1117-funcionarios", "ex_ante",
   "Los sueldos públicos pierden poder de compra con la inflación.", "Subirlos un 4,5 % en 2027.", "Gasto de personal.",
   "Si suben, se mantiene el poder de compra de 546.000 empleados.", "media", "media", "alta",
   ["Coste sin presupuesto aprobado."], ["ipc"], "Con la ejecución presupuestaria de 2027.",
   "Mantiene el poder de compra si la inflación baja del 4,5 %.")
ev("cm-1117-transparencia", "implantacion",
   "La brecha salarial entre hombres y mujeres persiste y los periodos de prueba largos dejan desprotegidos a los nuevos contratados.",
   "Transponer la directiva europea de transparencia salarial.", "Regulación laboral.",
   "Si las ofertas publican el sueldo y no se pregunta el anterior, se reduce la discriminación salarial.",
   "alta", "alta", "baja",
   ["Cumplimiento desigual en las pymes."], ["paro_juvenil"], "Con la Encuesta de Estructura Salarial de 2027.",
   "Obligatoria por la Unión Europea. Su efecto en la brecha tardará años en verse.", ["Brecha salarial por comunidad (INE)"])
ev("cm-1117-telecos", "ex_ante",
   "Hay zonas rurales sin conexión rápida y hogares que no pueden pagarla.", "Garantizar 100 megas a todos y una tarifa social.",
   "Regulación: obligación de servicio universal.", "Si la conexión es un derecho, se cierra la brecha digital.", "media", "alta", "baja",
   [], ["pobreza"], "En 2027, con las solicitudes de la tarifa social.", "Entra en vigor el 1 de enero. Medida de largo plazo.")
ev("cm-1120-ets2", "ex_ante",
   "La Unión Europea pondrá precio al CO2 de la calefacción y los carburantes desde 2028.",
   "Trasponer el mercado de emisiones y poder optar al Fondo Social para el Clima.", "Regulación de mercado e impuesto implícito.",
   "Si el CO2 cuesta, se consume menos combustible fósil; el Fondo compensa a los hogares vulnerables.",
   "alta", "media", "media",
   ["Subida de la factura en hogares de renta baja antes de que llegue la compensación."],
   ["peso_energia", "renta_hogar", "ipc_electricidad"], "En 2028, cuando empiece a aplicarse.",
   "Obligatoria por la Unión Europea. El reto es que el Fondo Social llegue a los hogares antes que la subida del precio.")
ev("cm-1124-permisos", "ex_ante",
   "La natalidad está en 6,5 nacimientos por cada mil habitantes y los permisos españoles siguen por debajo de los de los países nórdicos.",
   "Alargar los permisos y crear el de duelo.", "Prestaciones de la Seguridad Social.",
   "Si cuidar a un hijo cuesta menos en tiempo e ingresos, se reparte mejor el cuidado y puede subir la natalidad.",
   "alta", "alta", "alta",
   ["Puede decaer si no se convalida el 22 de diciembre."], ["natalidad", "jovenes_pct"],
   "Las semanas nuevas se pueden pedir desde el 1 de marzo de 2027; efecto en natalidad, años.",
   "Bien diseñada, pero pendiente del Congreso. Si se convalida, se aplicará a nacimientos desde el 26 de noviembre.")
ev("cm-1124-banca", "ex_ante",
   "Los bancos tienen beneficios récord por los tipos de interés y falta vivienda asequible.",
   "Prorrogar el impuesto un año y destinar lo recaudado a vivienda.", "Fiscal: impuesto finalista.",
   "Si los bancos pagan más, hay más dinero para vivienda asequible en las comunidades que firmen acuerdos.",
   "media", "media", "media",
   ["Que el impuesto se traslade a comisiones.", "Que no se convalide y decaiga."], ["hogares_alquiler"],
   "Con la recaudación de 2027.", "Pendiente del Congreso. Ligar el reparto a acuerdos de vivienda es una novedad que habrá que vigilar.")
ev("cm-1124-autonomos", "ex_ante",
   "Los autónomos con poca facturación cargan con trámites y pagos a cuenta.", "Reducir su carga fiscal y administrativa.",
   "Fiscal.", "Si pagan menos y hacen menos trámites, mejora su liquidez.", "media", "media", "media",
   ["Va en el mismo decreto que el impuesto a la banca: si cae uno, caen los dos."], ["autonomos_pc"],
   "Con la campaña de la renta de 2027.", "Rebaja razonable, pero su destino está atado al del impuesto a la banca.")
ev("cm-1124-transporte", "ex_ante",
   "El transporte pesa en el gasto de los hogares y el Gobierno quiere menos coches en la carretera.", "Mantener los abonos bonificados en 2027.",
   "Gasto: subvención.", "Si el abono es barato, más gente deja el coche.", "media", "media", "baja",
   ["Subvención amplia que llega también a quien ya usaba el transporte público."], ["jovenes_pct"],
   "Con los viajeros de 2027 de Renfe y la estadística de transporte urbano del INE.",
   "Pendiente del Congreso. Si cae, los abonos suben el 1 de enero.", ["Viajeros de transporte urbano por comunidad (INE)"])
ev("cm-1124-credito", "ex_ante",
   "Los créditos rápidos llegan a TAE muy altas y atrapan a hogares con dificultades.", "Limitar la TAE al 22 % y proteger a los deudores cuando se vende su deuda.",
   "Regulación de precios.", "Si el crédito caro está prohibido, menos hogares entran en espirales de deuda.", "alta", "media", "media",
   ["Que los hogares excluidos del crédito legal acudan a prestamistas sin control."], ["fin_de_mes", "pobreza"],
   "Con los datos del Banco de España sobre crédito al consumo.", "Pendiente del Congreso. El límite se aplica ya de forma provisional.")
ev("cm-1201-desastres", "implantacion",
   "Catorce comunidades tienen daños pendientes de reparar en ayuntamientos.", "Financiar las reparaciones.", "Transferencia.",
   "Si los ayuntamientos reciben dinero, reparan los servicios.", "alta", "media", "baja", [], [], "Con la ejecución de las obras.",
   "Gestión ordinaria de emergencias, permitida a un Gobierno en funciones.")
ev("cm-1201-canarias", "ex_ante",
   "Canarias depende de sus carreteras y el convenio con el Estado acumulaba retrasos.", "Reajustar los pagos del convenio.",
   "Inversión.", "Si se pagan las anualidades, avanzan las obras.", "media", "media", "baja", [], [], "Con la ejecución de 2027.",
   "Reajuste de calendario más que medida nueva.")
ev("cm-1201-salud", "ex_ante", "La investigación sanitaria necesita financiación estable.", "Convocar las ayudas de 2027.", "Gasto.",
   "Si hay convocatoria, los grupos de investigación mantienen sus proyectos.", "media", "alta", "baja", [], [],
   "Con la resolución de la convocatoria.", "Gasto recurrente.")
ev("cm-1209-avales", "ex_ante",
   "Los jóvenes no pueden pagar la entrada de una vivienda aunque podrían asumir la hipoteca.",
   "Avalar la parte de la hipoteca que el banco no financia.", "Garantía pública.",
   "Si la comunidad avala el 20 % que falta, el joven compra sin ahorros previos.",
   "alta", "media", "media", ["Más demanda de compra sin más oferta: puede subir los precios.", "Riesgo de impago a cargo del dinero público."],
   ["hipotecas_pc", "precio_vivienda", "jovenes_pct"], "Con las hipotecas de 2027 (INE, mensual).",
   "Instrumento útil si el problema es la entrada y no el precio. Comparar Castilla y León con el resto permitirá medir su efecto.")
ev("cm-1209-canarias-migrantes", "implantacion",
   "Las llegadas por mar a Canarias desbordan la capacidad de acogida.", "Financiar la atención básica.", "Gasto de emergencia.",
   "Si hay recursos, se atiende con dignidad a quien llega.", "alta", "media", "baja", [], [], "Con las cifras de acogida de Interior y del Ministerio de Inclusión.",
   "Gasto humanitario de emergencia.")
ev("cm-1209-dana-ibi", "implantacion",
   "Los ayuntamientos de la DANA de 2024 dejaron de ingresar por las exenciones fiscales a los afectados.",
   "Compensarles.", "Transferencia.", "Si se compensa, los ayuntamientos no recortan servicios.", "alta", "alta", "baja",
   ["Un tercio de los ayuntamientos no lo ha pedido."], [], "Con las compensaciones pagadas.", "Medida de gestión.")


def main():
    d = yaml.safe_load(open(F, encoding="utf-8"))
    for c in d["consejos"]:
        if c["fecha"] in NUEVAS:
            ids = {m["id"] for m in c["medidas"]}
            for m in NUEVAS[c["fecha"]]:
                if m["id"] not in ids:
                    c["medidas"].append(m)
    if not any(c["fecha"] == NUEVO_CONSEJO["fecha"] for c in d["consejos"]):
        d["consejos"].append(NUEVO_CONSEJO)
    for c in d["consejos"]:
        for m in c["medidas"]:
            if m["id"] == "cm-1013-autoconsumo":
                m.update(titulo="Comunidades energéticas y autoconsumo", forma="Real Decreto", estado="aprobado",
                         cifra_txt="reales decretos sobre conexión a la red, comunidades energéticas y autoconsumo, aprobados el 26 de noviembre",
                         que="El 13 de octubre se autorizó su tramitación urgente y el 26 de noviembre se aprobaron. Regulan las comunidades de energía de vecinos y empresas y el autoconsumo con almacenamiento.")
            if m["id"] in NORMA:
                n, boe, pub, vig, efe = NORMA[m["id"]]
                m["norma"] = n; m["boe"] = BOE + boe; m["publicado"] = pub; m["vigor"] = vig
                if efe: m["efectos"] = efe
                if n in CONVALIDA:
                    est, fch, rb = CONVALIDA[n]
                    m["estado"] = est; m["estado_fecha"] = fch; m["estado_fuente"] = BOE + rb
            if m["id"] in E:
                m["evaluacion"] = E[m["id"]]
            else:
                print("SIN EVALUACIÓN:", m["id"])
    d["periodo"]["balance_convalidacion"] = ("Desde la convocatoria se han aprobado 18 decretos-ley (del 28 al 45 de 2026). El Congreso convalidó 13 y derogó uno, "
        "el de los alquileres. Los cuatro del 24 de noviembre se votan el 22 de diciembre.")
    d["periodo"]["fuente_balance"] = "https://www.boe.es/boe/dias/2026/11/28/"
    d["periodo"]["evaluacion"] = {
        "fecha": "2026-12-10",
        "metodo": "Cada medida se clasifica según si ya produce efectos. Si está en vigor y se aplica, toca una evaluación de puesta en marcha: si el diseño se sostiene, si llega a quien debe y qué dicen los primeros datos. Si aún no produce efectos (porque entra en vigor más adelante, está en tramitación o puede decaer en el Congreso), toca una evaluación previa: si el problema está bien identificado, si el instrumento es coherente y si se podrá medir. Cada una se puntúa en tres criterios (pertinencia, diseño y evaluabilidad) y se cruza con los datos del atlas.",
    }
    ms = [m for c in d["consejos"] for m in c["medidas"]]
    nf = {f: sum(1 for m in ms if m["evaluacion"]["fase"] == f) for f in ("implantacion", "ex_ante", "sin_efecto")}
    baja = sum(1 for m in ms if m["evaluacion"]["criterios"]["evaluabilidad"] == "baja")
    d["periodo"]["evaluacion"]["conclusiones"] = [
      {"titulo": f"{nf['implantacion']} medidas ya se aplican, pero todavía no se pueden medir", "cifra": str(nf["implantacion"]),
       "texto": "Están en vigor desde octubre o noviembre. Los datos que dirán si funcionan, como la EPA, la Encuesta de Condiciones de Vida o el índice del alquiler del INE, no recogerán sus efectos hasta 2027. Por ahora se puede juzgar si el diseño se sostiene y si llegan a quien deben."},
      {"titulo": "Lo que más dinero mueve empieza en 2027", "cifra": "170.529 M€",
       "texto": "El salario mínimo, la financiación de las comunidades, la subida de los funcionarios y el mercado de CO2 aún no tienen efecto. Su evaluación es previa: hoy toca fijar el punto de partida y prever dónde se notarán."},
      {"titulo": "Cinco medidas dependen del 22 de diciembre", "cifra": "22-D",
       "texto": "Los permisos de 20 semanas, el impuesto a la banca, la rebaja a los autónomos, el tope al crédito y los abonos de transporte están en vigor, pero decaen si el Congreso no los convalida. La rebaja a los autónomos y el impuesto a la banca van en el mismo decreto: se salvan o caen juntos."},
      {"titulo": "Vivienda: se ayuda a pagar más que a construir", "cifra": "+11,9 %",
       "texto": "La deducción del alquiler, la línea ICO y los avales a jóvenes ayudan a pagar, pero no crean viviendas. Solo las ayudas a zonas tensionadas y las residencias universitarias añaden oferta, y a pequeña escala. Con el precio de la vivienda subiendo un 11,9 % al año, parte de la ayuda puede acabar en el precio."},
      {"titulo": "Las mejor diseñadas se dirigen a un grupo concreto", "cifra": "3",
       "texto": "Familias monoparentales, mejoras de la Seguridad Social y permisos de nacimiento: el problema está medido, la población está definida y hay un indicador para seguirlas. Las más débiles son las ayudas generales sin condición de renta, como el Plan Veo o los abonos de transporte."},
      {"titulo": f"Faltan datos para evaluar {baja} medidas", "cifra": str(baja),
       "texto": "No hay un dato público, por territorio y periódico, que permita medir su efecto. Los más urgentes: la lista de espera de la dependencia por comunidad, los préstamos ICO concedidos, los títulos de familia monoparental expedidos y las ayudas pagadas por la DANA."},
    ]
    d["periodo"]["evaluacion"]["fases"] = nf
    cab = open(F, encoding="utf-8").read().split("\nperiodo:")[0] + "\n"
    open(F, "w", encoding="utf-8").write(cab + yaml.safe_dump(d, allow_unicode=True, sort_keys=False, width=4000))
    n = sum(len(c["medidas"]) for c in d["consejos"])
    print("medidas:", n, "evaluadas:", sum(1 for c in d["consejos"] for m in c["medidas"] if "evaluacion" in m))

if __name__ == "__main__":
    main()
