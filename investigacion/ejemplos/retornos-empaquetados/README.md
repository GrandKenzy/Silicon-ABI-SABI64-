# Inspección reproducible de retornos empaquetados

**Estado:** ensamblador generado, sin ejecutar el código producido y sin benchmarks. **Fecha de observación:** 2026-12-06.

Estos ejemplos permiten comprobar qué instrucciones selecciona un compilador existente para transportar campos en registros vectoriales. Utilizan la ABI del target `x86_64-linux-gnu`, no implementan SABI64. Tampoco comparan todavía consumidores completos, coste de llamadas ni ubicaciones altas.

## Artefactos y reproducción

| Archivo | Propósito |
|---|---|
| [casos.c](casos.c) | Pareja/terna como agregados, pareja/terna empaquetadas, extracciones, reenvío, suma por campos y escritura de 24 bytes |
| [generar.py](generar.py) | Genera tres perfiles de ensamblador y registra opciones y hashes; no ejecuta el código generado |
| [x86-64-sse2.s](x86-64-sse2.s) | Pareja con el conjunto base x86-64 |
| [x86-64-sse41.s](x86-64-sse41.s) | Pareja con inserción/extracción SSE4.1 |
| [x86-64-avx.s](x86-64-avx.s) | Pareja y terna, con AVX y AVX2 deshabilitado |
| [metadatos.json](metadatos.json) | Compilador, target, comandos y SHA-256 de fuente y salidas |

Desde la raíz del repositorio:

```sh
python3 investigacion/ejemplos/retornos-empaquetados/generar.py
```

Se requiere Python 3 y GCC con target x86-64. `--cc` permite elegir otro ejecutable de GCC. El script actualiza las salidas: conservar una revisión anterior permite comparar cambios de compilador. Las opciones exactas están en los metadatos; la salida no está garantizada idéntica con otra versión.

La observación registrada se obtuvo con **GCC (Debian 14.2.0-19) 14.2.0**, `-O2`, `-march=x86-64`, `-mtune=generic` y las extensiones de cada perfil. Se desactiva la emisión de identificación y tablas de unwind asíncrono para facilitar la lectura; no se está validando unwinding.

## Qué se observó

Los recuentos siguientes excluyen `ret`, etiquetas y directivas. Son recuentos estáticos de estos cuerpos, **no ciclos, microoperaciones ni medidas de rendimiento**.

| Operación | SSE2 | SSE4.1 | AVX |
|---|---|---|---|
| Devolver pareja escalar | 2 movimientos hacia `RAX/RDX` | Igual | Igual |
| Formar pareja empaquetada | 2 `movq` y `punpcklqdq` | `movq` y `pinsrq` | `vmovq` y `vpinsrq` |
| Extraer segundo campo | `movhlps` y `movq` | `pextrq` | `vpextrq` |
| Reenviar pareja sin modificarla | 0 instrucciones adicionales | 0 | 0 |
| Sumar dos parejas por campos | `paddq` | `paddq` | `vpaddq` de 128 bits |
| Formar terna en 256 bits | No incluido | No incluido | 2 `vmovq`, `vpinsrq`, `vinsertf128` |
| Extraer tercer campo de la terna | No incluido | No incluido | `vextractf128` y `vmovq` |
| Reenviar terna sin modificarla | No incluido | No incluido | 0 instrucciones adicionales |
| Guardar terna empaquetada | No incluido | No incluido | Escritura de 16 bytes, extracción y escritura de 8 bytes |

`terna_escalar` escribe los tres campos en memoria proporcionada por el caller y devuelve el puntero requerido por su ABI. Eso impide describir la referencia anfitriona como «tres GPR de retorno». Una referencia propia de tres GPR sería otro experimento.

El reenvío trivial es solo una función identidad cuyo argumento y resultado usan la misma ubicación. Que su cuerpo sea `ret` no demuestra que cualquier cadena de llamadas se convierta en una transferencia gratuita: faltan llamadas intermedias, preservación, adaptación y consumidores reales.

Una convención escalar con ubicaciones compatibles de entrada y salida también puede evitar movimientos en una identidad. Este ejemplo muestra el valor de esa compatibilidad, no una ventaja exclusiva de SIMD.

El ejemplo `sumar_por_campos` realiza dos sumas independientes módulo `2^64`. No propaga acarreo de una lane a otra y no implementa un entero de 128 bits. GCC documenta las operaciones por elementos y la extensión `vector_size` en [GCC-VECTOR](../../referencias/README.md#gcc-vector).

## Qué queda por comprobar

No se midió tiempo, no se comprobó la ejecución de los binarios y no se implementó un contrato nuevo de SABI64. Tampoco se evaluaron punteros administrados, FP, AArch64, estado preservado ni paso entre ABI distintas.

La siguiente evidencia útil será un prototipo conforme que compare el recorrido completo desde el productor hasta el consumidor, según [10 · Retornos empaquetados](../../10-retornos-empaquetados.md) y [11 · Agenda de experimentos](../../11-ideas-y-agenda-de-experimentos.md). Los casos donde el consumidor extrae todo deben coexistir con los que continúan en SIMD o reenvían el paquete.
