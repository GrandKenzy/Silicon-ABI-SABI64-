# Metodología experimental de SABI64

**Estado:** diseño experimental pendiente de ejecución. **Fecha:** 2026-12-06.

Este documento define cómo evaluar SABI64. No contiene resultados, aceleraciones demostradas ni una asignación definitiva de registros. Las hipótesis, los controles y los artefactos deberán permitir que otra persona reproduzca tanto una mejora como un resultado negativo.

## 1. Pregunta de investigación y alcance

¿Conservar seis posiciones de argumentos y devolver hasta tres componentes escalares en sus bancos naturales reduce el tiempo y la energía por trabajo, al evitar adaptación innecesaria, bajo las cargas objetivo de SABI64?

La [prioridad vigente del capítulo 12](12-perfil-base-dominios-y-energia.md) sitúa los retornos directos en la comparación principal y el empaquetado como alternativa secundaria. Las hipótesis H1–H4 siguen separando ubicación, preservación, restricciones de instrucciones e interoperabilidad; ninguna se considera demostrada por adoptar esa dirección.

El [capítulo 13](13-cinco-vs-seis-argumentos-y-structs.md) conserva H6 como referencia y añade controles de cinco posiciones, cantidad de resultados y representación de structs. Estos contrastes cambian factores declarados; no modifican la exigencia de cantidades constantes de H1.

La pregunta comprende al llamador, al llamado y, cuando corresponda, al adaptador de interoperabilidad. Reducir instrucciones en el prólogo no basta si el llamador necesita más derrames, movimientos o restauraciones. LLVM modela las llamadas mediante conjuntos de registros preservados y asigna valores virtuales a recursos finitos, introduciendo almacenamiento cuando hace falta. Ese modelo justifica observar el código completo alrededor de cada llamada. [LLVM-CODEGEN]

La unidad principal será una carga ejecutada en una máquina y configuración concretas. Los microbenchmarks ayudarán a explicar mecanismos; las conclusiones de utilidad procederán también de cargas representativas. No se extrapolarán resultados de una microarquitectura a toda una ISA.

## 2. Hipótesis falsables

| Hipótesis | Intervención y predicción | Evidencia que la debilitaría o refutaría en el dominio estudiado |
|---|---|---|
| **H1. Ubicación alta** | Con igual cantidad de argumentos, anchos, cantidad de preservados y código fuente, cambiar la distribución hacia argumentos altos reduce el coste total en las cargas preregistradas. | Ausencia de mejora práctica reproducible, regresión o ventaja explicada por otro cambio del compilador. |
| **H2. Preservación vectorial completa** | Con igual ubicación y cantidad de argumentos, preservar la vista vectorial completa beneficia cargas que mantienen vectores vivos a través de llamadas. | Los guardados del llamado compensan o superan el ahorro del llamador; las cargas objetivo no mantienen suficientes valores vivos. |
| **H3. Restricciones de instrucciones** | Una asignación que considere operandos implícitos y restricciones del ISA reduce movimientos y derrames en funciones que los utilizan. | El asignador elimina ya esos movimientos, aparecen otros costes o la mejora sólo existe en ejemplos artificiales. |
| **H4. Interoperabilidad** | A la densidad de llamadas externas preregistrada, la mejora interna permanece al incluir adaptadores, callbacks y resolución de símbolos. | El coste completo de las fronteras elimina la ventaja o introduce regresiones incompatibles con los criterios de adopción. |

H1 no supone que el número del registro determine su velocidad. H2 tampoco supone que preservar siempre más estado sea mejor. Cada hipótesis requiere identificar cargas, comparación primaria y margen práctico antes de medir.

## 3. Controles y diseño factorial

El primer experimento de ubicación fijará **seis posiciones GPR en x86-64** para firmas con hasta seis argumentos `u64/i64` o punteros ordinarios de 64 bits. La variante alta conservará esa cantidad. El presupuesto de argumentos FP, vectoriales o mixtos requiere una regla adicional todavía pendiente: seis posiciones no significa aprobar seis GPR más ocho posiciones FP.

