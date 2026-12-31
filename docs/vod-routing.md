# VOD host selection and switching

> Status: implemented in 0.5.0 (PR #38). The maintainer delegated the open decisions during review; they are recorded under [Decisions](#decisions).
>
> Measured from the maintainer's network (US West, Ziply Fiber, no iCloud Private Relay) with Safari 27 running v0.4.1, and with Chromium logged in as 大会员 at the highest quality each video offers. Host speed changes with the hour in China, so times are given in PDT with Beijing time next to them.

## Short answer

Up to 0.4.x the extension picked a host once per six hours from a probe that measured the wrong thing, applied the pick to every video, and on each stall walked one step down its list without checking whether the next host was any better. On the maintainer's machine it started on a host that couldn't carry the stream, reached the end of the list after six switches, and along the way overrode the one good decision the player had made on its own.

Three findings drive the redesign.

1. **Which host is fast depends on the video.** Bilibili's overseas edge `mirrorcosov` moved a popular 4K file at 94 Mbps and a new upload at 4–8 Mbps in the same minute. It is fast when other overseas viewers have already pulled the file and slow when it has to relay from origin. No ranking computed once and reused across videos can be right for both.
2. **The 0.4.x probe ranked round-trip time, not throughput.** It read the first 768 KB of a file. That window is TCP slow start plus whatever the edge already holds of the file's head. Mainland mirrors look slow in it (6–10 Mbps) and then sustain 38–84 Mbps; a cold overseas edge looks fast (17.6 Mbps) and then drops to 3.1.
3. **The player already fails over, but only on errors and timeouts.** Bilibili's player is a dash.js fork. It keeps a sticky URL index per representation and moves to the next URL when a request errors, gets no first byte within about two seconds, or runs past its total timeout. It can't see a host that answers at once and then delivers below the stream's bitrate. That is where the stutter comes from, and it is the case the extension has to handle.

The design starts every video on the host Bilibili assigned. It measures what the player actually receives, fragment by fragment. When the host can't keep up, it races two alternatives on the bytes the player needs next, routes the rest of the session to the winner, and ends the stuck request through the player's own retry path so the switch takes effect at once. After a successful switch it stays put. A single fragment that hangs on a host that has been keeping up is retried on the winner, and the video stays. The six-hour ranking, the page-load probe of the whole pool, the rotation cursor and the backup-URL fan-out are removed.

## What went wrong in 0.4.x

### A field report

The maintainer's Safari, 2026-09-27 03:17 PDT (18:17 Beijing), on a 1,987-view video at 1080P+ HEVC (3.75 Mbps):

```
mode: force   rewriteAkamai: true   selection: auto
ranking (probed 02:52 PDT): mirroraliov, mirrorcosov, mirrorali, mirrorhw, tf-all-tx, tf-all-hw, mirrorcos
counters: stalls 4, recoveries 6        pcdnHost now: mirrorcos (7th of 7)
saved config pcdnHost: tf-all-tx        last 50 rewrites: mirrorali → mirrorcos
```

Resource Timing for that page shows segments from `mirroraliov` for the first 45 s after page load, `mirrorcosov` from 49 to 61 s and mainland `mirrorhw` from 75 s. After six recoveries the target was the last entry in the ranking. A reload of the same page logged three more stalls and three more recoveries.

The rewrite log holds the most telling detail. The player had worked its own way down its backup list to `mirrorali`, one of the two fastest hosts for this file at that hour. Force mode rewrote every one of those requests to `mirrorcos`, the slowest of the mainland mirrors.

In the same hour, 4 MB of that file from each host, at offsets nobody had requested:

| host | rank in the cached list | delivered |
| --- | --- | --- |
| `mirroraliov` | 1 | 1.4 Mbps |
| `mirrorcosov` (Bilibili's assignment) | 2 | 1.1 Mbps |
| `mirrorali` | 3 | 17.9 Mbps |
| `mirrorhw` | 4 | 20.0 Mbps |
| `tf-all-tx` | 5 | 10.7 Mbps |
| `tf-all-hw` | 6 | 12.5 Mbps |
| `mirrorcos` | 7 | 6.0 Mbps |

The stream needs 3.75 Mbps. The top two entries couldn't deliver it, and every mainland mirror could.

### The probe measures the wrong thing

`probeHost` fetches the file with no `Range`, reads 768 KB, and divides by the time since the response headers arrived. All eight hosts are probed in parallel on fresh connections. Two effects fill that window.

The first is slow start. A new connection across the Pacific needs several round trips before its window covers a fragment. The second is the head of the file. The first bytes are what every viewer, and every earlier probe, has requested, so they are the part an edge is most likely to hold even when it holds nothing else.

Reading on past the probe window, same kind of request (03:40 PDT, 18:40 Beijing, two cold 480P files, no `Range`, timed from the headers):

| host | first 768 KB | 768 KB → 2 MB | 2 → 4 MB |
| --- | --- | --- | --- |
| `mirrorali` | 10.0 Mbps | 38.4 | 84.5 |
| `mirrorhw` | 6.1 | 37.1 | 80.6 |
| `mirrorcosov` | 17.6 | 15.8 | 3.1 |
| `mirroraliov` | 1.7 | 2.7 | 1.4 |

The probe stops where the mainland mirrors come out of slow start and where the cold overseas edge runs out of cached bytes. It never measures `mirrorakam` at all, because a host swap onto Akamai is refused (below). Run again right after, it returned 300–850 Mbps: those connections were warm and the bytes were already buffered, so the number says nothing about the network.

### One ranking for every video

The result is cached for six hours per time zone and applied to every video. Host speed doesn't carry over between videos. Logged in, highest quality, in the same minute (12:22 PDT, 03:22 Beijing), three 768 KB requests per host at a random offset:

| host | popular video, 4.6M views, 4K HEVC 5.38 Mbps | new upload, 0 views, 1080P+ AVC 5.10 Mbps |
| --- | --- | --- |
| `mirrorcosov` | 93–94 Mbps | 4–8 Mbps |
| `mirrorakam` (issued URL) | 4–5 | 0.6, then 2, then 27 Mbps |
| `mirrorhw` | 20–23 | 6–16 |
| `mirrorali` | 11–17 | 6–8 |
| `tf-all-hw` | 4–23 | 4–18 |
| `tf-all-tx` | 3–10 | 3–8 |
| `mirrorcos` | 3–10 | 5–9 |
| `mirroraliov` | 1–3 | 2–4 |

It changes with the hour too. On the maintainer's cold file, `mirrorcosov` delivered 1.1 Mbps at 18:40 Beijing and 10–19 Mbps at 03:50 Beijing.

### Rotation without evidence

`handleStall` rotates once the video has been waiting for 2.5 s, and again every 5 s while it still waits. `rotateTarget` advances a cursor through the ranking. Replaying the shipped page script in the unit-test harness, with the ranking above and Bilibili's assignment (`mirrorcosov`):

| step | force: requests go to | bad-only: requests go to |
| --- | --- | --- |
| before any stall | `mirroraliov` | `mirrorcosov` |
| stall, +2.5 s | `mirrorcosov` | `mirrorali` |
| still waiting, +7.5 s | `mirrorali` | `mirrorcosov`, the stalling host |
| +12.5 s | `mirrorhw` | `tf-all-tx` |
| +17.5 s | `tf-all-tx` | `mirrorcosov` |
| recovered, 15 s later | `tf-all-tx` | `mirrorcosov` |
| next stall | `tf-all-hw` | `mirrorcos` |
| +5 s | `mirrorcos` | `mirrorcosov` |

In force mode the cursor never resets, so each stall continues from wherever the last one stopped, and the tail of the ranking is where the slow hosts are. In bad-only mode the second step sets `recovery.avoidHost` to the host just moved to; the player's requests for `mirrorcosov` stop matching it, and traffic returns to the host that stalled. Every other "switch" is a return, and the 15 s timer undoes the rest.

The 5 s re-check also judges too early. A rewrite applies to the player's next request, and the request in flight stays on the old host. A new transpacific connection takes 0.4–3.6 s to set up, and about one mainland connection in ten took longer than 5 s or timed out. At +5 s the new host has usually served nothing.

Two more things make it stick. Any change in the panel calls `saveConfig` with the in-memory config, which by then holds a rotated `pcdnHost`; that is how `tf-all-tx` came to be saved. And 还在卡？再加把劲 appears after a single stall and saves `mode: "force"` for good.

### The extension overrides the player's own failover

`enrichBackups` puts host-swapped URLs in front of Bilibili's own backup. In bad-only mode, with the ranking above, a US viewer's backup list became `mirroraliov, mirrorali, mirrorhw, tf-all-tx, tf-all-hw, mirrorcos, mirrorakam`: the player's one real alternative moved from first to last, behind a host that is almost always cold. With `rewriteAkamai` on, as in the field report, the Akamai URL disappears entirely. In force mode none of this matters, because every URL in the list is rewritten to the same host at request time and the player's failover has nowhere to go.

## How VOD delivery works

### Hosts and what they accept

On this network every playurl seen in these tests assigned `mirrorcosov` and `mirrorakam` (`upos-hz-mirrorakam.akamaized.net`), one as `baseUrl` and the other as the only `backupUrl`. The split is per representation, not per video. On one 1080P+ title, AVC and HEVC had `mirrorcosov` as base while AV1 had `mirrorakam`, and Safari picked AV1. Logged-out and logged-in viewers got the same two hosts.

The two issued URLs share a path but not a signature. The Akamai URL carries `os=akam` and an `hdnts` token, and a host swap onto Akamai is refused with 403. The `mirrorcosov` URL (`os=cosovbv`) is accepted by every UPOS mirror in the pool, overseas and mainland. `mirrorhwov` fails at TCP from this network. `mirroraliov` accepts the path but is almost always cold, since Bilibili doesn't assign it to US viewers.

Every UPOS host answers 403 to a request without a `Referer`. `mirrorcosov` also answers 403 to a CORS preflight for `Range`, and its 403s carry no CORS headers. Neither Chromium nor Safari 27 sends that preflight for a single byte range, so playback isn't affected. Measurement can be: requests from an `about:blank` frame carry no `Referer`, and fail with a bare network error on `mirrorcosov` and a 403 elsewhere.

### Where the time goes

Once an edge holds the bytes, the last mile is fast. `mirrorcosov` and `mirrorakam` answer a warm request in 30–60 ms. Mainland mirrors can't go below one round trip, 0.18–0.26 s, which holds a single 768 KB request to 10–25 Mbps even on a clean path; past slow start the same mirrors sustain 38–84 Mbps. The cost on an overseas edge is the first request for bytes it doesn't have: 1.4–11.5 s to the first byte, then 1–8 Mbps while it relays from origin.

At the highest quality the player's video fragments are large, 0.5–3 MB each for 1080P+ HEVC, and that amortizes the mainland round trip: a 2.5 MB fragment on a warm mainland connection arrives at 20–40 Mbps. Audio fragments are about 40 KB and their time is almost all first byte.

### The player

The VOD player (`core.ba67b466.js`) builds a DASH manifest from the playurl, and each representation's `BaseURL` becomes `urls = [baseUrl, ...backupUrl]`. Read from its source, then checked against its behavior in Chromium:

- **Sticky URL index.** The HTTP loader keeps `D[representationId]`, an index into `urls`, and every fragment of that representation uses it. A failure moves the index, and it stays moved. A quality switch starts the new representation at its own index, which is 0 unless it has failed before.
- **What counts as failure.** No first byte within about 2 s (2.05 s plus 1 s per retry, capped at 20% of the buffer but never under 2 s). No completion within the total timeout, which the loader sets as `xhr.timeout` before `send()`: 10 s plus 3 s per retry, capped at 60% of the buffer, never under 5 s. Any 4xx, 5xx or network error.
- **Retry.** Up to 3 retries per fragment, the dash.js default, not overridden. The retry goes out immediately unless the failure came within 50 ms of the request, which the loader reads as being offline and answers with a delay.
- **Buffer.** It fills to 70–80 s ahead (`bufferAheadToKeep`), which takes seconds on a warm host.
- **Requests.** One `XMLHttpRequest` per fragment for most viewers, or one `fetch` per fragment for some (see [Fragments by fetch](#fragments-by-fetch)). By XHR: `Range` in a header, and every handler (`onload`, `onloadend`, `ontimeout`, `onerror`, `onabort`, `onprogress`) assigned as a property before `send()`.
- **Playurl.** A page that ships `window.__playinfo__` hands it to the player. Every other playurl the player requests itself, through one class (`HttpPlayUrl`) and its bundled axios: an `XMLHttpRequest` with no `responseType`, `responseText` read in `onloadend`, then `JSON.parse`. Seen on a video page that had no inline playurl, on moving to another video without a page load, and for the home page's hover preview, in Chromium and WebKit. Logged in, it also happens at page load when the inline playurl was issued for another quality than the one the viewer has saved: the player sets the inline one aside and requests its own (`qn=120` in the run that showed it). Changing quality among the representations a playurl already lists requests nothing. So a playurl that arrives by XHR reaches the extension where the player parses it, and the XHR hook leaves response bodies alone. `core.147ce847.js`, which replaced `core.ba67b466.js` on 2026-10-13, has the same request code.

A host that answers quickly and then trickles trips none of these. A cold `mirroraliov` answers a warm connection in 30 ms and then sends the body at 1–2 Mbps. With auto quality, dash.js lowers the quality. With a fixed quality, the buffer drains until the video stops.

### Fragments by fetch

Since `core.2720edfa.js` the player can download fragments with `fetch` instead of XHR. Read from the source of that build and of `core.1193563c.js`, whose fetch loaders are the same apart from minified names, and checked in Chromium and WebKit:

- **What decides it.** An A/B experiment called `cdn_fetch`. Its group is in `window.webAbTest`, which the server fills in the page's HTML: `"2"` fetches fragments, `"3"` fetches them and resumes a broken one, anything else is XHR. The group comes with an experiment sample id, so it belongs to the visitor and not to the page load. A first request without cookies gets no groups at all.
- **Who can be in it.** The player reads its experiments only when its language is unset or `zh-Hans`. An `/en/` page always uses XHR.
- **How common it is.** Not known. Three fresh signed-out visitors with a `zh-CN` browser, all on 2026-12-30 from one network, got groups 3, 3 and 1. A test browser starts as a new visitor each time, which is why the same video fetched its fragments on some loads and not on others. For a real viewer it is the same on every load until the experiment changes. Typing `webAbTest.cdn_fetch` in the console of a video page shows the group, and the report has it under `session.loader`.
- **What it covers.** Video and audio fragments. Init and index segments stay on XHR, so an extension that only watches XHRs sees a few requests of 1–2 KB and nothing else.
- **How it fails over.** Any rejection of `fetch()` or of a body read that the player didn't ask for counts as a network error, and the retry goes out at once to the next URL. Group 3 keeps the bytes it had and asks for the rest, starting 256 bytes back, with the same end of range. The first-byte and total timeouts are the same as for XHR and work by aborting.

There is a second, unrelated use of `fetch`. On a page with an inline playurl the player warms the cache with eight small reads (`cache: "force-cache"`, up to 300 KB of video and 150 KB of audio) before it starts. The engine ignores those.

The media hosts send no `Timing-Allow-Origin`. A Resource Timing entry for a fragment therefore has no sizes and no time for the first byte, but `startTime` and `responseEnd` are real, and the entry arrives about 2 ms after the last byte in both engines. `Content-Length` is readable from the response.

### Two ways to end a request early

A switch only helps if the fragment the player is waiting for moves too. Two ways of ending that request were tested.

- **Lowering `xhr.timeout` mid-flight.** In Chromium, setting it to 1 fires `timeout` at once. In Safari 27 it does nothing: the request completed normally whether the change came before the response headers or after. Not usable.
- **A synthetic timeout.** Detach the player's handlers from that request, abort it natively, then call the player's own `ontimeout` and `onloadend`. To the loader this is a timeout like any other: status 0, the retry path, the next URL. On the real player in Chromium (logged in, 1080P+ HEVC, a 2.96 MB fragment on `mirrorcosov`) the retry went out 1 ms later, playback resumed, and no error was shown. In that run the retry went to the player's next URL, `mirrorakam`, which then missed the player's own first-byte deadline; under this design it would have gone to the winner of a race. The technique uses no browser feature beyond `abort()`, so it should behave the same in Safari, where it is guarded by a retry self-check (see [Decisions](#decisions)). The document-start iframe harness used for live rooms can't run the player in WebKit, where the frame's media requests go out without a `Referer`.

A native `abort()` alone won't do. The loader treats an abort as intentional, and would run both its abort path and, through `onloadend`, its retry path.

A fetch is easier to end. The request goes out with a signal of the extension's own, linked to the player's. Aborting ours rejects the player's `fetch()` or `read()` while the player's own signal stays quiet, so its loader takes it for a network error and retries at once.

## Design

### Principles

- **Start from Bilibili's assignment and the player's own failover.** They are right for popular videos, and popular videos are most of what gets watched. Take over only on evidence.
- **Measure what the player receives, for this video, now.** Its own fragment downloads are the measurement.
- **Switch to a host that measured better, then stay.** No rotation, no timer that undoes a switch.
- **Make a switch take effect through the player's own retry path.**
- **Keep routing state per page session.** Never write it into the saved config.
- **No decisions from a hidden tab.**
- **The panel claims only what the code measured or did.**

### The session

A session is one video on one page: a playurl payload for one `cid`, plus any later refresh of it when the signed URLs expire. For each representation in the payload the session records its bitrate and its issued URLs by host. That table answers the routing question for any request: given a fragment URL from the player, which representation is it, and what is the URL of the same bytes on host H?

- H is an issued host: use that issued URL unchanged. It is the only way to reach `mirrorakam`.
- H is a pool mirror: take an issued UPOS URL (here, `mirrorcosov`'s) and swap the host.

**Candidates** are the issued hosts plus the pool mirrors `mirrorcosov`, `mirrorali`, `mirrorbos`, `mirror08c`, `tf-all-hw`, `mirrorcos` and `tf-all-tx`. The pool keeps both tiers; a slow host sinks through history, not through the order of a list.

The pool was revised on 2026-12-30. Checked from US West, `mirroraliov` answers a swapped path with 403, `mirrorhwov` doesn't resolve, and `mirrorhw` redirects to a host outside `bilivideo.com`. `mirrorbos` (Baidu) and `mirror08c` (Huawei) took their place; both served every file tried. A viewer whom Bilibili assigns to one of the three removed hosts still has it as a candidate, through its issued URL. `mirror14b` was as fast but stays out, because `classify()` treats it as PCDN.

**The required rate** is the bitrate of the highest-quality video representation the player has requested in this session. Using the highest keeps auto quality from hiding a slow host: if a host pushes dash.js down to 720P, the session still judges it against 1080P+.

### Measurement

**Passive.** The XHR hook already sees every media request. With `setRequestHeader` (to read `Range`) and a `progress` listener added, it records for each request the host, representation, range, bytes, time to first byte and time to completion. Goodput per host and session comes from video fragments only, each timed from send to its last byte. Audio fragments are about 40 KB and mostly first-byte time, so they would read as a slow host; they count toward errors but not goodput. The estimate follows Shaka Player's rules: a fragment under 16 KB doesn't count on its own, nothing is trusted before 128 KB in total, and a fast and a slow average (2 s and 5 s half-lives) are kept and the lower one used, so the estimate falls quickly and recovers slowly.

**Fetched fragments** are measured from the outside. The body belongs to the player: it is never cloned, wrapped or read, because Safari may throttle a second reader in a background tab and hold up playback. The size comes from `Content-Length`, the first byte from the moment `fetch()` resolves, and the last byte from the Resource Timing entry. A connection that breaks partway has an ordinary entry in Chromium and none in WebKit, so a finished fetch is counted 150 ms late, and not at all if the player asks for the same range again in that time; that is recorded as a failure. In a browser that reports no timings, fetched fragments aren't measured and the speed card shows the buffer instead.

**In flight.** For the video fragment currently loading by XHR, `progress` events give the bytes so far and the rate over the last second, and from those a predicted finish. A fetch reports no progress. What is known is that it hasn't finished, so its rate is at most its size divided by the time so far.

**Buffer.** `video.buffered` ahead of `currentTime`.

**Race**, only when a trigger fires. Fetch the first 768 KB of the fragment in flight (all of it if shorter), or of the bytes right after the last completed fragment if nothing is in flight, from two challengers in parallel, with the page's native `fetch` so the request carries the page's `Referer`. The race is decided as soon as its outcome is known: when the first challenger finishes. Contenders still running get another second so their numbers reach history, then are cancelled; one that finishes in that second becomes the fallback. Each race costs at most 1.5 MB. The requests use `credentials: "omit"`, like the player's own, which should let the browser reuse the connection for the player's retry; the winner's edge will also hold the start of the range by then. The race is timed from request start to completion, which is what the player pays, not from the headers.

**A long race**, for a stream over 12 Mbps. On a new connection 768 KB is mostly TCP slow start: a mainland mirror delivers it at about 5 Mbps and then carries 30 to 80. An ordinary stream is fine on whichever host wins that. A cold 4K stream isn't: Akamai, which is near, wins and then holds 15 to 20 Mbps against the 17 to 28 the video needs. Medians in Mbps on a file with almost no views (2026-12-30, 06:00–07:00 Beijing, three or four rounds each):

| host | setup | first 0.75 MB | 2–3 MB | next 6 MB, warm |
| --- | --- | --- | --- | --- |
| Akamai (issued) | 69 ms | 9.9 | 31 | 27 |
| `mirrorcosov` (issued) | 138 ms | 7.0 | 11 | 3.5 |
| `mirrorbos` | 613 ms | 5.0 | 81 | 66 |
| `mirrorali` | 593 ms | 5.2 | 51 | 30 |
| `tf-all-hw` | 796 ms | 4.2 | 71 | 33 |
| `mirror08c` | 744 ms | 6.8 | 70 | 27 |
| `mirrorcos` | 1043 ms | 3.5 | 37 | 28 |

So a race for a heavy stream reads 3 MB from three challengers and compares the rate each held after its first megabyte. It is decided one second after the first challenger finishes, or sooner if all have, because the first to finish needn't be the fastest. A host cut off by the 4 s limit counts if it got 512 KB past the first megabyte. The race costs at most 9 MB. A request that has received nothing gets the short race, since it can't wait, and so does a fragment under 2 MB.

### Initial selection

A session starts native: requests go wherever the player sends them, with nothing rewritten. The one exception is a PCDN or MCDN base URL: if Bilibili issued a proper CDN URL as its backup, that URL is used as issued; otherwise `classify()` rewrites it as before (PCDN to the default target, MCDN by `mcdnStrategy`).

The first real fragment decides. A race starts if it has no first byte after 1 s, or if after 0.5 s of transfer it is arriving at less than 1.3× the required rate with more than a second still to go. On a popular video the assigned edge answers within 30–150 ms and nothing happens. On a cold one the race starts after about a second and takes 0.3–1.5 s, close to when the player's own 2 s deadline would fire, and it picks a measured host instead of simply the next URL. If the player's deadline fires first, its retry goes out as it would without the extension, and the race result applies from the next request.

There is no probe at page load and no stored ranking.

### When to switch

| trigger | condition | why |
| --- | --- | --- |
| stuck fragment | a video fragment in flight on the video's host will finish after the buffer runs out, with 2 s to spare, and has run for at least 0.5 s or 128 KB; or it has had no first byte for 1 s with under 3 s buffered. Each request is raced at most once | a stall is about to happen or already has |
| overdue fragment (fetch only) | a video fragment that was answered has taken over a second, its rate is at most 1.3× the required one, and it has already taken as long as the buffer will last, with 2 s to spare | a fetch gives no other sign that it is slow |
| sustained shortfall | goodput over the last 4 MB or 8 s of transfer is under 1.2× the required rate, and less than 30 s is buffered | the buffer can't grow on this host |
| errors | two failed requests on the active host within 30 s | the host is failing, not slow |

Seeks, startup and `waiting` events are not triggers by themselves. Stalls are recorded, not acted on.

### Choosing the next host

The challengers are the two best candidates by history (three in a long race) that haven't failed twice in this session or lost a race in the last minute. The other issued host (`mirrorakam` or `mirrorcosov`) is always one of them until it has carried at least 128 KB in this session, since it is the player's own alternative and is sometimes the best. A host with no history counts as the lower median of the measured ones, so it never outranks a host already measured as good, and hosts that failed within the hour go last. In one race out of five the last challenger is drawn at random from the rest, so history keeps learning.

Before any history exists every host ties, and ties go to mainland mirrors. Bilibili assigns one overseas edge per region, so the overseas mirrors it did not issue see little of that region's traffic and are cold, while a mainland mirror sits next to origin and holds every file. That is a statement about Bilibili's assignment, not about where the viewer is.

The winner becomes the active host if it delivered the race bytes in at most two-thirds of the time the current host needs for the same bytes at its present rate. Otherwise nothing changes and the result goes into history. The race runs on a fresh connection and understates a mainland mirror's warm speed, so it isn't asked to prove the new host keeps up; the new host's own traffic answers that afterwards. The host being left rests for a minute like any loser, and the rate it was delivering goes into history.

A long race compares sustained rates on both sides. The challengers' is what they held after the first megabyte; the stuck request's is what it got over the last second of the race, if that is more than its average, since it may have been in slow start when the race began.

For an overdue fetch the present rate is that upper limit, taken again when the race ends. The challenger has to beat the most the current host can have been delivering, so an unclear race leaves the video where it is.

For a stuck fragment, the current host's present rate is the better of the stuck request's rate and the host's estimate from its completed fragments, unless the host already failed or hung within the last 30 s. One request that hangs on a host that has been keeping up is a bad connection, not a bad host: about one connection in ten to a mainland mirror takes 3 to 6 s to set up. The fragment itself still goes to the winner whenever the winner beats the stuck request; only the video stays (see [Making a switch take effect](#making-a-switch-take-effect)).

A manual test before anything has been measured races the current host as well. It is then decided when the current host finishes, or when it has taken 1.5 times the winner's time without finishing, which is exactly the margin a switch needs.

### Making a switch take effect

From the moment of a switch, every media request of the session, audio and video in every representation, is routed to the active host through the session table.

If the trigger was a stuck fragment, and that request is a first attempt (a range not requested before in this session), it gets a synthetic timeout. The player retries at once, the retry is routed to the winner, and the winner's edge already holds the start of the range. Only first attempts are ended this way: the player allows three retries per fragment, and the extension uses at most one of them.

A fragment of a heavy stream is 7 to 19 MB, and starting it again can take longer than the rest of it. After a long race it is ended at once only if the winner, at the rate it held, would deliver all of it before the current host delivers what is left. Otherwise it stays, for no longer than starting again would take, and is ended then if it still hasn't finished. The video moves either way. If the fragment finished while the race ran, the one the player has begun since is treated the same way.

A fetched fragment is ended through its abort signal instead, under the same rule and with the same check that the retry comes. In group 3 the retry keeps what had arrived.

If `ontimeout` isn't a function on an XHR, as with a future player that uses `addEventListener`, no request is ended early. The switch then takes effect when the player's own timeout fires or the fragment completes.

When a race moves only the stuck fragment, the fragment gets the same synthetic timeout, and for the next 3 s every request of the session goes to the winner: the player sends its retry to the next URL in its own list, which may not be the winner. After that the video is routed to the host it was on, and a request that fails there retries on the winner. The player keeps using its next URL after a timeout, so without this the video would move anyway. The hang counts as an error on that host, so a second hang or failure within 30 s moves the video.

A request that fails on the active host is routed away from it on retry, to the runner-up of the last race or else the next candidate by history. Without this, taking over routing would disable the player's failover the same way force mode does. A retry sent elsewhere like this is not watched for being stuck: only requests on the video's own host trigger a race.

### Staying put

- A new host's sustained rate is judged after 8 s of transfer or 4 MB. Before that, only errors and stuck fragments count against it.
- After a switch there is no new race for 10 s, and each further switch in the session doubles the wait (10, 20, 40 s). When a heavy stream was moved by a short race the wait starts at 3 s, because 768 KB doesn't show which host will carry it.
- At most four switches per session. After that the engine starts no races of its own; only 测试其他线路 can still move the video.
- A quality change keeps the active host, and its traffic is measured like any other.
- If no candidate is left to race, a race changes nothing and the next one waits longer, up to two minutes.

### History

Per region (by time zone), in `localStorage` under `biliAccelerator.hosts.v1.`: per host, an average of race results (the sustained rate, after a long race) and of the rate a host was delivering when a switch left it, with a three-day half-life, a sample count, and the time of the last failure.

History only orders challengers. It never picks the active host without a race, and a host with no history still gets tried (see [Choosing](#choosing-the-next-host)).

Each host record also keeps one average per Beijing time band: night (00–08), day (08–18) and peak (18–24), with a seven-day half-life because a band sees about a third of the samples. Challengers are scored for the band the race falls in: the band's average, weighted by its sample count, blended with the all-hours average counted as one sample. A host that is fast in the small hours and slow at the evening peak is then ranked low at peak after a few evenings of samples. Records saved before bands existed score as before.

### Settings

- **Selection: auto** runs the engine above. `mode` has no effect in auto and its row (适用范围, was 何时) is hidden, the same treatment PR #35 gave the fixed-host picker. A saved `mode: "force"` stays in storage and applies again if the viewer picks fixed.
- **Selection: fixed** is unchanged: bad-only replaces only PCDN with the fixed host, force sends everything to it, and there is no engine.
- **自动切换线路 / Auto-switch servers** (was 自动恢复 / Auto-recover) turns switching on and off. Off, auto keeps the PCDN handling and keeps measuring, but races only when the viewer presses 测试其他线路.
- **改写 Akamai** applies to fixed selection only. In auto, the issued Akamai URL is a candidate like any other and is measured.
- **还在卡？再加把劲** goes. It saved force mode for good after one stall and reloaded the page. In its place, 测试其他线路 starts one race and saves nothing (see [Decisions](#decisions)).

Removed from the auto path: `scheduleProbe` and `probeHost`, the `biliAccelerator.rank.*` cache, `rotateTarget` and `rotateCursor`, `recovery.avoidHost`, `enrichBackups`, and the use of `config.pcdnHost` as a runtime target. The old rank keys are deleted at boot, and a schema bump (4) resets a saved auto `pcdnHost`. A second bump (5) replaces the saved pool and, under auto, a `pcdnHost` that names one of the three removed hosts. A server the viewer picked under fixed selection stays, and the picker shows it under 自定义. `rankHosts` stays in core for the live-room work, which plans to rank race results with it.

### Diagnostics and panel

The report gains a `session` block that carries no URL beyond a bare host: the issued hosts per representation, the required rate, per host the requests, bytes, goodput and median first-byte time, every race (contenders, bytes, times, `sustainedMbps` for a host that got far enough, and the switch or retry it led to) and every switch (from, to, trigger, the rate it left). The synthetic-timeout counters sit beside the block.

`session.loader` says how the player sent its media requests (`xhr` and `fetch`, counted) and the visitor's `cdn_fetch` group. A race over a fetch that had been answered carries `stuckAtMost: true`, meaning its `stuckMbps` is an upper limit and not a measured rate.

The panel says what was measured and what was done:

| state | 中文 | English |
| --- | --- | --- |
| on the assigned host | 播放流畅 · 原生线路 · 海外 · 腾讯云 | Playing smoothly · Native server · Overseas · Tencent Cloud |
| switched | 播放流畅 · 已切换到 大陆 · 阿里云 | Playing smoothly · Switched to Mainland · Alibaba Cloud |
| racing | 正在测试其他线路… · 当前片段下载过慢 | Testing other servers… · This part of the video is downloading too slowly |
| nothing better | 网络较慢 · 已比较 3 条线路，当前线路最快 | Slow network · Compared 3 servers; this one is fastest |
| stalled, host fine | 缓冲中 · 线路速度正常，等待播放器缓冲 | Buffering · The server is keeping up; waiting for the player |

The status line carries no rates; the speed card under it is the only place one appears. The engine's estimate counts video fragments only, request by request, while the card averages every media transfer over a few seconds, so the two differ even when both are right, and side by side they read as a contradiction (the first Safari test showed 128 Mbps above a 51.6 Mbps card). Whether a server is short is stated without a number for the same reason: the engine's threshold is on its own estimate, not on the card's. A switch used to add the rate of the server it left; in English that pushed the note onto a second line, and the viewer can't act on it, so it is kept only in the report (`session.switches[].beforeMbps`).

Every status note and every settings note fits on one line of the 340 px panel in both languages, measured in the panel's 11 px system font on macOS: status notes are at most 250 px wide out of 306, settings notes at most 225 out of 226. Two settings notes used to wrap and were shortened: the odd-port note in English (Treat odd ports as slow) and the auto-switch note in both languages (Switch when a server can't keep up; 线路速度不足时，自动切换到更快的线路). A note that still can't fit, such as a fixed server with a long custom name or a panel in a narrow window, wraps into two balanced lines (`text-wrap: balance`) instead of leaving a stub on the second.

Hosts are named by region and cloud, not by hostname, and the host Bilibili assigned is called the native server (原生线路). The counter under the status counts switches on this video (本视频切换了 1 次线路), or failing that the P2P nodes kept out of playback; the field report's page had shown 已修复 1594 个慢连接, which counted rewritten URLs.

### What the viewer sees

- **Popular videos behave as if the extension were off.** Nothing is probed at page load and nothing is rewritten, so startup is exactly the player's own. The first fragment from the assigned edge shows it is fast and the engine never races.
- **A cold video recovers in about two seconds instead of stalling.** On a real player with a slow assigned host: the stuck fragment was noticed 0.9 s after it started, the race took 0.7 s, and the player's retry finished on the winner half a second later. Left alone, that fragment needed about 15 s.
- **No flapping.** A host that works is kept for the rest of the video. A race that finds nothing clearly faster changes nothing and waits longer before the next one, so a slow network produces one clear message, not a stream of switches.
- **Nothing reloads and nothing is saved behind the viewer's back.** Switching happens between two fragment requests. Settings change only when the viewer changes them.
- **One button, only when it can help.** 测试其他线路 appears after a stall or when the server measures short. Its result replaces the status line for a few seconds, including "this one is already fastest".
- **Fewer settings to misread.** In auto mode the rows that no longer apply (适用范围, 改写 Akamai) are hidden. 自动恢复 is renamed 自动切换线路 and says what it does.

### Failure modes

| failure | handling |
| --- | --- |
| the player changes its loader | synthetic timeouts are skipped unless `ontimeout` is a function property; routing and measurement don't depend on it |
| the browser doesn't report when a fetch finished | fetched fragments aren't measured and none is judged overdue; one that gets no answer at all is still raced |
| a synthetic timeout confuses the player | at most one per range; a second hang on the same host within 30 s switches instead, and after four switches the engine starts no races of its own |
| mainland connection setup fails | the race filters it out; two failures mark the host failed for the session |
| signed URLs expire | the player fetches a new playurl, and the session table is rebuilt from it |
| every path is congested | the race finds nothing clearly faster, and nothing changes |
| background tab | no races or switches while hidden; samples that overlap a hidden period are dropped |

## Not doing

- **Watching the player's reads of a fetched body.** It would show a slow fragment about 1.5 s sooner, but it means standing between the player and its data.
- **Forcing `cdn_fetch` to XHR.** Setting the group before the player reads it takes a few lines (the real-player test below set it the other way). It also takes the viewer out of Bilibili's experiment, and stops working on the day fetch becomes the only loader.
- **Racing every fragment on two hosts.** It would follow the fastest host fragment by fragment, and double both the viewer's traffic and Bilibili's origin pulls.
- **Reordering `backupUrl` instead of routing.** The player only moves on errors and timeouts, so a better order doesn't help with a slow host.
- **A standing preference for either tier.** In the tables above each tier wins, depending on the video and the hour.
- **Warming edges or prefetching.** Only the race range is fetched twice.
- **Live rooms.** They have their own design in progress. The session table and the race could be shared later.

## Decisions

The maintainer delegated these on 2026-09-27. Each follows from the measurements above.

1. **`mode` is ignored under auto and its row hidden; fixed selection keeps it.** Force plus auto was the configuration that did the most damage in the field report, and its purpose, getting off a mediocre assigned host, is what the engine now does with evidence. A saved `force` stays in storage and applies again under fixed selection, where "send everything to this server" is a meaningful request. The row is renamed 适用范围 with options 仅 P2P/PCDN 节点 and 所有视频请求, which is what it means there.
2. **The boost button is replaced by 测试其他线路.** A viewer who sees stutter should have something to press that acts now and shows a result. The old button silently saved a permanent setting and reloaded the page, losing the playback position. The new one runs one race under the same rule as an automatic race, saves nothing, and appears only after a stall or when the server measures short. Manual tests are spaced ten seconds apart.
3. **Synthetic timeouts are on, with a self-check.** They are verified on the real player in Chromium, and nothing in them is browser-specific beyond `abort()`. Because Safari is unverified, the page watches for the player's retry of the same range within 3 s after each one; if it doesn't come, synthetic timeouts are switched off for the page and the report records it. The worst case is one missed retry per page, after which switches apply to later requests only. Only a first attempt of a range is ever ended this way.
4. **No history-driven race on the first fragment, for now.** The first-fragment check already catches a cold host within about a second, so the gain would be about a second on some starts, paid for with a race before there is any evidence. It can be added once field reports show startup is where time is lost. Host history is still kept; it orders challengers.
5. **`rewriteAkamai` has no effect under auto and its row is hidden there.** The Akamai URL Bilibili issues is one of the two assigned hosts and was the fastest host for one cold video; rewriting it away, as the field report's config did, removed a good candidate. It keeps its meaning under fixed selection.

## Implementation notes

Where the code refines the design above, and why:

- **Short races are decided at the first finisher**, not after a grace period. In the first real-page run the 300 ms grace was half the time between detecting a stuck fragment and the player's retry completing.
- **A stuck fragment moves the video only against the host's own record** (see [Choosing](#choosing-the-next-host)). In a Chromium run on a cold 4K video, `mirrorcos` had delivered 41 MB at 16.8 Mbps when one fragment got no first byte with under 3 s buffered. The stuck request's rate was 0, so any finisher won, and the video moved to `tf-all-tx`, which had taken 2.2 s for 768 KB: a third switch in a minute, for one bad connection. The fragment still needed rescuing; the video didn't need to move.
- **Stuck detection looks only at requests on the video's host.** A retry sent to another host for a moment, after a failure or a hang, had been judged as if it were the video's host being slow.
- **A race can outlast the request it was for.** The engine notices a missing first byte after 1 to 1.5 s, the player gives up on it at about 2 s, and a race against mainland mirrors takes up to 2.2 s. If the player's own timeout ends the request first, the engine hands it no second timeout (after `abort()` the request reads `readyState` 0, which the first check missed), and the error that timeout records is not held against the host as an earlier failure: it is the same hang. Either way the next race may start 3 s later, so a second hang still moves the video; in the first real-page test of this path the long no-switch cooldown had applied instead.
- **A long race can outlast the fragment it was for.** In the first measured runs of the finished build a fragment slowed near its end, the race for it concluded a second after it had arrived, and the player had already begun the next one on the old host. Nothing ended that one, and it ran into the player's 5 s timeout. The fragment that is in flight when the race ends is the one that gets moved now.
- **Same range again means the last one failed.** The player loads one fragment of a kind at a time, so a new fetch closes the one before it. That happens before the new fetch is routed: a retry is often the first sign that its host failed, and it has to go to another one, as an XHR's retry does. If it asks for the same range (or, in group 3, the same end of range), the earlier one is recorded as failed. The exception is one the player aborted within 4.5 s. The player's own total timeout is never under 5 s, so that was a seek.
- **Unknown hosts score as the lower median and ties go to mainland mirrors** (see [Choosing](#choosing-the-next-host)). The order of the pool at the time would otherwise have made `mirroraliov`, the worst host for US viewers, every new viewer's first choice.
- **A host counts as measured only after 128 KB.** The player fetches init and index segments of a few KB from both issued hosts; counting those as measurements kept Akamai out of the first challenger slot.
- **The engine ticks only after a video fragment has been requested, only on player pages, and never in a hidden tab.** Home-page hover previews load playurls too.
- **The required rate only goes up within a video.** It is the highest video bitrate the player has requested, so auto quality can't hide a slow host by stepping down. A viewer who lowers the quality by hand is still judged against the higher one, which can cost an extra race; bounded by the cooldowns.
- **A bangumi page hands over an episode's playurl in two ways.** The episode it opens on is inline in `window.__playinfo__`, with the DASH data under `result.video_info`. When the viewer changes episode in the page, it calls `fetch` on `/ogv/player/playview` and reads the answer with `response.json()`; there the DASH data is under `data.video_info`. That parse is the browser's own and never calls `JSON.parse` on the page, so the fetch hook is the only place the episode's table can come from. Up to 0.5.1 the hook didn't match that URL and the table builder didn't read that shape: an episode reached this way had no table, reported a required rate of 0, and was never raced. Seen logged out in Chromium and WebKit; the request was a POST with a JSON body in all but one load, which sent a GET with the same parameters in the query.
- **The bangumi page's DRM check fetches a playurl too, and it is not the episode's.** `drm-pre-detect` requests `/ogv/player/pre/check/drm` by XHR on every load and gets the same `data.video_info` shape back for a Widevine test clip: one file with its own `cid`, the same on both seasons tried, 24 minutes at 23–122 kbps. The script reads the head of one video and one audio file of it, bytes 0–4601 and 0–4497, which is each file's init segment and index. In some WebKit loads it reads one or both init segments again (0–1113 and 0–997). Nothing plays the clip.
- **The clip is not a video, and the engine skips it.** Any video request makes its session the current one, so the check's read did that for the clip. On a page that plays, the report and the panel described the clip for 0.1–0.3 s, until the player's next fragment. On a page whose episode can't be played nothing follows the check, and the panel read "Playing smoothly" and named a server for as long as the page stayed open. The two reads were also counted as requests on their hosts, and a failed one went into the failure history that orders challengers. Now the clip's session is marked when its playurl is read, and its reads are skipped the way live segments are. Its playurl is recognised by two things together. `data` holds `video_info` and nothing else, where an episode's playurl has nine to eleven keys there, `arc` among them, whether inline or fetched. And `video_info` names a `drm_tech_type`, which alone would not do, since a protected episode's playurl may name one too. The request URL would be the surer sign, but the body is parsed by the page's own axios and reaches the script through the `JSON.parse` hook, which knows nothing of the request. Both ways of being wrong are covered. If the answer gains a field, the clip is treated as a video again, as before. And the mark hides only requests that start at byte 0: one further into a file lifts it, so a video that is played is tracked from its first fragment whatever its playurl looked like. The speed card still counts the check's bytes, since it counts every media transfer on the page.
- **Routing state lives in the page.** A schema bump (4) resets an auto config's saved `pcdnHost`, which 0.4.x rotation could leave pointing at any host, and the 0.4.x ranking caches are deleted at boot.

## Validation so far

- `src/core/routing.js` holds the decisions as pure functions (28 tests in `test/routing.test.js`). `test/v5-engine.test.js` drives the page script end to end with an XHR and a fetch shaped like the player's loaders, a fake clock, a `<video>` with a buffer, and races (47 tests). The suite runs 169 tests, and `browser/smoke.spec.js` runs 20 more against a mock page in Chromium and in WebKit, two of them on fetched fragments.
- **Chromium, real player, logged in, highest quality**, with the assigned host made slow by pointing the page's playurl at `mirroraliov` (1–2 Mbps for any file from this network). Two runs on two cold videos:

| | run 1 (1080P, 1.6–2 MB fragments) | run 2 (720P, 1–1.7 MB fragments) |
| --- | --- | --- |
| stuck fragment noticed after | ~1.9 s | 0.9 s |
| race | `mirrorali` 768 KB in 272 ms, `tf-all-hw` cut | `mirrorali` 768 KB in 717 ms, Akamai still running |
| player's retry on the winner | 1.66 MB in 282 ms | 1.65 MB in 529 ms |
| after the switch | 22–47 Mbps per fragment, buffer 8.6 → 70 s in 8 s | 16.5 Mbps estimate, buffer 4 → 70 s in 24 s |
| stalls after startup | none | none |
| synthetic timeouts / retries seen | 1 / 1 | 1 / 1 |

- Control: the first attempt at run 1 happened in a background tab, where the engine stands aside by design. With the same slow host, the player sat at a startup stall for about 13 s, fetching a 2 MB fragment at 2.1 Mbps.
- On the same cold video with the real assignment (`mirrorcosov`, 4.6 Mbps against 3.2 needed, around 08:00 Beijing), the engine did not race, as intended.
- **A fragment that hangs on a host that keeps up** (Chromium, logged in, a popular video at 4K, build `6d6fc71`). Right after a seek to an unbuffered position, the harness sent one video fragment to an unroutable address (192.0.2.1), so it got no first byte. In three runs the race judged the host on its record (`mirrorcosov` at 181 and 67 Mbps, Akamai at 28 Mbps) and moved only the fragment: no switch, and the panel kept 原生线路. When the race finished before the player's 2 s timeout, the synthetic timeout sent the retry to the winner (Akamai, 768 KB in 380 ms) and playback resumed 2.5 s after the seek. When the player's timeout finished first, the engine handed no second timeout and the player's own retry went through. Two errors on one host within 30 s still moved the video, by the errors trigger. A hang with more than 3 s buffered is left to the player's timeout, which moves that representation to the next URL in its list.
- **Fetched fragments, real player** (2026-12-30, Playwright's Chromium and WebKit, signed out, `BV1pJ2yzcEjX`, one load each, 0.3 Mbps required). The group was set to 3 before the player read it, and the first video fragment of 128 KB or more was held without an answer. The race started 1.3 s later in Chromium and 1.1 s in WebKit. The player retried on the winner within 160 ms and 370 ms of the start of the race, and went on from there: one early ending each, one retry each, no error shown, and a buffer of 20 and 30 s at the end of the run.
- **Fetched fragments, Bilibili's fetch loader on a mock page.** The loader was cut from `core.1193563c.js` and given 1.5 MB fragments of a 3.75 Mbps stream, with an assigned host that answers at once and then sends 1.1 Mbps. The first fragment was ended after 2.7 s with 364 KB received, resumed on the winner from there, and was complete and byte for byte right at 3.0 s. The next ones took 0.3 s each. The two engines gave the same result. Without this change nothing was raced, and the first fragment waited for the player's own total timeout (10 s in this setup) and was complete at 10.1 s. The player then moved to its next URL by itself, which was a fast one here. A host that is too slow for the stream but finishes each fragment inside the timeout is never left that way.
- **The long race, on a stand-in for the player** (2026-12-30, 16:06–16:21 PST, 08:06–08:21 Beijing). The stand-in downloads like the player, with its fragment length, timeouts and retries, and decodes nothing. The bytes are real and had not been requested before, from files with almost no views, cut into fragments for a 20 Mbps stream. The build before this change and the one after it took turns. Each run started, played for up to 20 s and then seeked to an unbuffered position:

| | before | after |
| --- | --- | --- |
| Chromium, XHR: runs | 5 | 5 |
| time stalled in the first 20 s of playback | 6.5–10 s in every run | none in any run |
| seek until it plays | 6.6 and 8.0 s; not within 15 s in the other three | 2.4 s (1.5–3.2) |
| finished fragments, Mbps | 7.7 (5.5–10.9) | 32 (28–43) |
| start | 7.4 s (6.0–16.1) | 6.5 s (5.3–7.6) |
| Chromium, `fetch`: time stalled | 15 and 10 s | none in four runs |
| WebKit, XHR: time stalled | 10 and 10 s | none in two runs |

  Starting is hardly faster: the first fragment is most of the way in by the time the race is over. At 8 Mbps the race is the short one as before, and two runs each way differed only by chance, including one 2.9 s stall with the new build after Akamai hung on a fragment.
- Safari: the maintainer tested the installed build and found no functional problems. `synthetic.noRetry` in the report shows whether the synthetic timeout ever failed there.

## Reproducing

- The measurement scripts behind the tables, one for a terminal at logged-out qualities and one for a logged-in tab at the account's highest quality, are in PR #38's history rather than the repository. Neither writes a URL or query string into its results. The ones behind the long race, with the stand-in and a longer report, are on the branch [`claude/speed-limit-694652`](https://github.com/realzza/bilibili-accelerator/tree/claude/speed-limit-694652/scripts/research).
- The iframe harness runs a build, or a test hook, at document start on a real video page: fetch the page's HTML with credentials, insert the script at the top of `<head>`, and `document.write` the result into a full-viewport same-origin iframe. It works in Chromium. In WebKit the frame's media requests go out without a `Referer` and fail, so Safari needs the build installed.
- Bilibili answered 412 after about a dozen automated page loads in a session. The mock page in `browser/` covers most of what a real one would.
- The player facts come from `s1.hdslb.com/bfs/static/player/main/core.ba67b466.js`, and those about fetch from `core.2720edfa.js` and `core.1193563c.js`: the fragment loader and its timeouts are in the `HTTPLoader` and `XHRLoader` factories, and the retry defaults in `MediaPlayerModel`.

## Limits

- One network, US West. Viewers in Japan, Southeast Asia or Europe may get other hosts assigned; history is what adapts to that.
- Peak hours in China aren't in these tables.
- The long race has run on the stand-in, not on the real player with the extension installed, and not in Safari itself. The three removed mirrors were checked from US West only.
- The synthetic timeout is verified in Chromium only; in Safari it is guarded by the retry self-check. Ending a fetch early is verified in Chromium and in Playwright's WebKit, not in Safari itself.
- A fetched fragment that is answered and then trickles is noticed later than one loaded by XHR: after its size divided by 1.3× the required rate, about 2.5 s for 1.5 MB at 3.75 Mbps, against about 1 s.
- Whether signed-in viewers get the `cdn_fetch` experiment hasn't been checked.
- Several per-host numbers are single samples. They show large gaps, not calibrated thresholds. The 1.2×, 1.3× and two-thirds factors are starting points, to be tuned from field reports.
