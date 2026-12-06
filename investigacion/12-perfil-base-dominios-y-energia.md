# 12 · Perfil base: seis argumentos, retornos directos y coste energético

**Estado:** dirección de diseño revisada y candidato experimental. No hay implementación conforme ni ventaja de rendimiento o energía demostrada.

**Fecha:** 2026-12-06.

## 1. Prioridad vigente

El proyecto fija como dirección conservar **seis posiciones de argumentos** y permitir **dos o tres resultados directos**, evitando transferencias entre bancos y anchuras que el trabajo no justifique. La meta es reducir adaptación, instrucciones y dependencias impuestas por la convención, junto con su coste energético y posibles efectos sobre frecuencia.

La comparación posterior del [capítulo 13](13-cinco-vs-seis-argumentos-y-structs.md) conserva esta referencia frente a cinco argumentos. Distingue la capacidad de tres resultados del alcance del primer prototipo, que se recomienda comenzar con cero a dos, y analiza el coste de agrupar campos detrás de un puntero.

Para hacer verificable esta primera iteración, el caso principal se acota a seis argumentos enteros o punteros ordinarios de 64 bits en x86-64. Las firmas mixtas necesitan una regla adicional sobre cómo se cuenta su presupuesto; no se interpreta esta decisión como aprobación de seis GPR más ocho posiciones FP. Los mapas de ocho posiciones de capítulos anteriores se conservan como controles comparativos, no como presupuesto adoptado para la base SABI64.

Los resultados escalares se transportarán por su clase: enteros y punteros en GPR, FP escalar en su banco FP/SIMD. La tupla lógica conserva sus campos sin obligación de construir un vector. Los tipos vectoriales reales mantienen su propia clase. El empaquetado de los capítulos [10](10-retornos-empaquetados.md) y [11](11-ideas-y-agenda-de-experimentos.md) pasa a ser una alternativa secundaria que debe justificar sus conversiones.

El contrato limita las posiciones y obligaciones de la frontera. No prohíbe al asignador utilizar otros registros disponibles dentro de la función: hacerlo podría provocar derrames artificiales. «No usar todos los registros para argumentos» y «no permitir que el cuerpo use registros libres» son decisiones diferentes.

## 2. Cuatro fenómenos que no se deben confundir

| Fenómeno | Qué se observa | Consecuencia para SABI64 |
|---|---|---|
| Transferencia GPR ↔ SIMD | Instrucciones que trasladan bits, con dependencias y recursos de ejecución | Evitar que una pareja o terna escalar necesite ida y vuelta entre bancos por su transporte |
| Bypass entre dominios de ejecución | Una dependencia entre unidades internas, incluso usando nombres XMM en ambos extremos | Modelar por microarquitectura e instrucciones; compartir banco arquitectónico no prueba compartir dominio interno |
| Transición AVX ↔ SSE legacy | Interacción entre codificaciones y estado vectorial superior en procesadores concretos | Definir codificación y fronteras; conservar resultados y otros valores vivos |
| Potencia y frecuencia | Respuesta a mezcla, intensidad de trabajo, modelo, núcleos activos y condiciones térmicas | Medir el programa y su entorno, sin deducir frecuencia solo del nombre YMM/ZMM |

Intel documenta ejemplos de bypass en §3.5.2.2 del manual de optimización y de transiciones AVX/SSE en §3.11.6. El primero incluye un caso de Intel Core histórico; sus ciclos no se convierten en una penalización universal. Las instrucciones de transporte copian representaciones y no implican necesariamente conversión numérica entero/FP. [INTEL-OPT], [INTEL-SDM2]

Una vuelta GPR → SIMD → GPR puede añadir instrucciones aunque el procesador no tenga una penalización adicional que se denomine «domain crossing». Eliminar esa vuelta forzada es un objetivo independiente de asignarle un número fijo de ciclos.

## 3. Seis argumentos y tres resultados reutilizando posiciones

El candidato H6 permite este reparto de GPR, con `RBP` apartado inicialmente para el frame:

| Papel | Ubicaciones candidatas | Cantidad disjunta |
|---|---|---:|
| Argumentos enteros/punteros, volátiles | `R8–R13` | 6 |
| Temporales volátiles adicionales | `RAX, RCX, RDX` | 3 |
| Preservados ordinarios | `RBX, RSI, RDI, R14, R15` | 5 |
| Pila y marco | `RSP, RBP` | 2 |
| **Total** | | **16** |
| Resultados enteros | `R8, R9, R10` | **Reutilizan tres de los seis anteriores** |

La última fila no aumenta la suma. Argumentos y resultados ocupan esas posiciones en distintos momentos de la frontera; el asignador deberá resolver cualquier solapamiento de vidas dentro del cuerpo.

Mantener seis argumentos es la dirección aceptada. La identidad exacta de los registros, la política de frame y el equilibrio de preservación siguen siendo candidatos sujetos a medición. En H6, por ejemplo, `RSI/RDI` son preservados: una función que los modifique debe pagar la conservación correspondiente. El mapa alto no tiene una superioridad asumida. Véase [04 · Diseño](04-diseno-de-convencion.md).

