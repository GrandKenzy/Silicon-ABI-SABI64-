# 04 · Convenciones candidatas y presupuesto de registros

**Estado:** propuestas experimentales; ninguna tabla constituye una ABI final.

**Fecha:** 2026-12-06.

## 1. Objetivo del reparto

Se estudia el coste total de transferir valores y ejecutar los cuerpos de las funciones. El criterio de diseño es aprovechar los registros disponibles, reducir interferencias con operandos implícitos y expresar la preservación necesaria. Aumentar la cantidad de argumentos en registros no es un objetivo del proyecto.

**Prioridad actual:** seis posiciones para el primer subconjunto de argumentos enteros y hasta tres resultados directos en total, clasificados por banco. Se evitarán empaquetado y anchuras de 256/512 bits impuestos únicamente por retornar escalares. El mapa revisado, su alcance y los criterios de energía se describen en [12 · Perfil base](12-perfil-base-dominios-y-energia.md).

Las posiciones de argumentos son obligaciones en una frontera, no ocupaciones permanentes durante toda la función. Un argumento muerto libera su ubicación. Una posición no utilizada puede servir como temporal. Los registros preservados también son utilizables si la implementación devuelve el estado exigido al caller.

## 2. La cuenta debe cerrar

Para las tablas iniciales x86-64 se apartan `RSP` y `RBP`. Es una política del experimento; liberar `RBP` será una variable independiente. Los otros catorce GPR deben repartirse sin duplicaciones.

La pretensión simultánea de tener seis posiciones de argumentos, cinco temporales adicionales, cinco preservados ordinarios y dos registros apartados requiere:

```text
6 argumentos + 5 temporales + 5 preservados + 2 apartados = 18 registros
```

No cabe en un banco de dieciséis. Esta cuenta es una **derivación**, no una medición. Obliga a elegir qué capacidad reducimos o qué funciones comparten posiciones según la vida de valores. El inventario procede del [capítulo x86-64](02-registros-x86-64.md).

## 3. Referencia x86-64 y variantes comparables