Los mapas anteriores con ocho posiciones GPR o SIMD, incluidos los contrastes AArch64, se conservan como controles identificados, no como presupuesto adoptado para la base SABI64. Un estudio vectorial tendrá sus propias firmas y cantidades constantes entre variantes. Los resultados indirectos, entornos de cierre y demás parámetros adicionales recibirán el mismo tratamiento en ambos lados de cada comparación; en el fallback candidato del capítulo 12, el puntero de resultado consume una de las seis posiciones enteras.

También se conservarán la cantidad de preservados y el ancho que deben conservar. La comparación principal x86-64 mantendrá cinco GPR preservados ordinarios, contabilizando el frame aparte. Reubicar los argumentos puede desplazar qué registros desempeñan otros papeles: H1 estudia esa distribución completa, no una supuesta velocidad intrínseca de su numeración. Una variante que reduzca preservados para aumentar temporales se analizará aparte, aunque conserve seis argumentos. No se contabilizará un registro en dos papeles simultáneos para aparentar un presupuesto mayor.

Las máscaras de clobber y preservación se declararán por variante, con el mismo número de registros volátiles y preservados y los mismos anchos en H1. La identidad de los registros que cambien de papel quedará documentada como parte de la distribución estudiada. La máscara no variará porque una firma devuelva menos componentes: una posición de resultado no utilizada no pasa a ser preservada.

En la comparación primaria de ubicación, los registros de retorno se mantendrán idénticos. Reubicar los resultados será un factor separado, manteniendo entonces las mismas máscaras: así no se atribuirá a los argumentos un ahorro o coste procedente del retorno.

Se distinguirán estas comparaciones:

| Comparación | Factor modificado | Controles esenciales |
|---|---|---|
| Ubicación de argumentos | Distribución de papeles y argumentos | Cantidades de argumentos y preservados, retornos, anchos, semántica y límites de agregados. |
| Ubicación de resultados | Registros de retorno | Seis posiciones enteras, mismas máscaras de clobber y preservación, tipos y operaciones que producen el resultado. |
| Preservación | Política y número de entradas preservadas | Mapa de argumentos, ISA habilitada y ancho de valores. |
| Ancho | Vista vectorial y operaciones utilizadas | Hardware compatible, trabajo matemático equivalente y política declarada. |
| Operandos implícitos | Preferencias de asignación justificadas | Presupuesto de registros y operaciones de la carga. |
| Fronteras | Frecuencia y dirección de llamadas externas | Trabajo útil, adaptadores y política de enlace. |

Primero se aislará cada factor. Después podrá utilizarse un factorial preregistrado para medir interacciones entre ubicación, ancho y preservación. Cambiar simultáneamente el mapa, la cantidad de parámetros y el ISA produciría una comparación de paquetes de decisiones, no una prueba de H1.

No se atribuirá a SABI64 una diferencia obtenida comparando AVX2 con AVX-512, ni NEON con SVE, sin controles específicos. Los perfiles escalables deberán registrar su longitud vectorial efectiva. Las comparaciones entre ISA se presentarán como estudios separados; no tendrán interpretación causal directa sobre el mapa de registros.

## 4. Corrección antes de rendimiento

Cada variante deberá superar una puerta de conformidad antes de participar en mediciones confirmatorias:

- **Registros y canarios:** inicializar patrones distintos, comprobar los registros preservados después de llamadas anidadas y permitir que los volátiles sean destruidos. Guardar todo por accidente también deberá detectarse mediante inspección del código.
- **Ancho y alias:** verificar todas las partes de la vista prometida, incluidos bits superiores y vistas solapadas. Dos nombres de un mismo registro no cuentan como almacenamiento independiente.
- **Stack y memoria:** comprobar alineación en cada frontera, argumentos excedentes, retornos indirectos, límites de buffers y ausencia de escrituras fuera de las áreas acordadas.
- **Firmas y control:** probar llamadas directas, indirectas, recursión y callbacks en ambos sentidos; comprobar resultados contra una implementación de referencia.
- **Retornos pequeños:** comprobar el límite de tres componentes totales, el orden por clase y los bits válidos del subconjunto; distinguirlos de la máscara uniforme de clobber. Verificar que el puntero del fallback no añade una séptima posición entera.
- **Unwinding:** validar recuperación de frames y registros para los mecanismos admitidos. Si una modalidad excluye excepciones, se comprobará esa exclusión y su frontera, sin presentarla como soporte de unwinding completo.
- **Semántica:** incluir aliasing válido, solapamiento permitido, valores extremos y las condiciones de coma flotante definidas por la carga. El programa de prueba no puede depender de comportamiento indefinido.

