# 10 · Retorno de tuplas en registros vectoriales

**Estado:** propuesta experimental con antecedentes documentados e inspección estática reproducible. No hay resultados de rendimiento de SABI64.

**Fecha:** 2026-12-06.

**Prioridad revisada:** este capítulo conserva una alternativa de investigación. El [perfil base del capítulo 12](12-perfil-base-dominios-y-energia.md) prioriza seis argumentos y retornos directos por clase; no adopta empaquetado automático de tuplas escalares ni exige 256/512 bits para retornarlas. Esta alternativa deberá justificar sus transferencias, dependencias y coste energético.

## 1. La propuesta y la unidad que realmente ahorra

La idea consiste en transportar varios campos de una tupla dentro de un registro vectorial: dos campos de 64 bits en 128 bits, o tres campos en un contenedor de 256 bits. Los campos conservan su identidad lógica aunque compartan una ubicación de retorno.

Esto puede reducir las ubicaciones GPR necesarias en una frontera y trasladar ocupación al banco SIMD. No reduce la información contenida en la tupla. Tampoco convierte un registro vectorial en varios GPR que puedan emplearse libremente como direcciones o como operandos escalares.

Una ubicación de retorno no está reservada durante toda la función: establece dónde debe estar el resultado al regresar. El resto del tiempo, el asignador puede reutilizar recursos según sus intervalos de vida. Por tanto, compararemos presión y movimientos a lo largo del código, además del mapa visible en `ret`.

La analogía con *limbs* ayuda a imaginar la división en partes de 64 bits, pero hay una diferencia semántica. Un entero multiprecisión relaciona sus partes mediante acarreo; una tupla tiene campos independientes. Una suma vectorial por campos no implementa automáticamente una suma de 128 o 192 bits con acarreo. La documentación de GCC define las operaciones de sus vectores por elementos. [GCC-VECTOR]

## 2. Representaciones candidatas

Las siguientes son derivaciones de tamaño, no reglas definitivas de SABI64. Se supone que cada campo ocupa exactamente 64 bits en el perfil estudiado.

| Tipo lógico | Bits útiles | Transporte x86 candidato | Capacidad sin usar |
|---|---:|---|---:|
| Dos campos de 64 bits | 128 | Un XMM de 128 bits | 0 |
| Tres campos de 64 bits | 192 | Un YMM de 256 bits | 64 bits |
| Cuatro campos de 64 bits | 256 | Un YMM de 256 bits | 0 |
| Puntero de 64 bits y dos campos de 32 bits | 128 | Un XMM, sujeto a reglas del tipo | 0 |

El último caso requiere límites de 32 bits reales y demostrables. Tres valores arbitrarios de 64 bits admiten `2^192` combinaciones y no pueden codificarse sin pérdida en un contenedor con solo `2^128` estados. El empaquetado no elimina ese límite.

Una correspondencia experimental sencilla sería:

| Bits del contenedor de 256 | Campo | Regla provisional |
|---|---|---|
| 63–0 | `a` | Representación exacta de sus 64 bits |
| 127–64 | `b` | Representación exacta de sus 64 bits |
| 191–128 | `c` | Representación exacta de sus 64 bits |
| 255–192 | Sin campo lógico | Cero en el ejemplo reproducible; política normativa todavía abierta |

Esta tabla define posiciones de bits en el registro. La correspondencia con memoria, el orden de bytes y las reglas de tipos se especificarán por separado. No fija un registro numerado: el efecto del empaquetado debe aislarse antes de combinarlo con la preferencia por registros altos del capítulo [04](04-diseno-de-convencion.md).

## 3. Precedentes: la contribución necesita una clasificación propia

Los retornos vectoriales ya existen. En System V AMD64, las clases `SSE/SSEUP` permiten devolver tipos vectoriales utilizando diferentes partes de un mismo registro. Un agregado trivial y alineado de dos `u64` utiliza normalmente `RAX/RDX`; uno de tres `u64` se devuelve por memoria según la clasificación de agregados. La comparación «tres GPR frente a un YMM» sería una variante experimental propia, no una descripción del retorno habitual de esa terna en System V. [X86-PSABI]

Microsoft `__vectorcall` devuelve tipos vectoriales mediante `XMM0/YMM0`. Sus agregados vectoriales homogéneos pueden devolver un miembro por registro. Eso no establece una regla universal de empaquetado para cualquier tupla heterogénea. [MS-VECTORCALL]

AAPCS64 también distingue tipos: un short-vector de 128 bits puede volver por `V0`, mientras una pareja de enteros ordinaria utiliza `X0/X1` y una terna ordinaria requiere resultado indirecto. Un agregado homogéneo de dos o tres `double` utiliza un registro FP/SIMD por miembro. [ARM-AAPCS64]

La pregunta original que se propone estudiar es **qué clasificación de tuplas y qué conservación de esa representación producen un beneficio verificable para SABI64**. Esta revisión parcial no demuestra prioridad histórica de la propuesta ni sustituye la revisión bibliográfica de la tesis.

