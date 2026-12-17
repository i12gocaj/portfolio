---
title: "Antes de WannaCry iba EternalBlue"
description: "Llamaba dos veces a la puerta. Si Windows no estaba al día, le hacía hueco él solo."
cover: ../../../assets/covers/articulos/eternalblue-wannacry.jpg
coverAlt: "Una hilera de cerillas de pie cayendo en cadena mientras una llama cobre anaranjada salta de una a otra"
date: 2026-12-17
kicker: "Ingeniería inversa"
tone: "#8da0af"
tags: ["Malware Analysis", "Reverse Engineering", "EternalBlue", "WannaCry", "IDA Pro"]
links:
  - href: /docs/eternalblue-wannacry-informe.pdf
    label: "Leer el informe técnico (PDF)"
---

De WannaCry casi todo el mundo recuerda la pantalla roja pidiendo bitcoins en mayo de 2017. Hospitales parados, empresas a ciegas, media Europa apagando ordenadores a toda prisa. Pero lo que de verdad lo hizo imparable no fue el secuestro de archivos. Fue lo de antes: cómo saltaba solo de un equipo a otro sin que nadie abriera un correo ni hiciera clic en nada.

En el Diploma de Experto en Ingeniería Inversa e Inteligencia de Malware abrí una muestra real de WannaCry (`mssecsvc.exe`) en una máquina virtual aislada, sin salida a Internet. Primero la desmonté en frío para leer qué llevaba dentro y luego, después de desactivar con dos parches quirúrgicos la parte que cifra archivos, la dejé correr frente a un servidor señuelo para ver el ataque salir en vivo.

Lo que encontré por dentro parece menos un virus y más el guion de un robo a una cámara acorazada.

## Primero llama dos veces a la puerta

Antes de gastar fuerzas, WannaCry pregunta. No a una persona, sino al propio Windows, a través del puerto que usa para compartir archivos en red.

La primera pregunta es una trampa elegante. Se conecta sin usuario ni contraseña y le pide al sistema algo sin sentido: leer de un conducto que no existe. Un Windows actualizado contesta con un error normal y corriente. Uno al que le falta el parche MS17-010 devuelve un código de error distinto que lo delata al instante.

Si el equipo está sin parchear, hace una segunda pregunta antes de forzar nada: manda un mensaje corriente con el número `41` en hexadecimal. Si otro WannaCry ya pasó por ahí y dejó instalada su puerta trasera (DoublePulsar), el propio Windows responde `51`. En ese caso el gusano ni se molesta en lanzar el exploit: entra directo y ahorra trabajo.

## Un robo grabado en cinta

Si no hay puerta trasera, toca abrirla. Y aquí está la primera sorpresa al mirar el código: WannaCry no calcula el ataque sobre la marcha. Lo lleva grabado.

Dentro del programa hay una función enorme que monta en memoria una coreografía fija de **189 pasos**, repartida entre **21 conexiones** simultáneas con la víctima. Conectar, mandar este bloque, esperar, abrir otra conexión, cerrar. Respeta incluso las pausas exactas del exploit original usando un reloj de alta precisión. No es un capricho: si va demasiado rápido, la memoria del otro ordenador no queda colocada en el orden que necesita el truco.

Ese diseño grabado deja además una ironía deliciosa. Como los paquetes vienen ya escritos dentro del virus pero algunos datos cambian en cada víctima, las plantillas llevan textos de relleno literales como `__USERID__PLACEHOLDER__`, que WannaCry cambia al vuelo justo antes de enviar. Una chapuza tan poco discreta que acabó siendo una de las firmas más usadas para detectarlo.

## Tres descuidos encadenados

Para entrar sin permiso en el corazón de Windows, EternalBlue no explota un gran agujero. Encadena tres errores pequeños del mismo componente del sistema, el que atiende las carpetas compartidas.

