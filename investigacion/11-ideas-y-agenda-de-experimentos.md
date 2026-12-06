# 11 · Representaciones de resultados: ideas y agenda de experimentos

**Estado:** propuestas de investigación; rendimiento y novedad histórica no demostrados.

**Fecha:** 2026-12-06.

**Prioridad revisada:** las ideas de esta agenda son alternativas subordinadas al [perfil base del capítulo 12](12-perfil-base-dominios-y-energia.md). La referencia principal conserva seis posiciones de argumentos y devuelve hasta tres componentes por su clase. Ninguna de estas propuestas impone empaquetado, anchuras de 256/512 bits ni negociación dinámica en el camino ordinario.

## 1. Pregunta que organiza la agenda

¿Qué representación de un resultado agregado minimiza el coste de producirlo, transferirlo y consumirlo, considerando los valores que deben sobrevivir a llamadas?

El [capítulo 10](10-retornos-empaquetados.md) desarrolla el transporte de tuplas mediante registros anchos. Aquí se estudia cómo aprovecharlo más allá del instante del retorno. Una posición SIMD puede sustituir varias posiciones enteras en la frontera y, al mismo tiempo, introducir empaquetado, extracciones o conservación adicional. La unidad de evaluación será el recorrido completo del resultado.

Los [ejemplos de retornos empaquetados](ejemplos/retornos-empaquetados/README.md) aportan evidencia estática sobre el código emitido. Contar instrucciones o comprobar que una representación se puede generar no demuestra una aceleración en hardware.

Las ocho propuestas siguientes son hipótesis de diseño. Sus precedentes permiten delimitar aportaciones posibles; no respaldan afirmar que nadie haya considerado estas técnicas.

## 2. Ocho propuestas concretas

### 2.1. Conservar el paquete hasta necesitar sus campos

El caller recibe la tupla en SIMD y extrae un campo únicamente cuando su consumidor necesita otra representación. Si el siguiente paso copia, almacena o reenvía el agregado, puede conservarse el paquete.

**Caso de prueba:** una función produce tres campos; distintos consumidores utilizan uno, todos o ninguno individualmente. Comparar extracción inmediata con extracción diferida, conservando el trabajo observable.