## 4. Formar y consumir el paquete tiene un coste

En x86-64, `PINSRQ/PEXTRQ` insertan o extraen elementos de 64 bits de XMM; las formas tradicionales requieren SSE4.1. Con AVX, `VINSERTF128/VEXTRACTF128` trasladan bloques de 128 bits entre vistas de XMM/YMM. Estas últimas transportan bits: sus nombres no implican convertir un entero en un número de coma flotante. AVX2 no es necesario únicamente para construir ese transporte de 256 bits. [INTEL-SDM2]

El siguiente código **fue emitido por GCC 14.2.0** para el ejemplo de pareja con SSE4.1, usando la ABI anfitriona y las opciones registradas en los [artefactos](ejemplos/retornos-empaquetados/README.md):

```asm
par_empaquetado:
    movq    xmm0, rdi
    pinsrq  xmm0, rsi, 1
    ret

segundo_del_par:
    pextrq  rax, xmm0, 1
    ret
```

La inserción existe porque los argumentos de este productor llegan en GPR. La extracción existe porque el consumidor devuelve un entero escalar. Si el productor ya calcula en SIMD o el consumidor continúa en SIMD, la secuencia puede ser diferente.

La terna del perfil AVX se construyó mediante cuatro instrucciones antes del retorno:

```asm
terna_empaquetada:
    vmovq        xmm2, rdi
    vmovq        xmm1, rdx
    vpinsrq      xmm0, xmm2, rsi, 1
    vinsertf128  ymm0, ymm0, xmm1, 0x1
    ret
```

Esto confirma que el compilador puede generar el transporte propuesto usando capacidades existentes. **No confirma una aceleración, una latencia ni una implementación de SABI64.** El ejemplo emplea `XMM0/YMM0`, según su ABI anfitriona; no evalúa todavía registros altos.

Para razonar sobre el balance hay que observar conjuntamente:

| Componente | Posible coste o ahorro |
|---|---|
| Producción | Formar el paquete desde los bancos donde nacieron los campos |
| Transferencia | Mover el resultado a la ubicación de retorno y al siguiente argumento |
| Consumo | Extraer campos o continuar operando sobre el paquete |
| Supervivencia | Conservarlo a través de llamadas y dividirlo cuando mueran campos |
| Memoria | Materialización, derrames y construcción directa en el destino |
| Fronteras | Adaptación a una ABI externa o a otro perfil |

La suma de recuentos de instrucciones no es una suma de tiempos. Dependencias, solapamiento y recursos de la microarquitectura requieren medir el código completo. La documentación de selección de bancos de LLVM ya reconoce explícitamente el coste de copias entre bancos. [LLVM-REGBANK]

## 5. Presión por banco y vida de campos

El recorrido puede pasar por tres GPR vivos, esos GPR junto al vector que se está formando, y finalmente un vector vivo. Si después se extraen dos campos mientras el tercero sigue dentro, vuelven a coexistir bancos. Medir solo «un registro al retornar» omite los máximos intermedios.

También puede aparecer una dependencia colectiva: producir o modificar un campo requiere conservar los otros. El asignador debe conocer qué instrucciones preservan cada parte; no basta con tratar la vista pequeña de un registro como independiente de la vista grande.

La política propuesta es permitir tres acciones después del retorno: **mantener, proyectar o dividir**. Si toda la tupla se reenvía, puede conservarse empaquetada. Si se usa un campo, se extrae ese campo. Si únicamente un campo permanece vivo durante muchas llamadas, puede ser preferible conservar solo sus 64 bits.

El banco SIMD también es finito. Un kernel con acumuladores vectoriales vivos puede preferir una devolución escalar aunque una función cargada de enteros prefiera el paquete. La elección se evaluará con presión previa distinta en cada banco y sin sumar alias como recursos separados. [LLVM-CODEGEN]

## 6. AArch64: dos campos caben; tres requieren otra decisión

NEON dispone de registros `V` de 128 bits. Dos campos de 64 bits caben en uno; tres no. Las alternativas son dos registros `V`, una representación híbrida o un `Z` de SVE con longitud efectiva de al menos 256 bits. No basta con detectar SVE si el hilo usa `VL=128`. Las vistas `V/Z` correspondientes comparten estado. [ARM-AAPCS64], [ARM-SVE], [LINUX-SVE]

La referencia ACLE documenta inserciones de enteros mediante `INS/MOV` y extracciones mediante `UMOV`; para campos FP existen operaciones dentro del banco vectorial. Son mecanismos disponibles, no operaciones gratuitas. [ARM-ACLE]

El primer experimento Arm debería usar dos campos en `V128`, manteniendo NEON como capacidad común. El uso de SVE para una terna será un factor aparte. Tampoco se deducirá que «un vector» equivale a «una instrucción menos» en toda secuencia: la evaluación incluirá el código generado y la estrategia de almacenamiento.

## 7. Condiciones de corrección que cambian el diseño