El primero es un problema de taquilla. El ataque necesita mandar una lista de más de 65.535 bytes, pero la ventanilla por la que tiene que pasar no acepta paquetes mayores de ese tamaño. EternalBlue lo sortea empezando con un formato de sobre grande para anunciar el tamaño real (66.512 bytes) y enviando el resto en 16 trozos del formato pequeño. Windows solo mira la etiqueta del último trozo, pero conserva el tamaño gigante que anunció el primero. Ya está dentro lo que no cabía.

El segundo es el fallo estrella: un número que crece cuando debería encoger. Windows limpia esa lista y quiere apuntar un tamaño algo menor en un marcador de cuatro bytes, pero por un descuido solo sobrescribe los dos últimos y deja intactos los dos primeros. Es como un marcador de cinco cifras que marca `10000`: quieres bajarlo a `9950`, cambias solo las cuatro últimas cifras y se queda en `19950`. Casi el doble. Windows reserva sitio para 606 elementos y luego copia los 607. El último no cabe, se sale de su cajón y cae encima del bloque de al lado en la memoria más delicada del sistema.

El tercero consiste en elegir qué hay en ese bloque de al lado. Desbordarse sirve de poco si a continuación solo hay aire. Así que, justo antes de enviar el último trozo de la lista, las otras veinte conexiones hacen de tramoyistas: llenan la memoria con bloques propios y abren un hueco del tamaño exacto aprovechando un tercer error de formato. Cuando Windows busca sitio para guardar la lista, reutiliza el último hueco libre. Justo detrás espera el objetivo. Al llegar el disparo final, el trozo que sobra pisa dos direcciones clave y consigue que el propio núcleo de Windows ejecute el código del atacante. Como acertar el hueco no es seguro al cien por cien, WannaCry lo intenta hasta cinco veces.

## La puerta trasera que cambia de disfraz

Cuando el disparo acierta, queda instalada **DoublePulsar** dentro del núcleo de Windows. Escucha mensajes de red normales y lee sus órdenes escondidas en un sitio inesperado: suma los cuatro bytes del tiempo de espera del paquete y la última cifra le dice qué hacer (responder que sigue viva, ejecutar un archivo o desinstalarse).

Por esa puerta entra el resto de WannaCry. Y lo hace cifrado con una clave sencilla que DoublePulsar elige al instalarse en cada equipo. Eso significa que el mismo malware viaja con bytes distintos de una víctima a otra. Al llegar, la puerta trasera lo carga dentro de `lsass.exe`, un proceso legítimo de Windows, escribe una copia del gusano en disco y el ciclo vuelve a empezar.

## Verlo disparar sin romper nada

Leer el código en frío convence, pero verlo pasar por la red es otra historia. Para capturar el ataque real sin poner en peligro nada ni ejecutar jamás la muestra original, preparé dos copias parcheadas dentro de la máquina virtual aislada.

A la primera le anulé el famoso *kill-switch* cambiando dos bytes y desactivé con otros cinco la función que suelta el secuestrador de archivos. Al arrancarla no cifró nada, pero empezó a buscar víctimas al instante: lanzó 450 consultas por la red local y levantó 29 hilos llamando a direcciones aleatorias.

La segunda copia la redirigí contra un pequeño servidor falso programado para hacerse pasar por un Windows sin parchear, devolviendo el código de error exacto de la primera comprobación. Al otro lado no había ningún sistema vulnerable, pero WannaCry picó el anzuelo y disparó delante de Wireshark la secuencia entera de EternalBlue: las 21 conexiones, los 16 trozos de la lista, la colocación de la memoria y el disparo final.

---

Lo que más me llamó la atención al terminar el análisis es que EternalBlue no tenía nada de magia ni de fuerza bruta. Eran tres descuidos cotidianos, de esos que por separado parecen manejables, encajados con paciencia de relojero hasta abrir de par en par el corazón del sistema.

Para quien quiera bajar al detalle técnico, arriba dejo el informe completo en PDF con las direcciones de IDA, los diagramas de memoria, los parches exactos y el desglose trama a trama de las capturas de red.