Tres resultados GPR son representables sin empaquetado. El código oficial de LLVM describe `i64` retornados mediante `RAX/RDX/RCX` en `RetCC_X86Common` para casos que no siguen una ABI externa; `swiftcc` también documenta registros adicionales. Esto es un precedente de backend, no una afirmación de que Gram ya lo implemente o de que la ABI C de System V devuelva así una terna ordinaria. [LLVM-X86-CC], [LLVM-LANGREF]

### Ejemplo conceptual de tres resultados

Para la firma candidata `combinar(a, b, c, d, e, f) -> (a + d, b + e, c xor f)`, con entradas `u64` y sumas módulo `2^64`, las ubicaciones de argumentos permiten escribir directamente los resultados:

```asm
; Sintaxis Intel; contrato candidato SABI64, no ABI C de System V.
; a,b,c,d,e,f entran en R8,R9,R10,R11,R12,R13.
add r8, r11
add r9, r12
xor r10, r13
ret
```

Es una ilustración de asignación, no salida medida del compilador. Las tres instrucciones calculan los resultados; el contrato no exige instrucciones adicionales para construir un contenedor de tupla. Otros cuerpos pueden necesitar movimientos, preservación o spills. El compilador deberá representar la llamada y sus resultados con estas ubicaciones y máscaras; cambiar solo el tipo fuente no implementa una nueva convención.

## 4. Clasificación pequeña y determinista

Para el primer subconjunto de resultados se proponen componentes `u64/i64`, punteros ordinarios admitidos por el perfil y `f64`. El máximo es **tres componentes en total**, no tres por cada banco.

| Resultado lógico | Ubicaciones candidatas | Representación requerida |
|---|---|---|
| `u64` | `R8` | Escalar de 64 bits |
| `(u64, u64)` | `R8, R9` | Dos escalares |
| `(u64, u64, u64)` | `R8, R9, R10` | Tres escalares |
| `f64` | Parte escalar de `XMM8` | FP de 64 bits |
| `(f64, f64, f64)` | Partes escalares de `XMM8–XMM10` | Tres escalares FP; no exige YMM |
| `(u64, f64, u64)` | `R8, XMM8, R9` | Dos campos enteros y uno FP |
| `(f64, u64, f64)` | `XMM8, R8, XMM9` | Dos campos FP y uno entero |

La regla propuesta recorre campos en orden lógico y asigna la siguiente posición de su clase, con contadores separados y un límite total. `XMM8–XMM10` son ubicaciones candidatas; no se ha cerrado el contrato FP completo. Si se admiten vectores reales de 128 bits, compartirán el contador FP/SIMD para evitar asignar vistas solapadas a campos distintos.

No se exige ampliar a 256 o 512 bits para devolver esos escalares. Los valores nativamente anchos necesitan un perfil explícito: dividirlos sin estudiar el cálculo también podría introducir conversiones innecesarias. El primer subconjunto no pretende resolver agregados arbitrarios, enteros anchos, variádicos ni todas las reglas de C++.

### Volatilidad uniforme

La firma define qué ubicaciones contienen resultados válidos; la máscara de llamada define qué estado puede cambiar. Se mantienen separados ambos conceptos. [LLVM-CODEGEN]

- `R8–R13` y `RAX/RCX/RDX` siguen siendo volátiles incluso si la función devuelve un solo campo o `void`.
- Los registros de resultado que no se usan no necesitan inicializarse ni ponerse a cero.
- Un retorno `f64` define los bits significativos del escalar; no promete conservar otras partes del registro.
- Devolver enteros no demuestra que el cuerpo haya dejado intactos los registros SIMD.

Esta política evita introducir guardados, máscaras dinámicas o negociación por llamada para aparentar que las posiciones no usadas son preservadas. La información precisa de un cuerpo interno puede optimizarse después sin cambiar el contrato general.

### Casos fuera del subconjunto

Como propuesta de fallback simple, un resultado no admitido o que exceda el presupuesto se devuelve completo mediante almacenamiento del caller. Su puntero consume una posición del presupuesto entero —por ejemplo `R8`—, dejando cinco para argumentos explícitos. No se añade un séptimo argumento oculto gratuito ni una reserva permanente. Pila, alineación y reglas de aliasing deberán cerrarse antes de implementar este fallback.

Para los dos o tres componentes admitidos, la ABI no exige un buffer intermedio. El programa aún puede necesitar memoria por sus propias operaciones o por presión de registros; no se promete ausencia de spills.

## 5. Registros altos y ancho son decisiones independientes

La preferencia por `R8–R15` y `XMM8–XMM15` utiliza posiciones altas del banco base. No obliga a ejecutar operaciones vectoriales de 256/512 bits. Acceder a entradas vectoriales `16–31` pertenece a perfiles de extensiones distintos y no forma parte de ese presupuesto base. [INTEL-SDM1], [INTEL-SDM2]

