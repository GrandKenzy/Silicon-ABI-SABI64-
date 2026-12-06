# Investigación de Silicon ABI · SABI64

**Versión documental:** 0.4 · **Fecha:** 2026-12-06 · **Estado:** borrador de investigación.

## Propósito

Construir una base argumentada y reproducible para una tesis sobre convenciones de llamada y aprovechamiento de registros. La meta es reducir el coste total de llamadas y cálculos bajo cargas definidas, manteniendo explícitos los requisitos del hardware, del sistema operativo y de las herramientas.

La dirección del proyecto es **usar mejor los registros, sin convertir el aumento de argumentos en el objetivo de la ABI**. Se estudiarán posiciones altas para argumentos, disponibilidad de registros con operandos implícitos, preservación vectorial completa e interoperabilidad mediante fronteras definidas.

La prioridad vigente se concreta en el [capítulo 12](12-perfil-base-dominios-y-energia.md): seis posiciones en el primer subconjunto de argumentos enteros, hasta tres componentes de resultado en total clasificados por banco y evaluación de transferencias, frecuencia y energía. El empaquetado de tuplas queda como alternativa secundaria; los mapas previos de ocho posiciones son controles comparativos y no un presupuesto adoptado para la base.

El [capítulo 13](13-cinco-vs-seis-argumentos-y-structs.md) compara cinco frente a seis posiciones y dos frente a tres resultados, incluyendo structs por puntero. Recomienda conservar H6 y la capacidad de tres resultados, comenzar el prototipo con cero a dos y medir la variante de cinco que añade un preservado. El análisis distingue una recomendación de ingeniería de una superioridad medida.

Esta entrega contiene investigación documental, diseño de experimentos e inspección reproducible de ensamblador generado bajo una ABI existente. **No contiene benchmarks ejecutados, resultados de conformidad binaria de SABI64 ni una especificación normativa final.**

## Recorrido de lectura

| Capítulo | Contenido | Pregunta que resuelve |
|---|---|---|
| [00 · Propuesta de tesis](00-propuesta-de-tesis.md) | Problema, preguntas, hipótesis, alcance y aportes esperados | ¿Qué intentamos demostrar y qué podría refutarlo? |
| [01 · Fundamentos](01-fundamentos.md) | ISA, microarquitectura, ABI, vida de valores y tipos de restricciones | ¿Qué puede cambiar una ABI? |
| [02 · Registros x86-64](02-registros-x86-64.md) | Inventario, alias, operandos implícitos, APX y restricciones | ¿Qué recursos existen en el objetivo principal? |
| [03 · Registros AArch64](03-registros-aarch64.md) | GPR, NEON, SVE, plataforma y enlace | ¿Qué cambia al estudiar otra arquitectura? |
| [04 · Diseño de convención](04-diseno-de-convencion.md) | Presupuestos completos y variantes comparables | ¿Qué repartos caben y cuáles confunden variables? |
| [05 · SIMD y estado extendido](05-simd-y-estado-extendido.md) | Anchuras, preservación, máscaras y transiciones | ¿Qué significa SIMD de primera clase? |
| [06 · Interoperabilidad y toolchain](06-interoperabilidad-y-toolchain.md) | Adaptadores, backend, enlace, pila y runtime | ¿Cómo convive SABI64 con el entorno? |
| [07 · Metodología experimental](07-metodologia-experimental.md) | Controles, métricas, conformidad y reproducibilidad | ¿Cómo se evaluarán las hipótesis? |
| [08 · Hoja de ruta](08-hoja-de-ruta.md) | Etapas y criterios de salida | ¿Qué hay que construir antes de afirmar una mejora? |
| [09 · Decisiones y preguntas](09-decisiones-y-preguntas.md) | Decisiones aceptadas, propuestas y cuestiones pendientes | ¿Qué está acordado y qué sigue abierto? |
| [10 · Retornos empaquetados](10-retornos-empaquetados.md) | Tuplas en SIMD, coste de formación y consumo, límites y precedentes | ¿Cuándo conviene transportar varios campos en un registro ancho? |
| [11 · Ideas y experimentos](11-ideas-y-agenda-de-experimentos.md) | Ocho propuestas, hipótesis R1–R5 y prioridades | ¿Qué otras mejoras merecen un experimento y qué podría refutarlas? |
| [12 · Perfil base y energía](12-perfil-base-dominios-y-energia.md) | Seis argumentos, retornos por clase, dominios y medición energética | ¿Cómo reducir adaptación y anchura innecesaria sin añadir mecanismos complejos? |
| [13 · Cinco o seis argumentos y structs](13-cinco-vs-seis-argumentos-y-structs.md) | Comparación H6/H5, dos o tres retornos, representación de structs y recomendación | ¿Qué cambio aporta una ventaja estructural y qué necesita medición? |
| [Referencias](referencias/README.md) | Fuentes primarias, revisiones y secciones | ¿De dónde procede cada hecho? |

## Convención de evidencia

| Etiqueta | Significado | Requisito |
|---|---|---|
| **Documentado** | Propiedad descrita por una fuente primaria | Cita, sección y ámbito de aplicación |
| **Derivado** | Cuenta o consecuencia deducida de premisas explícitas | Premisas visibles; no presentarla como medición |
| **Observación estática** | Propiedad del código emitido en una compilación identificada | Fuente, compilador, opciones y salida; no equivale a rendimiento medido |
| **Decisión** | Elección de alcance o método del proyecto | Registro de decisión y justificación |
| **Hipótesis** | Efecto que podría observarse | Experimento y condición de refutación |
| **Pendiente** | Cuestión aún sin resolver | Próxima evidencia necesaria |

Una hipótesis favorable no se convierte en resultado por aparecer repetida en varios capítulos. Los mapas propuestos son candidatos experimentales; no son un contrato que otros compiladores puedan implementar todavía.

## Material de trabajo

- [Registro de evidencia](datos/registro-de-evidencia.csv): afirmaciones identificadas y su estado.
- [Plantilla de experimento](plantillas/experimento.md): preregistro antes de medir.
- [Plantilla de metadatos](datos/plantilla-metadatos.json): entorno, variantes y criterios, con valores sin completar.
- [Plantilla de resultados](datos/plantilla-resultados.csv): únicamente cabecera; ninguna observación ficticia.
- [Ejemplos de retornos empaquetados](ejemplos/retornos-empaquetados/README.md): fuente C, generador, tres perfiles de ensamblador y metadatos.
- [Bibliografía BibTeX](referencias/fuentes.bib).
- [Lector HTML](web/index.html) y [cómo regenerarlo](herramientas/README.md).

## Criterio editorial

El Markdown es la fuente editable. El HTML se genera a partir de los capítulos para evitar versiones contradictorias. Los enlaces bibliográficos apuntan a documentación original; las URLs de ramas o documentación viva incluyen fecha de consulta y no se consideran versiones inmutables.

Una aportación nueva debe explicar el problema, distinguir el nivel que impone la restricción, citar los hechos, formular la consecuencia propuesta y describir cómo comprobarla. Las rectificaciones se registran en el capítulo de decisiones. Las futuras mediciones conservarán también los resultados negativos.
