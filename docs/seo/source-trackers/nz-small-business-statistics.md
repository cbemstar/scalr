# Source tracker: /nz-small-business-statistics

Used by the monthly refresh (routine "Scalr NZ stats page refresh (monthly)", 3rd of each month, 10:51 AM NZ, first run 3 Jan 2027). Each run checks every source below for a newer edition, updates
`src/content/v4/nz-stats.ts` on a branch, gets an independent fact-check, and opens a preview PR.
Nothing merges without Karan's "put it live".

## Rules for a refresh

- Change a figure only when its source has published a newer edition. Quote it exactly, never round.
- When figures change: add an entry to `statUpdates`, move `UPDATED` / `UPDATED_ISO` to that day,
  update the brief, and append to `docs/seo/fact-checks/nz-small-business-statistics.md`.
- When nothing changed: change nothing. No date bumps, no title edits. A run that finds nothing
  new reports "no change" and opens no PR.
- Meta title: change the year in it only once most figures come from that year's releases.
  Otherwise keep it, so the page keeps the clicks and position it has earned.
- Provisional figures (Stats NZ business demography) are revised in the next year's release.
  Swap them for the revised numbers when that release is out.

## Sources and when to look for the next edition

| Source (id) | Edition used | How often | Next to look for |
| --- | --- | --- | --- |
| Stats NZ business demography (`statsnz-bd-2026`) | At February 2026, released 30 Oct 2026 | Yearly, late October | At February 2027, around late Oct 2027 |
| MBIE small business factsheet (`mbie-factsheet`) | 2025 data, in the 2026 fact sheets PDF | Yearly | 2026 data factsheet |
| MBIE Business Digital Capability (`mbie-digital`) | May 2026 (fieldwork Oct–Nov 2025) | About every 1 to 2 years | Next report; watch MBIE small business research page |
| InternetNZ .nz research (`internetnz`, `-summary`, `-release`) | 2025, published Nov 2025 | Yearly, usually November | 2026 edition (not found on 17 Dec 2026) |
| Stats NZ / MBIE Survey of Business Operations, AI (`sobo-ai`) | 2026, released 26 Nov 2026 | Yearly, late November | SOBO 2027 |
| MYOB Business Monitor (`myob`) | 29 Jul 2026 release | Several releases a year | Any newer Business Monitor release on AI or digital |
| NZ Post eCommerce (`nzpost`) | 11 Jul 2026 release (2025 vs 2024) | Yearly report, mid-year | 2026 report, around Jul 2027 |
| NCSC Cyber Security Insights (`ncsc`) | Q3 2026 (Jul–Sep) | Quarterly | Q4 2026, early 2027 |

## Log

- 17 Dec 2026 (NZ 18 Dec): checked all sources. Added Stats NZ February 2026 counts. No newer
  InternetNZ, MBIE digital capability, MYOB, NZ Post or NCSC editions found.
