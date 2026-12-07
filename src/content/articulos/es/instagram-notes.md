---
title: "Fuga de audio en Instagram Notes"
description: "El vídeo estaba en silencio. El audio, no."
cover: ../../../assets/covers/articulos/instagram-notes.jpg
coverAlt: "Un megáfono envuelto en un trapo del que se escapan ondas de cobre"
date: 2026-12-06
kicker: "Divulgación de vulnerabilidad"
tone: "#c98568"
tags: ["Vulnerability Research", "Web Security", "Meta Bug Bounty", "$1,000"]
links:
  - href: https://github.com/i12gocaj/Instagram-Notes-Audio-Leakage-via-URL-Extraction-Fixed
    label: "Ver informe"
---

Todo empezó por aburrimiento. Para que luego digan que no es bueno aburrirse de vez en cuando.

Era una de esas tardes de hacer scroll en Instagram y ver historias sin ver nada, cuando me dejé caer por Notes, la función que la aplicación había estrenado unos meses antes. La odiaba con toda mi alma. Nunca he entendido la necesidad de compartir con todo el mundo lo que piensas a todas horas, y aquello te lo ponía todavía más fácil.

Entre decenas de notas vi una que no era una nota, sino un vídeo. Un vídeo dentro de Notes, que viene a ser lo mismo que subir una historia, pero en notas. Pilláis el sinsentido, ¿verdad?

Eso sí que era reciente. Y la primera versión de una función metida dentro de otra función que también es nueva tiene muchas papeletas para traer fallos. Así que, con el aburrimiento que me atormentaba esa tarde, me puse a mirar dónde se guardaba aquel vídeo y si podía descargarlo. Simple curiosidad, sin ninguna expectativa.

Se podía. Bastaba con inspeccionar la página, copiar la dirección del vídeo y abrirla en otra pestaña. Lo descargué y pensé que ahí se acababa todo.

El vídeo llevaba de fondo una canción que su autor le había puesto desde Instagram. Pero cuando lo reproduje en mi ordenador no sonaba la canción. Sonaba el audio real de la grabación. Se oía a gente hablando al fondo.

<figure class="proof-video">
<video controls playsinline preload="metadata" poster="/video/instagram-notes.jpg" width="1600" height="1040">
<source src="/video/instagram-notes.mp4" type="video/mp4">
</video>
<figcaption>La prueba que envié a Meta: en Notes el vídeo no tiene sonido, pero al abrir su enlace directo se oye el audio original. Sube el volumen.</figcaption>
</figure>

Y saltó la alarma dentro de mi cabeza.

En Notes un vídeo se ve siempre en silencio o con la canción que hayas elegido, nunca con su sonido original. Quien lo sube cuenta con eso. Aquella gente hablaba de cosas banales, pero ¿y si hubieran estado contando un secreto? ¿Y si de fondo sonara algo íntimo? Lo que creías haber silenciado seguía ahí, al alcance de cualquiera que supiera dónde mirar.

Era un problema de privacidad, así que fui a reportarlo al programa de recompensas de Meta.

---

Aquí viene la parte curiosa, porque si no llega a ser por mi cabezonería hoy no tendría este fallo reconocido.

Me rechazaron el reporte. Tuve que reclamar hasta tres veces, con vídeos que demostraban que aquello era real, y la respuesta era siempre la misma: no conseguían reproducirlo.

En cierto modo tenían razón. Desde donde ellos probaban, el fallo no existía.

Nunca me dieron detalles, así que esto es lo que yo deduje. El audio se procesaba de forma distinta según los servidores por los que entraba el vídeo, y eso dependía del lugar desde el que lo subías. Si lo subías desde España, el sonido original se quedaba dentro del fichero. Cuando el equipo de Meta lo intentaba desde Estados Unidos, sus servidores lo limpiaban bien y no había nada que encontrar.

Les di la pista: quizá era una cuestión geográfica. Supongo que lo probaron desde otra región, porque en la siguiente respuesta ya me daban la razón. Validaron el fallo, lo corrigieron y me premiaron con 1.000 dólares.

Si algo aprendí es que un "no conseguimos reproducirlo" no siempre significa que el problema no exista. A veces solo significa que lo están mirando desde otro sitio.

El informe completo está en [mi repositorio](https://github.com/i12gocaj/Instagram-Notes-Audio-Leakage-via-URL-Extraction-Fixed), por si queréis echarle un vistazo. Y no, sigo sin entender Instagram Notes.