LLVM exige coincidencia de convención entre llamador y llamado; las llamadas indirectas y las restricciones de `musttail` forman parte de esta obligación. Una función invocada mediante un tipo incompatible no constituye una medición válida. [LLVM-LANGREF]

## 5. Corpus de cargas

El corpus incluirá funciones hoja y no hoja; pocos y muchos parámetros; valores que mueren antes de una llamada y valores que sobreviven a ella; retornos simples, múltiples e indirectos. Los tamaños y semillas se fijarán por adelantado.

Para SIMD se usarán tanto cálculos independientes como bucles con acumuladores vivos que llaman a helpers. Se incluirán casos donde el llamado utiliza pocos registros y otros donde necesita muchos. Esto permite observar quién paga la preservación. Habrá cargas con divisiones, desplazamientos u otras restricciones de selección de instrucciones para H3.

Se distinguirán una modalidad con llamadas conservadas, mediante `noinline` y verificación del ensamblador, y otra con optimizaciones normales. No se desactivará el inlining en una variante mientras se permite en la otra. La modalidad optimizada muestra utilidad de aplicación; la modalidad sin inlining permite estudiar el contrato de llamada.

Las fronteras comprenderán enlace directo, ruta externa mediante PLT cuando exista y callbacks. Se medirán primera llamada y régimen estable por separado cuando la resolución diferida pueda intervenir. El trabajo de adaptación quedará dentro de la región medida para H4.

## 6. Métricas y observabilidad

**Latencia y rendimiento sostenido serán experimentos distintos.** Una cadena dependiente permite estudiar latencia; varias operaciones independientes y trabajo suficientemente largo permiten estudiar throughput. No se inferirá una magnitud de la otra ni se mezclará tiempo de arranque con coste estable por llamada.

Se recogerán tiempo transcurrido, unidades de trabajo y, si están disponibles, ciclos e instrucciones retiradas. También tamaño de código, movimientos asociados a argumentos, guardados y restauraciones, spills y recargas. Los recuentos estáticos del ensamblador se distinguirán de recuentos dinámicos. Una carga o almacenamiento cualquiera no demuestra un spill: se correlacionará con información del asignador y desensamblado.

Los contadores PMU servirán para explicar el resultado, utilizando eventos adecuados para la CPU concreta. `perf stat` permite repetir ejecuciones y recoger estadísticas; su salida debe conservarse junto con la configuración. Se registrarán fallos de eventos, tiempo efectivo de medición y escalado, sin convertir eventos no soportados en ceros. [PERF-STAT]

Se preferirán grupos pequeños y ejecuciones adicionales cuando la disponibilidad de contadores lo requiera. La multiplexación puede introducir error si cambia el comportamiento de la carga; los cocientes entre eventos necesitan mediciones comparables. [PERF-LIST]

## 7. Entorno y protocolo de ejecución

Las conclusiones de rendimiento se obtendrán en **hardware real**. Emulación y análisis estático pueden ayudar a comprobar corrección o formular explicaciones, pero no sustituyen tiempos medidos en el procesador objetivo.

Los metadatos identificarán CPU y revisión, microcódigo cuando sea accesible, memoria, sistema operativo, kernel, compilador, enlazador, herramientas de medición, commits y opciones completas. También afinidad, SMT, política de frecuencia, condiciones térmicas observables y actividad de fondo. En procesadores heterogéneos se especificará el tipo de núcleo.

