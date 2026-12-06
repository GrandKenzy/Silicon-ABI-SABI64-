# 06 · Interoperabilidad, compilador y entorno

**Estado:** arquitectura de integración propuesta; implementación pendiente.

**Fecha:** 2026-12-06.

## 1. Una convención propia necesita fronteras explícitas

Una llamada SABI64 y una llamada del host pueden tener los mismos tipos en el lenguaje y ubicaciones distintas en máquina. Caller y callee deben coincidir en la convención. Esto también se aplica a punteros de función y callbacks [LLVM-LANGREF](referencias/README.md#llvm-langref).

El diseño usará una identidad explícita de perfil y convención en las representaciones del compilador. No se supondrá que un símbolo puede llamarse indistintamente con cualquier contrato.

| Frontera | Obligación del adaptador |
|---|---|
| SABI64 → función del host | Preparar argumentos del host y proteger todo estado que SABI64 prometa conservar |
| Host → función SABI64 | Preservar lo exigido por el host y preparar las posiciones SABI64 |
| Callback del host | Exponer una entrada del host y traducir al contrato interno |
| Llamada indirecta | Usar la identidad correcta del destino y sus reglas de preservación |
| Perfil vectorial → otro perfil | Adaptar anchura, estado, argumentos y resultados cuando sea representable |

Un adaptador bidireccional no consiste solo en intercambiar algunos registros. Incluye pila, resultados indirectos, estado preservado y retorno al contrato original.

## 2. Ejemplo del coste que no debemos ocultar

Si una entrada del host considera `R12/R13` preservados y el cuerpo SABI64 los usa como argumentos volátiles, la entrada adaptadora tiene que devolver al host sus valores originales. Esa obligación existe aunque el cuerpo SABI64 sea correcto conforme a su propia convención.

En sentido contrario, si SABI64 promete conservar un vector completo y el host puede destruir su parte superior, el adaptador debe protegerlo. La medición de interoperabilidad debe incluir esas transferencias.

La psABI x86-64 y la documentación de Microsoft describen contratos diferentes que el adaptador debe respetar de forma concreta; no existe una única «ABI de C» universal [X86-PSABI](referencias/README.md#x86-psabi), [MS-X64](referencias/README.md#ms-x64).

## 3. Enlace y resolución de símbolos

Las llamadas pueden atravesar PLT, trampolines, resolución dinámica o veneers. Estas rutas forman parte del experimento. No se asumirá que un intermediario diseñado para otra convención conserva todos los argumentos de SABI64.

En AArch64, el enlazador puede utilizar `X16/X17` en veneers. La reserva de estos registros debe respetarse mientras se use esa infraestructura [ARM-AAPCS64](referencias/README.md#arm-aapcs64), sección Use of IP0 and IP1 by the linker.

El primer prototipo puede acotar sus llamadas a enlaces directos controlados. Antes de ampliar el alcance se especificarán importaciones, exportaciones, visibilidad, resolución indirecta y el mecanismo que impida mezclar perfiles incompatibles.

## 4. Pila y reconstrucción de marcos

La especificación mínima tendrá que resolver:

| Tema | Decisión necesaria |
|---|---|
| Alineación de pila | Valor exigido y punto exacto de la frontera donde se mide |
| Dirección de retorno | Ubicación y reglas de conservación |
| Argumentos excedentes | Orden, alineación y responsabilidad sobre el área |
| Frame pointer | Cuándo se reserva y cuándo puede omitirse |
| Registros guardados | Ubicación y descripción del estado recuperable |
| Tail calls | Condiciones de compatibilidad y transformación |
| Unwind | Formato y cobertura de las secuencias que genera el backend |
| Excepciones y saltos no locales | Política explícita de cruce o exclusión del prototipo |

No se fija una alineación universal para todos los perfiles por analogía. El primer perfil debe elegirla y verificarla, junto con los requisitos del host en sus fronteras. Windows x64, por ejemplo, tiene obligaciones concretas de pila, shadow space y descripción de unwind [MS-X64](referencias/README.md#ms-x64).

## 5. Integración con el compilador

El contrato debe llegar hasta la generación de código máquina. Es necesario representar argumentos, resultados, clobbers, registros preservados y reglas de pila en el backend. La documentación de LLVM distingue estas responsabilidades de la representación de alto nivel [LLVM-CODEGEN](referencias/README.md#llvm-codegen).

| Ruta de prototipo | Qué permite estudiar | Límite que debe declararse |
|---|---|---|
| Ensamblador acotado | Movimientos, preservación y fronteras concretas | No reproduce automáticamente un asignador de un compilador general |
| Convención existente del compilador | Evaluar una política ya implementada | No equivale necesariamente a SABI64 |
| Extensión del backend | Controlar el contrato y evaluar código generado | Requiere implementar y verificar todas las reglas del subconjunto |
| Generación de C/Rust y adaptadores | Conectar herramientas y probar fronteras | Emitir esos lenguajes no determina por sí solo registros arbitrarios |

Clang ofrece convenciones como `preserve_none`, pero su documentación indica que esa ABI sigue siendo inestable y que no modifica el tratamiento FP/SIMD como lo requeriría una política vectorial propia. Se considerará un antecedente o control, no una especificación sustituta [CLANG-ATTR](referencias/README.md#clang-attr).

## 6. Relación con Gram

En un compilador construido con Gram, el análisis del lenguaje puede producir las firmas y atributos que más tarde usará el backend. La decisión de ubicarlas en registros concretos pertenece al lowering de llamadas y a la generación de código máquina.

La investigación no presupone que una representación de AST o un backend que emite Rust ya establezcan una convención binaria nueva. El prototipo de SABI64 debe identificar qué componente materializa cada regla y qué compilador final interviene.

## 7. Estado del proceso y llamadas al sistema

Una ABI interna no cambia el contrato de una syscall ni las reservas de la plataforma. La detección de extensiones debe comprobar las capacidades utilizables por el proceso, no únicamente el nombre comercial de la CPU.

En x86, APX requiere habilitación del estado extendido; en AArch64 Linux, las interfaces SVE incluyen una longitud vectorial asociada al hilo [INTEL-APX](referencias/README.md#intel-apx), [LINUX-SVE](referencias/README.md#linux-sve).

El registro experimental debe incluir sistema operativo, versión, características habilitadas y configuración de estado relevante. Las pruebas de syscalls, señales y callbacks se incorporarán cuando esos caminos formen parte del alcance declarado.

## 8. Secuencia de integración propuesta

1. Implementar un subconjunto de firmas con llamadas directas y resultados simples.
2. Verificar registros, anchuras, pila y memoria con llamadas anidadas.
3. Incorporar llamadas indirectas identificadas por convención.
4. Añadir adaptadores de entrada, salida y callback para un host concreto.
5. Verificar la política de unwind y excepciones elegida.
6. Medir por separado llamadas homogéneas, primera resolución y régimen estable con fronteras.

Cada etapa declara capacidades soportadas y casos rechazados. Un caso fuera del subconjunto no puede transformarse silenciosamente en una llamada de otro contrato.
