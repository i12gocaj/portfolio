---
title: "Inside EternalBlue"
description: "WannaCry did not improvise a thing: it carried the heist recorded in 189 steps and a stopwatch."
cover: ../../../assets/covers/articulos/eternalblue-wannacry.jpg
coverAlt: "Two wooden card-catalog drawers side by side: paper slips from the first overflow into the padlocked second drawer"
date: 2026-12-17
kicker: "Reverse engineering"
tone: "#95a8b4"
tags: ["Malware Analysis", "Reverse Engineering", "EternalBlue", "WannaCry", "IDA Pro"]
links:
  - href: /docs/eternalblue-wannacry-informe.pdf
    label: "Read the technical report (PDF, Spanish)"
---

Almost everyone remembers the red ransom screen WannaCry splashed across hospitals and offices in May 2017. What actually made it unstoppable was not the file encryption. It was what came before: jumping from one computer to the next on its own, without anyone opening an email or clicking a link.

During the Expert Diploma in Reverse Engineering and Malware Intelligence, I opened a real sample of WannaCry (`mssecsvc.exe`) inside an isolated virtual machine with no path to the Internet. First I took it apart statically to see what was inside; then, after two surgical patches to make sure it could never encrypt a file, I let it run against a decoy server to watch the attack go out live.

What sits inside reads less like a virus and more like the blueprint for a vault heist.

## First, two knocks on the door

Before spending effort, WannaCry asks questions. Not to a human, but to Windows itself, over the port used for sharing files on a network.

The first question is a neat trap. It connects with no username or password and asks Windows to do something nonsensical: read from a pipe that does not exist. A patched Windows replies with a standard error. One missing the MS17-010 patch answers with a specific error code that gives it away on the spot.

If the machine is unpatched, it asks a second question before forcing anything: it sends an ordinary message tagged with the hex number `41`. If another copy of WannaCry has already been there and left behind its backdoor (DoublePulsar), Windows replies `51`. In that case the worm does not even bother running the exploit: it walks straight in.

## A heist recorded on tape

If there is no backdoor yet, it has to build one. And that is the first surprise when you read the binary: WannaCry does not compute the exploit on the fly. It carries it pre-recorded.

Inside the executable sits a huge function that assembles a fixed choreography of **189 steps** across **21 simultaneous connections** to the victim. Connect, send this chunk, wait, open another socket, close. It even replays the exact pauses of the original exploit using a high-precision timer. Not for drama: if it moves too fast, the victim's memory does not line up in the order the trick requires.

That pre-recorded design leaves behind a funny irony. Because the packets are stored as static templates inside the worm while a few session values change on each victim, the templates contain literal placeholder strings like `__USERID__PLACEHOLDER__`, swapped out right before transmission. A shortcut so loud it ended up becoming one of the most widely used signatures to detect WannaCry.

## Three small mistakes chained together

To break into the core of Windows without credentials, EternalBlue does not rely on one giant hole. It chains together three small oversights in the same Windows component, the one handling shared files.

The first is a counter-window problem. The attack needs to send a list larger than 65,535 bytes, through a message type that refuses anything above that size. EternalBlue slips past by starting with a larger message format to declare the real size (66,512 bytes) and sending the rest in 16 chunks of the smaller format. Windows checks the type of the last chunk, treats the whole thing as the smaller format, and keeps the oversized length announced by the first.

The second is the centerpiece bug: a number that grows when it is supposed to shrink. Windows cleans up the list and tries to write back a slightly smaller size into a four-byte field, but accidentally overwrites only the lower two bytes and leaves the upper two untouched. Picture a five-digit scoreboard showing `10000`: you try to lower it to `9950`, change only the last four digits, and end up with `19950`. Almost double. Windows allocates room for 606 entries and copies all 607. The last one spills right out of its drawer and onto the block next door, deep inside kernel memory.

The third trick is deciding what sits next door. Spilling past a boundary does nothing if empty air is waiting on the other side. So right before sending the final chunk of the list, the other twenty connections act as stagehands: they fill kernel memory with their own blocks and carve out a free slot of the exact right size using a third parsing bug. When Windows allocates space for the list, it reuses that freshly freed slot, with the target block sitting right beside it. When the final chunk arrives, the overflow overwrites two key pointers and gets the Windows kernel itself to run the attacker's code. Because landing in the right slot is not 100% guaranteed, WannaCry tries up to five times.

## A backdoor that changes its disguise

When the shot lands, **DoublePulsar** stays resident inside the Windows kernel. It listens for ordinary network messages and reads its commands from an unlikely place: it adds up the four bytes of the packet's timeout field, and the last byte tells it what to do (ping back, run a payload, or uninstall itself).

The rest of WannaCry rides through that door, encrypted with a simple key that DoublePulsar picks when it installs on each machine. That means the exact same malware travels with completely different bytes from one victim to the next. Once inside, the backdoor loads a small launcher into `lsass.exe`, a legitimate Windows process, drops a copy of the worm to disk, and the cycle starts over.

## Watching it fire without breaking anything

Reading assembly tells you what should happen, but seeing it cross the wire is something else. To capture the real attack safely without ever running the original sample, I built two patched copies inside the isolated virtual machine.

In the first, I disabled the famous kill-switch with two bytes and removed the call that drops the ransomware with five more. It could not encrypt a single file, yet it went hunting immediately: 450 local network probes and 29 threads reaching out to random addresses.

In the second, I pointed it at a small decoy server written to pretend to be an unpatched Windows machine by returning the exact error code from the first check. There was no vulnerable system on the other end, yet WannaCry took the bait and fired the entire EternalBlue sequence straight into Wireshark: all 21 connections, the 16 chunks of the list, the memory grooming, and the final trigger.

---

What stayed with me after finishing the analysis is that EternalBlue had nothing of magic or brute force about it. Just three quiet oversights, each manageable on its own, fitted together with a watchmaker's patience until they swung the heart of the system wide open.

For anyone who wants the technical detail, the full PDF report is linked above with IDA addresses, memory layouts, the exact patches, and the packet-by-packet breakdown of the captures.
