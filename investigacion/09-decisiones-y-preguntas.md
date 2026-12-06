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
| D011 | Investigar tuplas empaquetadas separando tipo lógico, transporte y memoria | Aceptada como objeto de estudio | Dos campos de 64 bits caben en 128; tres requieren más capacidad, sin cambiar por ello el tamaño lógico |
| D012 | Permitir conservar, proyectar o dividir el paquete dentro de una función | Criterio de investigación | Evita prolongar innecesariamente la vida conjunta de sus campos |
| D013 | Mantener el contrato público determinista y especializar variantes internas de forma explícita | Aceptada como requisito | Caller y callee deben acordar ubicación y representación |
| D014 | Identificar la compilación de ejemplos como observación estática | Aceptada | Ensamblador generado no equivale a ejecución conforme ni a mejora medida |
| D015 | Reconocer precedentes de retornos vectoriales y optimización interprocedimental | Aceptada | La aportación debe precisarse frente a técnicas existentes |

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

El mapa H6 se añade para comparar cantidades constantes. La cuenta `6 + 5 + 5 + 2 = 18` explica por qué no es posible conservar simultáneamente todas las ventajas pretendidas en dieciséis GPR [04 · Diseño](04-diseno-de-convencion.md).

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
| Q012 | ¿Qué tuplas se transportarán en SIMD y con qué orden de campos? | Clasificación por firma/perfil y experimentos R1–R5 |
| Q013 | ¿Cómo se describen padding y referencias dentro del paquete? | Reglas de validez, lowering y metadata del runtime |
| Q014 | ¿Cuándo extraer un campo o dividir el paquete completo? | Modelo de coste, intervalos de vida y medición por banco |
| Q015 | ¿Qué campos de uso inmediato justifican un retorno híbrido? | Consumidores con direcciones, control y cálculo vectorial |
| Q016 | ¿Qué especializaciones compensan su aumento de código? | Comparación con límites de tamaño y selección estática verificable |

## 4. Cómo registrar una decisión nueva

Una entrada deberá contener ID, fecha, problema, alternativas, evidencia disponible, elección y criterio de reconsideración. Si se modifica una decisión, se conserva su antecedente y se explica el motivo. Las hipótesis no se cierran como aceptadas solo por coherencia teórica.

Los hechos documentales se registran en [datos/registro-de-evidencia.csv](datos/registro-de-evidencia.csv). Las conclusiones empíricas futuras deberán incluir referencias a experimento, variante y artefactos brutos.
