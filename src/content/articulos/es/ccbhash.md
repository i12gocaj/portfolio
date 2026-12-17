---
title: "Estudio de colisiones de CCBHash"
description: "«Quien quiera, que se anime», dijo el profesor. Me animé."
cover: ../../../assets/covers/articulos/ccbhash.jpg
coverAlt: "Dos llaves distintas que proyectan la misma sombra"
date: 2026-12-16
kicker: "Investigación de malware"
tone: "#d9b48f"
tags: ["Malware Analysis", "Fuzzy Hashing", "Reverse Engineering", "radare2"]
links:
  - href: https://github.com/i12gocaj/ccbhash-collision-study
    label: "Ver código"
  - href: /docs/ccbhash-estudio.pdf
    label: "Leer el estudio (PDF)"
  - href: /docs/ccbhash-sintesis.pdf
    label: "Leer la síntesis en 2 páginas (PDF)"
  - href: https://doi.org/10.5281/zenodo.24406636
    label: "DOI"
---

Esta historia empieza un día cualquiera en clase de análisis estático, con el profesor José Antonio Onieva, en el Diploma de Experto en Ingeniería Inversa e Inteligencia de Malware.

Nos estaba explicando los tipos de hashes que existen. Entre ellos hay unos pensados para identificar familias de malware: devuelven el mismo hash cuando dos muestras, en esencia, se comportan igual. O por lo menos lo intentan.

En las transparencias aparecía uno llamado CCBHash. Nos contó que se había desarrollado en VirusTotal en colaboración con la Universidad de Málaga, y que todavía le faltaban las pruebas de colisiones para poder empezar a moverlo y darlo a conocer. Y entonces, medio en broma, lo dejó caer: él no tenía tiempo, pero quien quisiera podía animarse a hacerlas.

Me llamó la atención cómo lo dijo. Hacer las pruebas de colisiones de un hash no es precisamente trivial, y lo soltó con toda la naturalidad del mundo, como si cualquiera del mundillo lo tuviera resuelto en unas tardes.

Pero lo que de verdad me dio que pensar fue lo del tiempo. No creo que en ningún momento se le pasara por la cabeza la IA. Yo me preguntaba: ¿y por qué no poner a un agente a hacer el trabajo en segundo plano y revisarlo cuando termine?

Como estoy convencido de que con la IA somos capaces de casi cualquier cosa, no pude rechazar la invitación. Le dediqué unas cuantas tardes, como reto, y porque me atraía la idea de hacer algo de investigación.

Puse a trabajar a los mejores modelos, pero con una condición: una metodología muy estricta, tanto estadística como matemática, para que los resultados no dependieran de lo que la IA creyera, sino de lo que las matemáticas demostraran. Cada afirmación tenía que poder comprobarse. Así, pensaba, no había lugar a que nos equivocásemos.

Lo que salió cabe en una frase: firma igual no implica comportamiento igual. El estudio separa los tres motivos por los que CCBHash da la misma firma a funciones distintas, y acompaña cada uno de ejemplos que cualquiera puede verificar. El más llamativo son 256 funciones que comparten firma y devuelven resultados demostrablemente distintos. Y sobre un depósito público de 7,2 millones de funciones conté, una por una, todas las parejas que coinciden.

Llegué a clase y se lo enseñé. Lo primero fue la sorpresa de que alguien hubiera tomado cartas en el asunto a raíz de un comentario hecho de pasada. Lo segundo, después de revisarlo por encima, que tenía muy buena pinta.

Días después, ya revisado, me puso una pega. Algunas conclusiones sobre las colisiones eran discutibles: que funciones distintas compartan firma es, hasta cierto punto, normal. La pregunta que importa es si eso provoca falsas alarmas cuando se usa con malware de verdad.

Tenía razón, y me llevé una lección. Los cálculos no tenían ningún error; el enfoque, sí. Puedes usar métodos que no dejan nada a la opinión y aplicarlos a una pregunta que sí la deja. Las matemáticas demostraban lo que había medido, no que fuera lo que había que medir. Así que tocaba probarlo con malware real.

Antes de nada, asegurar la base. Extraje de nuevo, directamente de los binarios, 19,42 millones de funciones de programas públicos de Linux, y reproduje bit a bit el cálculo de los 7,2 millones de registros desde los metadatos originales en Windows Server 2025 x64 y en Windows 11 ARM64.

Después, lo que me pidió: 3.106 ejecutables completos de Windows, 1.683 de malware de 50 familias y 1.423 programas sanos, analizados sin ejecutarlos y comparados con `compare_files`, el comparador de archivos de CCBHash, con su corte de 0,58. Para lo que sirve, sirve: si ya sabes que algo es malware, acierta su familia en torno al 89 % de las veces. Pero como detector falla. Marca como parecidos a malware el 70 % de los programas sanos, y el 92 % si se compara en el sentido contrario.

Parte de esas coincidencias tienen explicación. De las 210.245 parejas de funciones con la firma idéntica, 94.342 vienen de librerías de Microsoft, instaladores, el compresor UPX y código de C++ que comparte casi cualquier programa. Pero no todas son iguales: en 8.895 cambia una instrucción o una constante del ensamblador (y en 2.136 cambia la cantidad de instrucciones), sin que CCBHash lo refleje.

Y lo más útil: una mejora comprobada. Comparar en los dos sentidos y quedarse con el menor de los dos resultados reduce las falsas alarmas a la mitad, al 38 % (54 % con la media). Si además se sube el corte a 0,90, caen al 6,85 % sobre los 964 programas con lectura completa, mientras el 74,6 % del malware sigue encontrando al menos una referencia de su misma familia por encima de ese corte.

El estudio está publicado y es abierto: informe, síntesis, código y datos. Cualquiera puede comprobar todos los números en su ordenador, sin conexión, con un solo comando: `python3 -I -B comprobar.py`.