### Tamaño de memoria frente a anchura de transporte

Una terna de 24 bytes puede viajar en 256 bits y seguir ocupando 24 bytes en memoria. Cargar o almacenar 32 bytes en un objeto de 24 exige demostrar que los ocho adicionales son accesibles y que la escritura está permitida. La alternativa es transferir 16 y 8 bytes, o definir expresamente un objeto con 32 bytes reservados.

El ejemplo `guardar_terna` genera una escritura de 16 bytes y otra de 8. No se propone convertir todo objeto de 24 bytes en uno de 32 ni utilizar accesos fuera de sus límites.

### Campos vacíos y representaciones de FP

La cuarta lane puede tener cero canónico o un contenido no especificado que no pertenezca al valor lógico. Usarla como discriminante exige convertirla en un campo declarado. La decisión afecta igualdad, serialización, hashes y operaciones vectoriales completas.

En el IR, `undef`, `poison` y `freeze` tienen significados diferentes. `freeze` no produce necesariamente cero. Una política de bits inobservables requiere restringir sus usos; una de cero requiere construirlo. No se debe comparar todo el contenedor para implementar igualdad de la tupla sin considerar tipos y padding. [LLVM-LANGREF]

Transportar campos FP es copiar su representación, no hacer una conversión numérica. Los contratos deberán conservar los patrones que su semántica permita, incluidos ceros con signo y NaN, y no aplicar operaciones FP a campos que representan enteros o punteros.

### Punteros y runtime

Un perfil de punteros ordinarios de 64 bits puede estudiar `(ptr, longitud)` empaquetado. Para usar el puntero en direccionamiento escalar habrá que contar la transferencia pertinente. Con punteros que llevan estado externo, un recorrido genérico `ptr → u64 → ptr` puede perder información necesaria: LLVM documenta esas restricciones. [LLVM-LANGREF]

Si Gram incorpora un recolector móvil, las referencias vivas deben seguir siendo localizables y actualizables. Se estudiará metadata por campo o materialización en ubicaciones reconocidas antes de un safepoint. LLVM admite descripciones de ubicaciones que agrupan punteros, pero su existencia no garantiza que el backend y el runtime concretos admitan ya este layout heterogéneo. [LLVM-STATEPOINTS], [LLVM-STACKMAPS]

### Preservación y transiciones

Devolver 192 bits útiles en `YMM0–15` exige mantenerlos vivos hasta el receptor. `VZEROUPPER` antes del retorno destruiría parte del resultado. Igualmente, una promesa de preservación de 64 bits no protege una pareja de 128. El backend y los adaptadores tienen que conocer el ancho real del paquete; véase [05 · SIMD](05-simd-y-estado-extendido.md). [INTEL-SDM2], [ARM-AAPCS64]

## 8. Selección de contrato y primer experimento

La interfaz pública debe tener una regla determinista por firma y perfil. Un caller no puede adivinar si el callee decidió devolver la misma tupla en GPR, SIMD o memoria. La especialización por consumidor necesita símbolos/variantes diferenciados o un acuerdo interno completo del compilador. [LLVM-LANGREF]

Para la primera comparación se proponen: pareja `u64×2` escalar frente a XMM; terna `u64×3` indirecta frente a YMM; y una variante propia de tres GPR para aislar la elección de banco. Después se estudiará retorno híbrido. El ancho de ISA, ubicaciones, reglas de preservación y cantidad lógica de campos se controlarán explícitamente.

Los consumidores deberán cubrir uso de un campo, uso de todos, suma vectorial por campos, almacenamiento, reenvío y supervivencia a una llamada. La variante indirecta incluirá construcción en el destino final: no se le añadirá una copia artificial para favorecer SIMD.

Las hipótesis y otras ideas se desarrollan en [11 · Agenda de experimentos](11-ideas-y-agenda-de-experimentos.md). La evidencia actual se limita a documentación y a [ensamblador generado reproduciblemente](ejemplos/retornos-empaquetados/README.md). El beneficio temporal sigue pendiente de un prototipo conforme y mediciones.

[GCC-VECTOR]: referencias/README.md#gcc-vector
[X86-PSABI]: referencias/README.md#x86-psabi
[MS-VECTORCALL]: referencias/README.md#ms-vectorcall
[ARM-AAPCS64]: referencias/README.md#arm-aapcs64
[INTEL-SDM2]: referencias/README.md#intel-sdm2
[LLVM-REGBANK]: referencias/README.md#llvm-regbank
[LLVM-CODEGEN]: referencias/README.md#llvm-codegen
[ARM-SVE]: referencias/README.md#arm-sve
[LINUX-SVE]: referencias/README.md#linux-sve
[ARM-ACLE]: referencias/README.md#arm-acle
[LLVM-LANGREF]: referencias/README.md#llvm-langref
[LLVM-STATEPOINTS]: referencias/README.md#llvm-statepoints
[LLVM-STACKMAPS]: referencias/README.md#llvm-stackmaps
