# 13 · Cinco frente a seis argumentos, dos frente a tres retornos y structs

**Estado:** análisis comparativo y recomendación de diseño. No hay implementación conforme ni mediciones que establezcan una opción universalmente óptima.

**Fecha:** 2026-12-06.

## 1. Recomendación actual

Mantener **hasta seis posiciones de argumentos enteros/punteros y hasta tres resultados GPR de 64 bits** como referencia de diseño. Implementar inicialmente **cero, uno o dos resultados** es una etapa razonable del prototipo. Los resultados FP/SIMD conservarán su tratamiento por clase cuando se amplíe el subconjunto.

La propuesta de cinco argumentos se conserva como contraste, distinguiendo dos casos: convertir la sexta posición en un temporal volátil o convertirla en un registro preservado. El segundo cambia una obligación útil del contrato; el primero no añade capacidad de temporales en las llamadas que ya usan cinco posiciones o menos.

Promover structs y descriptores por razones semánticas es compatible con ese diseño. Pasarlos por puntero conviene evaluarlo según el origen, uso y vida de los datos; no se impondrá como solución general para reducir el número visible de argumentos.

Esta recomendación mantiene la referencia del [capítulo 12](12-perfil-base-dominios-y-energia.md). No selecciona definitivamente las identidades de registros ni afirma una mejora medida. La comparación ya publicada es de seis argumentos y hasta tres resultados; dos resultados son un subconjunto, no una ampliación desde un límite previo de uno.

## 2. Separar las decisiones

| Decisión | Qué cambia | Qué no se deduce de ella |
|---|---|---|
| Seis o cinco posiciones de entrada | Ubicaciones disponibles en la frontera y paso del exceso | Que aparezca un registro físico nuevo |
| Volatilidad de la posición retirada | Quién protege un valor vivo a través de la llamada | Que reducir argumentos siempre reduzca spills |
| Dos o tres resultados directos | Firmas admitidas y necesidad de fallback | Que todas las funciones deban producir el máximo |
| Struct por valor o por puntero | Semántica, representación y acceso a campos | Que todos los campos se transporten gratis |
| Tipos admitidos por GPR | Subconjunto entero/puntero | Que FP y vectores deban abandonar su banco natural |

Un único experimento que cambie las cinco decisiones no identifica cuál causa una mejora. Las máscaras de llamada deben declararse: LLVM representa los registros preservados mediante una máscara y trata los restantes como destruidos por la llamada. [LLVM-CODEGEN]

## 3. Presupuesto de cinco argumentos

Se conserva el supuesto inicial de apartar `RSP/RBP`. Las categorías disjuntas de cada columna suman dieciséis. `H5V` y `H5P` son nombres de experimentos de este proyecto, no identificadores ABI estables.

| Papel | H6: referencia | H5V: sexta posición volátil | H5P: sexta posición preservada |
|---|---|---|---|
| Argumentos | `R8–R13`: 6 | `R8–R12`: 5 | `R8–R12`: 5 |
| Temporales volátiles adicionales | `RAX, RCX, RDX`: 3 | `RAX, RCX, RDX, R13`: 4 | `RAX, RCX, RDX`: 3 |
| Preservados ordinarios | `RBX, RSI, RDI, R14, R15`: 5 | Los mismos: 5 | Los anteriores y `R13`: 6 |
| Pila y marco | `RSP, RBP`: 2 | Los mismos: 2 | Los mismos: 2 |
| **Cuenta** | **6 + 3 + 5 + 2 = 16** | **5 + 4 + 5 + 2 = 16** | **5 + 3 + 6 + 2 = 16** |
| Volátiles ordinarios totales | 9 | 9 | 8 |

Los registros de retorno `R8/R9` y, si procede, `R10` reutilizan posiciones de estas columnas. No añaden una reserva disjunta.

### H5V: cambia la entrada, no la cantidad de volátiles

En H6, una llamada con hasta cinco posiciones no transporta un argumento en `R13`. El contrato ya permite usarlo como temporal y no exige inicializarlo. H5V mantiene los mismos volátiles y preservados. Para firmas que usan como máximo cinco posiciones y el mismo contrato de resultados, ambas variantes pueden generar exactamente el mismo código.

La diferencia aparece cuando existe un sexto componente de entrada. H6 exige su ubicación en `R13`; H5V necesita otra ruta, por ejemplo la pila. Esto puede cambiar vidas, cargas y planificación, pero no crea capacidad física. El compilador también puede reutilizar la posición de un argumento después de su último uso.

No se prueba que H6 gane en todos los programas: las restricciones en la frontera pueden afectar a la asignación. La conclusión más limitada es que **retirar una posición volátil no demuestra por sí solo una ventaja**, mientras que reduce las firmas que caben directamente.

