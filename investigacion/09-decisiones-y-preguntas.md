# 09 · Decisiones, rectificaciones y preguntas abiertas

**Estado:** registro vivo de investigación.

**Fecha de esta revisión:** 2026-12-06.

## 1. Decisiones de alcance y método

«Aceptada» significa adoptada para dirigir la investigación. No significa que exista una implementación o un beneficio demostrado.

| ID | Decisión | Estado | Razón |
|---|---|---|---|
| D001 | Priorizar mejor aprovechamiento; no aumentar argumentos como objetivo | Aceptada | Dirección explícita del proyecto |
| D002 | Estudiar posiciones altas como preferencia de frontera | Aceptada como objeto de estudio | Su efecto se medirá; el asignador interno conserva libertad |
| D003 | Mantener el presupuesto de argumentos en las comparaciones principales | Aceptada | Permite estudiar distribución sin confundirla con más capacidad de paso |
| D004 | Tratar SIMD como clase explícita, con anchura de preservación | Aceptada como requisito de diseño | Evita ambigüedades de vistas y transiciones |
| D005 | Separar ISA, microarquitectura, plataforma y convención | Aceptada | Cada restricción exige una explicación y solución diferentes |
| D006 | Usar x86-64 como objeto principal y AArch64 como contraste | Alcance inicial | Mantiene un foco implementable sin asumir idénticos presupuestos |
| D007 | No prometer cero spills ni superioridad universal | Aceptada | La vida de valores y las restricciones pueden exceder cualquier banco finito |
| D008 | Mantener Markdown como fuente y generar HTML | Aceptada | Reduce divergencias editoriales y permite lectura offline |
| D009 | Publicar datos negativos y protocolos reproducibles | Aceptada | Una refutación es un resultado válido |
| D010 | Tratar APX, AVX-512, AVX10 y SVE como capacidades de perfiles explícitos | Aceptada | No asumir extensiones o estado habilitado sin verificarlos |
| D011 | Investigar tuplas empaquetadas separando tipo lógico, transporte y memoria | Estudio secundario; prioridad revisada el 2026-12-06 | Se conserva la investigación; el retorno natural por clase pasa a ser la referencia para evitar transferencias y anchuras impuestas por el transporte |
| D012 | Permitir conservar, proyectar o dividir el paquete dentro de una función | Criterio de investigación | Evita prolongar innecesariamente la vida conjunta de sus campos |
| D013 | Mantener el contrato público determinista y especializar variantes internas de forma explícita | Aceptada como requisito | Caller y callee deben acordar ubicación y representación |
| D014 | Identificar la compilación de ejemplos como observación estática | Aceptada | Ensamblador generado no equivale a ejecución conforme ni a mejora medida |
| D015 | Reconocer precedentes de retornos vectoriales y optimización interprocedimental | Aceptada | La aportación debe precisarse frente a técnicas existentes |
| D016 | Conservar seis posiciones de argumentos | Dirección aceptada el 2026-12-06 | Primer subconjunto: hasta seis `u64/i64` o punteros ordinarios de 64 bits; el presupuesto de argumentos mixtos sigue pendiente |
| D017 | Priorizar hasta tres resultados totales en sus bancos naturales | Dirección aceptada; ubicaciones candidatas | Enteros/punteros en GPR y FP escalar en FP/SIMD, con contadores por clase y un límite total; sin empaquetado obligatorio |
| D018 | No exigir 256/512 bits para los resultados escalares pequeños de la base | Dirección aceptada | Las anchuras mayores deben justificarse por tipos, operaciones y coste total, no por reducir el número de nombres de registro |
| D019 | Separar transferencia entre bancos, bypass de ejecución, transición AVX/SSE y potencia/frecuencia | Criterio de investigación | Sus mecanismos y condiciones difieren; no existe una penalización única que pueda asignarse a todos |
| D020 | Medir conjuntamente tiempo y energía por trabajo; explicar la frecuencia por procesador y carga | Criterio de evaluación | Menos instrucciones, vatios o MHz aislados no determinan el coste total |
| D021 | Mantener uniformes las máscaras de clobber por perfil | Requisito del candidato | El número o clase de resultados válidos no convierte posiciones volátiles sin resultado en registros preservados |
| D022 | Contabilizar el puntero de retorno indirecto dentro de las seis posiciones enteras | Fallback candidato; detalles pendientes | Evita añadir un séptimo argumento oculto o reservar permanentemente otro registro |
| D023 | Mantener H6 y hasta tres resultados GPR como referencia frente a H5 | Recomendación de ingeniería; no selección medida | Retirar una posición volátil no crea capacidad para las llamadas de hasta cinco posiciones; H5V y H5P siguen como controles |
| D024 | Implementar primero cero a dos resultados GPR y rechazar firmas todavía no implementadas | Recomendación para el prototipo | Separa capacidad prevista de soporte inicial y evita convertir un fallback provisional en legado |
| D025 | Separar structs lógicos, semántica y transporte | Criterio de comparación | El puntero puede ser apropiado para contextos existentes; un temporal construido para llamar introduce otros costes que deben incluirse |
| D026 | Evaluar por separado límite de entrada, preservación de `R13`, retornos y representación | Criterio metodológico | H6/H5V, H5V/H5P y dos/tres resultados responden preguntas diferentes; no modifican el control de cantidades de H1 |

