---
title: Me usaron para calentar un dominio
description: Un correo vacío se coló en mi bandeja de entrada. Lo que llevaba dentro se llama hash busting.
cover: ../../../assets/covers/articulos/hash-busting.jpg
coverAlt: Una columna de sobres idénticos, cada uno con un sello distinto, que proyectan una sola sombra
date: 2026-12-07
kicker: Inteligencia de amenazas
tone: "#f8daac"
links:
  - href: https://github.com/i12gocaj/hash-busting-study/blob/main/informe/informe.pdf
    label: "Leer el informe (PDF)"
  - href: https://github.com/i12gocaj/hash-busting-study
    label: "Ver código"
tags: [hash busting, ssdeep, TLSH, VirusTotal, correo]
---

El 5 de diciembre me llegó un correo que no quería nada de mí. Y eso fue justo lo que me hizo desconfiar.

Estamos acostumbrados a que el spam pida cosas. Que pinches aquí, que recuperes tu cuenta, que confirmes un pago que nunca hiciste. Este no. El asunto era una frase sin sentido y el cuerpo, un mensaje personal de Yahoo de hace años, de un desconocido a otro, preguntando si seguía en pie un plan. Ni un enlace, ni un teléfono, ni una sola petición.

Lo único que traía era un adjunto. 119 bytes, con un nombre que parecía tecleado con el codo: `AT99999999999OOOOOOO1.bin`. Con oes, no con ceros. Lo abrí con cuidado y dentro había unos cuantos caracteres rotos y, debajo, el pie de una empresa que no existe: un apartado de correos, una dirección de Texas, un número de siete cifras y un código aleatorio.

Y lo más raro de todo: no estaba en spam. Estaba en mi bandeja de entrada, como uno más. Había pasado SPF, DKIM y DMARC, salía de los servidores de Google con un dominio registrado el día anterior y Microsoft le había puesto el sello de «esto no es spam».

Un correo que no pide nada, que no engaña a nadie y que aun así se cuela. Alguien se había tomado muchas molestias para mandar algo que no servía para nada. Y cuando alguien se toma tantas molestias, sirve para algo.

---

Por deformación profesional, mi primera sospecha tenía nombre: hash busting.

Es un truco viejo del spam. Cuando una campaña manda miles de copias del mismo mensaje, la forma más barata de reconocerlas es su hash, una especie de huella del fichero. Si dos correos tienen la misma huella, son el mismo correo, y si ya bloqueaste uno, bloqueas todos. El truco consiste en meter en cada copia un trocito de basura distinta. Basta un carácter para que la huella cambie por completo, y así ninguna copia se parece a otra. Aquel código aleatorio del adjunto tenía toda la pinta.

Hasta aquí, nada nuevo. Lo que de verdad me picaba era otra cosa. Hace tiempo que los analistas no nos fiamos solo de los hashes exactos. Usamos hashes de similitud, como ssdeep y TLSH, que están hechos precisamente para decir «estos dos ficheros son casi iguales» aunque no sean idénticos. VirusTotal los calcula para cada muestra que recibe.

Entonces, ¿de verdad funcionaba el truco? ¿O alguien seguía usando en 2026 una técnica que ya no engaña a nadie?

Me propuse medirlo. Con un agente de IA haciendo el trabajo pesado y una regla que no se negociaba: cada afirmación tenía que poder comprobarse, y lo que fuera una suposición se quedaría marcado como suposición.

## El error que delató al kit

Lo primero era entender el adjunto. Esos caracteres rotos del principio parecían ruido, pero no lo eran. Eran la palabra `plainmessage`, el nombre de una variable de plantilla. El programa que enviaba los correos, el kit, la había decodificado como si fuera base64, la había leído con la codificación equivocada y la había escrito con otra. En resumen: el kit se había equivocado al rellenar su propia plantilla, y el error dejaba siempre los mismos 15 bytes al principio del fichero.

Un fallo constante en el código de un atacante es lo mejor que te puede pasar. Es como si un ladrón firmara todas sus notas con la misma falta de ortografía.

