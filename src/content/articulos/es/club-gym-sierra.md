---
title: "Bypass horario en Club Gym Sierra"
description: "La reserva de clases abría 24 horas antes. Para casi todo el mundo."
cover: ../../../assets/covers/articulos/club-gym-sierra.jpg
coverAlt: "Un reloj de bolsillo con las agujas giradas hacia atrás"
date: 2026-11-21
kicker: "Seguridad móvil"
tone: "#6fa596"
tags: ["Mobile Security", "Logical Vulnerability", "Responsible Disclosure"]
links:
  - href: https://github.com/i12gocaj/club-gym-sierra-time-bypass
    label: "Ver informe"
---

Hay una regla que en ciberseguridad se repite hasta el aburrimiento: nunca te fíes de lo que te envía el usuario. Esta historia va de eso, aunque llegué a ella por un camino poco habitual. Por mis padres.

Quien haya ido a clases en un gimnasio sabe de qué hablo. Las plazas son pocas, la reserva se abre a una hora exacta y hay gente dispuesta a todo con tal de no quedarse fuera. Había quien se salía en mitad de una clase para estar con el móvil en la mano en el segundo uno en que se podía reservar la siguiente. Así estaba el panorama.

Y quien no haya tenido que enfrentarse a algo así no sabe lo que jode quedarse sin plaza, porque te rompe todos los esquemas. Ni lo que es acabar en lista de espera y vivir con la incertidumbre de no saber si al final podrás entrar.

Mis padres vivían con esa situación de forma constante. Hasta que un día me lo preguntaron, como quien le pregunta a su hijo si se pueden agrandar las letras del teléfono: ¿esto tiene alguna solución?

Cogí el móvil. La restricción era sencilla: una clase no se podía reservar hasta 24 horas antes.

Entonces hice lo que cualquier niño de mi generación ha hecho alguna vez en un videojuego para avanzar más rápido. Si el juego te hacía esperar ocho horas, adelantabas ocho horas el reloj del dispositivo, y funcionaba siempre que nadie se hubiera molestado en impedirlo. Pensé: ¿de verdad la aplicación casera de un gimnasio va a tener esto en cuenta? Seguro que no.

Le cambié la fecha y la hora al móvil, confiando en que la aplicación mirase el reloj del teléfono y no el de un servidor.

Bingo.

No sabéis lo que me pude reír cuando vi que se podían reservar clases incluso con semanas de antelación. Me imaginaba la cara del profesor al abrir el listado unas horas antes de tiempo y encontrarse, por casualidad, con que ya había una persona apuntada.

Es la regla del principio, vista desde otro lado. La hora del teléfono también es un dato que envía el usuario, y el usuario puede poner la que le dé la gana. Esa comprobación tenía que hacerse en el servidor, que es el único reloj que el gimnasio controla.

Lo reporté, claro que sí, y lo corrigieron en la versión 4.4.19 de la aplicación. Pero bueno, digamos que me aseguré de probarlo bien antes de hacerlo.