La referencia toma el caso ordinario de argumentos enteros escalares de System V AMD64. Con `RBP` apartado como frame pointer, sus cinco preservados ordinarios son `RBX` y `R12–R15`; la referencia completa sigue incluyendo las obligaciones que correspondan a `RBP` y `RSP` [X86-PSABI](referencias/README.md#x86-psabi).

| Papel | Referencia System V | Candidato H6 | Candidato H6T |
|---|---|---|---|
| 6 posiciones enteras de argumentos | `RDI, RSI, RDX, RCX, R8, R9` | `R8–R13` | `R8–R13` |
| Temporales volátiles adicionales | `RAX, R10, R11` | `RAX, RCX, RDX` | `RAX, RCX, RDX, RSI, RDI` |
| Preservados ordinarios | `RBX, R12–R15` | `RBX, RSI, RDI, R14, R15` | `RBX, R14, R15` |
| Apartados inicialmente | `RBP, RSP` | `RBP, RSP` | `RBP, RSP` |
| Cuenta | `6 + 3 + 5 + 2 = 16` | `6 + 3 + 5 + 2 = 16` | `6 + 5 + 3 + 2 = 16` |

**Fuente de la columna de referencia:** [X86-PSABI](referencias/README.md#x86-psabi). **Las columnas H6 y H6T son diseños de este proyecto.** Sus nombres identifican experimentos, no números oficiales de calling convention.

### H6: mantener las cantidades

H6 traslada las posiciones de argumentos a registros altos y mantiene el número de preservados y temporales. Como consecuencia, `RSI/RDI` cambian de papel. Una función que los necesite para determinadas instrucciones deberá cumplir su nueva obligación de preservación.

Esto permite estudiar la distribución completa de papeles con cantidades constantes. No permite atribuir todo efecto a la numeración de un único registro: los papeles se desplazan conjuntamente.

### H6T: mantener más registros bajos volátiles

H6T deja disponibles como volátiles cinco registros asociados a usos frecuentes o implícitos, pero reduce de cinco a tres los preservados ordinarios. Podría ayudar al cuerpo del callee y perjudicar al caller con valores vivos a través de llamadas.

Debe evaluarse como un cambio de equilibrio entre temporales y preservados. No se presentará una mejora o regresión de H6T frente a System V como prueba aislada de «registros altos».

### Variante exploratoria H4

Otra distribución posible usa `R8–R11` para cuatro argumentos, cinco temporales bajos y cinco preservados ordinarios. Cabe en el presupuesto, pero cambia la cantidad de argumentos y puede aumentar el paso por pila. Se conserva como experimento secundario; no entra en la comparación principal de presupuesto constante.

La propuesta preliminar de doce GPR para argumentos queda retirada como elección predeterminada. Solo tendría sentido como control exploratorio posterior, con una pregunta independiente y suficiente capacidad de implementación.

### Contrastes H5V y H5P

El [capítulo 13](13-cinco-vs-seis-argumentos-y-structs.md) compara reducir a cinco posiciones `R8–R12` conservando `R13` como volátil (**H5V**) o convirtiéndolo en preservado (**H5P**). H5V mantiene nueve volátiles ordinarios: en una llamada H6 con hasta cinco posiciones, `R13` ya puede utilizarse como temporal. H5P cambia el equilibrio a ocho volátiles y seis preservados; su utilidad depende de los valores vivos del caller y del uso del registro en el callee.

Son controles adicionales que cambian el presupuesto de entrada o la preservación. No sustituyen H1 ni su comparación con cantidades constantes. La recomendación actual mantiene H6 como referencia; los presupuestos completos y los costes del sexto componente figuran en el capítulo 13.

## 4. Separar el experimento vectorial

La tabla siguiente conserva un diseño de control de ubicación con ocho posiciones vectoriales. **No es el presupuesto adoptado del perfil base.** Su uso exigiría justificar ese contraste y completar la regla de firmas mixtas; no se deducen ocho posiciones adicionales por adoptar SIMD de primera clase. Dentro de este control se mantendrían iguales anchura, cantidad y volatilidad:

| Variante vectorial | Argumentos | Temporales adicionales | Preservados de datos |
|---|---|---|---|
| Referencia de ubicación | Entradas `0–7` | Entradas `8–15` | Ninguno |
| Altos, misma cantidad | Entradas `8–15` | Entradas `0–7` | Ninguno |
| Altos, preservación completa | Entradas `8–15` | Entradas `0–3` | Entradas `4–7` |

La tercera fila modifica otra variable. Su utilidad se contrasta en H2 y no se combina inadvertidamente con H1. «Entrada» designa la vista `XMM/YMM` que corresponda al perfil y al tipo; no es un registro adicional. Estas tres filas describen el diseño del experimento, no toda la clasificación de agregados o variádicos de System V.

En un perfil AVX2, la tercera variante propondría conservar los 256 bits de cada entrada preservada. Su interacción con `VZEROUPPER` debe resolverse antes de ejecutar comparaciones [05 · SIMD](05-simd-y-estado-extendido.md).

## 5. Contraste AArch64

El siguiente candidato conserva ocho posiciones enteras exclusivamente como contraste con AAPCS64. No define el presupuesto del perfil base SABI64 ni modifica la decisión de seis posiciones del primer subconjunto. Su reparto es experimental y debe compararse bajo el mismo entorno [ARM-AAPCS64](referencias/README.md#arm-aapcs64).

| Papel | Candidato AArch64 | Cantidad |
|---|---|---:|
| Argumentos enteros, volátiles | `X21–X28` | 8 |
| Temporales ordinarios, volátiles | `X0–X7` | 8 |
| Preservados ordinarios | `X8–X15, X19–X20` | 10 |
| Temporales de enlace | `X16–X17` | 2 |
| Plataforma, frame y enlace de retorno | `X18, X29, X30` | 3 |
| Total GPR | | 31 |

`SP` es adicional. La justificación de las reservas se desarrolla en el [capítulo 03](03-registros-aarch64.md). Los temporales de enlace no se usan como posiciones estables de argumentos.

Un candidato SIMD usa ocho posiciones altas `V24–V31`, dieciséis temporales `V0–V15` y ocho preservados completos `V16–V23`. En las comparaciones se separarán el cambio de identidad de registros, el cambio de cantidad preservada y la ampliación de la garantía de 64 a 128 bits respecto de las vistas preservadas ordinarias de AAPCS64.

## 6. Resultados y parámetros implícitos

Reutilizar el comienzo de los bancos de argumentos para resultados es una **propuesta**, no una condición de los primeros experimentos. La comparación inicial de ubicación de argumentos mantendrá las ubicaciones de resultados constantes o las declarará como un factor separado. De otro modo se mezclarían dos transformaciones.

El candidato principal de retornos enteros reutiliza `R8/R9/R10`, sin añadir reservas al presupuesto H6. El control `RAX/RDX/RCX` permitirá estudiar movimientos dentro del mismo banco con argumentos y preservación constantes. Los resultados mixtos se clasifican por clase y con un máximo total de tres componentes, según [12 · Perfil base](12-perfil-base-dominios-y-energia.md).

El transporte empaquetado en 128/256 bits se conserva como alternativa secundaria, sin mezclar inicialmente representación y ubicación alta. El [capítulo 10](10-retornos-empaquetados.md) distingue capacidad, formación, consumo y memoria; el [capítulo 11](11-ideas-y-agenda-de-experimentos.md) define las hipótesis R1–R5. Esas alternativas no obligan al camino escalar a realizar transferencias GPR↔SIMD.

El [análisis de dos frente a tres resultados](13-cinco-vs-seis-argumentos-y-structs.md) recomienda implementar primero cero, uno o dos resultados GPR y rechazar explícitamente las firmas aún no implementadas. El máximo de tres permanece como referencia de diseño: `R10` ya es volátil y permitir un tercer resultado no obliga a producirlo en otras firmas. Esta etapa del prototipo no establece una ABI de dos resultados ni un fallback provisional que deba conservarse como contrato estable.

La clasificación de firmas deberá incluir los valores implícitos:

| Valor | Pregunta pendiente |
|---|---|
| Puntero a almacenamiento de resultado | ¿Consume una posición ordinaria o tiene una ubicación identificada? |
| Entorno de closure | ¿Cómo se representa y qué vida tiene? |
| Contexto de runtime | ¿Es parámetro explícito o reserva específica de perfil? |
| Información de tipo o despacho | ¿Se transporta por argumento, descriptor o memoria? |

No se asigna un registro permanente a cada característica opcional. Una reserva fija se justificará con una necesidad concreta del runtime y se restará del presupuesto.

## 7. Clasificación de tipos por definir

El prototipo debe comenzar con una lista acotada de firmas, con reglas deterministas. Las decisiones siguientes se resolverán antes de llamarlo conformante:

| Tipo o situación | Contrato que falta fijar |
|---|---|
| Enteros pequeños y booleanos | Bits significativos, extensión y forma canónica |
| Enteros de 128 bits | Dos posiciones o paso indirecto, orden y alineación |
| FP y vector fijo | Banco, anchura y bits no utilizados |
| Tupla mixta | Clasificación de campos y reglas de descomposición |
| Agregado que no cabe por completo | Pasarlo entero por memoria o permitir división, sin ambigüedad |
| Argumentos excedentes | Orden, alineación y propiedad del área de pila |
| Resultado indirecto | Vida, aliasing y obligaciones del almacenamiento |
| Variádicos | Exclusión inicial explícita o descriptor tipado especificado |

No inferimos que un `struct` sea un vector por coincidir en tamaño. Su representación y operaciones pueden requerir otro tratamiento.

Un struct lógico tampoco obliga al paso por puntero. Su semántica y transporte se definirán por separado; se compararán objetos preexistentes y temporales construidos para la llamada. El [capítulo 13](13-cinco-vs-seis-argumentos-y-structs.md) explica cómo materialización, accesos, aliasing y reutilización condicionan esa elección.

## 8. Regla de implementación

La preferencia por registros altos se aplica al contrato de frontera. Dentro del cuerpo, el asignador podrá elegir ubicaciones según vida de valores, alias y restricciones de instrucciones. Una interfaz pública no cambiará de mapa según la presión de una llamada aislada; caller y callee deben coincidir [LLVM-LANGREF](referencias/README.md#llvm-langref).

No habrá un identificador estable de SABI64 ni una promesa de compatibilidad binaria hasta completar clasificación, preservación, pila, llamadas indirectas y validación. El registro de decisiones conserva las elecciones ya aceptadas y las pendientes [09 · Decisiones](09-decisiones-y-preguntas.md).
