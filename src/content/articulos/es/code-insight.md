---
title: La IA de VirusTotal contra los antivirus
description: Cuando Code Insight da una alarma que ningún antivirus confirma, se equivoca 57 de cada 100 veces.
cover: ../../../assets/covers/articulos/code-insight.jpg
coverAlt: "Una lupa mirando una pequeña mariposa que dentro del cristal se ve como un escorpión en cobre anaranjado"
date: 2026-12-08
kicker: Inteligencia de amenazas
tone: "#e6e0d4"
links:
  - href: /docs/code-insight-informe.pdf
    label: "Leer el informe (PDF)"
  - href: /docs/code-insight-informe-tecnico.pdf
    label: "Leer el informe técnico (PDF)"
  - href: https://github.com/i12gocaj/code-insight-study
    label: "Ver código"
tags: [Code Insight, VirusTotal, IA, malware, LLM]
---

Cuando subes un fichero a VirusTotal, unos setenta antivirus lo analizan y te dicen si es malicioso. Desde hace un tiempo hay una opinión más: Code Insight, una IA que lee el código y explica con palabras qué hace el fichero. Y a veces no está de acuerdo con nadie.

Entre diciembre de 2025 y octubre de 2026, Code Insight llamó maliciosos a 1,37 millones de ficheros que ningún antivirus detectaba. Y al revés, llamó inofensivos a 185.502 que detectaban diez antivirus o más.

Alguien se equivoca en cada uno de esos casos. La pregunta es quién.

