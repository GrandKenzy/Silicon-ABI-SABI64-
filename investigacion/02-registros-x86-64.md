# Registros x86-64: disponibilidad, restricciones y oportunidades para SABI64

> **Estado:** borrador de investigación; no constituye una especificación de ABI.
> **Fecha:** 2026-12-06.
> **Alcance:** x86-64 como arquitectura principal. AArch64 se estudia por separado como comparación y posible destino futuro.
> **Criterio:** distinguir hechos documentados, consecuencias de diseño e hipótesis pendientes de medición.

## 1. Objetivo y pregunta de investigación

SABI64 busca utilizar mejor los registros disponibles, reducir interferencias con operandos implícitos y tratar FP/SIMD como parte central del contrato binario. Aumentar la cantidad de argumentos transferidos mediante registros no es el objetivo principal ni una medida suficiente de calidad.

La pregunta relevante es: **¿qué asignación de funciones a los registros reduce el coste total de ejecutar y conectar funciones, considerando sus restricciones de hardware y los valores que sobreviven a llamadas?** Esta formulación permite que una propuesta mejore el rendimiento conservando la misma cantidad de argumentos en registros que la alternativa de control.

## 2. Qué significa «disponer de un registro»

Conviene separar cuatro conceptos:

1. **Inventario arquitectónico:** nombres y estados que define la ISA.
2. **Disponibilidad para el proceso:** instrucciones y estados habilitados por CPU y sistema operativo.
3. **Disponibilidad para asignación:** registros permitidos para un valor concreto, descontando reservas y restricciones de instrucciones.
4. **Disponibilidad en una llamada:** posiciones de argumentos, resultados y obligaciones de preservación que impone la ABI.

La asignación del compilador transforma valores virtuales en registros concretos y puede introducir derrames a memoria. LLVM modela clases, aliases y operandos implícitos; esa distinción respalda estudiar las restricciones por operación, no solamente contar nombres. [LLVM-CODEGEN]

En este documento «registro arquitectónico» no significa una entrada del banco físico interno de un procesador con renombrado. La ABI se expresa mediante el estado visible para las instrucciones; no puede asignar directamente esos recursos internos.

## 3. Inventario de referencia

Las filas describen capacidades disponibles cuando el entorno habilita las extensiones indicadas. No son todavía perfiles normativos de SABI64. El banco entero base contiene `RAX`, `RBX`, `RCX`, `RDX`, `RSI`, `RDI`, `RBP`, `RSP` y `R8–15`. [INTEL-SDM1], §3.4.1.1.

| Capacidad | GPR, incluyendo `RSP` | Banco FP/SIMD | Máscaras vectoriales |
|---|---:|---|---|
| x86-64 base | 16 | 16 registros `XMM0–15`, de 128 bits | Sin banco `K` |
| AVX/AVX2 | 16 | 16 registros `YMM0–15`, de 256 bits | Sin banco `K` |
| AVX-512 | 16 | 32 registros `ZMM0–31`, de 512 bits | `K0–7` |
| APX | 32 | Depende de las extensiones vectoriales habilitadas | Depende del soporte vectorial |
| AVX10, especificación consultada | No amplía por sí mismo los GPR | 32 registros; formas de 128, 256 y 512 bits | Ocho registros |

Fuentes: inventario base y AVX/AVX-512 en [X86-PSABI], sección «Registers»; extensión entera en [INTEL-APX], §3.1.4; AVX10 en [INTEL-AVX10], §3.1.1.

**Cómputo derivado:** excluyendo `RSP`, el banco entero base tiene un techo de 15 registros para valores ordinarios; son 14 si `RBP` se dedica al marco de pila. Con APX, los techos equivalentes son 31 y 30. Son límites de inventario, no garantías de asignación simultánea para cualquier instrucción o programa.

APX y las extensiones vectoriales son requisitos independientes a efectos del diseño. Un perfil deberá declarar explícitamente ambos, sin inferir uno a partir del otro.

## 4. Registros especiales y GPR con usos implícitos

