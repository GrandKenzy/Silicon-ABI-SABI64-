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
	movq	xmm0, rdi
	movq	xmm1, rsi
	punpcklqdq	xmm0, xmm1
	ret
	.size	par_empaquetado, .-par_empaquetado
	.p2align 4
	.globl	segundo_del_par
	.type	segundo_del_par, @function
segundo_del_par:
	movhlps	xmm1, xmm0
	movq	rax, xmm1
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
	paddq	xmm0, xmm1
	ret
	.size	sumar_por_campos, .-sumar_por_campos
	.section	.note.GNU-stack,"",@progbits
