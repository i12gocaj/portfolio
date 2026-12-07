---
title: They used me to warm up a domain
description: An empty email slipped into my inbox. What it carried inside is called hash busting.
cover: ../../../assets/covers/articulos/hash-busting.jpg
coverAlt: A column of identical envelopes, each with a different stamp, casting a single shadow
date: 2026-12-07
kicker: Threat intelligence
tone: "#f8daac"
links:
  - href: https://github.com/i12gocaj/hash-busting-study/blob/main/informe/informe.pdf
    label: "Read the report (PDF, Spanish)"
  - href: https://github.com/i12gocaj/hash-busting-study
    label: "View code"
tags: [hash busting, ssdeep, TLSH, VirusTotal, email]
---

On 5 December I got an email that didn't want anything from me. And that was exactly what made me suspicious.

We're used to spam asking for things. Click here, recover your account, confirm a payment you never made. Not this one. The subject was a meaningless phrase and the body was an old personal Yahoo message from one stranger to another, asking whether some plan was still on. No link, no phone number, not a single request.

All it carried was an attachment. 119 bytes, with a name that looked typed with an elbow: `AT99999999999OOOOOOO1.bin`. With the letter O, not zeros. I opened it carefully and inside there were a few garbled characters and, below them, the footer of a company that doesn't exist: a PO box, an address in Texas, a seven-digit number and a random code.

And the strangest part: it wasn't in spam. It was sitting in my inbox like any other email. It had passed SPF, DKIM and DMARC, it came from Google's servers with a domain registered the day before, and Microsoft had stamped it "not spam".

An email that asks for nothing, fools nobody and still gets through. Someone had gone to a lot of trouble to send something useless. And when someone goes to that much trouble, it's useful for something.

---

Occupational hazard: my first suspicion had a name. Hash busting.

It's an old spam trick. When a campaign sends thousands of copies of the same message, the cheapest way to recognise them is their hash, a kind of fingerprint of the file. If two emails have the same fingerprint, they're the same email, and once you've blocked one you've blocked them all. The trick is to put a different bit of junk in every copy. One character is enough to change the fingerprint completely, so no copy looks like any other. That random code in the attachment fit the bill.

Nothing new so far. What really bugged me was something else. Analysts stopped relying on exact hashes a long time ago. We use similarity hashes, like ssdeep and TLSH, which are built precisely to say "these two files are almost the same" even when they aren't identical. VirusTotal computes them for every sample it receives.

So did the trick actually work? Or was someone in 2026 still using a technique that no longer fools anyone?

I set out to measure it. With an AI agent doing the heavy lifting and one non-negotiable rule: every claim had to be verifiable, and anything that was an assumption would stay marked as an assumption.

## The mistake that gave the kit away

The first step was understanding the attachment. Those garbled characters at the start looked like noise, but they weren't. They were the word `plainmessage`, the name of a template variable. The program sending the emails, the kit, had decoded it as if it were base64, read it with the wrong encoding and written it out with another. In short: the kit had botched filling in its own template, and the mistake always left the same 15 bytes at the start of the file.

A constant bug in an attacker's code is the best thing that can happen to you. It's like a burglar signing every note with the same spelling mistake.

I searched for those 15 bytes across everything Google Threat Intelligence indexes and found 31 more attachments from the same kit, uploaded between August and December 2026, with names in the same style and not a single detection. Had I searched by hash, I'd have found one: mine. Between them they carried 31 random identifiers and none repeated. The hash buster was real, and it had been circulating since at least August.

Complete emails from the kit, on the other hand, turned up only once. And it wasn't even from my campaign: it came from another sender and had been sent another way.

That's where the investigation changed course. It was already clear that this campaign was doing hash busting. What I couldn't tell, with a single email, was whether the trick did it any good. So I stopped looking at my case and asked the underlying question: how well do ssdeep and TLSH, the very hashes we use to recognise near-copies, hold up against this trick?

To answer it I no longer needed the campaign. I needed a lab.

## Breaking the hashes on purpose

I built thousands of fake emails with the same structure as mine and stuffed them with junk in every way I could think of: random identifiers scattered through the text, swapped words, invisible characters, random letters and text hidden with CSS. Then I measured the point at which ssdeep and TLSH stopped recognising them as the same email.

For the kit, the answer was clear-cut. Fifty emails with its pattern give fifty different exact hashes and a single group by similarity. In other words, the trick is useless against anyone comparing by resemblance. And there's more: the exact fingerprint of the full email was already different on every send because of the headers servers add along the way. The random code added nothing that wasn't already there. Its only real effect is that you can't block the attachment by its hash.

Along the way I found out how each algorithm breaks. ssdeep falls with a few dozen small changes spread through the text, whether the email is 1 KB or 64 KB. TLSH holds up far longer: you have to touch between 5% and 26% of the text, or change half the words. I didn't discover this and it's worth saying so: TLSH's own authors published it in 2013 and 2014. What my numbers add is an independent confirmation, with an attacker adding noise blindly, the way a real kit does, applied to email.

