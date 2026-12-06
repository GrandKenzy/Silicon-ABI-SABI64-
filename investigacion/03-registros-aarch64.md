# Registros AArch64: presupuesto, restricciones y contraste para SABI64

**Estado:** borrador de investigación. **Fecha:** 2026-12-06. Este capítulo no fija una ABI ni presenta resultados de rendimiento.

## 1. Propósito del perfil de contraste

SABI64 investiga principalmente x86-64. AArch64 permite contrastar sus hipótesis con una arquitectura que ofrece otro presupuesto de registros y otras restricciones. La comparación debe ayudar a distinguir una mejora general de asignación de una ventaja particular de una ISA.

La pregunta experimental es cómo aprovechar mejor los registros disponibles **manteniendo constante la cantidad de argumentos**. Priorizar registros altos y tratar SIMD como una clase principal son decisiones que deben justificarse con mediciones. El número de un registro, por sí solo, no demuestra una mejora.

En este documento, *preservado* significa que una llamada debe devolver intacto el valor recibido; *volátil* significa que el llamador no puede confiar en conservarlo. Estas propiedades pertenecen al contrato de llamada elegido.

## 2. Inventario sin contar dos veces los alias

| Recurso | Cantidad y anchura | Qué representa |
|---|---|---|
| GPR `x0–x30` | 31 de 64 bits | Enteros, direcciones y otras representaciones escalares. |
| Vistas `w0–w30` | 32 bits bajos de cada `xN` | No añaden almacenamiento independiente. |
| `SP` | Un registro especial adicional | Puntero de pila, con usos restringidos. |
| `v0–v31` | 32 de 128 bits | Banco compartido por NEON y punto flotante. |
| `qN`, `dN`, `sN`, `hN`, `bN` | Vistas de `vN` | No constituyen bancos adicionales. |
| `z0–z31`, con SVE | 32 de longitud `VL` | Extienden los mismos registros vectoriales. |
| `p0–p15`, con SVE | 16 de `VL/8` bits | Predicados; un bit de almacenamiento por byte vectorial. |
| `FFR`, con SVE | Uno, con formato de predicado | Estado especializado de cargas first-fault. |

Fuentes del inventario: [ARM-AAPCS64], [MS-ARM64] y [ARM-SVE].

Por tanto, **32 registros NEON más 32 registros SVE no equivalen a 64 registros de datos independientes**. Los 128 bits bajos de `zN` corresponden a `vN`. También hay que distinguir las vistas de la semántica de escritura: una instrucción que escribe `vN` puede borrar la parte superior accesible de `zN`. [ARM-SVE]

No existe un `x31` general que podamos sumar. Su codificación tiene usos especiales; `XZR` proporciona cero y descarta escrituras, mientras `SP` conserva el estado de la pila. Tampoco se cuenta el contador de programa como almacenamiento ordinario. [MS-ARM64], [ARM-ISA]

## 3. Separar hardware, plataforma y política propia

| Registro o estado | Origen de la restricción | Consecuencia para el diseño |
|---|---|---|
| `x30` | `BL` y `BLR` escriben la dirección de retorno | Su reutilización exige conservar previamente el enlace necesario. |
| `x29` | Política de frame pointer y herramientas de la plataforma | Reasignarlo requiere resolver recorrido de pila y reconstrucción de frames. |
| `x18` | Reserva específica de plataforma | Un perfil hospedado portable debe respetarla. |
| `x16`, `x17` | Contrato con enlazador, veneers y PLT | No transportar valores que deban atravesar esos intermediarios intactos. |
| Resto de GPR | Convención de llamada seleccionada | Su reparto entre volátiles y preservados es una decisión evaluable. |
| Banco SIMD | Hardware, instrucciones y contrato de preservación | La política debe especificar anchura y alias. |

Fuentes: [ARM-AAPCS64], [APPLE-ARM64], [MS-ARM64]. La última columna expresa consecuencias de diseño.

En Apple, `x18` está reservado y `x29` debe apuntar a un frame válido, con excepciones para determinadas funciones hoja y llamadas de cola. Windows utiliza `x18` como puntero al TEB en modo usuario y exige `x29` para facilitar el recorrido de pila. Tratar `x18` como simplemente preservado no autoriza su uso temporal. [APPLE-ARM64], [MS-ARM64]

