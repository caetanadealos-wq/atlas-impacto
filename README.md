# Atlas del impacto

**¿Qué cambia en tu provincia con el nuevo Gobierno?** Este atlas reúne los datos públicos que permiten medir el efecto de las medidas del Gobierno que salga de las elecciones del 29 de noviembre de 2026, territorio a territorio. Es la base de datos de [La Cuenta Pendiente](https://cuenta-pendiente.es).

El mapa del atlas es privado: está en el panel de La Cuenta Pendiente (`/atlas-privado/`, solo con sesión iniciada). Su código está en `web/atlas-privado/`. GitHub Pages solo publica los datos (`docs/data/`), que lee la web.

## Cómo funciona

1. **Compromisos** (`medidas/compromisos.yaml`). Las medidas económicas de los programas del PP (10 de noviembre de 2026) y de Vox (5 de noviembre de 2026), con las que coinciden, el impacto por territorio (`exposicion`) y recomendaciones clave, cada una con su estado (`prometida`, `anunciada`, `en_tramite`, `aprobada`, `en_vigor`, `descartada`), su meta con cifra o fecha y la norma del BOE cuando exista.
2. **Indicadores** (`catalogo/indicadores.yaml`). Para cada compromiso, los datos oficiales que miden su efecto: paro, precios, vivienda, natalidad, pobreza, renta, empresas, deuda… Cada indicador dice de dónde sale, cada cuánto se publica, con qué detalle territorial y qué pregunta responde.
3. **Fuentes** (`catalogo/fuentes.yaml`). INE, Eurostat, Seguridad Social, SEPE, Ministerio de Vivienda, Sanidad, IMSERSO, Hacienda, Agencia Tributaria, Banco de España y AIReF.
4. **Punto de partida** (`config.yaml`). El último dato publicado antes de que gobierne el nuevo Ejecutivo. Todo se compara con esa foto. Al haber investidura, se cambia `punto_partida` al mes de la toma de posesión.

Los datos se descargan solos los lunes y jueves con GitHub Actions (`.github/workflows/actualizar.yml`) y se guardan en `data/series/` (un JSON por indicador) y `docs/data/atlas.json` (lo que lee el mapa).

## Impacto por territorio

Cada promesa tiene en `exposicion` los datos que indican dónde se notaría más (por ejemplo, el peso de la comida en el gasto para el IVA de los alimentos). El mapa ordena provincias o comunidades de 0 a 100 según ese dato y calcula un índice combinado. La web lo muestra en «Impacto por territorio», con correlaciones entre datos.

## Datos automáticos

| Indicador | Fuente | Detalle | Frecuencia |
|---|---|---|---|
| Tasa de paro | INE, EPA | provincia | trimestral |
| Paro de menores de 25 | INE, EPA | comunidad | trimestral |
| Inflación (IPC) | INE | provincia | mensual |
| Precio de los alimentos | INE, IPC | provincia | mensual |
| Precio de la vivienda | INE, IPV | comunidad | trimestral |
| Precio del alquiler | INE, IPVA | provincia | anual |
| Compraventas de viviendas | INE, ETDP | provincia | mensual |
| Hipotecas sobre viviendas | INE | provincia | mensual |
| Viviendas turísticas | INE | provincia | semestral |
| Nacimientos | INE, EMN | provincia | mensual |
| Riesgo de pobreza (AROPE) | INE, ECV | comunidad | anual |
| Renta media por hogar | INE, ECV | comunidad | anual |
| PIB por habitante | INE, CRE | provincia | anual |
| Empresas activas | INE, DIRCE | provincia | anual |
| Deuda pública | Eurostat | España y UE | trimestral |
| Precio de la electricidad | Eurostat, IPCA | España y UE | mensual |
| Paro comparable con la UE | Eurostat | España y UE | mensual |

Los datos pendientes de automatizar (afiliación y autónomos, paro registrado, bajas laborales, viviendas iniciadas, listas de espera, dependencia, escolarización de 0 a 3 años, precio de la luz, déficit autonómico, recaudación, renta municipal, IMV, pensiones y agua embalsada) están documentados en el catálogo con su fuente.

## Uso local

```bash
pip install -r requirements.txt
python scripts/actualizar.py          # todos los indicadores
python scripts/actualizar.py paro ipc # solo algunos
```

## Añadir un indicador del INE

1. Busca la tabla en la API: `https://servicios.ine.es/wstempus/js/ES/TABLAS_OPERACION/{código}`.
2. Añade una entrada en `catalogo/indicadores.yaml` con `tabla`, un `filtro` (expresión regular sobre el nombre de la serie) y las `medidas` que mide.
3. Ejecuta `python scripts/actualizar.py {id}`.

Los territorios se identifican por el nombre que usa el INE (`catalogo/territorios.json`) y se guardan con el código INE: `ES` para España, `C01`–`C19` para comunidades y `P01`–`P52` para provincias.

## Licencia

Código bajo licencia MIT. Los datos pertenecen a sus fuentes (INE, Eurostat y demás organismos), que permiten su reutilización citando el origen. El mapa base es de [es-atlas](https://github.com/martgnz/es-atlas), con datos del IGN.
