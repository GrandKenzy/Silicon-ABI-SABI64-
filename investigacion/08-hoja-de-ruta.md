# 08 · Hoja de ruta y criterios de salida

**Estado:** planificación de investigación, sin calendario comprometido.

**Fecha:** 2026-12-06.

## 1. Avanzar por evidencia

El proyecto separa documentación, especificación, implementación y evaluación. Completar una fase no sustituye las obligaciones de la siguiente. En esta entrega existe una base documental; no hay un binario SABI64 validado ni mediciones de rendimiento o energía. La prioridad es concretar la base de seis posiciones y retornos directos del [capítulo 12](12-perfil-base-dominios-y-energia.md).

| Fase | Entregable | Criterio de salida | Estado inicial |
|---|---|---|---|
| 0 · Fundamentos | Inventario, fuentes, preguntas y registro de decisiones | Afirmaciones trazables y variantes con presupuestos coherentes | Base documental disponible |
| 1 · Revisión de antecedentes | Búsqueda sistemática y matriz de trabajos relacionados | Alcance, criterios de búsqueda y posibles aportes contrastados | Pendiente |
| 2 · Especificación experimental | Base de seis posiciones y hasta tres resultados naturales, para un subconjunto completo | Dos implementadores pueden determinar ubicaciones, clobbers y fallback sin acuerdos implícitos | Pendiente |
| 3 · Prototipo | Generación inicial de llamadas, cero a dos resultados GPR y adaptadores mínimos | Produce programas para el subconjunto y rechaza explícitamente las firmas aún no implementadas | Pendiente |
| 4 · Conformidad | Casos verificables de registros, pila, anchuras y fronteras | Resultados correctos y garantías de preservación comprobadas | Pendiente |
| 5 · Piloto | Medición exploratoria del ruido y coste de ejecución | Protocolo final preregistrado antes de medir el conjunto confirmatorio | Pendiente |
| 6 · Evaluación | Datos brutos, metadatos y análisis reproducible | Conclusiones limitadas por la evidencia, incluidos resultados negativos | Pendiente |
| 7 · Tesis | Manuscrito con diseño, implementación, resultados y discusión | Cada afirmación empírica conecta con artefactos identificables | Pendiente |

## 2. Qué decidir en la fase de especificación

El primer perfil se seleccionará por la disponibilidad real de hardware y herramientas para ejecutar los experimentos. x86-64 es el objeto principal de este borrador. La base no impondrá AVX2 ni anchuras de 256/512 bits para transportar resultados escalares pequeños; los perfiles anchos quedan como estudios adicionales que necesitan justificación por carga y procesador.

| Prioridad de especificación | Alcance inicial | Pendiente antes de implementar |
|---|---|---|
| Seis posiciones de argumentos | Hasta seis `u64/i64` o punteros ordinarios de 64 bits | Identidades finales, parámetros implícitos y exceso en pila |
| Hasta tres resultados directos totales | Enteros/punteros en GPR y `f64` en FP/SIMD; orden determinista por clase | Ubicaciones finales, bits válidos y contrato FP completo |
| Presupuesto de argumentos mixtos | Todavía no definido | Precisar qué consume cada posición; no adoptar seis GPR más ocho FP por omisión |
| Preservación y fallback | Máscara uniforme por perfil; puntero de resultado dentro del presupuesto entero | Anchos, alineación, aliasing y obligaciones de caller/callee |
| Empaquetado y vectores anchos | Alternativas secundarias o tipos vectoriales nativos explícitos | Beneficio total medido; ninguna anchura adicional por el mero hecho de devolver una tupla |

Los mapas previos de ocho posiciones GPR/SIMD permanecen como controles comparativos. No definen el presupuesto de la base. La preferencia por registros altos tampoco cierra su identidad antes de medir los costes de movimientos, preservación y operandos fijados.

La recomendación comparativa del [capítulo 13](13-cinco-vs-seis-argumentos-y-structs.md) mantiene H6 y hasta tres resultados GPR como referencia de diseño. Implementar inicialmente cero a dos resultados es una etapa, no una selección definitiva contra las ternas. H5V y H5P serán controles adicionales; los structs se admitirán por su semántica y se evaluará su transporte, sin imponer un contenedor por puntero para reducir la aridad visible.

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

Se registrarán consultas, bases consultadas, criterios de inclusión y exclusión, y la relación entre cada antecedente y las preguntas RQ1–RQ7. Las similitudes encontradas deben limitar las reclamaciones de novedad. No se descartarán antecedentes porque contradigan la dirección inicial.

La revisión parcial de retornos ya identifica antecedentes de transporte vectorial, eliminación de resultados muertos, selección de bancos y propagación interprocedimental de registros. Se documentan en los capítulos [10](10-retornos-empaquetados.md) y [11](11-ideas-y-agenda-de-experimentos.md). Los [ejemplos de GCC](ejemplos/retornos-empaquetados/README.md) añaden inspección estática reproducible; no completan las fases de prototipo ni conformidad de SABI64.

El [capítulo 12](12-perfil-base-dominios-y-energia.md) añade el precedente de retornos múltiples GPR de LLVM y evidencia primaria sobre dominios, energía y frecuencia. Esa revisión justifica la comparación propuesta; todavía no demuestra que una asignación concreta sea óptima para Gram o SABI64.

## 4. Reglas de publicación de resultados

Una futura tabla de rendimiento deberá indicar el perfil, procesador, sistema, compilador, variante, entradas, número de repeticiones y referencia a los datos originales. También distinguirá observaciones estáticas de instrucciones y mediciones dinámicas. Se publicarán tiempo y energía por unidad de trabajo, dominio energético observado y condiciones de frecuencia/potencia, o la limitación que impida medirlos, conforme a la [metodología](07-metodologia-experimental.md).

La expresión «más rápido» requiere un ámbito: carga, tamaño, entorno y comparación. No se extrapolará un resultado de un microbenchmark a todos los programas ni de una microarquitectura a toda la ISA.

El lector HTML puede mostrar resultados cuando existan, pero no generará números de demostración que parezcan observaciones reales. Las plantillas permanecen vacías hasta que el experimento tenga identidad y metadatos completos.

## 5. Próximo paso operativo

El siguiente documento normativo experimental será una especificación del subconjunto de firmas del primer perfil, derivada de [04 · Diseño](04-diseno-de-convencion.md) y de la prioridad del [capítulo 12](12-perfil-base-dominios-y-energia.md). Debe concretar seis posiciones para el subconjunto entero/puntero y hasta tres resultados en total, asignados por clase, sin exigir empaquetado ni 256/512 bits para esos escalares. Las firmas mixtas de argumentos se excluirán del subconjunto hasta cerrar su presupuesto, sin impedir estudiar resultados mixtos con reglas explícitas.

La especificación debe preceder al backend y a las pruebas de conformidad. La construcción se guiará por la [metodología](07-metodologia-experimental.md) y por las preguntas abiertas del [registro de decisiones](09-decisiones-y-preguntas.md). Ninguna de estas decisiones de prioridad sustituye la selección medida de registros ni constituye una ABI estable.

El alcance inicial de implementación será entero/puntero y de cero a dos resultados GPR. Las firmas aún no implementadas se rechazarán; no se publicará para ellas una representación provisional que después cambie silenciosamente. Antes de estabilidad se resolverán las ternas y las extensiones de tipos. Para elegir entre los candidatos bastará centrar la siguiente campaña en aridad dinámica con parámetros implícitos, vidas y uso de `R13`, consumo de ternas y structs preexistentes frente a temporales, como delimita el [capítulo 13](13-cinco-vs-seis-argumentos-y-structs.md).
