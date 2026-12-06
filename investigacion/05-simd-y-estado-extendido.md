# 05 · SIMD de primera clase y estado extendido

**Estado:** requisitos de investigación y propuestas de contrato.

**Fecha:** 2026-12-06.

## 1. Definición operativa

En SABI64, SIMD de primera clase significa que los tipos vectoriales tienen una representación de frontera explícita: banco, anchura, posiciones de argumentos/resultados, preservación y camino de desbordamiento a memoria. No significa que todo dato deba empaquetarse en SIMD ni que todas las máquinas tengan la misma anchura.

También se investigará el transporte SIMD de tuplas cuyo tipo lógico no sea vectorial. Ese caso requiere conservar los tipos de los campos y definir su layout de transporte; no cambia automáticamente su layout en memoria. La propuesta y los ejemplos de código generado están en [10 · Retornos empaquetados](10-retornos-empaquetados.md).

**Prioridad revisada:** ese empaquetado es secundario. El [perfil base](12-perfil-base-dominios-y-energia.md) mantiene los resultados escalares en su banco natural y no exige 256/512 bits para devolver dos o tres campos. Las garantías anchas de la tabla siguiente pertenecen a perfiles experimentales separados; no son obligaciones de toda función SABI64.

Los escalares FP y los vectores compiten por entradas del banco FP/SIMD. Las distintas vistas de una entrada no se cuentan como registros independientes. Los inventarios y sus fuentes se encuentran en [x86-64](02-registros-x86-64.md) y [AArch64](03-registros-aarch64.md).

## 2. Capacidad, ancho de tipo y ancho preservado

Son tres variables diferentes:

| Variable | Ejemplo | Consecuencia |
|---|---|---|
| Capacidad de la arquitectura | Una entrada admite hasta 256 bits en un perfil AVX2 | Limita las vistas disponibles |
| Anchura del valor | `vec<f32,4>` utiliza 128 bits | Determina la representación del argumento |
| Garantía de preservación | El callee debe conservar 256 bits de una entrada | Obliga a respetar también la parte no usada por un cálculo escalar |

