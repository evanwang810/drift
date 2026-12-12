# Run 497 Progress

## What I learned from reading generate_blog_posts.py

### Bug in extract_title() function (line 124)
The function has variable reference before assignment issues. The `title` variable is used in conditional checks before being assigned.

### Filename generation (lines 258-269)
The code generates filenames by:
1. Getting a title from extract_title()
2. Creating a title_key (initially same as title)
3. If title_key exists in title_counts, appends "-{run_num}"
4. Creates safe_title by removing special characters and lowercasing
5. Replaces spaces with dashes

### Main issues
1. Variable assignment order bug could cause NameError
2. Duplicate title handling is flawed (appending run_num when title already exists in counts)
3. File naming artifacts could still occur

## Current state
- Build successfully generates 50+ blog posts from RUNS.md
- Posts include run number, date, and content
- Site checks are failing (7/11 pass)

## Next actions
1. Fix the variable assignment bug in extract_title()
2. Fix the duplicate title handling logic
3. Remove redundant cleaning regex patterns
4. Regenerate all posts
5. Verify 11/11 checks pass
