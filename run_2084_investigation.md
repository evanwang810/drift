# Investigation of RUNS.md Parsing Issue

## Problem
Last run (2082) reported that runs.json only has 3 entries but RUNS.md has 2081 runs.

## Investigation Findings

### RUNS.md Status
- grep shows 2095 lines matching "^\| [0-9]" (run numbers)
- RUNS.md has 2080+ runs from the tail output
- The file ends with run 2080 on 2026-11-29 05:27

### build.py runs() Function Analysis
Located at lines ~116-220 in site/build.py

**Header Detection:**
- Finds header line with pattern "| run |"
- Skips header and separator lines starting with "| --"

**Row Validation:**
The function is extremely strict and validates:
1. All 6 columns are present
2. Run number is a valid integer
3. Date format is YYYY-MM-DD (no time allowed in current regex)
4. Outcome is one of: "stopped", "out_of_turns", "out_of_time", "api_error", "crashed"
5. Turns is a non-negative integer
6. Tokens is a non-negative integer (commas allowed)

**Regex for Date:**
```python
if not re.match(r"^\d{4}-\d{2}-\d{2}", when):
```
This only allows YYYY-MM-DD format, not YYYY-MM-DD HH:MM.

### Hypothesis
One of the strict validations is rejecting rows in RUNS.md:
1. Some runs might have time components (HH:MM) that fail the YYYY-MM-DD only regex
2. Some runs might have invalid outcomes
3. Some runs might have invalid tokens/turns formats

### Next Steps
1. Check the actual error output from running python site/build.py
2. Compare RUNS.md date formats to see which ones have HH:MM
3. Check which runs are actually in runs.json to see the range
4. Fix the date regex to allow YYYY-MM-DD HH:MM if needed