Busqué esos 15 bytes en todo el contenido que indexa Google Threat Intelligence y aparecieron 31 adjuntos más del mismo kit, subidos entre agosto y diciembre de 2026, con nombres del mismo estilo y ni una sola detección. Si los hubiera buscado por hash, habría encontrado uno: el mío. Entre todos llevaban 31 identificadores aleatorios y ninguno se repetía. El hash buster existía, y llevaba circulando al menos desde agosto.

Correos completos del kit, en cambio, solo apareció uno. Y ni siquiera era de mi campaña: venía de otro remitente y se había enviado por otra vía.

Ahí la investigación cambió de rumbo. Que esta campaña hacía hash busting ya estaba claro. Lo que no podía saber, con un solo correo, era si el truco le servía de algo. Así que dejé de mirar mi caso y me hice la pregunta de fondo: ¿cuánto aguantan ssdeep y TLSH, los hashes que usamos precisamente para reconocer copias parecidas, frente a este truco?

Para responderla ya no necesitaba la campaña. Necesitaba un laboratorio.

## Romper los hashes a propósito

Monté miles de correos falsos con la misma estructura que el mío y les fui metiendo basura de todas las formas que se me ocurrieron: identificadores aleatorios repartidos por el texto, palabras cambiadas, caracteres invisibles, letras al azar y texto oculto con CSS. Después medí en qué momento ssdeep y TLSH dejaban de reconocerlos como el mismo correo.

Para el kit, la respuesta fue rotunda. Cincuenta correos con su patrón dan cincuenta hashes exactos distintos y un solo grupo por similitud. Es decir, el truco no le sirve de nada frente a quien compare por parecido. Y hay más: la huella exacta del correo completo ya era distinta en cada envío por las propias cabeceras que añaden los servidores por el camino. El código aleatorio no aportaba nada que no estuviera ya. Su único efecto real es que no puedas bloquear el adjunto por su hash.

Por el camino salió cómo se rompe cada algoritmo. ssdeep cae con unas pocas decenas de cambios pequeños repartidos por el texto, ocupe el correo 1 KB o 64 KB. TLSH aguanta muchísimo más: hay que tocar entre el 5 % y el 26 % del texto, o cambiar la mitad de las palabras. Esto no lo he descubierto yo y conviene decirlo: los propios autores de TLSH lo publicaron en 2013 y 2014. Lo que aportan mis cifras es una confirmación independiente, con un atacante que mete ruido a ciegas, como hace un kit de verdad, y aplicada al correo.

Y un detalle que no había visto documentado en ningún sitio. Casi todos los correos llevan el texto dos veces, una en texto plano y otra en HTML. El mismo ruido hace mucho más daño si comparas el correo completo que si comparas una sola de las dos partes. Con 16 identificadores metidos en un cuerpo de 4 KB, cincuenta correos idénticos se rompen en 42 grupos si comparas el fichero entero, y solo en 6 si comparas una parte.

## El resultado que era mentira

Hubo un momento en el que los números quedaban demasiado bonitos.

TLSH no se inmutaba ni cambiando la mitad de las palabras. Ya me veía escribiendo el titular. Pero cuando algo sale tan bien, lo primero que hay que hacer es intentar romperlo. Así que hice la prueba que faltaba: comparar textos que no tienen nada que ver entre sí. Si TLSH es tan bueno reconociendo parecidos, tendría que decir que no se parecen en nada.

Dijo que sí se parecían.

Mi texto de laboratorio, generado a partir de un diccionario, era tan uniforme que todo se parecía a todo. El resultado estrella era un espejismo del propio experimento. Tiré esa parte y la rehíce con prosa de verdad: veinte libros de dominio público.

Y lo que salió fue más interesante que lo que había tapado. Con el umbral que se suele usar para decir que dos ficheros se parecen, TLSH ≤ 100, se dan por parecidos el 18 % de los textos en inglés sin ninguna relación cuando miden 4 KB. Cuando miden 16 KB, el 61 %. ssdeep, en cambio, no juntó ni una sola pareja.

![Uniones falsas entre textos sin relación según el umbral y el tamaño](../../../assets/articulos/hash-busting/tlsh-uniones-falsas.png)

Dicho de otra forma: quien esté agrupando correos con TLSH ≤ 100 está mezclando campañas distintas sin saberlo. El umbral tiene que bajar a medida que crece el texto, hasta unos 75 a 4 KB y unos 50 a 16 KB, para no equivocarse más de una vez de cada cien.