### H5P: un intercambio real entre volátiles y preservados

H5P permite que el caller mantenga un valor en `R13` a través de una llamada. Si el callee lo modifica, deberá restaurar el valor recibido. Puede ayudar a callers que conservan estado mientras llaman repetidamente y a callees que no necesitan ese registro; puede perjudicar a cuerpos que necesitan más temporales o a firmas con seis posiciones efectivas.

La hipótesis consiste en intercambiar una posición de argumento y un volátil por un preservado adicional. La ganancia debe incluir el ahorro del caller, la conservación del callee, el paso del sexto componente y los cambios de asignación. No se atribuirá a «cinco argumentos» un resultado causado por cambiar la preservación.

## 4. Dos retornos para empezar; tres como capacidad del contrato

En H6, H5V y H5P, `R10` ya pertenece al conjunto volátil. Permitir que contenga un tercer resultado **no amplía esa máscara**. Una función con cero, uno o dos resultados no debe fabricar un tercero, limpiar `R10` ni conservarlo.

Por tanto, el máximo de tres no introduce por sí solo un resultado ficticio vivo en todas las funciones. Cuando realmente existen tres resultados directos, los tres sí deben estar disponibles al retornar: esa presión es real y debe compararse con las alternativas.

LLVM documenta un precedente de tres resultados `i64` en `RAX/RDX/RCX` para código que no sigue una ABI externa. Esto respalda la posibilidad de implementarlo, no su optimalidad ni la existencia de soporte SABI64 en Gram. [LLVM-X86-CC]

### Interacción con el retorno indirecto

El fallback del capítulo 12 devuelve el resultado completo mediante almacenamiento del caller y cuenta su puntero dentro del presupuesto entero. Si se fija un máximo definitivo de dos, una terna no admitida tomaría ese camino:

| Contrato candidato | Transporte de una terna `u64` | Posiciones GPR restantes para entradas explícitas |
|---|---|---:|
| H6, hasta tres resultados | `R8/R9/R10` al salir | 6 |
| H6, máximo dos y fallback completo | Puntero de resultado dentro de las seis entradas | 5 |
| H5, máximo dos y fallback completo | Puntero de resultado dentro de las cinco entradas | 4 |

La última columna supone que no hay otros parámetros implícitos. Si existen contexto de cierre, receptor u otros valores, también deben contarse conforme al perfil. El exceso sigue las reglas de pila que se especifiquen.

Una firma con seis entradas y tres salidas podría pasar directamente bajo H6 con tres retornos. Bajo H5 con dos retornos y ese fallback, el puntero consume una posición y dos entradas explícitas quedan fuera de las cuatro restantes. Esta es una derivación del contrato, no un recuento de instrucciones medido.

Construir el resultado directamente en memoria puede ser apropiado cuando el productor o consumidor ya lo necesita allí. Esa posibilidad no justifica hacer indirecta toda terna ni convertir en referencia una memoria temporal que no existía.

### No convertir una limitación del prototipo en legado

Se recomienda que el primer prototipo implemente cero a dos resultados y rechace explícitamente las firmas todavía no implementadas. Antes de prometer estabilidad se cerrará la representación de las ternas.

Si una firma publicada devuelve hoy por puntero y mañana devuelve por tres GPR, caller y callee dejan de coincidir aunque se conserve el nombre de la función. Requiere una versión o perfil distinto, o recompilar el conjunto correspondiente. Las reglas de compatibilidad de llamadas y atributos de LLVM reflejan la necesidad de ese acuerdo. [LLVM-LANGREF]

## 5. Struct lógico, semántica y transporte

Hay tres niveles independientes:

1. **API y tipo lógico:** expresar `Parametros`, `Contexto`, `Vista` u otro struct con campos relacionados.
2. **Semántica:** recibir un valor, una referencia compartida, acceso mutable o un puntero con obligaciones declaradas.
3. **Transporte binario:** descomponer campos en registros, pasarlos por memoria o transportar una dirección.

Un struct pequeño por valor puede clasificarse en varias posiciones de registros sin exigir un objeto intermedio. System V ya clasifica agregados por componentes; las condiciones concretas, los registros disponibles y el tipo importan. Promover structs en el lenguaje no obliga a que todos se pasen por puntero. [X86-PSABI]

Por ejemplo, una API puede devolver una pareja lógica `(puntero, longitud)` y transportar sus dos campos directamente. Esa regla no pretende describir automáticamente la representación de todos los tipos de Rust o C++.

### Lo que permite un puntero

Un puntero ordinario de 64 bits a un struct de tamaño conocido ocupa una posición del subconjunto. Puede dar acceso a muchos campos. Eso reduce las posiciones que transportan valores directamente: los campos siguen en el objeto y deben obtenerse cuando se utilizan.

