# Preregistro de experimento SABI64

**Estado:** plantilla sin ejecutar. Completar y versionar antes de la fase confirmatoria.

## Identidad

| Campo | Valor |
|---|---|
| ID del experimento | Por completar |
| Fecha de preregistro | Por completar |
| Commit de código, especificación y protocolo | Por completar |
| Pregunta RQ e hipótesis H | Por completar |
| Responsable y entorno de ejecución | Por completar |
| Piloto o confirmatorio | Por completar |

## Pregunta y criterio de decisión

Describir la comparación, población de cargas y alcance de cualquier conclusión. Definir la métrica primaria, el tratamiento de variabilidad, la relevancia práctica y la regla para aceptar, limitar o rechazar la hipótesis. Fijar estos criterios antes de ver los resultados confirmatorios.

Para la prioridad del [perfil base](../12-perfil-base-dominios-y-energia.md), declarar el objetivo de tiempo y energía por trabajo, las regresiones admisibles y cómo resolver un resultado que mejora una métrica y empeora otra. No inferir una ganancia por reducir el número de registros de retorno ni por observar menos vatios.

## Variantes y controles

| Factor | Referencia | Candidato | ¿Se mantiene constante? |
|---|---|---|---|
| ISA y extensiones | Por completar | Por completar | Por completar |
| Anchuras efectivas y codificaciones vectoriales | Por completar | Por completar | Por completar |
| Cantidad y ubicaciones de argumentos | Por completar | Por completar | Por completar |
| Cantidad, identidad y ancho de preservados | Por completar | Por completar | Por completar |
| Resultados y parámetros implícitos | Por completar | Por completar | Por completar |
| Frame pointer, pila y alineación | Por completar | Por completar | Por completar |
| Algoritmo, datos y semántica FP | Por completar | Por completar | Por completar |
| Compilador, flags, inlining y LTO | Por completar | Por completar | Por completar |
| Enlace y adaptadores | Por completar | Por completar | Por completar |

Si cambian dos factores, justificar el diseño factorial o limitar la atribución causal. No llamar «efecto de altos» a un cambio que también reduce el presupuesto de preservados.

El primer subconjunto base usa seis posiciones enteras; los parámetros implícitos consumen el presupuesto declarado. El máximo candidato de resultados es tres componentes en total, clasificados por banco. Una comparación que use ocho posiciones, firmas mixtas de entrada o empaquetado debe identificar su regla y su condición de control o extensión; no redefine silenciosamente el perfil base.

## Puerta de conformidad

Registrar comandos, resultados y artefactos para comprobación de valores, memoria, registros preservados completos, pila, alias, llamadas indirectas y fronteras incluidas en el alcance. Los casos excluidos deben quedar explícitos. No medir como candidato correcto una implementación que falla esta puerta.

## Protocolo de ejecución

Definir entradas y semillas, calentamiento, repeticiones, pares de variantes, orden aleatorizado, afinidad cuando corresponda, política de frecuencia, control de temperatura, exclusiones y manejo de fallos. Describir qué parte de la preparación, resolución o adaptación queda dentro de cada medición.

Registrar modelo, stepping, microcódigo, tipo de núcleo, SMT, núcleos activos, turbo, límites de potencia, virtualización y actividad ajena relevante. Incluir la mezcla de instrucciones observada en el binario, no solo los flags del compilador. Separar cadenas de dependencias, trabajo independiente, carga sostenida y ráfagas vectoriales seguidas de fase escalar cuando esas comparaciones pertenezcan a la pregunta.

## Métricas

Separar latencia, throughput, análisis estático y contadores dinámicos. Definir unidades, contadores disponibles, multiplexación y estimación de incertidumbre. No transformar ausencia de un contador en valor cero.

| Medición | Datos que deben declararse |
|---|---|
| Coste de frontera | Preparación, llamada, retorno, consumidor, movimientos GPR↔SIMD y spills incluidos |
| Tiempo | Reloj o contador, unidad, trabajo por lote y distribución de repeticiones |
| Frecuencia | Fuente, definición de la media, alcance e intervalo de muestreo; distinguir actividad de inactividad |
| Energía por trabajo | Fuente, dominio, unidad, rango y resolución del contador, desbordamientos, actividad ajena y trabajo realizado |

No atribuir toda diferencia a «domain crossing»: distinguir transferencias entre bancos, bypass entre unidades, transiciones AVX/SSE y efectos de potencia/frecuencia. El [capítulo 12](../12-perfil-base-dominios-y-energia.md) contiene el alcance documental y las limitaciones de RAPL y `turbostat`. Una lectura de paquete no representa por sí sola energía de un proceso, y una herramienta de muestreo no mide la frecuencia instantánea de cada llamada.

## Artefactos

- Metadatos basados en [plantilla-metadatos.json](../datos/plantilla-metadatos.json).
- Filas de resultados con el esquema de [plantilla-resultados.csv](../datos/plantilla-resultados.csv).
- Código fuente, comandos exactos, binarios o hashes, desensamblado, logs y salida de conformidad.
- Registro de resultados negativos y desviaciones del protocolo.

## Análisis y limitaciones

Completar después de la ejecución sin alterar retrospectivamente los criterios preregistrados. Distinguir desviaciones exploratorias del análisis confirmatorio. Explicar la validez interna, externa y las condiciones bajo las que se puede reproducir la conclusión.