And one detail I hadn't seen documented anywhere. Almost every email carries its text twice, once as plain text and once as HTML. The same noise does far more damage when you compare the whole email than when you compare just one of the two parts. With 16 identifiers inserted into a 4 KB body, fifty identical emails split into 42 groups if you compare the whole file, and only 6 if you compare one part.

## The result that was a lie

There was a moment when the numbers looked too good.

TLSH didn't flinch even when half the words changed. I could already see the headline. But when something works that well, the first thing to do is try to break it. So I ran the test I'd skipped: comparing texts that have nothing to do with each other. If TLSH is that good at spotting resemblance, it should say they look nothing alike.

It said they looked alike.

My lab text, generated from a dictionary, was so uniform that everything resembled everything. The star result was a mirage of the experiment itself. I threw that part away and redid it with real prose: twenty public-domain books.

And what came out was more interesting than what it had been hiding. With the threshold people usually use to call two files similar, TLSH ≤ 100, 18% of completely unrelated English texts count as similar at 4 KB. At 16 KB, 61%. ssdeep, on the other hand, didn't pair up a single one.

![False matches between unrelated texts by threshold and size](../../../assets/articulos/hash-busting/tlsh-uniones-falsas.png)

Put another way: anyone clustering emails with TLSH ≤ 100 is mixing different campaigns without knowing it. The threshold has to drop as the text grows, to around 75 at 4 KB and around 50 at 16 KB, to be wrong no more than once in a hundred.

If I hadn't distrusted my own result, I'd have published the exact opposite.

## Three traps in VirusTotal

Looking for a campaign to compare against, I went through the 2,378 emails sent via the Gmail API in Google Threat Intelligence and downloaded the 300 most recent. I didn't find the campaign. I found three traps that are very easy to fall into.

The first: the similarity hash VirusTotal computes for an email mostly groups by how it was reported. Many arrive wrapped by a "report phishing" button or as an Outlook file, and what looks alike is the wrapper, not the message.

The second: comparing raw HTML groups emails by the program used to write them, not by what they say. I got a group of 35 emails whose only common ground was the markup.

The third: the project number the Gmail API leaves behind identifies the sending application, not the campaign. In the largest project, 27 emails had 25 different texts.

## How to take the fun out of the trick

This is my favourite part. If the noise is invisible to whoever reads the email, it can also be removed before computing the hash. Keep just one part of the email, normalise the characters, strip the random identifiers and ignore anything hidden with CSS. Each of those clean-ups undoes its trick completely and, with ssdeep, without grouping a single extra email.

![Groups in 50 emails from the same template, by trick and by how the hash is computed](../../../assets/articulos/hash-busting/defensa-4k.png)

Against changes you can see, ssdeep has no fix, and that's where TLSH with a well-tuned threshold rules. The recipe fits in one line: TLSH on the clean visible text, with a threshold that depends on size.

## So what was the email for?

That leaves the question that started it all. I can't prove the answer, so I'll tell it for what it is, a hypothesis.

Everything in that email was filler with a single mission: look normal and never repeat itself. It wasn't built to fool me, but the filters. Most likely it was part of warming up a brand-new sender. You send harmless emails for a few days so Google and Microsoft start trusting the domain, and once they do, you send what you were really after. Along the way, it tells you which filters you get past and which addresses are still alive.

Mine, apparently, is. So if in a few weeks an email from that domain asks me to log in somewhere, I'll know where it came from.

Every copy was unique, and they were all the same email. The trick fools anyone comparing exact fingerprints, but not anyone who looks at the resemblance.

---

### Technical sheet

A reproducible study of how well hash busting holds up against ssdeep and TLSH, based on a real sending kit seen in December 2026. It combines Google Threat Intelligence data (19 content searches, 4 fuzzy-hash searches and 333 downloads, without uploading any sample) with a lab of 9,240 pairs and 396 variant populations over real Project Gutenberg prose, plus 144 populations of 50 emails measured in six representations for the defence part. The TLSH threshold is calibrated by size at 1% false matches between unrelated texts. ppdeep and py-tlsh were validated against GTI's values on 34 files, and every claim is marked as proven, inferred or hypothesis.

Kit indicators: the 15 bytes `C2A656C2A2C5BE67C2ACC2B1C2A81E` at the start of the attachment (in VTGrep, `content:{C2A656C2A2C5BE67C2ACC2B1C2A81E}`) and the headers `X-Ourepureva` and `X-Affinity-ld` (with a lowercase L, not a capital i). Compared with Oliver, Cheng and Chen (2013), Oliver, Forman and Cheng (2014) and Baier and Breitinger (2011). No victim data leaves the raw data: the published results contain only aggregates and HMAC pseudonyms.
