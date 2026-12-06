# 00 · Propuesta de tesis

**Estado:** propuesta de investigación; no demuestra superioridad de SABI64.

**Fecha:** 2026-12-06.

## Título de trabajo

**Diseño y evaluación de una convención de llamada consciente de las restricciones de registros y del estado vectorial en arquitecturas de 64 bits.**

SABI64 identifica el proyecto. «Silicon» expresa la intención de partir de las capacidades y restricciones observables de la máquina. No designa un procesador concreto ni implica que la numeración de los registros determine su velocidad.

## Resumen

Se propone investigar cómo la ubicación de argumentos, el reparto de registros volátiles y preservados, y el tratamiento explícito del estado SIMD afectan al coste total de llamadas y cálculos. El objetivo principal es x86-64; AArch64 proporciona un contraste con más registros arquitectónicos y otra estructura de operandos y llamadas.

La investigación mantendrá constante el presupuesto de argumentos en sus comparaciones principales. Separará el efecto de elegir posiciones altas del efecto de cambiar la cantidad de registros preservados, la anchura vectorial o el conjunto de instrucciones disponible. Los posibles beneficios se evaluarán junto con movimientos adicionales, tamaño de código, conservación de estado y adaptación a bibliotecas externas.

La aportación esperada es una especificación experimental acompañada de un protocolo reproducible, una implementación acotada y resultados que permitan aceptar, limitar o rechazar las hipótesis. La referencia prioritaria conserva seis posiciones de argumentos enteros y devuelve hasta tres componentes escalares por su clase, evitando empaquetado y anchura impuestos por el transporte. Las tuplas empaquetadas permanecen como alternativa secundaria. Tiempo, energía por trabajo y efectos de frecuencia se evaluarán conjuntamente. Existen marco documental, diseño experimental y ejemplos de ensamblador generado con una ABI existente; la implementación de SABI64 y las mediciones siguen pendientes.

## 1. Planteamiento del problema