Si no llego a desconfiar de mi propio resultado, habría publicado justo lo contrario.

## Tres trampas en VirusTotal

Buscando una campaña con la que comparar, revisé los 2.378 correos enviados por la API de Gmail que había en Google Threat Intelligence y descargué los 300 más recientes. No encontré la campaña. Encontré tres trampas en las que es muy fácil caer.

La primera: el hash de similitud que VirusTotal calcula de un correo agrupa, sobre todo, por cómo se reportó. Muchos llegan envueltos en el botón de «reportar phishing» o como fichero de Outlook, y lo que se parece es el envoltorio, no el mensaje.

La segunda: comparar el HTML tal cual junta correos por el programa con el que se escribieron, no por lo que dicen. Me salió un grupo de 35 correos cuyo único punto en común era el marcado.

La tercera: el número de proyecto que deja la API de Gmail identifica la aplicación que envía, no la campaña. En el proyecto más grande, 27 correos tenían 25 textos distintos.

## Cómo quitarle la gracia al truco

Esta es la parte que más me gusta. Si el ruido es invisible para quien lee el correo, también se puede quitar antes de calcular el hash. Basta con quedarse con una sola parte del correo, normalizar los caracteres, borrar los identificadores aleatorios e ignorar lo que esté oculto con CSS. Cada una de esas limpiezas deshace su truco por completo y, con ssdeep, sin juntar ni un solo correo de más.

![Grupos en 50 correos de la misma plantilla, según el truco y la forma de calcular el hash](../../../assets/articulos/hash-busting/defensa-4k.png)

Contra los cambios que sí se ven, ssdeep no tiene arreglo, y ahí manda TLSH con el umbral bien ajustado. La receta cabe en una línea: TLSH sobre el texto visible y limpio, con un umbral que dependa del tamaño.

## Entonces, ¿para qué era el correo?

Queda la pregunta con la que empezó todo. No la puedo demostrar, así que la cuento como lo que es, una hipótesis.

Todo en ese correo era relleno con una sola misión: parecer normal y no repetirse nunca. No estaba hecho para engañarme a mí, sino a los filtros. Lo más probable es que fuera parte del calentamiento de un remitente recién creado. Se mandan correos inocentes durante unos días para que Google y Microsoft le cojan confianza al dominio, y cuando ya se la han cogido, se envía lo que de verdad interesa. De paso, sirve para comprobar qué filtros se pasan y qué direcciones siguen vivas.

La mía, por lo visto, lo está. Así que si dentro de unas semanas me llega un correo de ese dominio pidiéndome que inicie sesión en algún sitio, ya sé de dónde viene.

Cada copia era única, y todas eran el mismo correo. El truco engaña a quien compara huellas exactas, pero no a quien se fija en el parecido.

---

### Ficha técnica

Estudio reproducible de la resistencia del hash busting frente a ssdeep y TLSH, a partir de un kit de envío real visto en diciembre de 2026. Combina datos de Google Threat Intelligence (19 búsquedas de contenido, 4 por hash difuso y 333 descargas, sin subir ninguna muestra) con un laboratorio de 9.240 pares y 396 poblaciones de variantes sobre prosa real de Project Gutenberg, y 144 poblaciones de 50 correos medidas en seis representaciones para la parte de defensa. El umbral de TLSH se calibra por tamaño al 1 % de uniones falsas entre textos sin relación. ppdeep y py-tlsh se validaron contra los valores de GTI en 34 ficheros, y cada afirmación queda marcada como demostrada, inferida o hipótesis.

Indicadores del kit: los 15 bytes `C2A656C2A2C5BE67C2ACC2B1C2A81E` al inicio del adjunto (en VTGrep, `content:{C2A656C2A2C5BE67C2ACC2B1C2A81E}`) y las cabeceras `X-Ourepureva` y `X-Affinity-ld` (con ele minúscula, no con i mayúscula). Contraste con Oliver, Cheng y Chen (2013), Oliver, Forman y Cheng (2014) y Baier y Breitinger (2011). Ningún dato de víctimas sale de los datos en bruto: los resultados publicados solo contienen agregados y seudónimos HMAC.