Se compararán retornos altos `R8/R9/R10` con un control `RAX/RDX/RCX`, manteniendo seis argumentos, las mismas máscaras y el mismo código fuente. El primer mapa puede favorecer reenvío a argumentos; el segundo puede favorecer operaciones que producen resultados en posiciones fijadas, como división. Un movimiento dentro de GPR puede ser un coste aunque no cruce a SIMD.

Un perfil de 128 bits puede emplear codificación SSE legacy o VEX. Si AVX está disponible, VEX de 128 bits no implica operar sobre 256 bits. La selección y las transiciones deben declararse aparte de la anchura. [INTEL-OPT]

`VZEROUPPER` no es una restauración universal de rendimiento o frecuencia. Su efecto arquitectónico incluye destruir las partes superiores de entradas 0–15: no puede colocarse después de construir un resultado ancho que deba sobrevivir. Tampoco elimina instrucciones de transferencia GPR↔SIMD. [INTEL-SDM2]

## 6. Frecuencia y energía: criterio por carga y procesador

La documentación PMU de Skylake-X distingue AVX128 y AVX256 de baja corriente en L0; AVX256 de alta corriente y AVX512 de baja corriente en L1; y AVX512 de alta corriente en L2. Esa clasificación es específica del procesador y no establece una caída fija de MHz para cada instrucción. [INTEL-SKX-PMU]

La guía de Intel sobre procesamiento de paquetes documenta diferencias entre generaciones de Xeon, tipos de instrucciones y cantidad de núcleos activos. También distingue AVX-512VL de la anchura efectiva: existen formas de 128 y 256 bits dentro de esa familia. Por tanto, «usa YMM» o «usa AVX-512» no basta para predecir frecuencia o energía. [INTEL-AVX512-POWER]

La decisión de proyecto es más acotada: **la ABI base no exigirá anchuras de 256/512 bits para transportar resultados escalares pequeños**. Una extensión ancha deberá justificar su coste total en una carga y máquina identificadas. Esto no garantiza que el cuerpo o una biblioteca externa carezcan de instrucciones anchas; la política de generación y sus fronteras también se comprobarán.

Potencia media, energía y tiempo se medirán por separado. La relación `energía = potencia media × duración` permite que una variante consuma más vatios y menos julios si termina suficientemente antes; la frecuencia aislada tampoco es una medida de rendimiento útil.

## 7. Experimentos y aceptación

La comparación principal será retorno directo frente a variantes empaquetadas, con seis posiciones enteras constantes, igual semántica y el mismo perfil ISA permitido. Se estudiarán valores ya disponibles en el banco de destino, resultados en otros registros, operandos fijados, reenvío, consumidores parciales y alta presión. Las fronteras externas se medirán con sus adaptadores.

| Estudio | Evidencia buscada |
|---|---|
| Pareja y terna escalar | Movimientos entre registros, copias entre bancos, spills y tiempo total |
| Resultado mixto | Ausencia de conversiones impuestas solo por representar la tupla |
| Ráfaga vectorial seguida de fase escalar | Efectos posteriores a la ráfaga, cuando existan en el hardware |
| Cálculo vectorial sostenido | Rendimiento y energía cuando la representación ancha es natural |
| Presión de ambos bancos | Si evitar packing provoca o evita otros costes de asignación |

La energía por trabajo se calculará como `delta_energia / unidades_de_trabajo`, indicando el dominio leído. En Linux, powercap/RAPL expone energía acumulada y rango del contador; una lectura de paquete no es automáticamente energía de un proceso. Se registrarán desbordamientos, resolución, actividad ajena y lotes suficientes. [LINUX-POWERCAP]

Para frecuencia se distinguirá la media durante actividad, como `Bzy_MHz`, de medias que incluyen inactividad. `turbostat` advierte sobre lecturas no atómicas e intervalos demasiado cortos. El TSC invariante no se usará como si siguiera la frecuencia instantánea del núcleo. [LINUX-TURBOSTAT]

La plantilla de metadatos incorpora fuentes de medición, dominios, límites de potencia, política de frecuencia y escenarios de ráfaga. No se fija un porcentaje arbitrario de ganancia: antes de medir se declararán objetivos de tiempo, energía y regresión admitida. Una variante no se adoptará por usar menos nombres de registro o por mejorar una métrica aislada.

Esta revisión cambia la prioridad de investigación, no borra los antecedentes: retornos directos como referencia principal; SIMD nativo cuando el tipo y las operaciones lo requieren; empaquetado y anchuras mayores como alternativas que deben demostrar su utilidad.

[INTEL-OPT]: referencias/README.md#intel-opt
[INTEL-SDM1]: referencias/README.md#intel-sdm1
[INTEL-SDM2]: referencias/README.md#intel-sdm2
[LLVM-X86-CC]: referencias/README.md#llvm-x86-cc
[LLVM-LANGREF]: referencias/README.md#llvm-langref
[LLVM-CODEGEN]: referencias/README.md#llvm-codegen
[INTEL-SKX-PMU]: referencias/README.md#intel-skx-pmu
[INTEL-AVX512-POWER]: referencias/README.md#intel-avx512-power
[LINUX-POWERCAP]: referencias/README.md#linux-powercap
[LINUX-TURBOSTAT]: referencias/README.md#linux-turbostat
