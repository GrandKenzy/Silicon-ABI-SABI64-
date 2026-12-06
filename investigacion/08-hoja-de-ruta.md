# 08 · Hoja de ruta y criterios de salida

**Estado:** planificación de investigación, sin calendario comprometido.

**Fecha:** 2026-12-06.

## 1. Avanzar por evidencia

El proyecto separa documentación, especificación, implementación y evaluación. Completar una fase no sustituye las obligaciones de la siguiente. En esta entrega existe una base documental; no hay un binario SABI64 validado ni mediciones de rendimiento.

| Fase | Entregable | Criterio de salida | Estado inicial |
|---|---|---|---|
| 0 · Fundamentos | Inventario, fuentes, preguntas y registro de decisiones | Afirmaciones trazables y variantes con presupuestos coherentes | Base documental disponible |
| 1 · Revisión de antecedentes | Búsqueda sistemática y matriz de trabajos relacionados | Alcance, criterios de búsqueda y posibles aportes contrastados | Pendiente |
| 2 · Especificación experimental | Un perfil y un subconjunto de firmas completos | Dos implementadores pueden determinar las mismas ubicaciones sin acuerdos implícitos | Pendiente |
| 3 · Prototipo | Generación de llamadas/retornos y adaptadores mínimos | Produce programas para el subconjunto y rechaza los casos no soportados | Pendiente |
| 4 · Conformidad | Casos verificables de registros, pila, anchuras y fronteras | Resultados correctos y garantías de preservación comprobadas | Pendiente |
| 5 · Piloto | Medición exploratoria del ruido y coste de ejecución | Protocolo final preregistrado antes de medir el conjunto confirmatorio | Pendiente |
| 6 · Evaluación | Datos brutos, metadatos y análisis reproducible | Conclusiones limitadas por la evidencia, incluidos resultados negativos | Pendiente |
| 7 · Tesis | Manuscrito con diseño, implementación, resultados y discusión | Cada afirmación empírica conecta con artefactos identificables | Pendiente |

## 2. Qué decidir en la fase de especificación

El primer perfil se seleccionará por la disponibilidad real de hardware y herramientas para ejecutar los experimentos. x86-64 es el objeto principal de este borrador. AVX2 es un candidato de perfil vectorial fijo; no se presupone que el equipo que lo mida lo soporte.

Antes de escribir un identificador ABI estable se cerrarán:

- ISA y extensiones requeridas, con detección de capacidades utilizables.
- Tipos y firmas del subconjunto admitido.
- Ubicaciones de argumentos, resultados y parámetros implícitos.
- Máscaras de clobber y garantías de preservación por anchura.
- Pila, alineación, frame y representación de argumentos excedentes.
- Llamadas indirectas, callbacks y adaptación al host.
- Política de unwind, excepciones y funcionalidades excluidas.
- Identidad de perfil y comportamiento ante incompatibilidades.

Las decisiones deben aparecer en una tabla de reglas completa, no depender de ejemplos aislados.

## 3. Revisión de antecedentes pendiente

La bibliografía inicial reúne documentación primaria necesaria para comprender la máquina y las convenciones. No sustituye una revisión académica de propuestas anteriores de asignación interprocedimental, especialización de convenciones, lenguajes con múltiples retornos o preservación adaptativa.

Se registrarán consultas, bases consultadas, criterios de inclusión y exclusión, y la relación entre cada antecedente y las preguntas RQ1–RQ6. Las similitudes encontradas deben limitar las reclamaciones de novedad. No se descartarán antecedentes porque contradigan la dirección inicial.

La revisión parcial de retornos ya identifica antecedentes de transporte vectorial, eliminación de resultados muertos, selección de bancos y propagación interprocedimental de registros. Se documentan en los capítulos [10](10-retornos-empaquetados.md) y [11](11-ideas-y-agenda-de-experimentos.md). Los [ejemplos de GCC](ejemplos/retornos-empaquetados/README.md) añaden inspección estática reproducible; no completan las fases de prototipo ni conformidad de SABI64.

## 4. Reglas de publicación de resultados

Una futura tabla de rendimiento deberá indicar el perfil, procesador, sistema, compilador, variante, entradas, número de repeticiones y referencia a los datos originales. También distinguirá observaciones estáticas de instrucciones y mediciones dinámicas.

La expresión «más rápido» requiere un ámbito: carga, tamaño, entorno y comparación. No se extrapolará un resultado de un microbenchmark a todos los programas ni de una microarquitectura a toda la ISA.

El lector HTML puede mostrar resultados cuando existan, pero no generará números de demostración que parezcan observaciones reales. Las plantillas permanecen vacías hasta que el experimento tenga identidad y metadatos completos.

## 5. Próximo paso operativo

El siguiente documento normativo experimental será una especificación del subconjunto de firmas del primer perfil, derivada de [04 · Diseño](04-diseno-de-convencion.md). Debe preceder al backend y a las pruebas de conformidad. La construcción se guiará por la [metodología](07-metodologia-experimental.md) y por las preguntas abiertas del [registro de decisiones](09-decisiones-y-preguntas.md).