Una instrucción que escribe una vista pequeña puede afectar otra parte de la entrada según su semántica. La selección de instrucciones y la información de clobber deben respetar la garantía completa, no solo los bits del resultado local [INTEL-SDM1](referencias/README.md#intel-sdm1), [ARM-AAPCS64](referencias/README.md#arm-aapcs64).

## 3. Propuestas de preservación

| Perfil experimental | Garantía candidata de una entrada preservada | Estado de la decisión |
|---|---|---|
| x86 con vectores de 128 bits | 128 bits | Por comparar con todos volátiles |
| x86 AVX2 | 256 bits completos | Hipótesis H2 |
| AArch64 NEON | 128 bits completos | Hipótesis H2 y contraste arquitectónico |
| x86 con banco de 32 vectores | Anchura declarada por el perfil | Presupuesto y transiciones pendientes |
| AArch64 SVE | Contenido completo a la longitud acordada | Contrato escalable pendiente |

Preservación completa es una propuesta para simplificar las obligaciones de los tipos vectoriales; no se presenta como mejora gratuita. Solo los registros modificados necesitan una estrategia de restauración. Si una implementación guarda cuatro YMM completos, transfiere 128 bytes al guardarlos y otros 128 al restaurarlos. La cuenta describe volumen de datos; no equivale a una latencia medida.

## 4. Caso x86: VZEROUPPER

La instrucción `VZEROUPPER` borra bits superiores de las entradas vectoriales `0–15`, conserva sus 128 bits inferiores y no modifica `ZMM16–31`. Por ello, una política que preserve YMM completos no puede insertar esta instrucción sin atender los valores que siguen vivos [INTEL-SDM2](referencias/README.md#intel-sdm2), entrada VZEROUPPER del volumen 2C.

La obligación incluye el estado prometido al caller aunque el cuerpo del callee no lo utilice. El backend debe tratar `VZEROUPPER` como una modificación del estado preservado pertinente; no basta con observar que no queda ningún vector local vivo.

### Obligaciones del prototipo

1. Modelar correctamente qué bits modifica cada instrucción y llamada.
2. Revisar el tratamiento de `VZEROUPPER` en el backend para la nueva convención.
3. Comprobar valores de las partes superiores, no solo la vista XMM, en las pruebas de conformidad.
4. Hacer que los adaptadores conserven el estado prometido antes de transiciones que puedan destruirlo.
5. Separar el coste de transiciones del coste de llamadas homogéneas.

El banco 16–31 ofrece una interacción diferente con esa instrucción, pero acceder a él requiere el perfil correspondiente. Esta diferencia justifica un experimento; no demuestra por sí sola superioridad de un perfil más exigente.

## 5. Caso Arm: NEON y SVE

En AAPCS64 ordinario, la garantía de ciertos registros FP/SIMD cubre solo su parte baja de 64 bits; no preserva automáticamente un vector NEON de 128 bits completo. La propuesta de SABI64 debe expresar el ancho prometido para evitar que el caller interprete una garantía más amplia [ARM-AAPCS64](referencias/README.md#arm-aapcs64), sección SIMD and Floating-Point registers.

SVE amplía las entradas vectoriales existentes. Una regla que conserva una vista NEON no establece por sí sola qué sucede con el resto de la vista escalable. En Linux, la longitud vectorial y el estado SVE se gestionan por hilo [LINUX-SVE](referencias/README.md#linux-sve).

Un perfil escalable deberá especificar al menos:

- Condiciones de entrada y salida relativas a la longitud vectorial.
- Preservación de datos `Z`, predicados `P` y estado especial pertinente.
- Compatibilidad de llamadas con funciones que solo conocen el perfil fijo.
- Representación de tipos escalables y resultados.
- Adaptación ante syscalls y otras fronteras cuyo contrato no sea SABI64.

No se establece una lista propia de longitudes permitidas en esta versión documental. Se remite a la arquitectura y al entorno concretos de cada experimento.

## 6. Máscaras y predicados

Los predicados forman otra clase de recursos. No sustituyen a los GPR ni a los registros de datos y no deben sumarse a esos presupuestos. En AVX-512, `K0` tiene restricciones como predicado; en SVE, numerosas instrucciones restringen el predicado gobernante a `P0–P7` [INTEL-SDM1](referencias/README.md#intel-sdm1), [ARM-SVE](referencias/README.md#arm-sve).

**Propuesta:** mantener una clasificación propia de máscaras y sus restricciones de operandos. La preferencia por números altos para argumentos de datos no se trasladará automáticamente a los predicados.

## 7. Estado matricial y de control

AMX y SME se tratarán como extensiones de estado especializado. No se incorporan como una reserva de GPR ordinarios. En SME, el estado ZA y el modo de ejecución requieren contratos específicos; la documentación de Linux describe interfaces propias para gestionarlos [LINUX-SME](referencias/README.md#linux-sme).

La versión inicial de la investigación debe decidir también qué sucede con el control de punto flotante: modo de redondeo, tratamiento de excepciones y otros campos relevantes del perfil. Un registro de datos preservado no define por sí solo esas reglas.

La política candidata será describir el control y los indicadores de estado por separado, evitando promesas de conservación que ninguna prueba compruebe. No se presupone que todas las configuraciones FP sean equivalentes para la semántica del programa.

## 8. Ejemplo de clasificación, todavía no normativa

Para una función conceptual con un puntero, un entero de 64 bits, un escalar FP y un vector fijo, proponemos consumir dos posiciones GPR y dos posiciones FP/SIMD. El escalar y el vector no comparten automáticamente una misma entrada.

Esto permite expresar independencia entre clases sin imponer conversiones a memoria por el mero hecho de que un valor sea vectorial. Cuando un valor exceda la capacidad o las posiciones disponibles, la especificación deberá determinar de forma única si usa pila, paso indirecto o descomposición.

## 9. Condiciones para aceptar una política

Una política vectorial candidata debe superar pruebas de bits superiores, alias, llamadas anidadas y adaptación externa antes de medirse. Después se evaluará si reduce el coste total en cargas con estado vivo entre llamadas, y cuánto cuesta en funciones que no necesitan ese beneficio.

La metodología evita atribuir a la ABI la mejora que proceda de cambiar simultáneamente ISA, ancho, optimización o algoritmo [07 · Metodología](07-metodologia-experimental.md).