Cada par utilizará la misma entrada y semilla. El orden de las variantes se aleatorizará o contrabalanceará con semilla registrada, para evitar que temperatura, calentamiento o deriva temporal favorezcan sistemáticamente una de ellas. Se definirán calentamiento, repeticiones, duración y reglas de exclusión antes de la fase confirmatoria.

Los pilotos servirán para estimar ruido y ajustar el diseño; sus datos se etiquetarán y no se reutilizarán como confirmación independiente. No se detendrá una campaña al aparecer un resultado favorable. Tampoco se cambiarán después los tamaños de entrada para ocultar regresiones.

Se mantendrán iguales nivel de optimización, LTO, opciones de arquitectura y semántica numérica en los pares pertinentes. No se aplicará `-ffast-math` automáticamente. Si se estudia, será un factor separado con su propia semántica y verificación.

Los atributos experimentales del compilador se registrarán con versión exacta. `preserve_none` no constituye por sí mismo una implementación estable de SABI64: Clang advierte que su ABI puede cambiar y que no redefine la política de registros de coma flotante. [CLANG-ATTR]

## 8. Análisis y criterios de decisión

La plantilla de [preregistro del experimento](plantillas/experimento.md) deberá fijar métricas primarias, cargas objetivo, análisis estadístico, márgenes prácticos y límites aceptables de regresión. **Este protocolo no inventa un porcentaje de mejora suficiente.** Los márgenes deberán justificarse por necesidades de uso y precisión alcanzable, antes de observar los resultados confirmatorios.

Se analizarán diferencias o razones pareadas, dispersión e intervalos de incertidumbre, conservando las observaciones individuales. Se explicará cómo se manejan comparaciones múltiples y cómo se distinguen análisis primarios de exploratorios. Un intervalo compatible con beneficio y perjuicio se considerará inconcluso.

Una variante sólo será candidata a adopción si supera conformidad, satisface el criterio preregistrado sobre coste total y respeta los límites de regresión. Menos movimientos, menor tamaño o mejor IPC aislados no demuestran menor tiempo. Los objetivos y límites de tiempo y energía por trabajo se fijarán juntos; la frecuencia observada servirá para explicar mecanismos, sin sustituirlos. Se reportarán regresiones, cargas neutras, costes de puentes y ausencia de reproducción en otras máquinas.

## 9. Artefactos reproducibles

Cada experimento tendrá identificador inmutable y un directorio con preregistro, metadatos, fuentes, entradas o generador, comandos, logs, binarios identificados por hash, ensamblador, resultados crudos y análisis. Las correcciones posteriores conservarán trazabilidad; no se sobrescribirán observaciones para cambiar conclusiones.

La [plantilla de metadatos](datos/plantilla-metadatos.json) describirá entorno, versiones, factores, variantes, controles y criterios. La [plantilla de resultados](datos/plantilla-resultados.csv) utilizará formato largo, una observación por fila:

```text
experiment_id,variant_id,pair_id,run_id,execution_order,workload,input_id,seed,metric,value,unit,status,artifact_ref
```

`pair_id` vincula observaciones comparables; `execution_order` conserva el orden real; `metric` y `unit` evitan mezclar magnitudes. `status` distinguirá medición válida, exclusión justificada, error y evento no disponible. Los valores ausentes quedarán vacíos, nunca como ceros inventados. `artifact_ref` remitirá al log o evidencia correspondiente.

La campaña concluirá con una tabla de decisiones por hipótesis: apoyada dentro del dominio estudiado, refutada allí o inconclusa. La publicación incluirá los resultados negativos y las limitaciones de generalización. Hasta disponer de esos artefactos, SABI64 mantiene sus decisiones de rendimiento como hipótesis.

## 10. Ampliación: representación de resultados agregados

La referencia principal será el candidato del [capítulo 12](12-perfil-base-dominios-y-energia.md): hasta **tres componentes totales**, enteros/punteros en GPR y `f64` en su banco FP/SIMD, con asignación por clase y sin empaquetado obligatorio. El transporte de esos escalares no exigirá 256/512 bits. Las ubicaciones exactas siguen siendo candidatas; el conteo de argumentos mixtos se resolverá aparte del de resultados.

