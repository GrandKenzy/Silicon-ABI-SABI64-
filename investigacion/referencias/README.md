# Bibliografía primaria y trazabilidad de SABI64

**Estado:** base documental de investigación. **Fecha de consulta de las fuentes:** 2026-12-06.

Este catálogo reúne documentación primaria de arquitectura, convenciones, plataformas, compiladores y medición utilizada por la investigación. **No constituye una revisión bibliográfica completa ni demuestra la novedad o superioridad de SABI64.** Las hipótesis del proyecto requieren experimentos independientes de lo que especifican estos documentos.

Los identificadores de los encabezados corresponden a las citas de los capítulos y a las claves de [fuentes.bib](fuentes.bib). Las secciones indicadas acotan el material relevante; no sustituyen la lectura de sus condiciones y excepciones.

Los documentos con número de edición se identifican por esa edición. Las URLs que contienen `main`, `master` o `latest`, y las páginas mantenidas de Intel, Linux, LLVM, Arm, GCC, Rust, Apple y Microsoft, son referencias vivas. Los artículos técnicos web tampoco se tratan aquí como instantáneas inmutables. Una fecha de consulta no convierte su contenido en una revisión inmutable. Antes de una campaña reproducible deberán fijarse commits, versiones o copias identificadas mediante hash, según corresponda. El parámetro `view=msvc-170` tampoco identifica una instantánea inmutable.

## INTEL-SDM1

**Autor corporativo:** Intel Corporation. **Título:** *Intel 64 and IA-32 Architectures Software Developer's Manual, Volume 1: Basic Architecture*. **Edición verificada:** 253665-093US, septiembre de 2026. **Consulta:** 2026-12-06.