Las entradas D016–D022 se incorporan en esta revisión del 2026-12-06 y se desarrollan en el [capítulo 12](12-perfil-base-dominios-y-energia.md). Se reconsiderarán mediante los criterios preregistrados de tiempo, energía y regresión de la [metodología](07-metodologia-experimental.md). Las identidades de registros y los contratos aún incompletos no quedan fijados por estas decisiones de prioridad.

D023–D026 registran la comparación del [capítulo 13](13-cinco-vs-seis-argumentos-y-structs.md), también del 2026-12-06. La propuesta de cinco argumentos no se registra como adopción del proyecto; la recomendación conserva H6 y define qué evidencia podría cambiarla. No hay ABI estable ni prototipo conforme.

## 2. Rectificaciones y precisiones de diseño

| Idea preliminar | Tratamiento actual |
|---|---|
| Doce GPR para argumentos como posible base x86 | Retirado como predeterminado; no hay evidencia que lo justifique |
| Usar altos implica más velocidad | Reemplazado por una hipótesis dependiente de instrucciones, asignador y carga |
| Evitar tocar todo registro «usado por el procesador» | Precisado: reducir interferencias con operandos implícitos y respetar recursos especiales o de plataforma |
| Seis argumentos altos, cinco temporales y tres preservados como reparto moderado | Conservado como H6T, explicitando que reduce preservados frente a la referencia con frame apartado |
| Toda mejora de ese reparto demostraría el beneficio de los altos | Rechazado: deben separarse ubicación y cantidad de preservados |
| SIMD preservado sin indicar ancho | Reemplazado por garantías explícitas por perfil y vista |
| Eliminar retrocompatibilidad permite ignorar el host | Precisado: no habrá legado propio que heredar, pero sí contratos externos que respetar |
| Una tupla de tres campos usa siempre tres registros de retorno en System V | Precisado: el agregado ordinario de tres u64 se devuelve por memoria; tres GPR serían una variante propia |
| Un registro ancho implica menor coste que varios escalares | Reemplazado por una comparación que incluye empaquetado, extracción, vida de campos y presión por banco |
| Tres campos de 64 bits caben en un registro NEON | Corregido: necesitan 192 bits; NEON ofrece 128 por entrada, por lo que hace falta otro reparto o un perfil SVE suficiente |
| Los mapas con ocho posiciones GPR/SIMD definen el presupuesto de la base | Rectificado: se conservan como controles; la dirección actual es seis posiciones, con primer subconjunto entero/puntero y conteo mixto pendiente |
| Empaquetar toda tupla pequeña es la opción predeterminada | No adoptado: el retorno directo por clase es la referencia principal; D011 y los capítulos 10–11 permanecen como estudio secundario |
| Cada uso de YMM/ZMM produce una reducción de frecuencia universal | Rechazado: modelo, instrucciones, intensidad, núcleos activos y condiciones de ejecución determinan la respuesta; deben medirse tiempo y energía por trabajo |
| «Domain crossing» identifica una sola penalización fija | Precisado: separar transporte entre bancos, bypass interno, transiciones AVX/SSE y potencia/frecuencia |
| Una posición de retorno sin resultado válido queda preservada | Rechazado en el candidato: la firma define resultados y la máscara de llamada define clobbers; no se exige inicializar posiciones no utilizadas |
| Reducir de seis a cinco argumentos libera siempre un temporal | Precisado: con `R13` volátil, H6 ya permite usarlo como temporal cuando no transporta un argumento; preservarlo sí cambia el reparto |
| Permitir tres retornos obliga a todas las funciones a ocupar tres registros de resultado | Precisado: las firmas con cero a dos no producen un tercero; una terna real sí exige sus tres valores disponibles al retornar |
| Pasar un puntero a un struct elimina el coste de transportar sus campos | Precisado: los campos siguen en el objeto; se deben incluir materialización, accesos, aliasing y reutilización según el caso |

El mapa H6 se añade para comparar cantidades constantes. La cuenta `6 + 5 + 5 + 2 = 18` explica por qué no es posible conservar simultáneamente todas las ventajas pretendidas en dieciséis GPR [04 · Diseño](04-diseno-de-convencion.md).