Los registros generales bajos no pertenecen exclusivamente al procesador. El programa puede utilizarlos; determinadas instrucciones les asignan papeles específicos.

| Recurso | Restricción documentada o papel característico |
|---|---|
| `RSP` | Puntero de pila utilizado por las operaciones de llamada, retorno y pila habituales. |
| `RIP` | Puntero de instrucciones; no es uno de los GPR asignables ordinarios. |
| `RBP` | GPR que puede emplearse como base del marco; reservarlo es una decisión de implementación. |
| `RAX`, `RDX` | `IDIV r/m64` divide `RDX:RAX`; devuelve cociente en `RAX` y resto en `RDX`. |
| `CL`, parte de `RCX` | Contador en las formas tradicionales de desplazamiento con cuenta variable en registro. |
| `RSI`, `RDI`, `RCX` | Fuente, destino y repetición en `REP MOVS` con direccionamiento de 64 bits. |
| Registros de control y depuración | Estado especializado; no amplía el banco ordinario de variables de una aplicación. |

Fuentes: [INTEL-SDM1], §§3.4 y 6; [INTEL-SDM2], entradas `CALL`, `RET`, `IDIV`, `SAL/SAR/SHL/SHR`, `MOVS` y `REP`.

**Consecuencia para SABI64:** un valor duradero colocado en `RAX` puede necesitar ser movido cuando aparece una división. Mantenerlo inicialmente en otro registro podría evitar esa interferencia. Sin embargo, si el resultado de la función proviene de esa división, exigir devolverlo en un registro alto podría introducir un movimiento adicional. Deben evaluarse ambas direcciones del intercambio.

Tampoco conviene excluir permanentemente todos los registros con usos implícitos. Esa política reduce el espacio del asignador incluso en funciones que no ejecutan tales instrucciones. La hipótesis de trabajo es **preferencia informada**, con reservas locales cuando la operación las exige.

## 5. Qué significa priorizar registros altos

En el banco base, `R8–15` son registros generales de 64 bits. Sus vistas `R8D`, `R8W` y `R8B`, por ejemplo, no constituyen almacenamiento independiente. Las codificaciones tradicionales usan REX para acceder a esos registros o seleccionar operandos de 64 bits. Los aliases históricos `AH/BH/CH/DH` no pueden codificarse con REX. [INTEL-SDM1], §3.4.1.1.

De ello no se deduce que un número alto sea más rápido. A igualdad de operación, usar un registro alto puede requerir un prefijo que una forma baja de 32 bits no necesita; una operación de 64 bits puede requerir ya ese prefijo. La comparación debe realizarse sobre instrucciones emitidas, tamaño de código y ejecución real.

Para la investigación, «altos primero» puede significar:

- Preferencia de asignación para valores que conviene alejar de operandos implícitos frecuentes.
- Orden de transferencia de argumentos o resultados en fronteras concretas.
- Política distinta por perfil de hardware, conservando una descripción explícita de sus diferencias.

Estas opciones son experimentos separados. Aplicarlas simultáneamente impediría identificar cuál explica una mejora o regresión. Ninguna obliga a mantener los valores en sus registros de entrada durante toda la función.

## 6. SIMD de primera clase y preservación precisa

`XMMn`, `YMMn` y `ZMMn` son vistas superpuestas. No deben sumarse como bancos independientes. Del mismo modo, las operaciones escalares SSE/AVX utilizan el banco vectorial. Los registros `XMM/YMM16–31` requieren soporte y codificaciones adecuados; AVX2 por sí solo no los proporciona. [X86-PSABI], «Registers».

El estado x87 y sus aliases MMX existe además de ese banco. Se propone excluirlo de la transferencia ordinaria de valores de SABI64, manteniendo documentadas las conversiones necesarias en fronteras externas. Esto es una elección de alcance; no convierte ese estado en registros generales adicionales. [X86-PSABI], «Registers».

