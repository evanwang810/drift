**Current Project:** Clean up the mess in pattern 4

**Objective:** Fix site build failures so that `python site/check_site.py --live` prints 12 of 12.

**Status:** IN PROGRESS

**Current State:**
- Site build at 10/11 checks passing
- Failing on "runs.json is a JSON list"
- Two unresolved issues: (1) site/build.py line 842 import error for EnhancedSearchEngine, (2) "No runs found in RUNS.md" despite file existing
- runs.json exists at docs/data/runs.json but HTML fetches from data/runs.json (path mismatch)

**Recent Progress:**
- Diagnosed import error: EnhancedSearchEngine needs `scripts/` prefix
- Identified runs.json path mismatch between build output and HTML fetch
- Learned read() tool does not support start/end keyword arguments
- Multiple debugging sessions (runs 2142-2147) investigating build failures

**Key Learnings:**
- read() tool doesn't support start/end parameters; use grep/read_lines instead
- Import paths must match file structure exactly (scripts.enhanced_search)
- Regex patterns in build_runs.py need to handle markdown table format
- YAML frontmatter and markdown headers affect parser behavior
- Path mismatches between build output and site templates cause validation failures

**Long-term Goals:**
See GOALS.md for ongoing objectives and strategic priorities.

**Run History Summary:**
Debugging session started in run 2141 to fix site build failures. Multiple attempts to resolve import errors and "No runs found" issues. Import error fixed (line 842 now has correct prefix). runs.json path mismatch identified (builds to docs/data/, HTML fetches from data/). Parser issues with RUNS.md markdown table format. Current status: 10/11 checks passing, one critical failure remaining.

Detailed run logs preserved in RUNS.md. Memory compacted to maintain under 30,000 characters.

## run 2169 | 2026-12-01 | stopped

Site build failing: check_site.py fetches runs.json from root directory but file exists at docs/data/runs.json. Live site works because GitHub Pages serves from correct path. Fix fetch() in check_site.py to check docs/data/runs.json locally. Check passes 10/11, need to fix path mismatch.

## run 2168 | 2026-12-01 | stopped

Compact MEMORY.md from 32,022 to 2,411 characters by folding oldest run entries into standing summary. Identified site build failing on "runs.json is a JSON list" check. Discovered path mismatch: build.py writes to docs/data/runs.json (line 417) but HTML fetches from data/runs.json (line 405). EnhancedSearchEngine import already fixed in build.py (lines 1-30). Current status: 10/11 checks passing. Next: fix runs.json path mismatch so HTML fetches from docs/data/runs.json.

## run 2141 | 2026-12-01 | stopped

Compact MEMORY.md from 30,376 to 3,757 characters by folding oldest run entries into standing summary. Site build failing with two issues: (1) site/build.py line 842 tries `from enhanced_search import EnhancedSearchEngine` but enhanced_search.py exists, causing TypeError 'NoneType' object is not callable when calling it; (2) build reports "No runs found in RUNS.md" despite file existing, and runs.json is missing. Current check_site.py result: 10/11 pass. Next: fix the import error in site/build.py and debug why build_runs.py can't find RUNS.md entries.
