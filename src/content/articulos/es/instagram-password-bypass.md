---
title: "Bypass de contraseña en Instagram"
description: "Instagram pedía la contraseña actual antes de cambiarla. Por pura cortesía."
cover: ../../../assets/covers/articulos/instagram-password-bypass.jpg
coverAlt: "Una puerta cerrada con candado junto a un agujero abierto en la pared"
date: 2026-12-06
kicker: "Investigación de vulnerabilidades"
tone: "#a8979c"
tags: ["Vulnerability Research", "Account Takeover", "Meta Bug Bounty"]
links:
  - href: https://github.com/i12gocaj/instagram-password-bypass
    label: "Ver informe"
---

Esta historia empieza en un hospital de Rumanía.

Durante mi Erasmus en Iași me ingresaron por una faringitis. Eso da para otra historia aparte, porque ahí también hay tela que contar, pero os podéis hacer una idea: hospital público, planta de infecciosos y una habitación compartida con ocho personas más, todas ancianas y con pinta delicada. Lo bien que se lo pasa uno.

Total, que estaba aburrido. Y cuando me aburro hago cosas raras, como ponerme a cambiar las contraseñas de todos mis servicios. A Instagram le llegó su turno.

Cambiar bien una contraseña tiene su pequeño ritual. Primero te piden la actual y después la nueva dos veces, por si te equivocas al escribirla. Lo de pedir la actual parece redundante, porque ya has iniciado sesión, pero tiene todo el sentido: si alguien coge tu móvil desbloqueado, no debería poder dejarte fuera de tu cuenta sin saber la contraseña que tenías.

Pues yo escribí mal la contraseña actual. Y lo sabía. Aun así le di a siguiente.

Instagram aceptó el cambio sin ningún problema.

Lo comprobé. Cerré sesión, probé con la contraseña nueva y entré. Hice mil pruebas y todas llegaban al mismo sitio: Instagram no estaba comprobando la contraseña actual. El fallo era tan grande que podías escribir una simple "a", cuando es imposible que una contraseña mida un solo carácter.

<figure class="proof-video is-portrait">
<video controls playsinline preload="metadata" poster="/video/instagram-password-bypass.jpg" width="590" height="1280">
<source src="/video/instagram-password-bypass.mp4" type="video/mp4">
</video>
<figcaption>La prueba que envié a Meta: como contraseña actual, una sola «a». Instagram acepta el cambio igualmente.</figcaption>
</figure>

Un fallo tontísimo, de los que no piden herramientas ni conocimientos, solo equivocarse. Y justo por eso era grave: cualquiera con tu sesión abierta un minuto podía quedarse con tu cuenta.

---

Lo reporté a Meta y me lo rechazaron. Me dijeron que confiaban en sus sistemas de recuperación de cuentas y bla, bla, bla. Volví a reclamar y me lo volvieron a rechazar. Se lo demostré con vídeos. Nada.

Semanas después, el truco dejó de funcionar. Lo habían corregido sin decir una palabra.

Supongo que les salía más caro darme la razón que arreglarlo en silencio. O que daba cierta vergüenza reconocer que se les había colado algo así. No lo sé, porque nunca me lo dijeron.

El vídeo de arriba es la prueba que les mandé, y el informe con sus respuestas está en [mi repositorio](https://github.com/i12gocaj/instagram-password-bypass). Lo dejo todo a la vista para que podáis ver que esto pasó de verdad aunque cueste creerlo. A mí también me costó, y eso que lo tenía delante.

Un mes más tarde, otra tarde de aburrimiento me llevó a las [Notas de Instagram](/articulos/instagram-notes/). Pero esa es otra historia.