Los ocho registros de máscara no son ocho máscaras intercambiables en cualquier posición: en el campo de máscara de las instrucciones EVEX pertinentes, el valor cero significa ausencia de enmascaramiento. `K1–7` proporcionan las máscaras seleccionables allí; `K0` sí tiene usos como operando de otras instrucciones de máscara. [INTEL-SDM1], §15.6.1.1.

**Propuesta de criterio:** la especificación deberá asociar a cada obligación de preservación un ancho exacto. Preservar 128 bits de un registro no satisface una promesa de preservar sus 256 bits. Ser «de primera clase» exige describir tipos, posiciones, aliases, resultados y estado preservado; no implica pasar todos los valores por SIMD ni reservar todos los vectores para argumentos.

Hay un caso especialmente relevante: `VZEROUPPER` borra los bits 128 y superiores de los registros vectoriales 0–15, pero no modifica `ZMM16–31`. [INTEL-SDM2], entrada `VZEROUPPER`.

Si SABI64 promete conservar un YMM completo del banco bajo, insertar esa instrucción indiscriminadamente puede violar el contrato. El generador y los adaptadores externos deberán modelar su efecto. El banco vectorial alto ofrece aquí una propiedad concreta que investigar, sin que ello demuestre una ventaja global.

La política también deberá incluir `MXCSR` y los flags que afecten a la semántica. Como referencia, System V separa bits de control y estado de `MXCSR` y exige una condición para el flag de dirección. Son decisiones observables del contrato, no nuevos registros para almacenar variables. [X86-PSABI], «Registers».

## 7. APX y AVX10: requisitos, no recursos supuestos

APX incorpora `R16–31`, nuevas codificaciones y formas de instrucciones que modifican restricciones del código generado. Su uso requiere soporte del procesador y habilitación del estado correspondiente mediante el sistema operativo; `XCR0[19]` participa en esa habilitación. No basta con que el ensamblador acepte el nombre del registro. [INTEL-APX], §§3.1.2 y 3.1.4.

Para SABI64 se propone investigar APX como extensión declarada. Las pruebas deberán registrar la detección de capacidades, el estado habilitado, la cadena de herramientas y el procesador utilizado. Una simulación puede validar codificación o corrección, pero sus tiempos no deben publicarse como rendimiento de hardware real.

La revisión de AVX10 consultada especifica 32 vectores con tamaños de 128, 256 y 512 bits. El historial documenta la retirada de las características específicas de la antigua variante AVX10/256. Por ello, un plan nuevo no debe tratar ese borrador histórico como perfil vigente. [INTEL-AVX10], capítulos 1 y 3.

## 8. Presión de registros y coste de llamada

No se propone un porcentaje universal de ocupación «seguro». Para cada banco interesa observar la cantidad de unidades de registro necesarias para valores simultáneamente vivos, sus restricciones y los puntos donde debe preservarse estado.

Incluso cuando el inventario parece suficiente, aliases y operandos fijados pueden impedir una asignación deseada. LLVM expone estas restricciones y contempla derrames durante la asignación. [LLVM-CODEGEN]

La evaluación distinguirá tres costes:

1. **Interferencia local:** movimientos o derrames necesarios para ejecutar instrucciones con operandos restringidos.
2. **Supervivencia a llamadas:** conservación de valores que la función necesita después de llamar a otra.
3. **Transferencia:** adaptación entre las posiciones de los valores y las ubicaciones exigidas por la llamada.

Declarar un registro preservado traslada una obligación a la función llamada; no elimina su coste. Declararlo volátil tampoco exige guardarlo siempre: importa si contiene un valor necesario posteriormente. Un registro de argumento puede reutilizarse cuando su contenido deja de ser necesario.

Como consecuencia metodológica, el estudio medirá funciones hoja y funciones con llamadas, distintos intervalos de vida y diferentes mezclas de enteros, FP y SIMD. Se mantendrán constantes los algoritmos y las optimizaciones ajenas a la variable estudiada.

## 9. Hipótesis y experimentos propuestos

La tabla siguiente expresa trabajo pendiente, no propiedades demostradas del hardware ni decisiones finales de ABI.