**Secciones pertinentes:** §3.4, especialmente §3.4.1.1 sobre registros generales de 64 bits; capítulo 6 sobre llamadas y pila; §15.6.1.1 sobre máscaras. **URL:** [PDF oficial del volumen 1](https://cdrdv2-public.intel.com/929351/253665-093-sdm-vol-1.pdf).

**Aporta:** el modelo arquitectónico de registros, vistas y estado especializado necesario para contabilizar recursos y restricciones. **No demuestra:** que todos los recursos estén habilitados en una máquina concreta, que un registro alto ejecute más rápido ni que una partición de ABI sea óptima.

## INTEL-SDM2

**Autor corporativo:** Intel Corporation. **Título:** *Intel 64 and IA-32 Architectures Software Developer's Manual, Instruction Set Reference*, volúmenes 2A, 2B y 2C. **Edición verificada:** revisión 093, septiembre de 2026. **Consulta:** 2026-12-06.

**Entradas pertinentes:** `CALL`, `RET`, `IDIV`, `SAL/SAR/SHL/SHR`, `MOVS`, `REP` y `VZEROUPPER`; para transporte de tuplas, `MOVQ`, `PINSRQ/VPINSRQ`, `PEXTRQ/VPEXTRQ`, `VINSERTF128` y `VEXTRACTF128`. Las dos últimas operan con bloques de 128 bits; las inserciones y extracciones de qwords permiten campos de 64 bits. **URLs:** [2A, A–L, 253666-093US](https://cdrdv2-public.intel.com/929353/253666-093-sdm-vol-2a.pdf); [2B, M–U, 253667-093US](https://cdrdv2-public.intel.com/929354/253667-093-sdm-vol-2b.pdf); [2C, V, 326018-093US](https://cdrdv2-public.intel.com/929355/326018-093-sdm-vol-2c.pdf).

**Aporta:** operandos, efectos y condiciones de las instrucciones citadas, incluidos registros implícitos y efectos sobre vistas vectoriales. **No demuestra:** latencias universales ni el balance de rendimiento de SABI64. La referencia agrupa estas tres partes; no afirma abarcar todos los volúmenes del manual.

## X86-PSABI

**Autor corporativo:** proyecto x86 psABIs y colaboradores de la ABI x86-64. **Título:** *System V Application Binary Interface, AMD64 Architecture Processor Supplement*, fuente del capítulo *Low Level System Information*. **Versión:** rama `master` consultada; commit no fijado. **Consulta:** 2026-12-06.

**Secciones pertinentes:** *Registers*, transferencia de parámetros y resultados, y *Micro-Architecture Levels*. **URL:** [fuente oficial del capítulo](https://gitlab.com/x86-psABIs/x86-64-ABI/-/raw/master/x86-64-ABI/low-level-sys-info.tex).

**Aporta:** el contrato de referencia System V y requisitos de sus niveles de arquitectura, necesarios para controles y fronteras externas. **No demuestra:** que sus compromisos sean errores generales, que Windows use ese contrato ni que sustituirlo produzca una mejora.

## INTEL-APX

**Autor corporativo:** Intel Corporation. **Título:** *Intel Advanced Performance Extensions Architecture Specification*. **Edición verificada:** 355828-009US, revisión 9.0, agosto de 2026. **Consulta:** 2026-12-06.

**Secciones pertinentes:** §§3.1.2 y 3.1.4, habilitación y registros generales extendidos. **URL:** [PDF oficial de APX](https://cdrdv2-public.intel.com/926860/355828-009-intel-apx-arch-spec.pdf).

**Aporta:** extensión del banco GPR y condiciones arquitectónicas para utilizar APX. **No demuestra:** disponibilidad en el procesador del lector, soporte completo de su sistema o toolchain, ni una reducción medida de derrames en SABI64.

## INTEL-AVX10

**Autor corporativo:** Intel Corporation. **Título:** *Intel Advanced Vector Extensions 10.2 Architecture Specification*. **Edición verificada:** 361050-007US, revisión 7.0, abril de 2026. **Consulta:** 2026-12-06.

**Secciones pertinentes:** capítulo 1 e historial de cambios; §3.1.1 sobre registros y capacidades. **URL:** [PDF oficial de AVX10.2](https://cdrdv2-public.intel.com/919693/361050-007-intel-avx10.2-arch-spec.pdf).

**Aporta:** el perfil descrito en esta revisión y la evolución respecto de borradores anteriores. **No demuestra:** que los perfiles históricos sigan vigentes, que APX esté implícitamente disponible ni que mayor anchura produzca mayor rendimiento para cualquier carga.

## ARM-AAPCS64

**Autor corporativo:** Arm Limited. **Título:** *Procedure Call Standard for the Arm 64-bit Architecture (AArch64)*. **Versión observada:** 2026Q3, con fecha de emisión 2026-11-03. **Consulta:** 2026-12-06.

**Secciones pertinentes:** §6.1, bancos y preservación; §6.5, llamadas y temporales del enlazador; *Parameter passing* y *Result return*, incluidos agregados homogéneos y tipos vectoriales; apartados de estado escalable y SME cuando corresponda. **URL:** [documento mantenido en `main`](https://github.com/ARM-software/abi-aa/blob/main/aapcs64/aapcs64.rst).

**Trazabilidad:** la identificación 2026Q3 fue observada en el contenido. Se conserva el enlace `main`; no se verificó un enlace accesible al tag y no se presenta esta URL como instantánea inmutable.

**Aporta:** el contrato AAPCS64 y las responsabilidades de plataforma que condicionan los adaptadores. **No demuestra:** que una ABI propia deba adoptar todo su reparto ni que apartarse de él sea más eficiente.

## ARM-SVE

**Autor corporativo:** Arm Limited. **Título:** *SVE Insights*. **Versión:** guía técnica web mantenida, sin revisión inmutable fijada. **Consulta:** 2026-12-06.

**Secciones pertinentes:** estado arquitectónico, longitud vectorial, predicación, alias entre Z y V y restricciones de predicados gobernantes. **URL:** [guía oficial SVE Insights](https://learn.arm.com/insights/sve/).

**Aporta:** explicaciones del modelo SVE/SVE2 útiles para interpretar el inventario y las restricciones de colocación. **No demuestra:** el soporte de una máquina particular ni una política de preservación óptima. Es una guía técnica oficial; no sustituye por sí sola la referencia normativa de cada instrucción.

## LINUX-SVE

**Autor corporativo:** proyecto Linux y colaboradores del kernel. **Título:** *Scalable Vector Extension support for AArch64 Linux*. **Versión:** documentación `latest`; revisión del kernel no fijada. **Consulta:** 2026-12-06.

**Secciones pertinentes:** *General*, terminología de longitud, comportamiento de syscalls, señales y control mediante `prctl`. **URL:** [documentación oficial de SVE en Linux](https://www.kernel.org/doc/html/latest/arch/arm64/sve.html).

**Aporta:** la interfaz Linux con el estado SVE por hilo, la detección de capacidades y las fronteras del kernel. **No demuestra:** que otro sistema operativo tenga el mismo comportamiento ni que esos efectos sean la convención de toda llamada entre funciones.

## LINUX-SME

**Autor corporativo:** proyecto Linux y colaboradores del kernel. **Título:** *Scalable Matrix Extension support for AArch64 Linux*. **Versión:** documentación `latest`; revisión del kernel no fijada. **Consulta:** 2026-12-06.

**Secciones pertinentes:** *General*, *Vector lengths*, *System call behaviour* y *Signal handling*. **URL:** [documentación oficial de SME en Linux](https://www.kernel.org/doc/html/latest/arch/arm64/sme.html).

**Aporta:** estado streaming, ZA y estado adicional cuando está disponible, con sus interfaces y comportamiento por hilo. **No demuestra:** que el estado matricial equivalga a GPR adicionales ni que guardar toda la matriz en cada llamada sea una política eficiente.

## APPLE-ARM64

**Autor corporativo:** Apple Inc. **Título:** *Writing ARM64 code for Apple platforms*. **Versión:** documentación web de Xcode mantenida, sin edición fija verificada. **Consulta:** 2026-12-06.

**Secciones pertinentes:** *Respect the purpose of specific CPU registers*, alineación, zona roja y diferencias de transferencia de parámetros. **URL:** [artículo oficial en formato Markdown](https://developer.apple.com/documentation/xcode/writing-arm64-code-for-apple-platforms.md).

**Aporta:** requisitos específicos de las plataformas Apple, incluidos registros reservados y frames. **No demuestra:** reglas universales para AArch64 ni que una reserva pueda ignorarse temporalmente por restaurarla antes de una llamada externa. La versión de metadatos del artículo no se trata como versión de la ABI.

## MS-ARM64

**Autor corporativo:** Microsoft Corporation. **Título:** *Overview of ARM64 ABI conventions*. **Versión:** documentación Microsoft Learn seleccionada con `view=msvc-170`; contenido mantenido. **Consulta:** 2026-12-06.

**Secciones pertinentes:** registros enteros y FP/SIMD, registros volátiles y no volátiles, stack y desenrollado. **URL:** [convenciones ARM64 de Windows](https://learn.microsoft.com/en-us/cpp/build/arm64-windows-abi-conventions?view=msvc-170).

**Aporta:** restricciones del anfitrión Windows ARM64, uso de X18 y preservación por vistas. **No demuestra:** el comportamiento de Linux o Apple ni que un wrapper de registros sea suficiente para resolver todas las obligaciones de unwinding.

## ARM-ISA

**Autor corporativo:** Arm Limited. **Título:** *A64 Instruction Set Architecture*. **Edición verificada:** 2025-03. **Consulta:** 2026-12-06.

**Secciones pertinentes:** modelo de operandos y entrada `MLA (by element)`, página impresa 1639, sobre el registro indexado en la forma de elementos de 16 bits. **URL:** [documento oficial de la ISA A64](https://documentation-service.arm.com/static/67e40f3398aa3c3b6eea6a85).

**Aporta:** restricciones de codificación y operandos de las formas concretas citadas. **No demuestra:** que todos los operandos NEON tengan la misma restricción ni que la preferencia por registros altos sea siempre ventajosa. La referencia identifica la edición consultada, no presupone que sea la más reciente.

## LLVM-CODEGEN

**Autor corporativo:** LLVM Project. **Título:** *The LLVM Target-Independent Code Generator*. **Versión:** documentación web mantenida; versión de compilador y commit no fijados. **Consulta:** 2026-12-06.

**Secciones pertinentes:** representación de registros e instrucciones, *Call-clobbered registers* y *Register Allocation*. **URL:** [documentación del generador de código](https://llvm.org/docs/CodeGenerator.html#register-allocation).

**Aporta:** el modelo de asignación, restricciones, máscaras de preservación y generación de derrames con el que puede plantearse una implementación. **No demuestra:** una implementación ya existente de SABI64, un umbral universal de saturación ni que una heurística mejore todas las cargas.

## LLVM-LANGREF

**Autor corporativo:** LLVM Project. **Título:** *LLVM Language Reference Manual*. **Versión:** documentación web mantenida; no asociada aquí a una release inmutable. **Consulta:** 2026-12-06.

**Secciones pertinentes:** *Calling Conventions*, instrucción `call`, `musttail` y atributos que afectan la ABI, incluidos `sret` y `byval`; atributos de parámetros `readonly`, `noalias` y `dereferenceable`; tipos vectoriales y de puntero, `insertelement`, `extractelement`, `bitcast`, `ptrtoint`, `inttoptr`, `poison` y `freeze` para describir representaciones empaquetadas sin confundir transporte de bits y conversión numérica. **URL:** [manual del lenguaje intermedio](https://llvm.org/docs/LangRef.html#calling-conventions).

**Aporta:** condiciones de compatibilidad de llamadas y representación de atributos relevantes para un lowering correcto. **No demuestra:** que elegir una convención existente implemente una ABI propia, ni que los nombres internos de LLVM definan por sí solos un contrato público estable entre toolchains.

## CLANG-ATTR

**Autor corporativo:** LLVM Project. **Título:** *Attributes in Clang*. **Versión:** documentación web mantenida; no fija una versión estable de sus convenciones experimentales. **Consulta:** 2026-12-06.

**Secciones pertinentes:** `preserve_none`, `preserve_most`, `preserve_all`, `regcall` y atributos vectoriales AArch64. **URL:** [referencia oficial de atributos](https://clang.llvm.org/docs/AttributeReference.html#preserve-none).

**Aporta:** contratos y límites de atributos disponibles para prototipos. **No demuestra:** que `preserve_none` sea una ABI estable ni que redefina por sí solo la política FP/SIMD. Tampoco prueba que maximizar argumentos en registros minimice el coste total.

## PERF-STAT

**Autor corporativo:** proyecto Linux y colaboradores de perf. **Título:** *perf-stat(1): Run a command and gather performance counter statistics*. **Versión:** fuente en `master`; commit y versión de perf no fijados. **Consulta:** 2026-12-06.

**Secciones pertinentes:** selección de eventos, repeticiones, escalado, salida con separadores y tiempos. **URL:** [manual fuente de perf stat](https://github.com/torvalds/linux/blob/master/tools/perf/Documentation/perf-stat.txt).

**Aporta:** opciones y significado de las observaciones de la herramienta de medición. **No demuestra:** que todos los eventos existan en todas las CPUs ni que un contador de cargas identifique automáticamente derrames del asignador.

## PERF-LIST

**Autor corporativo:** proyecto Linux y colaboradores de perf. **Título:** *perf-list(1): List all symbolic event types*. **Versión:** fuente en `master`; commit y versión de perf no fijados. **Consulta:** 2026-12-06.

**Secciones pertinentes:** *Event Groups* y limitaciones de programación y multiplexación de eventos. **URL:** [manual fuente de perf list](https://github.com/torvalds/linux/blob/master/tools/perf/Documentation/perf-list.txt).

**Aporta:** condiciones para interpretar grupos y contadores multiplexados. **No demuestra:** que agrupar eventos elimine todo sesgo experimental ni que la misma selección de PMU sea comparable directamente entre microarquitecturas.

## MS-X64

**Autor corporativo:** Microsoft Corporation. **Título:** *x64 calling convention*. **Versión:** documentación Microsoft Learn seleccionada con `view=msvc-170`; contenido mantenido. **Consulta:** 2026-12-06.

**Secciones pertinentes:** transferencia de parámetros, *Alignment*, *Unwindability* y *Caller/callee saved registers*. **URL:** [convención x64 oficial de Microsoft](https://learn.microsoft.com/en-us/cpp/build/x64-calling-convention?view=msvc-170).

**Aporta:** contrato externo de Windows x64, áreas de stack y condiciones de preservación y desenrollado que deben respetar los adaptadores. **No demuestra:** que System V comparta ese contrato ni que un programa con convención interna propia pueda omitir los requisitos del anfitrión.

## MS-VECTORCALL

**Autor corporativo:** Microsoft Corporation. **Título:** *__vectorcall*. **Versión:** documentación Microsoft Learn seleccionada con `view=msvc-170`; contenido mantenido. **Consulta:** 2026-12-06.

**Secciones pertinentes:** definición de tipos vectoriales y agregados vectoriales homogéneos (HVA); *__vectorcall convention on x64*, especialmente transferencia y retorno de valores. **URL:** [convención vectorcall oficial](https://learn.microsoft.com/en-us/cpp/cpp/vectorcall?view=msvc-170).

**Aporta:** un precedente documentado de retornos vectoriales en XMM/YMM y de HVA cuyos miembros ocupan registros distintos. **No demuestra:** que cualquier tupla heterogénea se empaquete automáticamente en un solo vector ni que esa representación sea nueva o más rápida. La convención y el tipo concreto deben distinguirse.

## ARM-ACLE

**Autor corporativo:** Arm Limited. **Título:** *Arm Neon Intrinsics Reference*. **Versión:** referencia web mantenida de ACLE; revisión inmutable no fijada. **Consulta:** 2026-12-06.

**Secciones pertinentes:** inserción y extracción de elementos, incluidos `vsetq_lane_u64` y `vgetq_lane_u64`; combinación y separación de vectores; reinterpretación de tipos. **URL:** [referencia oficial de intrínsecos Advanced SIMD](https://arm-software.github.io/acle/neon_intrinsics/advsimd.html).

**Aporta:** relación entre intrínsecos, formas de instrucciones, tamaños y restricciones de elementos que permite estudiar transporte de campos en NEON. **No demuestra:** que NEON tenga un registro ordinario de 256 bits, que un intrínseco determine por sí mismo la convención de retorno ni que todos los destinos admitan las mismas formas.

## GCC-VECTOR

**Autor corporativo:** GNU Compiler Collection Project. **Título:** *Using Vector Instructions through Built-in Functions*, sección *Vector Extensions* de *Using the GNU Compiler Collection*. **Versión:** manual web mantenido de GCC; release y commit no fijados. **Consulta:** 2026-12-06.

**Secciones pertinentes:** atributo `vector_size`, operaciones por elemento, acceso mediante subíndice, conversiones y funciones de permutación. **URL:** [extensiones vectoriales de GCC](https://gcc.gnu.org/onlinedocs/gcc/Vector-Extensions.html).

**Aporta:** un mecanismo de lenguaje ya existente para expresar vectores y obtener ejemplos reproducibles de compilación. **No demuestra:** que un vector fuente use siempre un solo registro físico, que su ABI sea idéntica entre todos los targets ni que una conversión numérica conserve la representación binaria. El enlace consultado no se identifica con GCC 14.2 ni con otra release no fijada.

## LLVM-REGBANK

**Autor corporativo:** LLVM Project. **Título:** *RegBankSelect*. **Versión:** documentación web mantenida de GlobalISel; release y commit no fijados. **Consulta:** 2026-12-06.

**Secciones pertinentes:** selección de banco, API `RegisterBankInfo`, costes de copias entre bancos y modos de selección. **URL:** [documentación de RegBankSelect](https://llvm.org/docs/GlobalISel/RegBankSelect.html).

**Aporta:** un precedente explícito para modelar alternativas de banco y el coste de transferencias, útil al comparar GPR con SIMD. **No demuestra:** que esos costes sean latencias universales ni que la elección local produzca el mejor programa completo. El modo global descrito como trabajo futuro no se presenta como una capacidad ya disponible.

## LLVM-IPRA

**Autor corporativo:** LLVM Project. **Título:** *RegUsageInfoPropagate.cpp — Register Usage Information Propagation*. **Versión:** fuente publicada mediante Doxygen de desarrollo; commit inmutable no fijado. **Consulta:** 2026-12-06.

**Secciones pertinentes:** comentario introductorio y actualización de `RegMask` de llamadas a partir de información disponible sobre la asignación del callee. **URL:** [fuente oficial de propagación de uso de registros](https://llvm.org/doxygen/RegUsageInfoPropagate_8cpp_source.html).

**Aporta:** un precedente de optimización interprocedimental que puede usar conocimiento más preciso del código llamado. **No demuestra:** que cualquier llamada externa o indirecta proporcione esa información, ni que una ABI pública pueda variar sin acuerdo entre módulos. El archivo consultado documenta una implementación concreta, no una garantía de activación en todo compilador LLVM.

## LLVM-DEADRET

**Autor corporativo:** LLVM Project. **Título:** *DeadArgumentElimination.h — Eliminate Dead Args*. **Versión:** fuente publicada mediante Doxygen de desarrollo; commit inmutable no fijado. **Consulta:** 2026-12-06.

**Secciones pertinentes:** descripción del pase, eliminación de argumentos y resultados muertos de funciones internas, seguimiento de usos y restricciones sobre funciones o tipos de retorno que no pueden cambiarse. **URL:** [fuente oficial de eliminación de argumentos y resultados muertos](https://llvm.org/doxygen/DeadArgumentElimination_8h_source.html).

**Aporta:** un precedente para evitar producir o transportar resultados que el programa no necesita cuando el análisis permite transformar las llamadas. **No demuestra:** libertad para cambiar una firma pública unilateralmente ni una eliminación automática de todos los campos no usados en cualquier contexto.

## V8-COMPRESS

**Autor corporativo:** V8 Project. **Título:** *Pointer Compression in V8*. **Versión:** artículo técnico oficial en la web del proyecto; instantánea inmutable no fijada. **Consulta:** 2026-12-06.

**Secciones pertinentes:** representación de valores etiquetados, organización del heap, compresión y descompresión, eliminación de conversiones y consecuencias para el compilador. **URL:** [artículo oficial sobre compresión de punteros](https://v8.dev/blog/pointer-compression).

**Aporta:** un caso real de reducción de representaciones bajo invariantes de runtime y de costes introducidos por las conversiones. **No demuestra:** que cualquier puntero de 64 bits pueda truncarse, que SABI64 disponga de los mismos invariantes ni que los resultados medidos por V8 se transfieran a Gram. Se utiliza como precedente y fuente de preguntas experimentales.

## RUST-OPTION

**Autor corporativo:** Rust Project. **Título:** *Module std::option — Representation*. **Versión:** documentación mantenida de la biblioteca estándar; versión de Rust no fijada. **Consulta:** 2026-12-06.

**Secciones pertinentes:** garantías de representación de `Option<T>`, lista de tipos admitidos, condiciones de la optimización de puntero nulo y límites de las conversiones. **URL:** [representación de Option en la documentación oficial](https://doc.rust-lang.org/std/option/#representation).

**Aporta:** garantías para casos concretos en que el estado opcional comparte tamaño, alineación y ABI de llamada con el tipo subyacente. **No demuestra:** que esas garantías se extiendan a cualquier tipo, puntero crudo o tupla, ni que cualquier patrón de bits sea válido. Las precondiciones enumeradas forman parte de la garantía.

## LLVM-STATEPOINTS

**Autor corporativo:** LLVM Project. **Título:** *Garbage Collection Safepoints in LLVM*. **Versión:** documentación web mantenida; release y commit no fijados. **Consulta:** 2026-12-06.

**Secciones pertinentes:** modelo de safepoints, `gc.statepoint`, `gc.result`, `gc.relocate`, registros de relocación y *Safepoint Semantics & Verification*. **URL:** [documentación oficial de statepoints](https://llvm.org/docs/Statepoints.html).

**Aporta:** obligaciones para identificar y actualizar referencias que pueden moverse en una recolección, necesarias al estudiar tuplas con punteros. **No demuestra:** que empaquetar bits en SIMD conserve automáticamente la información de GC, ni que todo tamaño o representación de deoptimización esté soportado sin trabajo adicional de frontend y runtime.

## LLVM-STACKMAPS

**Autor corporativo:** LLVM Project. **Título:** *Stack maps and patch points in LLVM*. **Versión:** documentación web mantenida de interfaces experimentales; release y commit no fijados. **Consulta:** 2026-12-06.

**Secciones pertinentes:** *Definitions*, intrínsecos de stack maps y patch points, *Stack Map Format*, live-outs y *Stack Map Usage*. **URL:** [documentación oficial de stack maps](https://llvm.org/docs/StackMaps.html).

**Aporta:** descripción de ubicaciones de valores vivos y responsabilidades del runtime al reconstruir estado. **No demuestra:** soporte automático de cualquier campo de una tupla empaquetada; el formato de live-outs omite información específica de subregistros y requiere interpretación conservadora. La documentación tampoco promete compatibilidad de estas interfaces experimentales entre releases.

## INTEL-OPT

**Autor corporativo:** Intel Corporation. **Título:** *Intel 64 and IA-32 Architectures Optimization Reference Manual, Volume 1*. **Edición consultada:** revisión 050, documento 248966. **Consulta:** 2026-12-06.

**Secciones pertinentes:** §3.5.2.2, bypass entre dominios de ejecución, incluido el ejemplo histórico de Intel Core con `ADDPS`, `PAND` y `ADDPS`; §3.11.6 y sus apartados, transiciones entre AVX y SSE legacy en Golden Cove/Sapphire Rapids. **URL:** [PDF oficial del manual de optimización, volumen 1, revisión 050](https://cdrdv2-public.intel.com/821612/248966-Optimization-Reference-Manual-V1-050.pdf).

**Aporta:** ejemplos concretos para distinguir bypass entre unidades de ejecución, transporte entre bancos arquitectónicos y transiciones de estado/codificación. **No demuestra:** una penalización universal de cruce de dominio. Las cifras de ciclos y las secuencias de ejemplo pertenecen a las microarquitecturas y condiciones descritas; no son constantes aplicables a toda CPU ni a cada llamada de SABI64. Esta entrada identifica la revisión consultada, no afirma que sea la más reciente.

## INTEL-AVX512-POWER

**Autor corporativo:** Intel Corporation. **Título:** *Intel AVX-512 — Instruction Set for Packet Processing Technology Guide*. **Edición verificada:** documento 633930, revisión 003, febrero de 2022. **Consulta:** 2026-12-06.

**Secciones pertinentes:** §3.3, formas de 128/256 bits mediante AVX-512VL; §§4.2–4.3 y tabla 7, mezcla de instrucciones, categorías de potencia, frecuencia y transiciones en las generaciones de Xeon Scalable estudiadas. **URL:** [guía técnica oficial, revisión 003](https://cdrdv2-public.intel.com/633930/IntelAVX-512_InstructionSetForPacketProcessing_TechGuide_633930v3.pdf).

**Aporta:** evidencia de que el coste depende del tipo, ancho y densidad de instrucciones, de la generación/SKU y de los núcleos activos; documenta diferencias entre generaciones. **No demuestra:** que toda instrucción de 256/512 bits reduzca la frecuencia, que AVX-512 implique siempre operaciones de 512 bits ni que sus cifras de transición sean universales. Tampoco sustituye una medición de energía por trabajo para SABI64.

## INTEL-SKX-PMU

**Autor corporativo:** Intel Corporation. **Título:** *PerfMon Events Documentation — Skylake-X Core Events*. **Versión:** catálogo web mantenido a partir de `intel/perfmon`; revisión inmutable no fijada. **Consulta:** 2026-12-06.

**Secciones pertinentes:** `CORE_POWER.LVL0_TURBO_LICENSE`, `CORE_POWER.LVL1_TURBO_LICENSE`, `CORE_POWER.LVL2_TURBO_LICENSE` y `CORE_POWER.THROTTLE`. **URL:** [eventos oficiales de núcleo para Skylake-X](https://perfmon-events.intel.com/platforms/skylakex/core-events/core/).

**Aporta:** la clasificación de Skylake-X que incluye AVX de 128 bits y AVX de 256 bits de baja corriente en L0, AVX de 256 bits de alta corriente y AVX de 512 bits de baja corriente en L1, y AVX de 512 bits de alta corriente en L2; también describe un evento de espera de una solicitud de nivel de potencia. **No demuestra:** la misma clasificación o disponibilidad de eventos en otras CPUs, una caída fija de MHz por instrucción ni que el nombre YMM/ZMM determine por sí solo la frecuencia observada.

## LINUX-POWERCAP

**Autor corporativo:** proyecto Linux y colaboradores del kernel. **Título:** *Power Capping Framework*. **Versión:** documentación web mantenida; revisión del kernel no fijada. **Consulta:** 2026-12-06.

**Secciones pertinentes:** jerarquía de zonas y subzonas, interfaz `intel-rapl`, atributos `energy_uj` y `max_energy_range_uj` y ausencia de un atributo de potencia instantánea `power_uw` en RAPL. **URL:** [documentación oficial del framework powercap](https://docs.kernel.org/power/powercap/powercap.html).

**Aporta:** unidades y dominios de los contadores para estimar energía por trabajo y potencia media a partir de diferencias, tratando el desbordamiento del contador. **No demuestra:** energía exclusiva de un proceso, disponibilidad idéntica de dominios en todas las máquinas ni resolución suficiente para medir una llamada aislada. El dominio observado y la duración de la medición deben acompañar los resultados.

## LINUX-TURBOSTAT

**Autor corporativo:** proyecto Linux y colaboradores del kernel. **Título:** *turbostat(8)*. **Versión:** fuente en `master`; commit y versión de la herramienta no fijados. **Consulta:** 2026-12-06.

**Secciones pertinentes:** definiciones de `Bzy_MHz`, `Avg_MHz`, `PkgWatt` y contadores APERF/MPERF/TSC; advertencias sobre lecturas no atómicas e intervalos extremadamente cortos. **URL:** [manual fuente oficial de turbostat](https://github.com/torvalds/linux/blob/master/tools/power/x86/turbostat/turbostat.8).

**Aporta:** criterios para separar frecuencia media durante actividad, promedio sobre el intervalo y potencia de paquete. **No demuestra:** frecuencia instantánea durante cada llamada, atribución exclusiva al proceso ni que el TSC invariante siga los cambios de frecuencia del núcleo. La disponibilidad de columnas depende de las capacidades del sistema.

## LLVM-X86-CC

**Autor corporativo:** LLVM Project. **Título:** *X86CallingConv.td — X86 Calling Conventions*. **Versión:** fuente en `main`; commit y release de LLVM no fijados. **Consulta:** 2026-12-06.

**Secciones pertinentes:** `RetCC_X86Common`, cuya regla para `i64` enumera `RAX`, `RDX` y `RCX` y cuyo comentario permite más de dos resultados enteros para código que no requiere conformidad con la ABI externa; `RetCC_X86_64_Swift`, que define registros adicionales de retorno para esa convención. **URL:** [fuente oficial de las convenciones x86 de LLVM](https://github.com/llvm/llvm-project/blob/main/llvm/lib/Target/X86/X86CallingConv.td).

**Aporta:** precedentes de lowering de retornos múltiples en GPR, incluidos contratos específicos como Swift. **No demuestra:** que tres resultados GPR formen parte del contrato System V de C, que cualquier frontend exponga directamente esas reglas ni que SABI64 ya esté implementada. La existencia de una regla interna no sustituye la definición completa de clasificación, preservación, llamadas y fronteras de la ABI propuesta.

## LLVM-PASSES

**Autor corporativo:** LLVM Project. **Título:** *LLVM's Analysis and Transform Passes*. **Versión:** documentación web mantenida; release y commit no fijados. **Consulta:** 2026-12-06.

**Secciones pertinentes:** `argpromotion`, promoción de argumentos por referencia de funciones internas elegibles, y `sroa`, descomposición de agregados y promoción de almacenamiento a valores SSA cuando es posible. **URL:** [catálogo oficial de pases](https://llvm.org/docs/Passes.html).

**Aporta:** antecedentes de optimizaciones que pueden eliminar una representación de struct en memoria o sustituir una dirección por campos escalares. **No demuestra:** que todos los structs se transformen, que una frontera pública pueda cambiar su ABI unilateralmente ni que un umbral mencionado por la documentación sea óptimo para SABI64. Las condiciones y heurísticas deberán verificarse en la versión de compilador utilizada.

## LLVM-ALIAS

**Autor corporativo:** LLVM Project. **Título:** *LLVM Alias Analysis Infrastructure*. **Versión:** documentación web mantenida; release y commit no fijados. **Consulta:** 2026-12-06.

**Secciones pertinentes:** interfaces `alias` y `getModRefInfo`; respuestas `NoAlias`, `MayAlias`, `PartialAlias` y `MustAlias`; dependencias entre accesos y llamadas. **URL:** [documentación oficial de análisis de alias](https://llvm.org/docs/AliasAnalysis.html).

**Aporta:** el papel de la información de alias y lectura/escritura al decidir qué transformaciones de memoria son válidas. **No demuestra:** una penalización temporal fija de los punteros, que todo acceso deba repetirse ni que `const` o un nombre de struct garanticen memoria disjunta. Los atributos concretos de argumentos se definen en [LLVM-LANGREF](#llvm-langref).
