---
updated: 2026-12-04
---

It all started with a video that wouldn't load.

One afternoon I tried to watch something and it just kept spinning. Another afternoon it was a game, stuttering along. For a while I blamed the provider, until I found what all those afternoons had in common: someone at home had put on a series. Or two. And between them they ate the bandwidth right when I needed it, whether for an important meeting or the odd competitive match.

Fed up, I thought I couldn't be a computer engineer specialised in cybersecurity and just sit there watching the loading wheel without trying to fix it.

I had taken the odd online course on wifi and network auditing, and I remembered a technique made for exactly this: ARP spoofing. I knew the theory but had never done it in practice. And like any curious person in security, I like to put everything I learn to the test. I wanted to know whether it still worked and understand what happens underneath.

It's quick to explain. Inside a local network, every device asks out loud who the router is and believes the answer without checking anything. If your computer starts replying that it is the router, the others believe it. From then on, everything they send goes through you first before continuing on its way.

A few tests later, my Mac sat in the middle of every device's connection at home. And whoever sits in the middle decides: let the traffic through, let it through slowly, or not let it through at all.

That's how Netnet was born.

---

The first version did just what I had built it for. **Kick** cuts a device's access. **Limit** puts a speed cap on it, which comes in handy when a download hogs the connection. And **Priority**, the one I really had in mind, slows everyone else down to give one device some room. Mine, of course.

Before blaming anyone it's best to have evidence, so it can also **measure** how much each device uses and rank them. No more "it wasn't me".

To control something you first need to know what's there, so Netnet gathers everything connected into an inventory: vendor, model, services and the ports worth checking. It has a **Detective** mode that collects the clues each service leaves behind, and an **ARP radar** that warns you if the router's address changes. There's some irony in it: the same tool that does ARP spoofing tells you when someone is doing it to you.

Once I had what I wanted, I got carried away.

I built a **lab** to test how a device behaves when the network starts failing. Each profile has its own name: *Trip to 1998* drops the connection to 56 Kbps, like a modem from back then. *Final boss lag* adds a quarter of a second of delay, just enough to lose the match. *Cardboard wifi* loses packets along the way, *Dramatic pause* cuts the connection for a few seconds and *Scheduled chaos* cycles through all of the above. There's one more prank: redirecting the pages someone visits or swapping their images. It only works on unencrypted websites, which today, luckily, are almost none. That teaches something too.

And a **domains** area, showing which sites each device at home talks to and since when. Seeing that list for your own network is more striking than it should be. Because it's exactly what anyone sitting in the middle of a public wifi can see.

---

The funny thing is that I've never used it for what I built it for.

I think that's precisely why. Knowing I had control over the devices in my home made me stop feeling the need to use it.

But I got a lot out of it. A really fun lab to build. Truly understanding how wifi network hacking works, not just by hearsay. A few laughs, with the permission of whoever was on the other end. And the peace of mind of having a powerful tool at hand in case it's ever needed. You never know what situation it might get you out of.

The tool is published in [my repository](https://github.com/i12gocaj/netnet) if you want to try it. Just do it on your own network or in controlled environments where you have permission. It was proofs of concept like this one that, back in the day, made me as passionate about cybersecurity as I am now.

Because having the knowledge to know which tool you need in each situation is the closest thing to a superpower I know.