La rectificación sobre frecuencia se apoya en los modelos y condiciones de [INTEL-SKX-PMU](referencias/README.md#intel-skx-pmu) e [INTEL-AVX512-POWER](referencias/README.md#intel-avx512-power); los ejemplos de bypass y transición se distinguen en [INTEL-OPT](referencias/README.md#intel-opt). Ninguna de estas fuentes aporta por sí sola mediciones de SABI64.

## 3. Preguntas que bloquean una especificación completa

| ID | Pregunta | Evidencia o trabajo necesario |
|---|---|---|
| Q001 | ¿Cuál será el primer host y procesador de evaluación? | Inventario del entorno real y disponibilidad de herramientas |
| Q002 | ¿Qué firmas entran en el primer subconjunto? | Casos de uso y reglas de clasificación completas |
| Q003 | ¿Qué identidad tendrán los perfiles en objetos y punteros de función? | Diseño de backend, símbolos y enlace |
| Q004 | ¿Cuántos y cuáles registros preservados resultan convenientes? | Experimentos con cantidades y cargas controladas |
| Q005 | ¿Qué argumentos implícitos se necesitan? | Modelo del lenguaje/runtime y presupuesto explícito |
| Q006 | ¿Cómo se representan agregados que no caben en registros? | Regla única de pila, paso indirecto o descomposición |
| Q007 | ¿Se preserva estado vectorial completo y en qué banco? | Prototipo conforme y análisis H2 |
| Q008 | ¿Qué reglas de FP, flags, syscalls y señales se admiten? | Especificación de estado y fronteras del host |
| Q009 | ¿Qué garantías de unwind y excepciones son obligatorias? | Necesidades del runtime y soporte del formato de objetos |
| Q010 | ¿Compensa una convención específica frente a especialización interna? | Comparación con mismo compilador, optimizaciones y LTO |
| Q011 | ¿Qué novedad permanece tras revisar antecedentes? | Revisión bibliográfica sistemática |
| Q012 | ¿Qué tuplas justificarían una variante empaquetada en SIMD y con qué orden de campos? | Clasificación por firma/perfil y experimentos secundarios R1–R5 |
| Q013 | ¿Cómo se describen padding y referencias dentro del paquete? | Reglas de validez, lowering y metadata del runtime |
| Q014 | ¿Cuándo extraer un campo o dividir el paquete completo? | Modelo de coste, intervalos de vida y medición por banco |
| Q015 | ¿Qué campos de uso inmediato justifican un retorno híbrido? | Consumidores con direcciones, control y cálculo vectorial |
| Q016 | ¿Qué especializaciones compensan su aumento de código? | Comparación con límites de tamaño y selección estática verificable |
| Q017 | ¿Cómo se cuentan las seis posiciones cuando se admitan argumentos FP, vectoriales o mixtos? | Regla explícita de presupuesto, orden y consumo por clase; no inferir ocho posiciones FP adicionales |
| Q018 | ¿Qué ubicaciones de retorno convienen frente a resultados fijados por instrucciones y reenvío a otras llamadas? | Comparar `R8/R9/R10` con `RAX/RDX/RCX`, conservando seis posiciones enteras y las mismas máscaras |
| Q019 | ¿Qué efectos de cada uno de los cuatro fenómenos aparecen en los procesadores objetivo? | Microarquitectura, secuencias, cargas sostenidas y ráfagas seguidas de trabajo escalar identificadas |
| Q020 | ¿Qué dominio energético, resolución y frecuencia observada permiten distinguir las variantes? | Validar contadores, rangos, intervalos, lotes y actividad ajena; separar energía de paquete de atribución al proceso |
| Q021 | ¿Qué compromisos entre tiempo, energía y tamaño serán aceptables? | Objetivos, márgenes prácticos y límites de regresión preregistrados antes de la evaluación confirmatoria |
| Q022 | ¿Qué bits válidos, reglas FP y tipos vectoriales reales admite el primer contrato de resultados? | Clasificación completa de hasta tres componentes totales, sin contar dos veces vistas solapadas ni convertir candidatos en reglas implícitas |
| Q023 | ¿Cuántas llamadas efectivas requieren una sexta posición contando parámetros implícitos? | Distribución dinámica después de optimizaciones y coste de la ruta excedente en H5V |
| Q024 | ¿Cuándo compensa preservar `R13` en H5P? | Vidas del caller, uso del registro por el callee y coste total frente a H5V |
| Q025 | ¿Qué ternas se producen y qué campos se consumen? | Comparación de tres GPR con fallback completo, incluyendo su puntero dentro del presupuesto de entrada |
| Q026 | ¿Qué structs ya existen y cuáles se construyen para agrupar argumentos? | Preparación y accesos incluidos, vida, aliasing, reutilización y frontera realmente presente |

Q012–Q016 conservan la agenda de empaquetado y especialización como investigación secundaria. Q017–Q022 se añaden el 2026-12-06 para concretar el perfil base y su evaluación; no implican que ya exista evidencia experimental.

Q023–Q026 delimitan la siguiente comparación del capítulo 13. No requieren ampliar el catálogo de ideas antes de completar el subconjunto y observar esos casos.

## 4. Cómo registrar una decisión nueva

Una entrada deberá contener ID, fecha, problema, alternativas, evidencia disponible, elección y criterio de reconsideración. Si se modifica una decisión, se conserva su antecedente y se explica el motivo. Las hipótesis no se cierran como aceptadas solo por coherencia teórica.

Los hechos documentales se registran en [datos/registro-de-evidencia.csv](datos/registro-de-evidencia.csv). Las conclusiones empíricas futuras deberán incluir referencias a experimento, variante y artefactos brutos.
