# How fast can it go, and where it stops

> Research, December 2026. This branch holds the report, the scripts (`scripts/research/`) and the prototypes (`scripts/research/proto/`). The better race and the new pool have since been built into the extension in [PR 59](https://github.com/realzza/bilibili-accelerator/pull/59); see [As built](#as-built). Splitting a fragment over several connections and the longer timeout stayed prototypes.
>
> Measured on 2026-12-30, 14:05–15:16 PST (06:05–07:16 Beijing, off-peak there) from one network in US West, on Wi-Fi. Host speed changes with the hour in China and with the viewer's region, so read the tables as one afternoon in one place.

## Short answer

For popular videos, and for cold ones up to 1080P60, the extension is fast enough. For a cold 4K video it is not, and the reason is which host it picks, more than how many connections it opens.

1. **On a 20 Mbps stream nobody has watched, the current build stalls.** It delivers 16 Mbps of finished fragments, native 7. A multi-connection downloader delivers 63 to 88.
2. **One connection is enough, if it goes to the right host.** `mirrorali` and `mirrorbos` carry 30 to 100 Mbps on one warm connection. The engine doesn't find them: its race reads 768 KB on a new connection, which measures TCP slow start. Akamai wins that race in half a second and then holds 15 to 20.
3. **A race that reads far enough fixes it.** With 3 MB from three hosts, compared by the rate after the first megabyte, a cold 4K stream plays without a stall: seeks go from more than 6 s to 2 s, the useful rate from 16 to 38 Mbps, still on one connection.
4. **Several connections buy two to three seconds more** at the start of such a video, at the price of standing in for the player's requests. On a popular video they buy nothing.
5. **The bottleneck is never the local line** (530 Mbps here). In order: an overseas edge relaying from origin (2–30 Mbps), slow start over a 0.2 s round trip, and what a mirror gives one connection (25–100 Mbps).

The recommendation was to ship 3 and leave 4 out; see [Recommendation](#recommendation).

## The local line is not the limit

| check | result |
| --- | --- |
| `networkQuality -s` | 525 and 532 Mbps down, 547 up |
| ping to the router, idle / under that load | 3.7 ms / 31 ms average, 95 ms at worst, no loss |
| 6 MB of a popular video from `mirrorakam`, three new connections in a row | 112 → 145 → 163 Mbps; at another offset 68 → 149 → 154 |
| the same from `mirrorcosov` | 21 → 80 → 84 Mbps; at another offset 15 → 84 → 83 |

The last two rows are the control (`edge.mjs`). The first request for some bytes may have to be relayed from origin. The second and third find them at the edge and show what the line between here and the edge carries, even on a new connection: 80 Mbps and more. So a slow fragment is not slow in the house or on the last mile.

## One connection

New connection, 3 MB, then 6 MB more on the same connection, each at offsets nobody had asked for. A 480P file with almost no views, three or four rounds in random order. Medians in Mbps.

| host | protocol | connection setup | first 0.75 MB | 0.75–2 MB | 2–3 MB | next 6 MB, warm (range) | not finished in 15 s |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `mirrorakam` (issued) | HTTP/1.1 | 69 ms | 9.9 | 32 | 31 | 27 (26–30) | 0 of 3 |
| `mirrorcosov` (issued) | HTTP/2 | 138 ms | 7.0 | 9.4 | 11 | 3.5 (1.6–4.9) | 3 of 4 |
| `mirrorbos` | HTTP/2 | 613 ms | 5.0 | 39 | 81 | 66 (65–67) | 1 of 4 |
| `estgoss` | HTTP/1.1 | 586 ms | 6.8 | 39 | 56 | 61 (60–62) | 0 of 3 |
| `mirror14b` | HTTP/2 | 482 ms | 6.0 | 40 | 66 | 45 (40–53) | 0 of 4 |
| `tf-all-hw` | HTTP/2 | 796 ms | 4.2 | 36 | 71 | 33 (32–49) | 0 of 4 |
| `mirrorali` | HTTP/2 | 593 ms | 5.2 | 42 | 51 | 30 (18–30) | 0 of 3 |
| `mirrorcos` | HTTP/2 | 1043 ms | 3.5 | 38 | 37 | 28 (23–29) | 0 of 4 |
| `mirror08c` | HTTP/2 | 744 ms | 6.8 | 31 | 70 | 27 (27–28) | 0 of 3 |
| `tf-all-tx` | HTTP/1.1 | 1393 ms | 3.1 | 11 | 18 | 23 (15–28) | 0 of 4 |
| `mirrorbd` | HTTP/2 | 705 ms | 4.3 | 6.4 | 7.5 | 6.8 (one round) | 0 of 1 |

Three limits show in it, in the order they bite.

1. **Origin fetch, on an overseas edge.** `mirrorcosov` answers in 30–150 ms and then relays a cold file at 2–11 Mbps. Nothing on the client changes that rate; it can only ask somebody else, or ask for several parts at once.
2. **Slow start across the Pacific.** With a round trip of 0.18–0.2 s, a new connection to a mainland mirror delivers its first 0.75 MB at 3–7 Mbps and the third megabyte at 40–80. Setup costs another 0.5–1.4 s before that. A warm connection pays neither.
3. **What a mirror gives one connection.** 25–65 Mbps, steady per host. No limit tied to the video's bitrate showed up: the files are encoded at 0.4–0.8 Mbps, and their URLs carry a `bw` parameter, yet they arrived at up to 80 Mbps.

The second point also means the engine's 768 KB race, which runs on new connections, measures slow start: it reads about 5 Mbps from hosts that go on to carry 30–65.

### The candidate pool was out of date

Three of the eight mirrors in the pool of 0.5.2 no longer serve this network. `mirroraliov` answers 403 (checked on three files), `mirrorhwov` doesn't resolve, and `mirrorhw` redirects to a host outside `bilivideo.com`, which the browser follows (14–28 Mbps). A race that draws one of the first two has one challenger left. Four hosts that weren't in it serve every file tried and are among the fastest: `mirrorbos`, `mirror14b`, `mirror08c` and `estgoss`.

## Several connections

8 MB on new connections, then 8 MB more on the same ones; 1 MB pieces, four rounds. These are Node connections, each a TCP connection of its own. Medians (range) in Mbps.

| to | connections | new | warm | rounds with an unfinished phase |
| --- | --- | --- | --- | --- |
| `mirrorali` | 1 | 14 (10–35) | 28 (0–64) | 1 of 4 |
| | 2 | 24 (17–30) | 39 (20–52) | 0 |
| | 4 | 29 (27–42) | 57 (36–81) | 0 |
| | 8 | 40 (22–51) | 69 (20–126) | 0 |
| `mirrorakam` | 1 | 20 (14–23) | 20 (16–26) | 0 |
| | 4 | 31 (30–122) | 89 (86–316) | 0 |
| | 8 | 36 (36–37) | 39 (35–113) | 0 |
| `mirrorcosov` | 1 | 8 (0–10) | 2 (0–5) | 2 of 4 |
| | 4 | 8 (6–32) | 28 (6–34) | 0 |
| | 8 | 20 (4–42) | 7 (6–64) | 1 of 4 |
| `mirrorali` again, with the rounds below | 1 | 32 (0–35) | 41 (39–55) | 1 of 4 |
| 2 mainland hosts | 1 each | 19 (4–24) | 20 (4–39) | 2 of 4 |
| 4 mainland hosts | 1 each | 29 (26–31) | 56 (4–65) | 1 of 4 |
| 4 mainland hosts, 512 KB pieces | 2 each | 35 (29–37) | 60 (55–85) | 0 |
| 8 mainland hosts | 1 each | 23 (16–29) | 21 (4–67) | 1 of 4 |
| 8 mainland hosts, 512 KB pieces | 2 each | 28 (18–32) | 28 (4–72) | 1 of 4 |

- **On one host, more connections help, with less than proportional gain.** `mirrorali` goes from 28 Mbps on one warm connection to 39, 57 and 69 on two, four and eight. That is the per-connection limit being multiplied.
- **A browser can't do that on most of these hosts.** It puts every request to an HTTP/2 host on one TCP connection, whatever the page asks for. "Eight threads" to `mirrorali` are eight streams on one connection. Only the HTTP/1.1 hosts (Akamai, `estgoss`, `tf-all-tx`) get several, at most six at a time. So a page that wants more than one connection has to spread over several hosts.
- **More hosts is not simply better.** One piece on a slow or hanging host holds up the whole download: eight hosts did worse than four, and in 5 of the 20 multi-host rounds the 15 s ran out on a piece that never came. Splitting without a way to rescue a late piece can be slower than one connection.

## How fast is fast enough

The player appends whole fragments of about five seconds and stops at about 72 s of buffer. With a stream of R Mbps and a delivered rate of T:

- **Playback doesn't stop** as long as T stays above R. With the usual ups and downs, 1.5 R is comfortable.
- **Starting and seeking wait for one or two fragments**, so they take 5 to 10 R / T seconds. In every 4K seek on the real player it was two. At 5 R that is one to two seconds.
- **Past that nothing changes for the viewer.** The buffer fills a few seconds sooner and the line then sits idle.

| stream | bitrate, from playurls seen that day | 1.5 R: no stalls | 5 R: seeks in one to two seconds |
| --- | --- | --- | --- |
| 1080P60, video with few views (AVC only) | 3.4–10.2 Mbps | 5–15 | 17–51 |
| 4K60, popular video (HEVC or AV1) | 6.8–7.6 | 10–11 | 34–38 |
| 4K60, video with few views (AVC only) | 16.9–27.7 | 25–42 | 85–139 |

Videos with few views are the hard case twice over: no edge holds them, and Bilibili has only made the AVC version, at three to four times the bitrate of the HEVC or AV1 one.

The player adds a cliff of its own. It gives a whole fragment 5 to 10 s, whatever its size, and throws away what has arrived when the time is up. A 4K AVC fragment is 12–19 MB. At 20 Mbps the player cuts it off near the end and starts again from nothing, so a line that is 80% fast enough delivers close to nothing.

## Playback, side by side

A stand-in for the player (`player/vplayer.js`) runs in Chromium on a local page served as `https://www.bilibili.com/`, so requests carry the right `Referer` and Bilibili's site is never loaded. It downloads the way the player does: one XHR per five-second fragment, its URL index, timeouts and retries (see "The player" in [vod-routing.md](vod-routing.md)). It decodes nothing. The media is real: bytes nobody had asked for, from 480P files with almost no views, cut into fragments as large as the tested bitrate needs. Methods take turns in random order within each round. Each run starts, fills 20 s of buffer, seeks to an unbuffered position and fills 10 s.

- **native**: the player alone.
- **current**: this repository's build at `4106467` (0.5.2 plus the merged redesign), with no saved history.
- **better race**: the current build with three prototype parts, still one connection per fragment (see [Prototypes](#prototypes)).
- **split on demand**: the current build plus a prototype that brings in more hosts for a fragment one host can't deliver in time.
- **BTR core**: the download core of Bilibili-thread-ripper at `33afa82` (2026-12-27), driven the way its full takeover drives it, in its mainland mode, which its own benchmark uses. Its own player isn't run, so this is its downloader, not the product.

### 20 Mbps: a 4K video nobody has watched

| | native | current | better race | split on demand | BTR core |
| --- | --- | --- | --- | --- | --- |
| rounds | 4 | 4 | 3 | 4 | 5 |
| start, s | 8.3 (6.4–18.1) | 7.2 (6.5–7.4) | 4.9 (4.8–5.6) | 3.1 (2.7–3.8) | 1.9 (1.9–2.0) |
| 20 s buffered, s after start of loading | never within 20 s of starting | never | 18.4 (13.2–24.1) | 8.7 (7.4–12.1) | 5.7 (5.4–6.2) |
| time stalled in the first 20 s of playback | 10 s in every round | 0.1, 0.3, 6.9 and 10 s | 0 | 0 | 0 |
| seek until it plays, s | not within 15 s, 4 of 4 | 6.3; once not within 15 s | 2.1 (1.7–2.4) | 2.0 (1.7–3.8) | 0.8 (0.6–1.1) |
| useful rate while filling, Mbps | 7 (5–8) | 16 (8–19) | 38 (33–45) | 63 (50–67) | 88 (80–92) |
| downloaded but not used | 51–57% | 27–56% | 9–10% | 4–10% | 11–28% |
| TCP connections | 4 | 7 | 4 | 4 | 20 |

"Useful rate" is the bytes of finished fragments over the time spent. It isn't the rate on the wire: the player throws a fragment away when its time is up, so native downloads at about 17 Mbps and keeps 7. "Not used" includes the race and, for BTR, segments it had started ahead when the run seeked or ended.

### WebKit

The same at 20 Mbps in Playwright's WebKit, two rounds each:

| | native | current | better race | split on demand |
| --- | --- | --- | --- | --- |
| start, s | 16.2, 16.5 | 7.3, 8.1 | 5.3, 5.6 | 2.9, 3.2 |
| time stalled in the first 20 s of playback | 10 s, 10 s | 6.8 s, 7.5 s | 0 | 0 |
| seek until it plays, s | not within 15 s, twice | 6.1, 6.3 | 2.0, 2.5 | 1.8, 2.5 |
| useful rate while filling, Mbps | 5.5, 5.5 | 11, 11 | 38, 40 | 58, 66 |

### 8 Mbps: a 1080P60 video nobody has watched

| | native | current | better race | split on demand | BTR core |
| --- | --- | --- | --- | --- | --- |
| rounds | 4 | 8 | 8 | 4 | 4 |
| start, s | 12.5 (11.7–13.3) | 2.9 (1.9–7.6) | 3.9 (1.8–13.1) | 2.7 (2.5–3.5) | 1.6 (1.6–1.6) |
| 20 s buffered, s | 20.7 (18.4–25.2) | 11.4 (9.4–21.0) | 11.1 (7.2–16.3) | 6.3 (5.8–12.7) | 5.0 (3.5–6.3) |
| time stalled in that time | 0 | 0; 1.0 s in one round | 0; 0.2 s in one round | 0 | 0 |
| seek until it plays, s | 1.9 (1.6–3.0) | 2.1 (1.7–3.3) | 1.2 (0.8–1.8) | 1.5 (1.1–1.9) | 0.6 (0.5–0.8) |
| useful rate while filling, Mbps | 12 (11–13) | 21 (13–26) | 22 (12–28) | 32 (19–34) | 43 (32–69) |

At this rate the current build already does its job: the first race takes the fragment off `mirrorcosov` after a second and Akamai's 16–38 Mbps is two to four times what the stream needs. Native spends its first ten seconds waiting on `mirrorcosov` and then plays. The better race buys a quicker seek and nothing else, and starts no sooner, because it takes longer to decide. That argues for using it only on streams the short race can't serve.

The 13.1 s start is a flaw the prototype had at first. The race judged that the fragment in flight would finish sooner where it was, and then `mirrorcosov` slowed down with nothing left to end the request, since the longer timeout had removed the player's own. The prototype now ends such a request once starting over would have been quicker, and the last four of the eight rounds ran with that change.

### 6.8 Mbps: a popular 4K video, AV1

A video with 345,000 views, its bytes read once beforehand so that the edge has them, two rounds each. 15 s of buffer instead of 20.

| | native | current | BTR core |
| --- | --- | --- | --- |
| start, s | 0.7, 0.8 | 0.7, 0.7 | 1.6, 1.7 |
| 15 s buffered, s | 1.4, 1.5 | 1.5, 1.5 | 3.5, 4.2 |
| seek until it plays, s | 0.2, 0.2 | 0.3, 0.3 | 0.5, 0.7 |
| useful rate while filling, Mbps | 90, 96 | 88, 90 | 32, 38 |
| downloaded but not used | 0 | 0 | 18%, 24% |
| TCP connections | 1 | 1 | 17 |

The current build saw a fast host, did nothing, and performed as native did. One connection to an edge 30 ms away beats many across the Pacific.

### The real player

Chromium, signed in, a 4K60 travel video with 166 views, AVC at 27.7 Mbps, one page load. Quality fixed at 4K, seeks to positions nobody had loaded, methods in turns. The build can't be loaded into that page at the start, so this compares what the parts lead to: "one good host" sends the 4K fragments to `mirrorbos`, the host the better race had picked, with the longer timeout; "split" is the prototype itself.

| | native | one good host | split on demand |
| --- | --- | --- | --- |
| seek until it plays, s | not within 24 s, 2 of 2 | 5.6, 3.9, 3.7 | 2.9, 3.4, 4.2 |
| 10 s buffered after the seek, s | – | 10.1, 5.2, 8.4 | 5.4, 6.7, 8.2 |
| a fragment of about 18 MB | not finished: given up at 5 s with 11 MB, timed out at 10 s with 14 | 2.0–3.0 s | 1.2–2.2 s |

Two more seeks on auto quality went the same way (6.8 s with one host, 5.3 s split), and the player stayed at 4K. A native seek on auto after that came back at 1080P60. The real player started playing only once it had a second fragment, so everything takes longer than on the stand-in.

Both native seeks went the same way: the player gave up the first fragment after 5 s, the next one ran out of its 10 s with 14 of 16–18 MB, and it began again on the other host. That is the cliff described above.

## Prototypes

All four are separate files, loaded after or around the unchanged build of the time.

| part | file | what it does | size | keeps one connection per fragment |
| --- | --- | --- | --- | --- |
| current pool | `proto/pool.js` | drops the three dead mirrors, adds `mirrorbos`, `mirror14b`, `mirror08c` | a list, plus a config migration | yes |
| longer timeout | `proto/lift.js` | raises `xhr.timeout` to 30 s before `send()` for fragments over 2 MB, so one that is arriving isn't thrown away | 14 lines | yes |
| better race | `proto/race.mjs` | for streams over 12 Mbps on a slow host: 3 MB from three hosts instead of 768 KB from two, compared by the rate after the first megabyte; the fragment in flight moves only if starting over is quicker than waiting | about 35 lines changed in the engine | yes |
| split on demand | `proto/split.js` | a fragment starts as one request; if it won't arrive in time, up to four hosts take 1 MB pieces from its far end; the player's XHR is answered from the assembled buffer | about 215 lines, plus what it takes to maintain a stand-in for the player's XHR | no |

"Better race" in the tables is the first three together. It ran for every stream over 5 Mbps; after the 8 Mbps rounds the threshold went up to 12. The pool and the longer timeout alone change little (two rounds at 20 Mbps: 7.4 s to start, 6.2 s to seek, 3–5 s stalled, 13 Mbps useful): the engine still picks Akamai, because Akamai wins 768 KB on a new connection, and Akamai then holds 15–17 Mbps. With the 3 MB race every run at 20 Mbps moved to `mirrorali` or `mirrorbos` once, in its first three seconds, and stayed there without another race.

`proto/split.check.mjs` checks the split prototype offline in Chromium and WebKit: hosts that are fast, slow, silent or refusing, an abort, and nothing answering at all. The assembled bytes matched every time, an abort stopped every request, and a fast host saw one request.

Race alone, without the other two parts, got most of the way at 20 Mbps in three rounds: seeks in 2.5 s (1.9–3.0) and 27 Mbps useful (21–37), with 4 s stalled in one round. The new pool matters because the race can only find what it is given.

### Smaller ideas

| idea | verdict |
| --- | --- |
| race sooner | Little left. A 4.9 s start is about 0.9 s to notice, 2.2 s to race and 1.7 s for the fragment. Racing at page load would save the first part and race on every popular video too. |
| warm the connection before switching | Already happens. The race leaves its winner with a warm connection, and the first fragment after a switch ran at 40–96 Mbps. |
| use the bytes the race fetched | Saves up to 3 MB of the first fragment, about 0.4 s, and needs the same stand-in for the player's XHR as splitting. |
| a longer timeout by itself | No gain (above), and it takes away the player's own way out. |

## What each step buys

At 20 Mbps, medians:

| step | start | seek | stalls | cost |
| --- | --- | --- | --- | --- |
| current build | 7.2 s | 6.3 s, or not at all | in every round | – |
| better race and new pool, one connection | 4.9 s | 2.1 s | none | about 50 lines in the engine and its tests; up to 9 MB for a race, once per video in every round with both, only where the host can't carry the stream |
| split on demand | 3.1 s | 2.0 s | none | about 215 lines and the player's XHR replaced for large fragments; the same again for `fetch`, which part of Bilibili's visitors now get |
| BTR core, 8 to 16 threads and more | 1.9 s | 0.8 s | none | 1,847 lines for the download core alone, 2,000 more for its player; about 20 connections; 11–28% downloaded and not used |

The first step removes the stalls. On videos this heavy, splitting then takes about two more seconds off a start and up to one off a seek, and BTR's core three and one. On a popular video neither gains anything.

## Recommendation

1. **Ship the better race and the new pool.** Limit it to streams over about 12 Mbps on a host that is short; leave everything else as it is. It fits the engine as designed and changes nothing in how the extension presents itself.
2. **Leave the player's timeout alone, for now.** With the better race the timeout is rarely reached, and lifting it removes a safety net, which is how the 13 s start happened. The three rounds of the race without it had one player timeout between them, on Akamai, before the video had moved to a mainland host.
3. **Don't ship splitting.** It makes the extension a downloader that stands in for the player's requests. What it adds after the better race is about two seconds at the start of an unwatched 4K video. That is a change of positioning, so it is the maintainer's call; the prototype is here if the answer changes.
4. **Don't chase the last factor of two.** BTR's core is the fastest thing measured here on cold videos. Matching it means matching its size.

## As built

PR 59 has the better race and a pool with `mirrorbos` and `mirror08c`. It differs from the prototype in four ways.

- **`mirror14b` is not in the pool.** The extension already treats it as PCDN and would rewrite requests on their way to it.
- **The player's timeout is untouched**, as recommended. The prototype measured above had raised it.
- **The current host is judged past its own ramp too**, by what the fragment got over the last second of the race.
- **The fragment moved is the one in flight when the race ends.** Without the longer timeout this mattered: a race could end just after the slow fragment had arrived, and the next one, already begun on the old host, ran into the player's 5 s timeout. The first three-second stalls in the finished build came from that.

Measured 16:06–16:21 PST (08:06–08:21 Beijing) at 20 Mbps, in turns with the build of PR 58, on files not used before:

| | before | after |
| --- | --- | --- |
| Chromium, XHR: runs | 5 | 5 |
| time stalled in the first 20 s of playback | 6.5–10 s in every run | none in any run |
| seek until it plays | 6.6 and 8.0 s; not within 15 s in the other three | 2.4 s (1.5–3.2) |
| useful rate, Mbps | 7.7 (5.5–10.9) | 32 (28–43) |
| start | 7.4 s (6.0–16.1) | 6.5 s (5.3–7.6) |
| Chromium, `fetch`: time stalled | 15 and 10 s | none in four runs |
| WebKit, XHR: time stalled | 10 and 10 s | none in two runs |

The start is about 1.5 s slower than the prototype's 4.9 s. Most of these files were assigned to Akamai, which delivers the first fragment at 13–20 Mbps, so it is nearly complete when the race ends. Most of the earlier ones were on `mirrorcosov`, which is slow enough that the fragment is worth starting again.

## Not measured

- Evening peak in China (18:00–24:00 there, 02:00–08:00 PST). Mainland mirrors may be slower then, and the gaps in these tables may not hold.
- Any other network or region.
- BTR as installed, with its own player or its compatibility mode. Only its download core ran, on the stand-in.
- The better race itself on the real player (only the host it picked), and anything in Safari. WebKit here is Playwright's build.
- Fragments the player downloads with `fetch`, except in [As built](#as-built). Bilibili assigns visitors to groups in an experiment, `window.webAbTest.cdn_fetch`; in groups 2 and 3 the player uses `fetch`, and the build measured here doesn't switch hosts for them ([PR 58](https://github.com/realzza/bilibili-accelerator/pull/58) adds that). Every other number here is for XHR, and on the real page `webAbTest` had no `cdn_fetch` entry and the 4K fragments were logged going out by XHR.
- Audio, HDR and 8K. The stand-in loads video fragments only.
- With two to five rounds in most cells, a difference under about a third means little.

## Measuring again

Everything runs from `scripts/research/`. The scripts need `play.json`, a file of playurls keyed by a short name: `{ "name": { "duration": …, "size": …, "vids": [{ "id", "codecs", "bw", "base", "backup": [] }] } }`. Playurls are signed and expire after two hours. Never commit one. Take videos of an hour or more with almost no views; every script asks only for bytes it hasn't asked for before and stops when a file is used up, because an overseas edge is fast the second time.

```
node edge.mjs play.json hot                                   # the last mile, on a popular video
node single.mjs play.json cold1 3                             # one connection per host
node parallel.mjs play.json cold2 samehost 4                  # 1, 2, 4, 8 connections
node parallel.mjs play.json cold3 multihost 4                 # several hosts
node player.mjs --play play.json --videos a,b,c --mbps 20 --rounds 4 \
  --methods native,ours,ours+pool+lift+race,ours+pool+split   # playback; --browser webkit, --btr dir
node player.mjs --play play.json --videos d,e --rounds 2 \
  --builds old=a.js,new=b.js --methods old,new,old+fetch,new+fetch   # two builds, XHR and fetch
node summary.mjs player.jsonl                                 # the tables
node proto/split.check.mjs                                    # offline
```

Check the line first (`networkQuality -s`, a ping to the router), and run one bandwidth test at a time. On a real page, write down `window.webAbTest.cdn_fetch` with every run and keep groups 2 and 3 apart from the rest. A round of five methods at 20 Mbps moves about 500 MB. BTR's files aren't included: get them from its repository and pass the folder with `--btr`.