No hay un ahorro fijo por campo ni un número fijo de instrucciones. Algunas operaciones pueden consumir operandos de memoria, otros campos pueden no usarse, y el optimizador puede eliminar accesos. Tampoco se requiere una asignación en heap: el objeto puede existir previamente o materializarse en pila.

| Situación | Posible beneficio del puntero | Coste o condición a comprobar |
|---|---|---|
| Contexto ya existente y reutilizado | Transportar una dirección y consultar solo lo necesario | Accesos a campos, aliasing y localidad |
| Callee utiliza pocos campos de un objeto grande | Evitar preparar muchos valores que no se consumen | Que la semántica permita diferir esas lecturas |
| Valores ya producidos en GPR; se construye un struct para la llamada | Firma con menos posiciones explícitas | Materialización, escrituras y lecturas de campos |
| Bucle que repite la llamada con un mismo contexto | Amortizar preparación del objeto | Si las cargas pueden mantenerse o desplazarse fuera del bucle |
| Llamada interna visible al optimizador | Eliminar el contenedor o promover campos | Visibilidad, escapes, análisis de alias y transformación efectiva |

Si el objeto ya está en memoria, pasar campos por valor también puede exigir cargarlos. No se debe cargar ese coste solamente a la variante por puntero: en ese caso las lecturas pueden desplazarse del caller al callee. El caso que más claramente necesita justificación es fabricar un contenedor a partir de valores ya disponibles en registros solo para reducir la aridad visible.

### Ejemplo de materialización, no de latencia

```c
/* Interfaces ilustrativas; no código que implemente SABI64. */
uint64_t calcular(uint64_t a, uint64_t b, uint64_t c,
                  uint64_t d, uint64_t e, uint64_t f);

struct Parametros { uint64_t a, b, c, d, e, f; };
uint64_t calcular_ctx(const struct Parametros *p);
```

Si `Parametros` existe antes y se reutiliza, la segunda interfaz puede encajar bien. Si los seis valores acaban de calcularse en registros y se forma un temporal para llamar a una función no optimizable conjuntamente, deben representarse en memoria para que el callee los consulte. Reducir seis posiciones a una no elimina ese trabajo; cambia su ubicación y momento.

No se deduce que todo acceso llegue a RAM ni que cada campo genere una instrucción separada. El resultado depende del código emitido, la caché, las dependencias y las optimizaciones.

## 6. Aliasing, vida y optimización

Pasar una dirección introduce preguntas sobre accesos al mismo objeto desde otras direcciones. Las escrituras o llamadas que puedan modificarlo condicionan cuándo pueden adelantarse, eliminarse o reutilizarse las lecturas. El análisis de alias de LLVM distingue respuestas conservadoras y dependencias de lectura/escritura. [LLVM-ALIAS]

`const` en una interfaz C no demuestra que el objeto no pueda modificarse a través de otro alias. En LLVM, `readonly` en un parámetro limita escrituras a través de ese argumento; no equivale a `noalias`, ni implica por sí solo inmutabilidad global. `dereferenceable` aporta otra garantía distinta. Solo se emitirán atributos que el lenguaje y el análisis puedan justificar. [LLVM-LANGREF]

Un puntero compartido al objeto original y un paso por valor no son intercambiables semánticamente. LLVM, por ejemplo, describe `byval` como una copia oculta, mientras que un puntero ordinario no implica esa copia. También deben definirse vida y escape: un temporal debe sobrevivir a todos los accesos permitidos, y retener su dirección más allá de esa vida no es una implementación válida. [LLVM-LANGREF]

LLVM dispone de `argpromotion`, que puede convertir argumentos por referencia de funciones internas elegibles en valores escalares, y de `sroa`, que puede descomponer almacenamiento de agregados y promover sus partes a SSA. Son antecedentes de que un struct lógico puede desaparecer de la representación ejecutada. No se garantiza que cualquier frontera pública, llamada indirecta o configuración de LTO permita esa transformación. [LLVM-PASSES]

La metodología deberá separar llamadas realmente presentes de casos donde inlining o especialización eliminen la frontera. Si la llamada desaparece, no se ha medido el coste de esa convención en una llamada restante.

## 7. Encapsulación, POO y orientación a datos

Usar un struct o un contexto es compatible con diferentes estilos de programación. La forma `actualizar(contexto, datos, cantidad)` puede expresar una interfaz coherente y ocupar pocas posiciones bajo H5 o H6.

La decisión de agrupar campos no determina por sí sola cómo se recorre la memoria. Un objeto por entidad, arrays de campos y procesamiento por lotes plantean accesos diferentes aunque la firma tenga el mismo número de punteros. Por eso se evaluará el layout y el patrón de uso, no la etiqueta de paradigma.

