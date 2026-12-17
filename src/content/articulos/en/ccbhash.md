---
title: "CCBHash collision study"
description: "\"Anyone who wants to can have a go,\" the professor said. I had a go."
cover: ../../../assets/covers/articulos/ccbhash.jpg
coverAlt: "Two different keys casting the same shadow"
date: 2026-12-16
kicker: "Malware research"
tone: "#d9b48f"
tags: ["Malware Analysis", "Fuzzy Hashing", "Reverse Engineering", "radare2"]
links:
  - href: https://github.com/i12gocaj/ccbhash-collision-study
    label: "View code"
  - href: /docs/ccbhash-estudio.pdf
    label: "Read the study (PDF, Spanish)"
  - href: /docs/ccbhash-sintesis.pdf
    label: "Read the 2-page summary (PDF, Spanish)"
  - href: https://doi.org/10.5281/zenodo.24406636
    label: "DOI"
---

This story begins on an ordinary day in a static analysis class with Professor José Antonio Onieva, on the Expert Diploma in Reverse Engineering and Malware Intelligence.

He was explaining the kinds of hashes that exist. Among them are some designed to identify malware families: they return the same hash when two samples behave, in essence, the same way. Or at least they try to.

One called CCBHash appeared on the slides. He told us it had been developed at VirusTotal in collaboration with the University of Málaga, and that it still needed its collision tests before it could start being circulated and promoted. And then, half joking, he dropped it: he didn't have the time, but anyone who wanted to could give them a go.

The way he said it caught my attention. Running collision tests on a hash is not exactly trivial, and he said it as casually as could be, as if anyone in the field could have it sorted in a few afternoons.

But what really made me think was the part about time. I don't believe AI crossed his mind at any point. I kept wondering: why not put an agent to work on it in the background and review it when it finishes?

Since I'm convinced that with AI we can do almost anything, I couldn't turn down the invitation. I gave it a few afternoons, as a challenge, and because I liked the idea of doing some research.

I put the best models to work, but on one condition: a very strict methodology, both statistical and mathematical, so that the results wouldn't depend on what the AI believed but on what the mathematics proved. Every claim had to be checkable. That, I thought, left no room for us to get it wrong.

What came out fits in one sentence: an equal signature does not imply equal behaviour. The study separates the three reasons why CCBHash gives the same signature to different functions, and backs each with examples anyone can verify. The most striking is a set of 256 functions that share a signature and return provably different results. And over a public dataset of 7.2 million functions I counted, one by one, every pair that matches.

I came to class and showed him. First came the surprise that someone had actually taken it on because of a passing remark. Then, after skimming it, that it looked very good.

A few days later, having reviewed it, he raised an objection. Some of the conclusions about collisions were debatable: different functions sharing a signature is, to some extent, normal. The question that matters is whether it causes false alarms when the tool is used on real malware.

He was right, and I took a lesson from it. The calculations had no errors; the approach did. You can use methods that leave nothing to opinion and still apply them to a question that does. The mathematics proved what I had measured, not that it was the right thing to measure. So it had to be tested on real malware.

First, I made sure the foundations held. I extracted 19.42 million functions again, directly from the binaries of public Linux programs, and reproduced the signature calculation for the 7.2 million original records bit for bit from the published metadata on Windows Server 2025 x64 and on Windows 11 ARM64.

Then, what he asked for: 3,106 complete Windows executables, 1,683 malware samples from 50 families and 1,423 clean programs, analysed without running them and compared with `compare_files`, CCBHash's file comparator, at its 0.58 cutoff. For what it is meant to do, it works: if you already know something is malware, it gets the family right around 89% of the time. But as a detector it fails. It flags 70% of the clean programs as similar to malware, and 92% when compared in the opposite direction.

Some of those matches have an explanation. Of the 210,245 function pairs with an identical signature, 94,342 come from Microsoft libraries, installers, the UPX packer and C++ code that almost every program shares. But not all of them are identical: in 8,895 an assembly instruction or constant changes (and 2,136 more differ in instruction count), without CCBHash reflecting it.

And the most useful part: a tested improvement. Comparing in both directions and keeping the lower of the two scores cuts false alarms in half, to 38% (54% with the mean). Raising the cutoff to 0.90 as well brings them down to 6.85% across the 964 fully read programs, while 74.6% of malware samples still find at least one reference from their own family above that cutoff.

The study is published and open: report, summary, code and data. Anyone can check every number on their own computer, offline, with a single command: `python3 -I -B comprobar.py`.
