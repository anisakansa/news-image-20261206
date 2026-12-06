# 6 December 2026 — The World in One Image

[![make.fun · news-image-20261206](https://make.fun/badge/news-image-20261206.svg)](https://make.fun/bounty/news-image-20261206?utm_source=github&utm_medium=readme&utm_campaign=news-image-20261206)
[![rank](https://make.fun/badge/news-image-20261206/anisakansa/news-image-20261206/rank.svg)](https://make.fun/bounty/news-image-20261206/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=news-image-20261206)
[![reward](https://make.fun/badge/news-image-20261206/anisakansa/news-image-20261206/reward.svg)](https://make.fun/bounty/news-image-20261206?utm_source=github&utm_medium=readme&utm_campaign=news-image-20261206)

A program that sums up Sunday 6 December 2026's world news in one image —
a newspaper front page with the day's six biggest stories from the United
States, China, Pakistan, the Middle East, Ukraine, and the tech world.

## The six stories

1. **United States** — First U.S. military execution since 1961: former Army
   Maj. Nidal Hasan, who killed 13 at Fort Hood in 2009, executed by firing
   squad at Fort Hood, Texas.
2. **China** — Tunnel fire kills 26 in Fujian: a truck fire in the Jikeng
   tunnel on the Shenyang-Haikou expressway.
3. **Pakistan** — Mine siege ends, 8 hostages dead: troops killed all seven
   gunmen at Barrick's Reko Diq copper-gold mine; victims include one
   Australian and two South Africans.
4. **Middle East** — Saudi-led coalition launches a decisive military response
   after Houthi attacks; Houthis threaten sites in Riyadh.
5. **Ukraine war** — MI6 chief: over 600,000 Russian troops killed since the
   full-scale invasion nearly five years ago.
6. **Technology** — OpenAI and Anthropic say their latest models found
   weaknesses in internet cryptography; both told the U.S. government.

Sources are listed per story in [SOURCES.md](SOURCES.md).

## How it works

`main.ts` (Node 22, stdlib only, no network) renders a 1024×1024 PNG with a
hand-written 5×7 bitmap font and a from-scratch PNG encoder (zlib + CRC32).
Fully deterministic: two runs write byte-identical files.

```sh
MAKEFUN_OUTPUT_DIR=out node main.ts   # writes out/entry.png
```

Output: one file, `entry.png` (1024×1024, ~20 KB, well under the 1 MiB cap).

## License

MIT — see [LICENSE](LICENSE).