Las hipótesis R1–R5 del [capítulo 11](11-ideas-y-agenda-de-experimentos.md) conservan el estudio secundario de tuplas empaquetadas. Se observará el recorrido **productor, transferencia y consumidor**, manteniendo iguales la semántica y la cantidad lógica de campos. La primera comparación no cambiará simultáneamente ubicación alta, preservación y representación.

Se incluirán retornos escalares propios, tipos vectoriales existentes, empaquetado propuesto, reparto híbrido y construcción directa en memoria. En particular, una terna ordinaria devuelta por memoria en la ABI de referencia no se describirá como si utilizara tres GPR de retorno. Una variante de tres GPR debe identificarse como otro contrato experimental.

La matriz cruzará el banco donde nacen los campos, cantidad y tipo de campos consumidos, momento de extracción, llamadas intermedias y presión previa en cada banco. El registro de presión incluirá la coexistencia de fuentes y destino durante el empaquetado. La conformidad comprobará los bits útiles, política de lanes sin campo lógico, límites de accesos de 24 frente a 32 bytes y tratamiento de referencias administradas cuando se admitan.

Los [ejemplos GCC](ejemplos/retornos-empaquetados/README.md) son **observaciones estáticas** con fuentes, opciones y hashes. No son benchmarks ni satisfacen la puerta de conformidad de SABI64. Sus recuentos de instrucciones no se convierten en latencias por suma y no justifican seleccionar una variante antes de medirla.

## 11. Dominios, frecuencia y energía por trabajo

El protocolo separará cuatro fenómenos: **transferencias entre bancos GPR/SIMD**, **bypass entre dominios internos de ejecución**, **transiciones AVX/SSE legacy** y **respuesta de potencia/frecuencia**. No se asignará una penalización común en ciclos a los cuatro. Los casos de bypass y transición documentados por Intel tienen condiciones y microarquitecturas concretas. [INTEL-OPT]

Se cruzarán cargas escalares con retornos directos, empaquetado opcional, cálculo vectorial sostenido y ráfagas vectoriales seguidas de fases escalares. Los pares mantendrán seis posiciones enteras, trabajo equivalente y el mismo perfil ISA permitido. Se identificarán modelo/SKU, instrucciones, anchos efectivos, intensidad, núcleos activos, límites de potencia y estado térmico. Las clases de potencia documentadas para Skylake-X y las diferencias entre generaciones impiden asumir que todo uso de 256/512 bits produce la misma reducción de frecuencia. [INTEL-SKX-PMU], [INTEL-AVX512-POWER]

Se recogerán conjuntamente `tiempo / trabajo` y `delta_energia / trabajo`. Cada lectura de energía identificará su dominio —por ejemplo, paquete—, intervalo, rango y tratamiento de desbordamientos. La energía de paquete no se atribuirá automáticamente al proceso. Se usarán lotes suficientes para la resolución del contador y se registrará actividad ajena. La potencia media se derivará de energía y duración cuando corresponda. [LINUX-POWERCAP]

La frecuencia durante actividad, como `Bzy_MHz`, se distinguirá del promedio que incluye inactividad. Los intervalos muy cortos y las lecturas no atómicas limitan su interpretación; el TSC invariante no se tratará como frecuencia instantánea del núcleo. Una menor frecuencia o mayor potencia no bastan para concluir mayor tiempo o energía por trabajo. [LINUX-TURBOSTAT]

El [capítulo 12](12-perfil-base-dominios-y-energia.md) detalla mecanismos, matriz y criterios. Si faltan contadores o resolución, se registrará esa limitación en lugar de inferir una mejora energética a partir del ensamblador.

## 12. Comparación acotada de cinco posiciones y structs

La campaña del [capítulo 13](13-cinco-vs-seis-argumentos-y-structs.md) separará las siguientes comparaciones. Cada camino deberá estar implementado y superar conformidad antes de medirlo; el primer prototipo con cero a dos resultados rechazará las firmas adicionales todavía no implementadas.