**Límite:** mantener el paquete puede prolongar su vida y aumentar la presión SIMD. Si todos los campos se necesitan inmediatamente como direcciones o enteros escalares, las extracciones podrían superar cualquier ahorro. LLVM modela selección de bancos y costes de copias entre ellos; ese precedente justifica contabilizar dichas transferencias [LLVM-REGBANK](referencias/README.md#llvm-regbank).

### 2.2. Hacer compatibles el resultado y el siguiente argumento

Definir un orden de campos y una representación compatibles para funciones que producen y consumen el mismo tipo. En una expresión como `consumir(producir())`, la ubicación del resultado podría coincidir con la del argumento siguiente.

**Caso de prueba:** cadenas de dos, cuatro y ocho etapas con operaciones idénticas; comparar transmisión compatible con reconstrucción entre etapas. Mantener las llamadas en una modalidad y permitir optimización habitual en otra.

**Límite:** otro argumento vivo, una conversión de tipo o un adaptador externo puede impedir el reenvío. La compatibilidad de representaciones tampoco garantiza por sí sola una llamada de cola: siguen aplicándose las condiciones del contrato de llamada [LLVM-LANGREF](referencias/README.md#llvm-langref).

### 2.3. Separar el campo crítico del resto del resultado

Evaluar un retorno híbrido: un campo en GPR y los demás empaquetados en SIMD. Por ejemplo, un consumidor puede necesitar inmediatamente un puntero para acceder a memoria mientras conserva otros campos para más adelante.

**Caso de prueba:** misma tupla y mismo cálculo, alternando qué campo participa primero en una dependencia de datos o decisión de control. Contrastar retorno escalar, empaquetado e híbrido.

**Límite:** se ocupan ambos bancos y puede aumentar la adaptación posterior. La clasificación pública debe depender del tipo y perfil declarados. Un caller aislado no puede reinterpretar unilateralmente el contrato porque prefiera otro campo: caller y callee deben coincidir [LLVM-LANGREF](referencias/README.md#llvm-langref).

### 2.4. Elegir variantes internas mediante un modelo de coste

Permitir variantes internas escalar, empaquetada e híbrida, seleccionadas estáticamente cuando el compilador conoce ambos extremos. Una interfaz pública conserva una representación determinista; las variantes internas tienen identidades y firmas compatibles con sus usos.

**Caso de prueba:** comparar una regla fija con selección basada en costes de construcción, extracción, presión y adaptación. Medir también tamaño de código y tiempo de compilación.

**Límite:** la clonación puede multiplicar código y el modelo puede elegir mal. No se propone cambiar arbitrariamente la representación durante la ejecución. `fastcc` de LLVM es un precedente de libertad para convenciones internas específicas del destino, no una implementación automática de SABI64 [LLVM-LANGREF](referencias/README.md#llvm-langref).

### 2.5. Devolver solamente la proyección utilizada

Cuando los usos conocidos solo necesitan una parte de la tupla, generar una variante interna cuyo resultado contenga esa proyección. Esto puede evitar tanto la construcción del paquete completo como su extracción posterior.

**Caso de prueba:** consumidores que utilizan distintas combinaciones de campos, comparando retorno completo con proyecciones especializadas. Conservar los efectos laterales y comprobar qué cálculo resulta realmente eliminable.

**Límite:** una función exportada o llamada indirectamente puede exigir el contrato completo. Muchas proyecciones también pueden aumentar excesivamente el código. La eliminación de retornos muertos ya aparece en `DeadArgumentElimination` de LLVM; la investigación debe medir qué añade coordinarla con las representaciones candidatas [LLVM-DEADRET](referencias/README.md#llvm-deadret).

### 2.6. Usar tipos compactos con restricciones explícitas

Estudiar tipos como `(ptr64, len32, cap32)`: sus anchos declarados suman 128 bits. Esto requiere que longitud y capacidad tengan esos límites semánticos. No permite reducir tres valores arbitrarios de 64 bits a 128 sin perder información.

**Caso de prueba:** descriptores de buffers acotados, incluyendo validación, extensión y accesos posteriores. Comparar representaciones bajo el mismo dominio admitido.

**Límite:** comprobar rangos o reconstruir direcciones puede costar más que el ahorro. La compresión de punteros de V8 mediante offsets relativos ofrece un precedente con restricciones de dominio; no prueba la utilidad de esta representación para SABI64 [V8-COMPRESS](referencias/README.md#v8-compress).

### 2.7. Aprovechar espacio disponible para estado declarado

Un contenedor de 256 bits con 192 bits de datos deja 64 bits que podrían albergar un discriminante definido por el tipo. Otra posibilidad es aprovechar representaciones excluidas por sus invariantes para codificar ausencia o error.

**Caso de prueba:** comparar estado dentro del paquete, estado escalar separado y una representación con un valor reservado. Mantener igual información y significado de cada resultado.

**Límite:** obtener el discriminante puede introducir extracciones. Padding, campos válidos y valores inválidos deben distinguirse explícitamente. Rust documenta optimizaciones de representación para ciertos `Option<T>`; es un precedente delimitado, no permiso para apropiarse de bits de cualquier puntero [RUST-OPTION](referencias/README.md#rust-option).

### 2.8. Conservar según los clobbers reales de llamadas conocidas

Propagar información sobre qué registros modifica cada función interna para reducir guardados de valores que sobreviven a ella. Esta técnica puede complementar el empaquetado sin ampliar el conjunto normativo de registros preservados.

**Caso de prueba:** paquetes vivos a través de helpers que modifican pocos registros; comparar la máscara conservadora con información precisa, manteniendo la misma convención de frontera.

**Límite:** sustitución de símbolos, instrumentación y cambios del cuerpo deben invalidar o actualizar el resumen. Ante un destino desconocido se conserva el contrato general. LLVM ya propaga máscaras calculadas a partir de la asignación del callee mediante IPRA [LLVM-IPRA](referencias/README.md#llvm-ipra).

## 3. Dos refinamientos obligatorios

### Dividir el paquete cuando divergen las vidas

Recibir campos juntos no obliga a mantenerlos juntos. Si después de un uso solo un campo de 64 bits sobrevive a una llamada, conservar un paquete entero puede resultar más caro que extraerlo. El compilador debe poder conservar, dividir y reconstruir la representación, respetando las fronteras acordadas.

La prueba distinguirá vida de la tupla, vida de cada campo y conservación exigida. Esto también evita atribuir al transporte empaquetado un derrame causado por mantener campos muertos. El modelo de asignación y los costes de derrames forman parte del análisis del backend [LLVM-CODEGEN](referencias/README.md#llvm-codegen).

### Medir presión por banco y durante la transición

«Tres registros pasan a uno» describe solo ciertas ubicaciones finales. Durante la construcción pueden coexistir los valores escalares y el destino SIMD; durante la extracción pueden coexistir el paquete y los campos materializados.

Se registrarán valores vivos y restricciones de GPR, SIMD y máscaras por separado, incluyendo máximos alrededor de llamadas. No se sumarán sus capacidades como recursos intercambiables ni se adoptará un porcentaje universal de saturación. Las copias entre bancos y las alternativas de asignación son costes propios del destino [LLVM-REGBANK](referencias/README.md#llvm-regbank).

## 4. Prioridad de investigación

| Etapa | Propuestas | Criterio para avanzar |
|---|---|---|
| Primera | 2.1, 2.2 y 2.3 | Contratos correctos y evidencia sobre consumo y reenvío. |
| Segunda | 2.4 y 2.5 | Modelo verificable de selección y límite aceptable de crecimiento de código. |
| Complementaria | 2.8 | Información de clobbers fiable y resultados separados de los del empaquetado. |
| Dependiente del lenguaje | 2.6 y 2.7 | Tipos, rangos y discriminantes definidos por completo. |

## 5. Hipótesis R1–R5

Estas hipótesis amplían la agenda; no sustituyen H1–H4 de la [metodología general](07-metodologia-experimental.md).

| Hipótesis | Comparación principal | Evidencia que la debilita |
|---|---|---|
| **R1. Transporte empaquetado** | Retorno escalar frente a SIMD; iguales valores, trabajo, ISA y preservación. | Construcción y extracción superan el ahorro de transferencias o derrames. |
| **R2. Extracción diferida** | Descomposición inmediata frente a extracción al primer uso necesario. | Mayor presión SIMD o vidas prolongadas eliminan la ventaja. |
| **R3. Reenvío compatible** | Layout compatible frente a reconstrucción entre etapas. | No disminuyen movimientos efectivos o la adaptación absorbe el ahorro. |
| **R4. Retorno híbrido** | Paquete completo frente a campo crítico escalar y resto empaquetado. | La extracción no limita la ejecución o aparecen costes mayores. |
| **R5. Selección por coste** | Política fija frente a selección estática de variantes internas. | Predicciones erróneas o crecimiento de código impiden una mejora útil. |

## 6. Matriz experimental

| Dimensión | Casos que deben distinguirse |
|---|---|
| Origen | Campos calculados en GPR, producidos en SIMD o cargados desde memoria. |
| Consumo | Ningún campo individual, uno, varios o todos; uso entero, dirección, FP, almacenamiento o reenvío. |
| Vida | Consumo inmediato, llamada intermedia, varias llamadas o supervivencia de un solo campo. |
| Presión inicial | Ambos bancos poco ocupados; GPR exigido; SIMD exigido; ambos exigidos. |
| Frontera | Interna directa, indirecta y externa con adaptador. |
| Optimización | Llamadas conservadas y optimización habitual, con controles idénticos. |

El preregistro seleccionará un subconjunto manejable y justificará sus cargas. Cada comparación fijará firma, anchos, ISA, preservación y trabajo observable, salvo el factor explícitamente estudiado. Se conservarán ensamblador, datos originales y metadatos.

Las métricas incluyen tiempo total, instrucciones, movimientos entre bancos, guardados, recargas, bytes transferidos y tamaño de código. Los recuentos estáticos se separarán de los dinámicos. Sumar latencias aisladas no reproduce necesariamente la ejecución: dependencias y solapamiento influyen en el resultado.

## 7. Punteros, runtime y alcance de las conclusiones

Los perfiles admitidos deben identificar qué punteros pueden transportarse así. LLVM contempla representaciones con estado externo; convertirlas a enteros y reconstruirlas no garantiza conservar su significado [LLVM-LANGREF](referencias/README.md#llvm-langref).

Con un recolector móvil, cada referencia viva debe seguir siendo localizable y actualizable. Se investigarán metadatos precisos del paquete o materialización antes del safepoint, contabilizando su coste. Los mecanismos de statepoints y stack maps aportan precedentes, sin resolver automáticamente referencias empaquetadas para Gram [LLVM-STATEPOINTS](referencias/README.md#llvm-statepoints), [LLVM-STACKMAPS](referencias/README.md#llvm-stackmaps).

La contribución buscada es una clasificación de resultados que coordine frontera, consumo, presión por banco y conservación. Su valor dependerá de reglas correctas y resultados reproducibles. La revisión bibliográfica y los experimentos deberán delimitar qué combinación aporta SABI64 y en qué cargas mejora, empeora o resulta indiferente.
