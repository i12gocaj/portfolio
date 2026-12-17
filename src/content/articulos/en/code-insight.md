---
title: VirusTotal's AI against the antivirus engines
description: When Code Insight raises an alarm that no antivirus confirms, it's wrong 57 times out of 100.
cover: ../../../assets/covers/articulos/code-insight.jpg
coverAlt: "A magnifying glass inspecting a small butterfly that looks like a copper-orange scorpion inside the lens"
date: 2026-12-08
kicker: Threat intelligence
tone: "#e6e0d4"
links:
  - href: /docs/code-insight-informe.pdf
    label: "Read the report (PDF, Spanish)"
  - href: /docs/code-insight-informe-tecnico.pdf
    label: "Read the technical report (PDF, Spanish)"
  - href: https://github.com/i12gocaj/code-insight-study
    label: "View code"
tags: [Code Insight, VirusTotal, AI, malware, LLM]
---

When you upload a file to VirusTotal, some seventy antivirus engines scan it and tell you whether it's malicious. For a while now there's been one more opinion: Code Insight, an AI that reads the code and explains in plain words what the file does. And sometimes it disagrees with everyone.

Between December 2025 and October 2026, Code Insight called 1.37 million files malicious that no antivirus detected. The other way round, it called 185,502 files harmless that ten or more antivirus engines detected.

In every one of those cases, someone is wrong. The question is who.

The idea wasn't mine. José Luis Sánchez Martínez (Joseliyo), a security engineer at VirusTotal, suggested it in a class of the [expert diploma in reverse engineering and malware intelligence](https://www.nics.uma.es/Titulo-Experto-Malware) that the University of Málaga runs together with VirusTotal.

He told us VirusTotal had already studied this internally, and part of it is public. In November 2025 they [ran almost 10,000 Apple binaries through Code Insight](https://blog.virustotal.com/2025/11/reversing-at-scale-ai-powered-malware.html): it uncovered 30 false positives from one antivirus engine and nearly a hundred malicious files no engine detected. That measures what Code Insight finds. I wanted to measure the other side: how often it's wrong when nobody agrees with it, which patterns make it fail, and how to fix them, with rules or fine-tuning, without breaking what it already gets right.

## How to decide who's right

You can't review 1.5 million files by hand, so I took a sample: 1,500 from the first group and 1,280 from the second, picked at random and spread across file types, so that Windows executables wouldn't drown out PDFs or Python scripts. All static analysis. Not a single file was executed.

Then came the hard part: someone had to decide, file by file, whether it was malicious. Another AI model did it, reading the content without knowing what Code Insight or the antivirus engines had said.

Having one AI judge another sounds like cheating, and it is if you don't measure the judge. So first I tested it on 1,094 files whose verdict was already known. Of the 575 legitimate ones, it called none malicious. Of the classified malware, it recognised 74%. In other words, the judge doesn't make up malware, but some of it slips past. I corrected every result with those numbers.

## The false alarms

When Code Insight says malicious and no antivirus confirms it, the file is harmless 57% of the time. Real malware, 38%. The rest sits in a grey zone: adware, tools, things that depend on who you ask.

![False alarms by file type](../../../assets/articulos/code-insight/tipos.png)

72% of those false alarms are Linux and Android binaries. And almost all of them share a name: `libaot`. They're compiled .NET libraries bundled inside a huge number of Android apps. They're legitimate, they show up by the hundreds of thousands, and Code Insight takes them for malware. A single family of files explains 60% of all its mistakes in this zone.

The other mistakes are more curious. In 14% of cases, Code Insight's own explanation describes a harmless file and the verdict still says malicious. VirusTotal had already mentioned one such case in its Apple binaries study, an accurate technical description with the wrong verdict. It isn't a one-off. In 12%, the explanation talks about things that aren't in the file.

## The other side

The other way round, when Code Insight says harmless and ten or more engines say malicious, everything depends on how many they are. With 10 to 19 engines, the antivirus is right only 15% of the time. With 40 or more, 68%.

![Who's right, by how many antivirus engines detect it](../../../assets/articulos/code-insight/motores.png)

And here the mistake is of a different kind. When Code Insight misses the malware, its explanation almost never mentions anything suspicious. It simply didn't see it. The payload was encrypted, sat in a part of the file it didn't read, or was inside a binary it never managed to understand.

## Two fixes that cost nothing

What I liked most about the study is that the biggest mistakes have cheap fixes.

The first is to recognise the `libaot` libraries. That alone removes 60% of the false alarms without losing a single correct call. The second is even simpler: if Code Insight's own explanation says the file is harmless, don't flag it as malicious. Together, its accuracy on alarms no antivirus confirms goes from 38% to 66%.

![Code Insight accuracy with the two fixes](../../../assets/articulos/code-insight/arreglos.png)

Since I drew the rules from the same samples I then measured them on, I tested them again on new files I hadn't seen. They held up: the `libaot` rule got 30 out of 30 and the explanation rule, 62 out of 64. There are two smaller ones for the other direction, one for near-empty PDFs with a link and another for Linux binaries that Code Insight reads with the wrong architecture. They're almost always right, but they recover few cases.

## Where the judge limps

There's one part where I don't fully trust my own numbers, and I'd rather say so.

With Windows programs, the judge recognised only 53% of known malware. I gave it more tools, a capability analysis with capa and the payloads the file carries hidden inside, and it rose to 59% while still getting every legitimate file right. But it's still low. I went through the misses one by one and almost none were obvious malware: game cheats, wrappers that hide the real code inside, and broken fragments of other files. Things that are hard to call malware from the code alone.

That's why, for the other direction, I don't give a single figure but a range: the antivirus engines are right between 39% and 67% of the time. 71% of those files are Windows programs, exactly where the judge sees least.

## What I take away

The conclusion isn't that VirusTotal's AI is bad. It's that its disagreement with the antivirus engines doesn't mean the same thing in both directions. When it sees something nobody else sees, more than half the time there's nothing there. When it misses what many see, it's usually because it never looked where it was.

I wrote two reports. A short visual one, for anyone. And a technical one, with the exact queries, the sampling, how the judge was measured and the list of failures, meant for the VirusTotal team to review the method rather than just take the result on trust. Both are linked above, along with the code and the per-sample data.

Thanks to José Luis for the idea, and to VirusTotal for the data access that made it possible.