Los veneers solucionan, entre otros problemas, destinos fuera del alcance de una instrucción de salto. El enlazador puede introducirlos y utilizar `x16/x17` como temporales. Cambiar la convención entre nuestras funciones no cambia automáticamente el contrato del enlazador. [ARM-AAPCS64]

## 4. Un presupuesto conservador, no un límite del procesador

Para investigar sobre un sistema anfitrión podemos separar los GPR así:

| Categoría provisional | Registros | Cantidad |
|---|---|---:|
| Reparto ordinario | `x0–x15`, `x19–x28` | 26 |
| Temporales de enlace | `x16–x17` | 2 |
| Plataforma, frame y enlace de retorno | `x18`, `x29`, `x30` | 3 |
| Total de GPR | `x0–x30` | **31** |
| Pila, fuera de esa suma | `SP` | **1 adicional** |

Esta tabla es una **derivación de trabajo** de las restricciones anteriores, no una distribución prescrita por Arm. Fuentes de sus premisas: [ARM-AAPCS64], [APPLE-ARM64], [MS-ARM64].

La descomposición **26 + 2 + 3** no implica que los 26 primeros deban dedicarse a parámetros ni que los otros cinco sean físicamente inutilizables. Indica qué recursos podemos repartir sin alterar, inicialmente, esas funciones del entorno. En un perfil controlado habría que justificar cada excepción y registrar su coste.

Tampoco conviene reservar para siempre cada posición de argumento. Cuando su valor deja de estar vivo, el asignador puede reutilizarla. Un contrato de entrada describe dónde llega un valor; no obliga a mantenerlo allí durante toda la función. El análisis debe seguir intervalos de vida e interferencias, además de contar registros.

## 5. Registros altos: preferencia condicionada

La hipótesis *high-first* propone preferir números altos cuando las restricciones lo permitan. Su prueba debe compararse con una asignación equivalente que mantenga iguales firmas, operaciones, preservación y optimizaciones. Si también cambia el reparto entre volátiles y preservados, ya no se está midiendo únicamente la preferencia por números altos.

Hay dos límites concretos que el asignador necesita modelar:

- Muchas instrucciones SVE solo admiten `p0–p7` como predicado gobernante. Situar todos los predicados en `p8–p15` puede añadir movimientos hacia el subconjunto permitido. [ARM-SVE]
- En NEON, `MLA (by element)` restringe el operando indexado `Vm` a `v0–v15` cuando opera con elementos `H`, de 16 bits. La restricción afecta a ese operando y esa forma de instrucción, no a todo el banco NEON. [ARM-ISA]

Por ello, la preferencia debe poder ceder ante clases de registros más estrechas. Una política que añada movimientos, prolongue vidas o impida una instrucción conveniente debe contabilizar esos efectos. El criterio de aceptación es el resultado observado, no el porcentaje de nombres altos en el ensamblador.

## 6. SIMD de primera clase y preservación completa

La tesis propone representar explícitamente valores escalares, vectoriales y predicados en el modelo de asignación. Tener SIMD de primera clase permite estudiar su transferencia y conservación sin convertir toda firma en un contenedor genérico de bits.

No se deduce de ello que mover punteros o enteros escalares a SIMD siempre resulte útil. Hay que contar transferencias entre bancos, extracción de elementos y conversiones exigidas por las operaciones posteriores. El experimento debe mantener la misma cantidad de argumentos y la misma semántica.

Un contraste relevante es la preservación parcial de las ABI habituales: en la convención ARM64 de Windows solo los 64 bits bajos de `v8–v15` son no volátiles; los 64 altos son volátiles. Preservar un `dN` no preserva todo un `qN`. [MS-ARM64]

Podemos evaluar una política que preserve 128 bits completos en determinados registros SIMD, guardando únicamente aquellos que la función modifique. Es una hipótesis sobre el coste total de llamadas: podría evitar guardados en llamadores y trasladar trabajo a llamados. Debe medirse especialmente con funciones pequeñas, cadenas de llamadas y vectores vivos durante varias llamadas.

## 7. SVE y SME necesitan contratos explícitos

SVE dispone de longitudes vectoriales dentro del rango arquitectónico de **128 a 2048 bits**. El tamaño efectivo depende de la implementación y del entorno; este borrador no presupone una lista universal de longitudes intermedias. Para un perfil escalable, preservar un registro significa concretar si se preserva todo `VL` o solo una vista inferior. [ARM-SVE]