Recomendación de API: agrupar datos que comparten identidad, vida o responsabilidad; conservar acceso escalar directo cuando los valores son pequeños, independientes y ya están disponibles. Los contextos y structs pueden utilizarse también con seis posiciones. Su utilidad no exige reducir primero el límite a cinco.

## 8. Alcance de «todos en GPR»

El primer subconjunto entero/puntero se transporta mediante GPR. Es una delimitación implementable. No se extenderá automáticamente a FP y vectores: si sus operaciones necesitan el banco FP/SIMD, imponerles transporte GPR puede añadir copias entre bancos, contrariando el objetivo del [capítulo 12](12-perfil-base-dominios-y-energia.md). Las instrucciones y el backend distinguen esas representaciones. [INTEL-SDM2], [LLVM-X86-CC]

Ninguna de las variantes H5/H6 para enteros requiere por su propio transporte instrucciones de 256/512 bits. Eliminar una posición GPR tampoco demuestra un ahorro de energía ni una mejora de frecuencia. Si induce más tráfico de memoria o conservación, esos costes deben incluirse.

## 9. Qué opción elegir con la evidencia disponible

| Opción | Evaluación actual | Papel recomendado |
|---|---|---|
| H6, hasta tres resultados GPR | Conserva transporte directo de sextas entradas y ternas sin ampliar clobbers por el mero máximo | Referencia de diseño |
| H6, cero a dos resultados implementados | Reduce el alcance inicial sin demostrar que tres sean peores | Primer prototipo; firmas adicionales rechazadas hasta implementarse |
| H5V, dos o tres resultados | Misma capacidad volátil que H6 para llamadas de hasta cinco posiciones | Control para aislar el límite de entrada |
| H5P, dos o tres resultados | Intercambio explícito entre un volátil/argumento y un preservado | Contraste prioritario si abundan valores vivos entre llamadas |
| Struct por puntero cuando ya existe y se reutiliza | Puede reducir preparación y transportar solo una dirección | Política de API y optimización compatible con H6 |
| Struct temporal obligatorio para reducir aridad | Puede trasladar presión a memoria y añadir trabajo | No adoptado como regla general |
| Empaquetado SIMD obligatorio de enteros | Puede añadir formación y extracción entre bancos | Sigue como estudio secundario |

La recomendación es de ingeniería con supuestos explícitos. No se asignan puntuaciones, porcentajes de ganancia ni un ranking medido que aún no existe.

## 10. Investigación pendiente que puede cambiar la decisión

No hace falta ampliar otra vez el catálogo de ideas para distinguir estas opciones. Las incertidumbres decisivas son acotadas:

| Pregunta | Evidencia necesaria | Decisión que puede cambiar |
|---|---|---|
| ¿Cuántas llamadas efectivas necesitan seis posiciones? | Frecuencia dinámica después de optimizaciones, contando parámetros implícitos | Coste real de H5 frente a H6 |
| ¿Qué valores sobreviven a llamadas y cuánto se usa `R13`? | Vidas, spills y conservación observada en caller y callee | Beneficio de H5P |
| ¿Cuántas ternas se producen y cómo se consumen? | Tres resultados directos frente a fallback completo, con consumidores reales | Capacidad de tres retornos |
| ¿Los structs ya existen o se materializan para llamar? | Preparación incluida, campos leídos, alias y reutilización | Paso por valor o por puntero |
| ¿Se mantienen las ventajas con el compilador y el host? | Código emitido, adaptadores, tiempo y energía por trabajo | Viabilidad de adopción |

La campaña mínima separará tres comparaciones: H6 frente a H5V con igual preservación y resultados; H5V frente a H5P para estudiar el cambio de `R13`; y dos frente a tres resultados dentro de un mapa fijo. La representación por puntero se comparará aparte, con objetos preexistentes y temporales como escenarios distintos. H6 frente a H5P también puede compararse como diseño completo, sin atribuir su resultado a un solo factor.

El criterio de cierre es completar el subconjunto, implementar y observar esos contrastes. No se promete descubrir un número universalmente óptimo de registros a partir de bibliografía o de contar parámetros fuente. Véanse [metodología](07-metodologia-experimental.md) y [hoja de ruta](08-hoja-de-ruta.md).

[LLVM-CODEGEN]: referencias/README.md#llvm-codegen
[LLVM-X86-CC]: referencias/README.md#llvm-x86-cc
[LLVM-LANGREF]: referencias/README.md#llvm-langref
[X86-PSABI]: referencias/README.md#x86-psabi
[LLVM-ALIAS]: referencias/README.md#llvm-alias
[LLVM-PASSES]: referencias/README.md#llvm-passes
[INTEL-SDM2]: referencias/README.md#intel-sdm2