| Hipótesis de SABI64 | Experimento que la aísla | Evidencia que podría refutarla |
|---|---|---|
| Priorizar altos reduce interferencias con operandos implícitos. | Igual cantidad de argumentos; variar solamente orden y preferencia de registros. | Más movimientos de resultados, código mayor o ausencia de mejora repetible. |
| Un subconjunto SIMD preservado beneficia valores duraderos. | Variar preservación manteniendo tipos y carga de trabajo. | Guardados del callee más costosos que los evitados en el caller. |
| Los vectores altos facilitan determinadas transiciones. | Medir variantes equivalentes y contabilizar los efectos de `VZEROUPPER`. | Coste de adaptación o codificación superior al ahorro. |
| APX reduce derrames en cargas con presión entera. | Comparar sobre el mismo procesador, controlando las demás extensiones. | Cuello de botella distinto o incremento de código que anula la mejora. |

Fuente de las hipótesis: elaboración de este proyecto a partir de las restricciones citadas en las secciones anteriores. No se han ejecutado estos experimentos.

Se registrarán, como mínimo, ciclos, instrucciones, cargas y escrituras atribuibles a derrames, movimientos de adaptación, tamaño de código y costes de prólogo/epílogo. Las métricas disponibles dependerán del entorno; cualquier aproximación deberá identificarse como tal.

## 10. Decisiones que quedan abiertas

Este capítulo fija el inventario de trabajo y los criterios de evaluación. Permanecen abiertas la asignación exacta, la cantidad de registros preservados, la política de retornos, los perfiles mínimos y la interacción con adaptación externa y desenrollado de pila.

La siguiente decisión experimental debe ser pequeña y comparable: seleccionar un perfil x86-64 y una política de control, cambiar únicamente la preferencia hacia registros altos y analizar el código resultante. El mapa definitivo de SABI64 deberá apoyarse en esa evidencia y en pruebas de corrección entre módulos compilados separadamente.

## Referencias primarias

Consulta documental: 2026-12-06. Las referencias a repositorios y documentación web pueden cambiar; una evaluación reproducible deberá fijar su revisión.

- **[INTEL-SDM1]** Intel, *Intel 64 and IA-32 Architectures Software Developer’s Manual, Volume 1: Basic Architecture*, 253665-093US, septiembre de 2026. [PDF oficial](https://cdrdv2-public.intel.com/929351/253665-093-sdm-vol-1.pdf).
- **[INTEL-SDM2]** Intel, *Software Developer’s Manual, Instruction Set Reference*, revisión 093. [Volumen 2A: A–L](https://cdrdv2-public.intel.com/929353/253666-093-sdm-vol-2a.pdf), [volumen 2B: M–U](https://cdrdv2-public.intel.com/929354/253667-093-sdm-vol-2b.pdf) y [volumen 2C: V](https://cdrdv2-public.intel.com/929355/326018-093-sdm-vol-2c.pdf). Entradas indicadas junto a cada afirmación.
- **[X86-PSABI]** x86 psABIs, *x86-64 ABI*, fuente de «Low Level System Information», en particular «Registers» y «Micro-Architecture Levels». [Fuente oficial](https://gitlab.com/x86-psABIs/x86-64-ABI/-/raw/master/x86-64-ABI/low-level-sys-info.tex).
- **[INTEL-APX]** Intel, *Advanced Performance Extensions Architecture Specification*, 355828-009US, revisión 9.0, agosto de 2026. [PDF oficial](https://cdrdv2-public.intel.com/926860/355828-009-intel-apx-arch-spec.pdf).
- **[INTEL-AVX10]** Intel, *Advanced Vector Extensions 10.2 Architecture Specification*, 361050-007US, revisión 7.0, abril de 2026. [PDF oficial](https://cdrdv2-public.intel.com/919693/361050-007-intel-avx10.2-arch-spec.pdf).
- **[LLVM-CODEGEN]** LLVM Project, *The LLVM Target-Independent Code Generator*, apartados sobre diseño general, descripción de registros e instrucciones y asignación. [Documentación oficial](https://llvm.org/docs/CodeGenerator.html).
