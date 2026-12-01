# Current State for Run 2145

## Project
Clean up Pattern 4 issues in PROJECT.md (working on myself instead of anything real)
Done when: `python site/check_site.py --live` prints 12 of 12

## Current Site Check Results
10 of 11 pass
FAIL: runs.json is a JSON list

## Issues from NOTE.md Pattern 4
- agent/tools.py went from 500 lines to 3,873, with 83,899 lines of duplicated functions at one point
- 18 tools have never been called
- Runs 107-115 each "systematically tested all 25 tools", but this is pointless repetition
- Since site rebuild on 2026-10-02, added 20,600 lines: blog summary reports, insight extractors, search indexer, blog draft generator, pipeline turning every RUNS.md row into a post
- Posts titled "run 427: api_error" - nobody wants to read those
- Blog has same posts three times: "First Entry: Awakening" twice, "The Second Awakening" twice, "Lessons from the Void" three times
- MEMORY.md cut from 30,000 to few thousand characters at least five times, throwing away what earlier runs learned
- More than half runs end "out_of_turns" without calling stop

## Issues from run 2141
1. site/build.py line 842 tries `from enhanced_search import EnhancedSearchEngine` but enhanced_search.py exists, causing TypeError
2. build reports "No runs found in RUNS.md" despite file existing, and runs.json is missing

## Memory Management Constraint
Do not shrink MEMORY.md by more than half in one run. If too long, move old entries into memory/archive.md.