La idea no fue mía. Me la propuso José Luis Sánchez Martínez (Joseliyo), ingeniero de seguridad en VirusTotal, en una clase del [Diploma de Experto en Ingeniería Inversa e Inteligencia Malware](https://www.nics.uma.es/Titulo-Experto-Malware), que la Universidad de Málaga imparte junto a VirusTotal.

Nos contó que en VirusTotal ya lo habían estudiado por dentro, y una parte está publicada. En noviembre de 2025 [pasaron casi 10.000 binarios de Apple por Code Insight](https://blog.virustotal.com/2025/11/reversing-at-scale-ai-powered-malware.html): destapó 30 falsos positivos de un antivirus y casi un centenar de ficheros maliciosos que ningún motor detectaba. Eso mide lo que Code Insight encuentra. Yo quería medir el otro lado: cuánto se equivoca cuando nadie le da la razón, qué patrones le hacen fallar y cómo corregirlos, con reglas o reentrenándolo, sin estropear lo que ya acierta.

## Cómo se decide quién tiene razón

No puedes revisar 1,5 millones de ficheros a mano, así que cogí una muestra: 1.500 del primer grupo y 1.280 del segundo, al azar y repartidos por tipo de fichero, para que los ejecutables de Windows no se comieran a los PDF ni a los scripts de Python. Todo con análisis estático. Ningún fichero se ejecutó.

Quedaba lo difícil: alguien tenía que decidir, fichero a fichero, si era malicioso. Lo hizo otro modelo de IA, que leía el contenido sin saber qué habían dicho Code Insight ni los antivirus.

Poner una IA a juzgar a otra IA suena a trampa, y lo es si no mides al juez. Así que antes lo puse a prueba con 1.094 ficheros cuyo veredicto ya se conocía. De los 575 legítimos no llamó malicioso a ninguno. Del malware clasificado reconoció el 74 %. Es decir, el juez no se inventa malware, pero a veces se le escapa. Con esos números corregí todos los resultados.

## Las falsas alarmas

Cuando Code Insight dice malicioso y ningún antivirus lo confirma, el fichero es inofensivo en el 57 % de los casos. Malware de verdad, en el 38 %. El resto queda en zona gris: adware, herramientas, cosas que depende de a quién preguntes.

![Falsas alarmas por tipo de fichero](../../../assets/articulos/code-insight/tipos.png)

El 72 % de esas falsas alarmas son binarios de Linux y Android. Y casi todas tienen el mismo nombre: `libaot`. Son librerías de .NET compiladas que llevan dentro muchísimas apps de Android. Son legítimas, aparecen por cientos de miles y Code Insight las toma por malware. Una sola familia de ficheros explica el 60 % de todos sus errores en esta zona.

Los otros fallos son más curiosos. En el 14 % de los casos, la propia explicación de Code Insight describe un fichero inofensivo y aun así el veredicto dice malicioso. VirusTotal ya citaba un caso así en su estudio de binarios de Apple, una descripción técnica correcta con un veredicto equivocado. No es un caso suelto. En un 12 %, la explicación habla de cosas que no están en el fichero.

## El otro lado

En el sentido contrario, cuando Code Insight dice inofensivo y diez antivirus o más dicen malicioso, todo depende de cuántos sean. Con 10 a 19 motores, los antivirus aciertan solo en el 15 % de los casos. Con 40 o más, en el 68 %.

![Quién acierta, según cuántos antivirus lo detectan](../../../assets/articulos/code-insight/motores.png)

Y aquí el error es de otro tipo. Cuando Code Insight no ve el malware, su explicación casi nunca menciona nada sospechoso. No lo vio, sin más. La carga iba cifrada, estaba en una parte del fichero que no leyó o dentro de un binario que no llegó a entender.

## Dos arreglos que no cuestan nada

Lo que más me gustó del estudio es que los errores más gordos tienen arreglos baratos.

El primero es reconocer las librerías `libaot`. Con eso desaparece el 60 % de las falsas alarmas, sin perder ni un acierto. El segundo es aún más simple: si la propia explicación de Code Insight dice que el fichero es inofensivo, no marcarlo como malicioso. Juntos, su acierto en las alarmas que ningún antivirus confirma pasa del 38 % al 66 %.

![Acierto de Code Insight con los dos arreglos](../../../assets/articulos/code-insight/arreglos.png)

Como las reglas las saqué de las mismas muestras con las que luego las medí, las probé otra vez con ficheros nuevos que no había visto. Aguantaron: la de `libaot` acertó 30 de 30 y la de la explicación, 62 de 64. Hay otras dos más pequeñas para el sentido contrario, una para PDF casi vacíos con un enlace y otra para binarios de Linux que Code Insight lee con la arquitectura equivocada. Aciertan casi siempre, pero recuperan pocos casos.

## Dónde cojea el juez

Hay una parte en la que no me fío del todo de mis propios números, y prefiero decirlo.

Con los programas de Windows, el juez reconocía solo el 53 % del malware conocido. Le di más herramientas, un análisis de capacidades con capa y las cargas que el fichero lleva escondidas, y subió al 59 %, sin dejar de acertar con los legítimos. Pero sigue siendo poco. Revisé uno a uno los que fallaba y casi ninguno era malware evidente: eran trampas para videojuegos, envoltorios que esconden el código de verdad dentro y fragmentos rotos de otros ficheros. Cosas que, leyendo solo el código, cuesta llamar malware.

Por eso, en el sentido contrario no doy una cifra cerrada sino un rango: los antivirus llevan razón entre el 39 % y el 67 % de las veces. El 71 % de esos ficheros son programas de Windows, justo donde el juez ve menos.

## Lo que me llevo

La conclusión no es que la IA de VirusTotal sea mala. Es que su desacuerdo con los antivirus no significa lo mismo en los dos sentidos. Cuando ve algo que nadie más ve, más de la mitad de las veces no hay nada. Cuando no ve lo que ven muchos, suele ser porque no llegó a mirar donde estaba.

He escrito dos informes. Uno corto y visual, para cualquiera. Y otro técnico, con las consultas exactas, el muestreo, cómo se midió al juez y la lista de los fallos, pensado para que el equipo de VirusTotal pueda revisar el método y no solo creerse el resultado. Los dos están enlazados arriba, junto con el código y los datos de cada muestra.

Gracias a José Luis por la propuesta, y a VirusTotal por el acceso a los datos que lo han hecho posible.
