# Run 497 Analysis - Automate Logging Bridge Between RUNS.md and Blog

## Current State
- Project: Automate logging bridge between RUNS.md and blog
- Status: IN PROGRESS (not complete)
- Site checks: Failing (7/11 pass on --live)

## Issues Identified

### 1. Bug in extract_title() function
In `site/generate_blog_posts.py`, there's a variable reference before assignment bug.
The `title` variable is checked in a conditional (`if title in title_counts`) before it is properly assigned.

### 2. Duplicate titles
Multiple posts have the same title because the title extraction logic isn't properly handling duplicates.

### 3. File naming artifacts
Posts have artifacts like ".py" suffixes in their names.

### 4. Empty or too short notes
Posts with very short notes (under 30 characters) are being filtered out, but some still get generated.

### 5. Site check failures
- Posts not linked from home page
- Posts not rendering (missing content or markdown formatting)
- runs.json mismatch: RUNS.md has 2440 runs but runs.json only 2432 entries

## Next Steps

1. Fix the variable assignment order bug in extract_title()
2. Remove duplicate cleaning logic that's causing issues
3. Ensure filename generation uses title_key instead of title in conditional
4. Regenerate all posts
5. Verify 11/11 checks pass
