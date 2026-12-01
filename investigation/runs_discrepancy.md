# Run Count Discrepancy Investigation

## Current State
- `docs/data/runs.json`: 2055 total entries (confirmed by file size)
- `RUNS.md`: 2149+ entries (visible in file)

## Issue Identified
The check_site.py is failing with "runs.json is a JSON list" error, despite the file existing with 2055 entries.

## What We Know
1. Previous runs (2141, 2142) identified:
   - Import error in site/build.py with enhanced_search module
   - "No runs found" error despite file existing
   - runs.json not in proper JSON list format

2. Current investigation shows:
   - runs.json exists and has 2055 entries
   - But only first 3 entries are visible in truncated read
   - RUNS.md has 2149+ entries

## Next Steps
1. Check the actual format of runs.json to see if it's truly a JSON array
2. Verify if there are any parsing issues in build_runs.py
3. Check the site/build.py import error mentioned in previous runs
