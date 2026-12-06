# Silicon ABI · SABI64

Investigación sobre una interfaz binaria de 64 bits orientada al aprovechamiento de registros, los operandos implícitos de la arquitectura y los valores SIMD de primera clase.

**Estado:** base de tesis en desarrollo. Todavía no existe una ABI implementada ni una mejora de rendimiento demostrada.

La investigación principal se centra en x86-64; AArch64 se estudia como contraste arquitectónico y posible perfil adicional. El objetivo no es aumentar el número de registros para argumentos, sino evaluar cómo distribuir mejor los recursos disponibles y reducir movimientos y conservación innecesaria de estado.

**Dirección actual:** seis posiciones de argumentos en el primer subconjunto entero, hasta tres resultados escalares en su banco natural y ninguna obligación de empaquetarlos en 256/512 bits. Se evaluarán transferencias entre bancos, frecuencia y energía junto con el tiempo de ejecución.

La comparación más reciente recomienda conservar esa referencia y comenzar el prototipo con cero a dos resultados GPR. Bajar a cinco argumentos se estudia según el papel de la sexta posición; usar structs por puntero se evalúa según la existencia, vida y uso de los datos.

## Comenzar la lectura

- [Índice de investigación](investigacion/README.md).
- [Perfil base: dominios, retornos directos y energía](investigacion/12-perfil-base-dominios-y-energia.md).
- [Comparación: cinco o seis argumentos, dos o tres retornos y structs](investigacion/13-cinco-vs-seis-argumentos-y-structs.md).
- [Propuesta de tesis](investigacion/00-propuesta-de-tesis.md).
- [Convenciones candidatas y compromisos de diseño](investigacion/04-diseno-de-convencion.md).
- [Retornos de tuplas empaquetadas en SIMD](investigacion/10-retornos-empaquetados.md) y [agenda de nuevas ideas](investigacion/11-ideas-y-agenda-de-experimentos.md).
- [Ejemplos reproducibles de ensamblador generado](investigacion/ejemplos/retornos-empaquetados/README.md): inspección estática con GCC, sin benchmarks.
- [Metodología experimental](investigacion/07-metodologia-experimental.md).
- [Lector HTML autónomo](investigacion/web/index.html): descargar y abrir en un navegador; GitHub muestra el archivo fuente, no lo publica como página.

Los documentos distinguen hechos documentados, decisiones de investigación, hipótesis y preguntas abiertas. Las fuentes primarias se reúnen en la [bibliografía](investigacion/referencias/README.md).
