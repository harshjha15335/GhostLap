# Skill audit: NVIDIA SkillSpector (re-scan for "LANCE PARKED IT")

**Date:** 2026-12-01 (scans ran 12:54–12:56 UTC)
**Tool:** NVIDIA SkillSpector **v2.13.7** (`skillspector --version` → `SkillSpector v2.13.7`)
**Mode:** `--no-llm` (static analysis only, same mode as the 2026-11-28 scans)
**Raw reports:** `evidence/skillspector/<skill>.json` (unedited SkillSpector JSON output)

## Provenance of the scanner

| Check | Result |
|---|---|
| Official repo | `github.com/NVIDIA/SkillSpector`, owned by the **NVIDIA** GitHub organisation (`owner.type = Organization`) |
| Package | PyPI `skillspector` 2.13.7, uploaded 2026-11-24. Its `project_urls` (Homepage, Documentation, Issues) all point to `github.com/NVIDIA/skillspector`. NVIDIA's README names PyPI as the release channel (`python -m pip install --upgrade skillspector`) |
| Wheel hash | `skillspector-2.13.7-py3-none-any.whl` sha256 `e2356aa11f0d484f789543f25da6208fe2408641c8b16e7b59bc6600c5c39ffb`. Recomputed locally from the downloaded wheel: **match** |
| PyPI attestation | None published for this file (PyPI integrity endpoint returns no attestation bundles) |
| Avoided | Look-alike repos found in search: `AdolfoMilzium/https-gitbuh.com-NVIDIA-SkillSpector`, `aenslin58-netizen/gh-repo-clone-NVIDIA-SkillSpector` |
| Install | User approved on 2026-12-01. `python3 -m venv .venv-skillspector && .venv-skillspector/bin/pip install skillspector==2.13.7` (local venv, git-excluded, nothing system-wide; Python 3.13.18) |

## Exact command (run once per skill from the repo root)

```bash
.venv-skillspector/bin/skillspector scan ./<skill-dir> --no-llm --format json --output reel-studio/brainrot/evidence/skillspector/<skill>.json
```

Every run exited 0 with `execution_successful: true`, coverage 100 %, `llm_requested: false`, no executable scripts, and 0 suppressed findings.

## Results

| Skill | Path | Verdict | Score | Findings (severity) | Recorded scan (`SOURCE.txt`) | Changed since recorded scan? |
|---|---|---|---|---|---|---|
| copywriting | `.claude/skills/copywriting` | **SAFE** | 0 | none | 2026-11-28 `--no-llm`: SAFE | No (identical to commit `7196479`, 2026-11-28) |
| hook-scriptwriter | `.claude/skills/hook-scriptwriter` | **SAFE** | 0 | none | 2026-11-28 `--no-llm`: SAFE | No |
| marketing-psychology | `.claude/skills/marketing-psychology` | **SAFE** | 0 | none | 2026-11-28 `--no-llm`: SAFE | No |
| shot-planning | `.claude/skills/shot-planning` | **SAFE** | 14 | 3 × AS3 Skill Enumeration (MEDIUM) | 2026-11-28 `--no-llm`: SAFE | No |
| social | `.claude/skills/social` | **SAFE** | 7 | 1 × EA2 Autonomous Decision Making (MEDIUM) | 2026-11-28 `--no-llm`: SAFE | No |
| story-bible | `.claude/skills/story-bible` | **SAFE** | 16 | 1 × EA2 (MEDIUM), 1 × AS3 (MEDIUM) | 2026-11-28 `--no-llm`: SAFE | No |
| video | `.claude/skills/video` | **SAFE** | 20 | 5 × RP1 unpinned `npx` (MEDIUM), 1 × EA2 (MEDIUM) | 2026-11-28 `--no-llm`: SAFE | No |
| reel-quality-audit | `.agents/skills/reel-quality-audit` | **SAFE** | 0 | none | **No `SOURCE.txt`, no recorded scan** | **Unknown**: added 2026-11-29 (`7dce9f5`, edited `0107ad3`), after the 11-28 scan |
| reference-reel-f1-cinematography | `.agents/skills/reference-reel-f1-cinematography` | **SAFE** | 0 | none | **No `SOURCE.txt`, no recorded scan** | **Unknown**: added 2026-11-29 (`7dce9f5`) |
| photorealistic-f1-environment | `.agents/skills/photorealistic-f1-environment` | **SAFE** | 0 | none | **No `SOURCE.txt`, no recorded scan** | **Unknown**: added 2026-11-29 (`7dce9f5`) |
| realistic-f1-cars-and-effects | `.agents/skills/realistic-f1-cars-and-effects` | **SAFE** | 0 | none | **No `SOURCE.txt`, no recorded scan** | **Unknown**: added 2026-11-29 (`268b1d8`) |

The 2026-11-28 records give only a verdict, with no findings list or version, so verdicts can be compared but findings cannot.

## Findings reviewed by hand

| Skill | ID | Location | What it actually is | Assessment |
|---|---|---|---|---|
| shot-planning | AS3 ×3 | `references/zerofield-*.md:1` | A provenance comment naming the upstream file (`skills/shot-beats/SKILL.md`, etc.) | False positive. Attribution only, no enumeration of the agent's skills |
| story-bible | AS3 | `references/fuobe-character-sheet.md:1` | Same kind of provenance comment | False positive |
| story-bible | EA2 | `SKILL.md:19` | "In Super Easy mode, auto-approve but still show it" | A real autonomy option. **Not used**: this build keeps every approval gate (STOP 1–3) |
| video | RP1 ×5 | `SKILL.md:62-64,76`; `references/product-demo-recording.md:51` | Doc examples running unpinned `npx hyperframes`, `npx create-video@latest`, `npx playwright install` | Valid hygiene note. **None of them will be run**: Remotion is already installed and pinned in `reel-studio/package-lock.json`, and the environment forbids reinstalling Playwright |
| video | EA2 | `references/product-demo-recording.md:164` | "Never ask the user to paste a key into chat" | False positive. It is a safety rule |
| social | EA2 | `evals/evals.json:191` | Eval test text ("should draft without asking it again") | False positive. Test data, never loaded as instructions |

## Decision gate

- No skill is below SAFE.
- The seven `.claude/skills` are unchanged since their recorded scan, so they are cleared to load.
- The four `.agents/skills` have **no recorded scan** and were added after 2026-11-28. Per BUILD_PROMPT §1.4, they were held until the user decided.
- **User decision (2026-12-01):** load them, with today's SAFE scan as their baseline. A `SOURCE.txt` recording this scan was added to each of the four, and they were **re-scanned with the new file included** (12:58 UTC, same command): all SAFE, score 0, 0 findings. The reports in `evidence/skillspector/` are from that re-scan.
- Loaded for this reel: the seven `.claude/skills`, plus `reel-quality-audit` and `reference-reel-f1-cinematography`. The two photoreal skills are audited but not used.
