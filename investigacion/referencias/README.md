# Bibliografía primaria y trazabilidad de SABI64

**Estado:** base documental de investigación. **Fecha de consulta de las fuentes:** 2026-12-06.

Este catálogo reúne documentación primaria de arquitectura, convenciones, plataformas, compiladores y medición utilizada por la investigación. **No constituye una revisión bibliográfica completa ni demuestra la novedad o superioridad de SABI64.** Las hipótesis del proyecto requieren experimentos independientes de lo que especifican estos documentos.

Los identificadores de los encabezados corresponden a las citas de los capítulos y a las claves de [fuentes.bib](fuentes.bib). Las secciones indicadas acotan el material relevante; no sustituyen la lectura de sus condiciones y excepciones.

Los documentos con número de edición se identifican por esa edición. Las URLs que contienen `main`, `master` o `latest`, y las páginas mantenidas de LLVM, Apple y Microsoft, son referencias vivas. Una fecha de consulta no convierte su contenido en una revisión inmutable. Antes de una campaña reproducible deberán fijarse commits, versiones o copias identificadas mediante hash, según corresponda. El parámetro `view=msvc-170` tampoco identifica una instantánea inmutable.

## INTEL-SDM1

**Autor corporativo:** Intel Corporation. **Título:** *Intel 64 and IA-32 Architectures Software Developer's Manual, Volume 1: Basic Architecture*. **Edición verificada:** 253665-093US, septiembre de 2026. **Consulta:** 2026-12-06.

**Secciones pertinentes:** §3.4, especialmente §3.4.1.1 sobre registros generales de 64 bits; capítulo 6 sobre llamadas y pila; §15.6.1.1 sobre máscaras. **URL:** [PDF oficial del volumen 1](https://cdrdv2-public.intel.com/929351/253665-093-sdm-vol-1.pdf).

**Aporta:** el modelo arquitectónico de registros, vistas y estado especializado necesario para contabilizar recursos y restricciones. **No demuestra:** que todos los recursos estén habilitados en una máquina concreta, que un registro alto ejecute más rápido ni que una partición de ABI sea óptima.

## INTEL-SDM2

**Autor corporativo:** Intel Corporation. **Título:** *Intel 64 and IA-32 Architectures Software Developer's Manual, Instruction Set Reference*, volúmenes 2A, 2B y 2C. **Edición verificada:** revisión 093, septiembre de 2026. **Consulta:** 2026-12-06.

**Entradas pertinentes:** `CALL`, `RET`, `IDIV`, `SAL/SAR/SHL/SHR`, `MOVS`, `REP` y `VZEROUPPER`. **URLs:** [2A, A–L, 253666-093US](https://cdrdv2-public.intel.com/929353/253666-093-sdm-vol-2a.pdf); [2B, M–U, 253667-093US](https://cdrdv2-public.intel.com/929354/253667-093-sdm-vol-2b.pdf); [2C, V, 326018-093US](https://cdrdv2-public.intel.com/929355/326018-093-sdm-vol-2c.pdf).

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

**Secciones pertinentes:** §6.1, bancos y preservación; §6.5, llamadas, retorno y temporales del enlazador; apartados de estado escalable y SME cuando corresponda. **URL:** [documento mantenido en `main`](https://github.com/ARM-software/abi-aa/blob/main/aapcs64/aapcs64.rst).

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

**Secciones pertinentes:** *Calling Conventions*, instrucción `call`, `musttail` y atributos que afectan la ABI, incluido `sret`. **URL:** [manual del lenguaje intermedio](https://llvm.org/docs/LangRef.html#calling-conventions).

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
