	.file	"casos.c"
	.intel_syntax noprefix
	.text
	.p2align 4
	.globl	par_escalar
	.type	par_escalar, @function
par_escalar:
	mov	rax, rdi
	mov	rdx, rsi
	ret
	.size	par_escalar, .-par_escalar
	.p2align 4
	.globl	terna_escalar
	.type	terna_escalar, @function
terna_escalar:
	mov	QWORD PTR [rdi], rsi
	mov	rax, rdi
	mov	QWORD PTR 8[rdi], rdx
	mov	QWORD PTR 16[rdi], rcx
	ret
	.size	terna_escalar, .-terna_escalar
	.p2align 4
	.globl	par_empaquetado
	.type	par_empaquetado, @function
par_empaquetado:
	vmovq	xmm1, rdi
	vpinsrq	xmm0, xmm1, rsi, 1
	ret
	.size	par_empaquetado, .-par_empaquetado
	.p2align 4
	.globl	segundo_del_par
	.type	segundo_del_par, @function
segundo_del_par:
	vpextrq	rax, xmm0, 1
	ret
	.size	segundo_del_par, .-segundo_del_par
	.p2align 4
	.globl	reenviar_par
	.type	reenviar_par, @function
reenviar_par:
	ret
	.size	reenviar_par, .-reenviar_par
	.p2align 4
	.globl	sumar_por_campos
	.type	sumar_por_campos, @function
sumar_por_campos:
	vpaddq	xmm0, xmm0, xmm1
	ret
	.size	sumar_por_campos, .-sumar_por_campos
	.p2align 4
	.globl	terna_empaquetada
	.type	terna_empaquetada, @function
terna_empaquetada:
	vmovq	xmm2, rdi
	vmovq	xmm1, rdx
	vpinsrq	xmm0, xmm2, rsi, 1
	vinsertf128	ymm0, ymm0, xmm1, 0x1
	ret
	.size	terna_empaquetada, .-terna_empaquetada
	.p2align 4
	.globl	tercero_de_la_terna
	.type	tercero_de_la_terna, @function
tercero_de_la_terna:
	vextractf128	xmm0, ymm0, 0x1
	vmovq	rax, xmm0
	ret
	.size	tercero_de_la_terna, .-tercero_de_la_terna
	.p2align 4
	.globl	reenviar_terna
	.type	reenviar_terna, @function
reenviar_terna:
	ret
	.size	reenviar_terna, .-reenviar_terna
	.p2align 4
	.globl	guardar_terna
	.type	guardar_terna, @function
guardar_terna:
	vmovdqu	XMMWORD PTR [rdi], xmm0
	vextractf128	xmm0, ymm0, 0x1
	vmovq	QWORD PTR 16[rdi], xmm0
	ret
	.size	guardar_terna, .-guardar_terna
	.section	.note.GNU-stack,"",@progbits