Una convención de llamada asigna ubicaciones a argumentos y resultados y establece qué estado puede destruir una función. El asignador de registros debe satisfacer ese contrato al mismo tiempo que atiende operandos fijados por las instrucciones, valores vivos y llamadas sucesivas. La documentación de LLVM describe tanto la generación de spills como las restricciones de registros preasignados y las máscaras de registros preservados [LLVM-CODEGEN](referencias/README.md#llvm-codegen).

El número de argumentos en registros es solo una variable del problema. Una asignación puede ahorrar transferencias al entrar en una función y aumentar el trabajo necesario en el caller. Una política que evita determinados registros para argumentos puede ayudar a algunas operaciones y perjudicar otras por falta de espacio o por movimientos adicionales.

El proyecto no parte de que todas las decisiones de System V o AAPCS64 sean errores. Estas convenciones constituyen referencias de interoperabilidad y comparación. Sus compromisos deben describirse en su contexto antes de proponer alternativas [X86-PSABI](referencias/README.md#x86-psabi), [ARM-AAPCS64](referencias/README.md#arm-aapcs64).

## 2. Precisión de la intención del proyecto

La expresión inicial «evitar tocar registros que usa el procesador» se operacionaliza de este modo:

| Intención | Formulación investigable |
|---|---|
| Evitar interferencias | Reducir movimientos y conflictos cuando una instrucción exige operandos en registros concretos |
| Respetar recursos especiales | No asignar datos ordinarios a pila, estado de plataforma o recursos privilegiados incompatibles con ese uso |
| Usar registros altos | Evaluar un orden preferente de argumentos altos, permitiendo que el cuerpo se asigne según costes y restricciones |
| SIMD de primera clase | Definir tipos, ubicaciones, anchuras y reglas de preservación vectorial explícitas |
| Evitar saturación | Reducir presión y coste de spills bajo cargas definidas, sin prometer ausencia universal de spills |

Los GPR con usos implícitos siguen siendo utilizables para otros cálculos cuando no existe conflicto. Excluirlos permanentemente también reduce capacidad; esa exclusión no se adopta como principio.

## 3. Preguntas de investigación

| ID | Pregunta |
|---|---|
| RQ1 | A igualdad de presupuesto de argumentos y registros preservados, ¿qué cambia al trasladar argumentos a posiciones altas? |
| RQ2 | ¿Cuándo compensa preservar registros SIMD completos frente a conservar los valores en el caller? |
| RQ3 | ¿Qué cargas se benefician de mantener disponibles registros asociados a operandos implícitos? |
| RQ4 | ¿Qué proporción del beneficio o regresión procede de las fronteras con otras ABI? |
| RQ5 | ¿Cuáles de las conclusiones dependen de la ISA, del procesador concreto o del compilador? |
| RQ6 | ¿Cuándo conviene empaquetar una tupla en SIMD, conservarla así o dividirla según el consumo de sus campos? |
| RQ7 | ¿Qué transferencias, codificaciones y anchuras introducidas por la convención afectan al tiempo y la energía bajo la gestión de frecuencia del procesador? |

## 4. Hipótesis y posibles refutaciones

| ID | Hipótesis | Evidencia que la limita o refuta |
|---|---|---|
| H1 | La ubicación alta de argumentos reduce movimientos o conflictos en un subconjunto de cargas, con presupuesto constante | No se reduce el coste total o el efecto desaparece con un control equivalente |
| H2 | La preservación SIMD completa beneficia acumuladores vivos a través de llamadas repetidas | El coste de preservar/restaurar supera el ahorro o solo mejora un caso artificial |
| H3 | Un reparto consciente de operandos implícitos mejora determinadas rutas de cálculo | Dejar libres esos registros aumenta spills o guardados en otras rutas y empeora el conjunto preregistrado |
| H4 | Una convención interna puede conservar ventajas después de incorporar sus adaptadores reales | Las transiciones, callbacks o restricciones de enlace consumen la mejora |

Las hipótesis no afirman que una misma distribución gane en todos los programas. Una conclusión válida puede recomendar perfiles diferentes, restringir el ámbito de uso o conservar la convención de referencia.

La ampliación sobre retornos se registra como familia **R1–R5** en [11 · Ideas y experimentos](11-ideas-y-agenda-de-experimentos.md). Separa representación, extracción diferida, reenvío, retorno híbrido y selección estática. No modifica la comparación H1 de ubicación de argumentos.

La prioridad de evaluación se revisa en [12 · Perfil base](12-perfil-base-dominios-y-energia.md): los retornos directos son la referencia principal. Cualquier variante empaquetada o más ancha debe justificar instrucciones, dependencias y coste energético; un menor número de ubicaciones de retorno no es por sí solo una mejora.

## 5. Objetivos

**Objetivo general:** determinar si una convención de llamada explícitamente diseñada alrededor de restricciones de operandos y estado vectorial mejora un conjunto previamente definido de cargas, y a qué coste.

Objetivos específicos:

1. Construir un inventario verificable de registros, vistas y restricciones por arquitectura.
2. Definir variantes cuyos presupuestos sean completos y cuya comparación permita atribuir causas.
3. Especificar un subconjunto de firmas y estados suficiente para implementar un prototipo correcto.
4. Implementar generación de llamadas, retornos y adaptación de fronteras para ese subconjunto.
5. Verificar conformidad antes de recopilar resultados de rendimiento.
6. Publicar entorno, fuentes de los casos, resultados brutos y análisis, incluidos casos desfavorables.

## 6. Alcance inicial

| Dentro del estudio inicial | Desarrollo posterior o fuera de alcance |
|---|---|
| x86-64 en espacio de usuario y un entorno de ejecución identificado | Sustituir la ABI completa de un sistema operativo |
| Escalares, vectores fijos y agregados acotados | Compatibilidad completa con todas las semánticas de C++ |
| Llamadas directas, indirectas y adaptadores definidos | Un enlazador, cargador y debugger completamente nuevos |
| Perfiles de ISA documentados | Suponer APX, AVX-512 o SVE en cualquier máquina |
| AArch64 como contraste y siguiente perfil experimental | Declarar identidad binaria entre arquitecturas |
| Reglas y pruebas de preservación | Afirmar «cero spills» o «cero coste» para programas arbitrarios |

La política de excepciones, unwind y callbacks deberá ser explícita incluso si el primer prototipo excluye alguna capacidad. La exclusión se expresará como límite del prototipo y no como garantía implícita de interoperabilidad.

## 7. Aportes esperados

- Una taxonomía de restricciones que distingue hardware, plataforma, enlace y decisiones propias.
- Un conjunto pequeño de convenciones candidatas, sin variables mezcladas de forma inadvertida.
- Una definición de SIMD de primera clase que incluya anchura y transiciones de estado.
- Una clasificación experimental de tuplas que conecte el contrato de retorno con el consumo de campos y la presión por banco.
- Un protocolo experimental reutilizable y un registro de evidencia que conecte afirmaciones con fuentes o resultados.
- Una recomendación respaldada por mediciones, aunque el resultado sea desfavorable para la propuesta inicial.

Estos son aportes **esperados**, no resultados obtenidos. La revisión de trabajos relacionados y la búsqueda sistemática de antecedentes siguen pendientes; esta propuesta no reclama novedad académica absoluta.

## 8. Estructura prevista de la tesis

El manuscrito evolucionará desde el problema y fundamentos hacia el inventario arquitectónico, diseño, implementación, evaluación y discusión de límites. La carpeta actual contiene los primeros componentes y el protocolo. La sección de resultados se incorporará únicamente cuando existan ejecuciones identificables y artefactos reproducibles.

La metodología detallada está en [07 · Metodología experimental](07-metodologia-experimental.md), y los criterios para avanzar en [08 · Hoja de ruta](08-hoja-de-ruta.md).