| Comparación | Factor que se estudia | Control y costes incluidos |
|---|---|---|
| H6 frente a H5V | Seis o cinco posiciones de entrada | Mismas máscaras y resultados; contar la ruta del sexto componente cuando exista |
| H5V frente a H5P | Volatilidad o preservación de `R13` | Cinco posiciones y mismos resultados; incluir conservación del callee y valores vivos del caller |
| Máximo dos frente a tres resultados | Transporte directo de ternas o fallback completo | Mismo mapa y trabajo lógico; contar buffer, puntero implícito, preparación, consumo y exceso de entradas |
| Struct por valor frente a puntero | Representación de la interfaz | Semántica compatible; separar objeto preexistente de temporal construido para llamar |

Se registrará la distribución dinámica de posiciones efectivas de entrada en las llamadas restantes después de las optimizaciones, incluyendo receptor, entorno y puntero de resultado cuando correspondan. El número de parámetros de las declaraciones fuente no sustituye esa medida. Se relacionará con vidas a través de llamadas, uso de `R13`, spills y guardados/restauraciones observados.

Los casos de cero a dos resultados sirven también como control: permitir un máximo de tres no exige un tercer valor vivo ni cambia por sí solo la máscara. Para ternas reales se observarán producción, coexistencia de resultados y campos consumidos; no se compararán trabajos lógicos distintos para atribuir una ventaja al límite de retorno.

En structs se incluirán materialización, campos leídos, reutilización, vida y garantías justificadas de aliasing. Se distinguirán funciones cuya frontera sigue presente de aquellas eliminadas por inlining o especialización. H6 frente a H5P podrá medirse como diseño completo, sin atribuir su diferencia a una sola variable. La decisión se cerrará con el conjunto acotado de evidencias del capítulo 13 y los criterios de tiempo y energía ya definidos.

## Fuentes primarias

- **[LLVM-CODEGEN]** LLVM, *The LLVM Target-Independent Code Generator*, apartados sobre asignación y registros destruidos por llamadas.
- **[LLVM-LANGREF]** LLVM, *Language Reference Manual*, convenciones y llamada `musttail`.
- **[CLANG-ATTR]** Clang, *Attribute Reference*, `preserve_none`.
- **[PERF-STAT]** Linux, documentación fuente de `perf stat`.
- **[PERF-LIST]** Linux, documentación fuente de grupos y multiplexación de eventos.
- **[INTEL-OPT]** Intel, manual de optimización, ejemplos de bypass y transiciones AVX/SSE.
- **[INTEL-SKX-PMU]** Intel, eventos de niveles de potencia específicos de Skylake-X.
- **[INTEL-AVX512-POWER]** Intel, guía técnica sobre anchos, mezcla de instrucciones y frecuencia.
- **[LINUX-POWERCAP]** Linux, dominios y contadores de energía de powercap/RAPL.
- **[LINUX-TURBOSTAT]** Linux, definiciones de frecuencia/potencia y límites de observación.

Las versiones concretas de estas herramientas y documentos se fijarán en cada experimento; los enlaces anteriores permiten consultar su documentación mantenida.

[LLVM-CODEGEN]: https://llvm.org/docs/CodeGenerator.html#register-allocation
[LLVM-LANGREF]: https://llvm.org/docs/LangRef.html#calling-conventions
[CLANG-ATTR]: https://clang.llvm.org/docs/AttributeReference.html#preserve-none
[PERF-STAT]: https://github.com/torvalds/linux/blob/master/tools/perf/Documentation/perf-stat.txt
[PERF-LIST]: https://github.com/torvalds/linux/blob/master/tools/perf/Documentation/perf-list.txt
[INTEL-OPT]: referencias/README.md#intel-opt
[INTEL-SKX-PMU]: referencias/README.md#intel-skx-pmu
[INTEL-AVX512-POWER]: referencias/README.md#intel-avx512-power
[LINUX-POWERCAP]: referencias/README.md#linux-powercap
[LINUX-TURBOSTAT]: referencias/README.md#linux-turbostat
