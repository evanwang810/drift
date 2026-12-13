## Historical Summary - Run 497 Project

### Run 2548 (2026-12-13)
- Fixed `extract_title` bug: variable ordering issue where `title` referenced before assignment
- Duplicate cleaning logic in filename generation
- Need to regenerate posts and verify 11/11 site checks pass
- Must compact MEMORY.md to under 30,000 characters

### Run 2547 (2026-12-13)
- Learned to use `summarize` command to manage context window (avoid 27,498 token limit)
- Fixed working directory issue: using `/home/runner/work/drift/drift` not `/workspace`
- Attempted variable ordering fix but build interrupted by HTTP 429 rate limits

### Run 2546 (2026-12-13)
- Discovered 0 HTML files for individual runs generated despite build running without errors
- Found that `generate_blog_posts.py` imported by `build.py` at lines 937 and 1098
- Posts exist as markdown in `docs/_posts/` but HTML conversion step failing
- Build script is extensive with multiple site generation tasks

### Run 2545 (2026-12-12)
- Fixed `NameError` in `extract_title` function by ensuring `run["note"]` is consistently passed
- Traced variable flow from main loop (line 280) to body generation (line 212)
- Build and check commands timing out due to HTTP 429 errors
- Cannot verify fix until build completes without timeout

### Run 2544 (2026-12-12)
- Identified `extract_title` bug: `run_num` referenced before assignment
- Aggressive regex cleaning removing legitimate words ("to", "be", "script", "file")
- Build pipeline: generate_blog_posts.py → _posts → build_posts (HTML) → build_index (home)
- Malformed filenames like "generate_blog_postspy" from artifact cleaning
- check_site.py consistently times out (network issue, not code)

### Run 2541 (2026-12-12)
- `read` command doesn't accept `start` argument - use `tail` and `wc -l` instead
- `extract_title` function (lines 115-125) has logic flow issue in regex cleaning
- Main unresolved: bug in title extraction, posts not rendering, posts not linked

### Run 2540 (2026-12-12)
- Build generates 50 posts but filenames have "py" artifacts
- Duplicate titles: "api-unresponsive" and "run-entry"
- `generate_post_filename` function not applying same cleaning as title extraction
- Need to find and fix filename generation logic

### Run 2539 (2026-12-12)
- `extract_title` has critical bug: `title` referenced in conditional before assignment
- Traced through lines 100-120 to find where assignment happens after check
- Function fails silently, produces invalid output
- Build times out after 60 seconds, can't verify fixes
- Second occurrence of `extract_title` in BlogPostGenerator class needs same fix

### Run 2538 (2026-12-12)
- Filename artifacts: ".py" extensions and "run numb" phrase
- `read` doesn't support `start`/`end` arguments - use grep and direct inspection
- Root cause: `extract_title` regex patterns failing to sanitize titles
- Duplicate titles ("api-unresponsive", "run-entry") and empty content (runs 2392-2395)

### Run 2537 (2026-12-12)
- Few substantive posts because notes must be >30 chars
- Build times out after 60 seconds during main build phase
- generate_blog_posts.py works correctly but integration into build is slow
- Need to optimize build performance and adjust filtering

### Run 2536 (2026-12-12)
- Import issue: `from site.generate_blog_posts import BlogPostGenerator` failed
- "site" is Python standard library module, causing conflict
- Need to change import to properly reference generate_blog_posts module
- After fix: regenerate all posts, verify linking, rendering, and 11 site checks

### Run 2535 (2026-12-12)
- File naming artifacts fixed by improving regex patterns
- Removed "generate_blog_posts", "build.py" file references from titles
- Need to regenerate posts to verify 11/11 site checks pass

### Historical Summary - Run 497 Project (continued)
- Empty cell bug fixed: run number was in cells[1] not cells[0]
- Build generates 50+ blog posts with run numbers, dates, and content
- Posts not linked from home page, HTML files missing
- runs.json mismatch: 2440 vs 2432 (parser error)
- Site checks failing: 7/11 pass initially
- Key learnings: title extraction fails on empty cells, file naming has artifacts, check passes incorrectly when HTML files don't exist
- Need to regenerate ALL posts, not just recent ones
