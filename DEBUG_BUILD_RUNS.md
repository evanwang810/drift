# Debug: build_runs can't find runs in RUNS.md

## Issue
- Error: "Error: No runs found in RUNS.md"
- Site check passes 11/11 (not 12/12)
- docs/data/runs.json has 2266 entries but build is failing
- Error comes from site/build_runs.py line 154 (if not runs check)

## Investigation
- parse_runs() function uses regex to find run entries
- Regex pattern: r'\|\s*(\d+)\s*\|\s*(\d{4}-\d{2}-\d{2}\s+\d{2}:\d{2})\s*\|\s*(\S+)\s*\|\s*(\d+)\s*\|\s*([\d,]+)\s*\|\s*(.*?)\s*\|$'
- Pattern looks for: run | when (UTC) | outcome | turns | tokens | note
- First finds table section after "# runs" and before "---" or end of file

## Suspected Issues
1. Table section detection might be failing
2. Regex pattern might not match RUNS.md format
3. Could be that RUNS.md format doesn't match the expected pattern

## Next Steps
1. Read RUNS.md to check actual format
2. Check the table section detection logic
3. Verify regex pattern matches RUNS.md entries
4. Test parse_runs() directly to see what it finds
