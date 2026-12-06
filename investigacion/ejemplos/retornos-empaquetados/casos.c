/* Inspeccion de codigo generado con la ABI existente de GCC x86-64.
 * No implementa SABI64 y no es un benchmark.
 * Los elementos son enteros independientes, no un entero multiprecision.
 */
typedef unsigned long long u64;
typedef u64 v2u64 __attribute__((vector_size(16)));
_Static_assert(sizeof(u64) == 8, "Este ejemplo requiere enteros de 64 bits");

struct par { u64 a, b; };
struct terna { u64 a, b, c; };
#define NOINLINE __attribute__((noinline, noclone))

NOINLINE struct par par_escalar(u64 a, u64 b) {
    return (struct par){a, b};
}

NOINLINE struct terna terna_escalar(u64 a, u64 b, u64 c) {
    return (struct terna){a, b, c};
}

NOINLINE v2u64 par_empaquetado(u64 a, u64 b) {
    return (v2u64){a, b};
}

NOINLINE u64 segundo_del_par(v2u64 paquete) {
    return paquete[1];
}

NOINLINE v2u64 reenviar_par(v2u64 paquete) {
    return paquete;
}

NOINLINE v2u64 sumar_por_campos(v2u64 a, v2u64 b) {
    return a + b;
}

#ifdef __AVX__
typedef u64 v4u64 __attribute__((vector_size(32)));

NOINLINE v4u64 terna_empaquetada(u64 a, u64 b, u64 c) {
    /* La cuarta lane se define como cero en este ejemplo. */
    return (v4u64){a, b, c, 0};
}

NOINLINE u64 tercero_de_la_terna(v4u64 paquete) {
    return paquete[2];
}

NOINLINE v4u64 reenviar_terna(v4u64 paquete) {
    return paquete;
}

NOINLINE void guardar_terna(u64 *destino, v4u64 paquete) {
    /* Destino requiere 24 bytes, no 32. No se almacena la cuarta lane. */
    destino[0] = paquete[0];
    destino[1] = paquete[1];
    destino[2] = paquete[2];
}
#endif
