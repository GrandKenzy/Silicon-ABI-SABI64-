# 01 · Fundamentos y vocabulario

**Estado:** marco conceptual con hechos citados y derivaciones de diseño.

**Fecha:** 2026-12-06.

## 1. Cuatro niveles que no debemos confundir

| Nivel | Qué determina | Ejemplo de pregunta |
|---|---|---|
| ISA | Registros visibles, instrucciones y efectos arquitectónicos | ¿Qué operandos exige una división? |
| Microarquitectura | Implementación concreta: ejecución, recursos internos y costes | ¿Qué coste tiene una secuencia en este procesador? |
| ABI y plataforma | Contrato binario entre componentes y obligaciones del entorno | ¿Qué valor debe sobrevivir a una llamada? |
| Compilador | Selección, planificación y asignación de instrucciones y registros | ¿Cuándo se copia o derrama un valor? |

La ABI puede modificar la convención entre funciones que participan en su contrato. No puede ampliar por sí sola el conjunto de registros ni cambiar el significado de una instrucción. Los manuales de arquitectura y la documentación del backend describen niveles distintos que deben consultarse conjuntamente [INTEL-SDM1](referencias/README.md#intel-sdm1), [LLVM-CODEGEN](referencias/README.md#llvm-codegen).

## 2. Qué comprende una ABI

Una convención de llamada es parte de una ABI. Una especificación binaria completa también necesita decisiones sobre representación de tipos, alineación, pila, símbolos, objetos, relocaciones, información de unwind y fronteras con el runtime.

SABI64 comienza por el contrato de llamadas y registros. La investigación no debe presentar un mapa de argumentos como si ya resolviera todos los puntos anteriores. Los alcances explícitos de psABI y AAPCS64 muestran la amplitud de estas responsabilidades [X86-PSABI](referencias/README.md#x86-psabi), [ARM-AAPCS64](referencias/README.md#arm-aapcs64).

## 3. «Registros que usa el procesador»

Todos los registros arquitectónicos son utilizados por instrucciones del procesador. Para diseñar una convención útil debemos distinguir tres categorías:

| Categoría | Tratamiento propuesto |
|---|---|
| Estado especial o privilegiado | Se mantiene fuera del banco ordinario de argumentos; solo se modifica mediante operaciones y contratos apropiados |
| Registros de propósito general con operandos implícitos | Se pueden usar, pero su vida y disponibilidad deben coordinarse con las instrucciones que los exigen |
| Reservas de plataforma o enlace | Se respetan mientras dependamos de esa plataforma o infraestructura |

En x86, las restricciones de ciertas formas de división, desplazamiento y operaciones de cadena no convierten todos sus GPR asociados en registros prohibidos. En AArch64, la existencia de registros con roles de plataforma o enlace tampoco implica que todas esas funciones estén impuestas por el hardware. Los detalles y fuentes están en los capítulos [02](02-registros-x86-64.md) y [03](03-registros-aarch64.md).

**Decisión:** evitar interferencias innecesarias; no excluir permanentemente un registro solo porque alguna instrucción pueda utilizarlo de forma implícita.

## 4. Registros arquitectónicos, vistas y recursos internos

La contabilidad de la ABI se hace con entradas arquitectónicas independientes. Una vista de menor anchura no añade otra entrada. El efecto de escribir una vista sobre los bits restantes depende de la instrucción; no se puede deducir únicamente del nombre del registro.

El almacenamiento físico de renombrado de una microarquitectura no proporciona nombres adicionales que el caller pueda asignar al callee. Puede influir en la ejecución de una secuencia, pero no amplía el contrato binario visible.

Esto obliga a mantener presupuestos separados para enteros, datos vectoriales y predicados. Tampoco se pueden sumar los registros de dos núcleos o dos hilos para satisfacer una llamada ordinaria de un único hilo.

## 5. Vida de valores y presión

Un valor está vivo en un punto si una ejecución posterior todavía puede necesitarlo. La presión de un banco depende de las ubicaciones independientes necesarias simultáneamente, no del número de variables escritas en el código fuente.

Una condición necesaria para mantener todos esos valores en el banco es que la demanda simultánea no exceda la capacidad asignable. No es una condición suficiente: operandos fijados, alias, pares y otras restricciones pueden exigir movimientos o memoria incluso con una cuenta global aparentemente favorable. LLVM documenta la asignación desde registros virtuales a un banco finito y la introducción de spills [LLVM-CODEGEN](referencias/README.md#llvm-codegen).

### Ejemplo derivado

Una función conserva cinco enteros independientes a través de una llamada desconocida y solo dispone de tres ubicaciones preservadas adecuadas. El contrato no permite asumir que las otras dos sobrevivan en registros volátiles. El compilador debe conservarlas de otra manera, recalcularlas o demostrar información adicional sobre la llamada.

La cuenta no demuestra un coste temporal concreto: para eso se requiere código generado y medición. Sirve para identificar una obligación que cualquier implementación correcta debe resolver.

## 6. Caller-saved y callee-saved

| Término | Significado contractual | Consecuencia |
|---|---|---|
| Volátil / caller-saved | El callee puede modificarlo | El caller protege los valores que necesite después |
| Preservado / callee-saved | Debe tener al retorno el valor exigido por el contrato | El callee restaura el estado si lo modifica |
| Reservado | No pertenece al banco ordinario para ese perfil | Su función se documenta por separado |
| Posición de argumento | Ubicación exigida en la frontera de entrada | Puede reutilizarse al terminar la vida del argumento |
| Posición de resultado | Ubicación exigida en la frontera de salida | Puede reutilizar una posición de argumentos |

Preservar no obliga a ejecutar un guardado de todos los registros en cada llamada. Una implementación puede no tocarlos, usar un subconjunto o demostrar otras condiciones. El coste depende del código completo de caller y callee.

## 7. Fronteras públicas e internas

Dos módulos compilados por separado necesitan coincidir en el contrato de la llamada. Una función no puede decidir unilateralmente recibir sus argumentos en otros registros por encontrar presión local. Una llamada indirecta también necesita identificar la convención del destino; el tipo o descriptor de la función debe reflejarla.

Dentro de una unidad controlada, el compilador puede especializar llamadas o eliminarlas, si ambos extremos y todas las referencias relevantes se transforman coherentemente. LLVM distingue convenciones de llamada y establece requisitos de coincidencia entre llamada y función [LLVM-LANGREF](referencias/README.md#llvm-langref).

**Decisión:** separar una convención externa experimental identificable de las optimizaciones internas. Una transformación que elimina una llamada no constituye por sí sola una mejora de su ABI.

## 8. La ausencia de retrocompatibilidad tiene un ámbito

El proyecto puede comenzar sin compatibilidad binaria con versiones anteriores de SABI64. Eso no elimina las obligaciones de ejecutar dentro de Linux, Windows u otro entorno, ni los requisitos de librerías, callbacks o trampolines utilizados.

Un adaptador debe traducir argumentos y resultados y cumplir las garantías de preservación que observa cada lado. Las instrucciones del procesador y las reservas del host siguen formando parte del contexto del experimento.

## 9. Glosario de trabajo

| Término | Uso en esta investigación |
|---|---|
| GPR | Registro de propósito general para operaciones enteras y punteros |
| SIMD | Operaciones sobre múltiples elementos de un dato vectorial |
| FP | Operaciones o valores de punto flotante |
| Alias de registro | Vistas que comparten almacenamiento arquitectónico |
| Spill / recarga | Traslado temporal de un valor a memoria y recuperación cuando haga falta |
| Lowering | Conversión de una representación o firma a otra más próxima a las instrucciones |
| Perfil | Contrato que fija ISA requerida, estado, ubicaciones y reglas de preservación |
| Veneer / trampoline | Código intermedio que permite o adapta una transferencia de control |
| Unwind | Reconstrucción de marcos y estado durante excepciones, depuración u otras operaciones |
| Hipótesis | Proposición contrastable que todavía no se presenta como resultado |

La terminología de los capítulos posteriores debe conservar estas distinciones. Una tabla de recursos y una medición de rendimiento responden a preguntas diferentes.
