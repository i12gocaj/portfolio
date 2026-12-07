---
updated: 2026-12-04
---

Todo empezó con un vídeo que no cargaba.

Una tarde cualquiera intenté ver algo y se quedaba pensando. Otra tarde era una partida, que iba a trompicones. Durante un tiempo lo achaqué a la compañía, hasta que di con lo que tenían en común todas esas tardes: en casa alguien se había puesto una serie. O dos. Y entre todos se comían el ancho de banda justo cuando yo lo necesitaba, ya fuera para una reunión importante o para alguna que otra partida competitiva.

Harto de la situación, pensé que no podía ser ingeniero informático, especializado en ciberseguridad, y quedarme mirando la ruedita de carga sin intentar ponerle remedio.

Había hecho algún que otro curso online de auditoría wifi y de redes, y me sonaba una técnica que servía justo para eso: el ARP spoofing. Me sabía la teoría, pero nunca lo había hecho en la práctica. Y como buen curioso de la ciberseguridad, me gusta poner a prueba todo lo que aprendo. Quería saber si seguía funcionando y entender qué pasa por detrás.

Se cuenta rápido. Dentro de una red local, cada dispositivo pregunta en voz alta quién es el router y se cree la respuesta sin comprobar nada. Si tu ordenador empieza a contestar que el router es él, los demás le creen. A partir de ahí, todo lo que envían pasa primero por ti antes de seguir su camino.

Unas cuantas pruebas después, mi Mac estaba en medio de la conexión de cada dispositivo de casa. Y quien está en medio decide: puede dejar pasar el tráfico, dejarlo pasar despacio o no dejarlo pasar.

Así nació Netnet.

---

La primera versión hacía lo justo para lo que la había pensado. **Echar** corta el acceso de un dispositivo. **Limitar** le pone un techo de velocidad, que viene de maravilla cuando una descarga acapara la conexión. Y **Prioridad**, la que de verdad tenía en mente, frena a todos los demás para dejarle margen a uno. Al mío, claro.

Antes de culpar a nadie conviene tener pruebas, así que también puede **medir** cuánto consume cada dispositivo y ordenarlos de más a menos. Se acabó el "yo no he sido".

Para controlar algo primero hay que saber qué hay, así que Netnet reúne en un inventario todo lo que está conectado: fabricante, modelo, servicios y los puertos que conviene revisar. Tiene un modo **Detective** que recoge las pistas que deja cada servicio, y un **radar ARP** que avisa si cambia la dirección del router. Tiene su gracia: la misma herramienta que hace ARP spoofing te avisa si alguien te lo está haciendo a ti.

Una vez conseguido lo que quería, me vine arriba.

Hice un **laboratorio** para probar cómo responde un dispositivo cuando la red empieza a fallar. Cada perfil tiene su nombre: *Viaje a 1998* deja la conexión a 56 Kbps, como un módem de la época. *Lag de jefe final* añade un cuarto de segundo de retardo, justo lo necesario para que pierdas la partida. *Wi-Fi de cartón* pierde paquetes por el camino, *Pausa dramática* corta la conexión unos segundos y *Caos programado* va alternando todo lo anterior. Hay una broma más: redirigir las páginas que alguien visita o cambiarle las imágenes. Solo funciona con webs sin cifrar, que hoy, por suerte, son casi ninguna. Y eso también enseña algo.

Y una zona de **dominios**, donde se ve con qué sitios habla cada dispositivo de casa y desde cuándo. Ver esa lista de tu propia red impresiona más de lo que debería. Porque es justo lo que puede ver cualquiera que se ponga en medio en una wifi pública.

---

Lo curioso es que nunca lo he usado para lo que lo hice.

Creo que fue precisamente eso. Saber que tenía el control sobre los dispositivos de mi casa hizo que dejara de sentir la necesidad de usarlo.

Pero me llevo mucho. Un laboratorio divertidísimo de construir. Entender de verdad cómo funciona el hacking de redes wifi, y no solo de oídas. Unas cuantas risas, con permiso de quien estuviera al otro lado. Y la tranquilidad de tener a mano una herramienta potente por si algún día hace falta. Nunca se sabe de qué situación te va a salvar.

La herramienta está publicada en [mi repositorio](https://github.com/i12gocaj/netnet), por si queréis probarla. Eso sí, en vuestra propia red o en entornos controlados donde tengáis permiso. Fueron justo pruebas de concepto como esta las que, en su día, me hicieron apasionarme por la ciberseguridad como lo estoy ahora.

Porque tener los conocimientos para saber qué herramienta necesitas en cada situación es lo más parecido a un superpoder que conozco.