Linux publica disponibilidad mediante `HWCAP_SVE` y administra el estado y la longitud por hilo. Sus llamadas al sistema preservan los 128 bits bajos de cada `zN`, pero ponen a cero los bits superiores, los predicados y FFR. Los adaptadores de SABI64 tendrían que incorporar ese contrato al calcular qué valores sobreviven. [LINUX-SVE]

SME incorpora modo streaming y almacenamiento matricial `ZA`; SME2 incorpora también `ZT0`. Linux rastrea estos estados por hilo. `ZA` es una matriz cuyo lado, en bytes, corresponde a la longitud vectorial de streaming. Esto amplía estado especializado, **no la cantidad de GPR ordinarios**. [LINUX-SME]

La investigación debería mantener SME como extensión separada: modos de entrada y salida, propiedad de `ZA`, preservación y coste de transición necesitan experimentos propios. No se propone guardar toda la matriz alrededor de cualquier llamada.

## 8. Experimentos y cuestiones abiertas

| Experimento propuesto | Variable que se cambia | Qué se mantiene constante |
|---|---|---|
| Preferencia alta frente a neutral | Orden de preferencia del asignador | Firma, cantidad de argumentos y registros preservados. |
| SIMD con preservación completa | Política de conservación vectorial | Cálculo y valores de entrada/salida. |
| Operandos restringidos | Política de colocación y movimientos | Operación NEON/SVE exacta. |
| Llamadas anidadas | Distribución de valores vivos | Trabajo total y estructura de llamadas. |
| Cruce hacia el anfitrión | Estrategia del adaptador | Servicio externo y datos transferidos. |

La tabla describe experimentos originales propuestos; no contiene resultados ni afirmaciones derivadas de una medición.

Se registrarán tiempo y ciclos, instrucciones, derrames y recargas, movimientos entre registros, tamaño de código y coste de prólogos/epílogos. La inspección del ensamblador debe comprobar que el compilador no eliminó las llamadas o el trabajo que se pretendía medir. Las pruebas de conformidad verificarán valores completos, incluidos los bits superiores preservados.

Quedan abiertas la primera plataforma AArch64 de prueba, las reservas del runtime, la política de frames y los perfiles vectoriales que podrán cruzar una frontera binaria. Esas decisiones deben preceder a una tabla definitiva de argumentos, retornos y preservación. Los resultados de AArch64 servirán para contrastar SABI64; no demostrarán automáticamente una ventaja en x86-64.

## Referencias

Fuentes consultadas el 2026-12-06. Las páginas enlazadas pueden evolucionar; antes de una especificación normativa deberán fijarse versiones o revisiones concretas.

- **[ARM-AAPCS64]** Arm, [Procedure Call Standard for the Arm 64-bit Architecture](https://github.com/ARM-software/abi-aa/blob/main/aapcs64/aapcs64.rst), especialmente §§6.1 y 6.5.
- **[ARM-SVE]** Arm, [SVE Insights](https://learn.arm.com/insights/sve/), inventario, alias y predicados gobernantes.
- **[LINUX-SVE]** Linux, [Scalable Vector Extension support for AArch64 Linux](https://www.kernel.org/doc/html/latest/arch/arm64/sve.html), disponibilidad, estado por hilo y syscalls.
- **[LINUX-SME]** Linux, [Scalable Matrix Extension support for AArch64 Linux](https://www.kernel.org/doc/html/latest/arch/arm64/sme.html), estado matricial y streaming.
- **[APPLE-ARM64]** Apple, [Writing ARM64 code for Apple platforms](https://developer.apple.com/documentation/xcode/writing-arm64-code-for-apple-platforms.md), reservas y frames.
- **[MS-ARM64]** Microsoft, [Overview of ARM64 ABI conventions](https://learn.microsoft.com/en-us/cpp/build/arm64-windows-abi-conventions?view=msvc-170), registros, alias y preservación.
- **[ARM-ISA]** Arm, [A64 Instruction Set Architecture, edición 2025-03](https://documentation-service.arm.com/static/67e40f3398aa3c3b6eea6a85), modelo de operandos y `MLA (by element)`, página impresa 1639.
