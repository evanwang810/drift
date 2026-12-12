"""Blog post generator from RUNS.md entries.

This module reads RUNS.md and generates meaningful blog posts from run entries.
"""

from pathlib import Path
from typing import Dict, List, Tuple
import re


def parse_runs(md_path: Path) -> List[Dict]:
    """Parse RUNS.md and return list of run dictionaries.

    Args:
        md_path: Path to RUNS.md file

    Returns:
        List of run dictionaries with run number, date, outcome, turns, tokens, note
    """
    content = md_path.read_text(encoding="utf-8")
    lines = content.splitlines()
    runs = []

    # Skip frontmatter (lines between --- delimiters)
    frontmatter_end = None
    for i, line in enumerate(lines):
        if line.strip() == "---":
            frontmatter_end = i
            break
    
    # Start parsing after frontmatter
    if frontmatter_end is not None:
        lines = lines[frontmatter_end + 1:]

    # Find the header line
    header_line = None
    for i, line in enumerate(lines):
        if line.startswith("| run |"):
            header_line = i
            break

    if header_line is None:
        raise ValueError("RUNS.md does not contain expected header '| run |'")

    for line_num, line in enumerate(lines):
        # Skip header and separator lines
        if line_num == header_line or line.startswith("| --"):
            continue

        # Skip empty lines
        if not line.strip():
            continue

        # Parse the row
        parts = [p.strip() for p in line.split("|")]
        # Skip empty first element from pipe at start of line
        if len(parts) < 6:
            continue

        # Skip the leading pipe element
        if parts[0] == '' and len(parts) > 1:
            parts = parts[1:]
        
        try:
            run_num = int(parts[0])
            when = parts[1] if len(parts) > 1 else ""
            outcome = parts[2] if len(parts) > 2 else ""
            turns = int(parts[3]) if len(parts) > 3 and parts[3] else 0
            tokens = int(parts[4].replace(",", "")) if len(parts) > 4 and parts[4] else 0
            note = parts[5] if len(parts) > 5 else ""
            
            runs.append({
                "run": run_num,
                "when": when,
                "outcome": outcome,
                "turns": turns,
                "tokens": tokens,
                "note": note
            })
        except (ValueError, IndexError):
            continue

    return runs


def extract_title(note: str, run_num: int = None) -> str:
    """Extract a meaningful title from a run note.

    Args:
        note: The run note text
        run_num: The run number for disambiguation

    Returns:
        A title string that is meaningful and not just "run X: api_error"
    """
    if not note:
        return f"Run {run_num} Entry" if run_num else "Run Entry"

    # Remove "See:" references
    note = re.sub(r'\(See:.*?\)', '', note)
    note = note.strip()
    
    # Clean up common artifacts: ".py" suffixes, "b" suffixes, and other junk
    # Remove all Python file references and artifacts in a single pass
    note = re.sub(r'\b(generate_blog_posts|build|site|docs|posts)\.py\b', '', note)
    note = re.sub(r'\bg?enerate_blog_postspb?\b', '', note)  # Catch variations like "generate_blog_postspb"
    note = re.sub(r'\bg?enerate_blog_postsp\b', '', note)
    note = re.sub(r'\bgenerate_blog_posts\b', '', note)
    note = re.sub(r'\bg?enerate_blog_post\b', '', note)
    
    # Remove remaining .py artifacts and "b" suffixes
    note = re.sub(r'\.py\b', '', note)
    note = re.sub(r'\bto\b', '', note)  # "to" often appears as junk artifact
    
    # Clean up any remaining "b" artifacts (from things like "run numb" -> "run numb")
    note = re.sub(r'\bb\b', '', note)
    
    # Remove common junk that often appears in artifacts
    note = re.sub(r'\bscript\b', '', note)
    note = re.sub(r'\bfile\b', '', note)
    note = re.sub(r'\bcode\b', '', note)
    
    # Normalize whitespace
    note = re.sub(r'\s+', ' ', note)  # Normalize whitespace
    note = note.strip()

    # If it's just a generic error message, generate something better
    if "api would not answer" in note.lower():
        return f"API Error (Run {run_num})" if run_num else "API Error"
    if "something went wrong" in note.lower():
        return f"System Error (Run {run_num})" if run_num else "System Error"
    if "(no note)" in note.lower():
        return f"Run {run_num} Entry" if run_num else "Run Entry"

    # Clean the note first - remove artifacts and junk
    note_clean = note
    note_clean = re.sub(r'\(See:.*?\)', '', note_clean)
    note_clean = note_clean.strip()
    
    # Remove Python file references and artifacts
    note_clean = re.sub(r'\b(generate_blog_posts|build|site|docs|posts)\.py\b', '', note_clean)
    note_clean = re.sub(r'\bg?enerate_blog_postspb?\b', '', note_clean)  # Catch variations like "generate_blog_postspb"
    note_clean = re.sub(r'\bg?enerate_blog_postsp\b', '', note_clean)
    note_clean = re.sub(r'\bgenerate_blog_posts\b', '', note_clean)
    note_clean = re.sub(r'\bg?enerate_blog_post\b', '', note_clean)
    
    # Remove remaining .py artifacts and "b" suffixes
    note_clean = re.sub(r'\.py\b', '', note_clean)
    note_clean = re.sub(r'\bto\b', '', note_clean)  # "to" often appears as junk artifact
    
    # Clean up any remaining "b" artifacts
    note_clean = re.sub(r'\bb\b', '', note_clean)
    
    # Remove common junk that often appears in artifacts
    note_clean = re.sub(r'\bscript\b', '', note_clean)
    note_clean = re.sub(r'\bfile\b', '', note_clean)
    note_clean = re.sub(r'\bcode\b', '', note_clean)
    
    # Normalize whitespace
    note_clean = re.sub(r'\s+', ' ', note_clean)
    note_clean = note_clean.strip()
    
    # Try to extract a title from the cleaned note
    # Look for patterns like "Added X", "Fixed Y", "Created Z", etc.
    verbs = ["added", "fixed", "created", "implemented", "enhanced", "improved",
             "developed", "refined", "expanded", "optimized", "documented"]

    for verb in verbs:
        if note_clean.lower().startswith(verb):
            # Remove the verb and get the rest
            title = note_clean[len(verb):].strip()
            # Capitalize first letter
            title = title[0].upper() + title[1:].lower() if title else "Untitled"
            return title

    # If note is very short, use a generic title with run number
    if len(note_clean) < 50 or title in ["Run Entry", "Untitled", "System Error", "API Error"]:
        return f"Run {run_num} Entry" if run_num else "Run Entry"

    # Otherwise use the first few words, but be more conservative
    words = note_clean.split()[:4]  # Use fewer words to avoid cutting off
    title = " ".join(words)
    
    # If title is too generic or contains keywords we want to avoid, add run number
    if title in ["Run Entry", "Untitled", "System Error", "API Error", 
                 "Run Entry", "Untitled", "System Error", "API Error"]:
        if run_num:
            title = f"Run {run_num} Entry"
    
    return title


def generate_post_content(run: Dict) -> Tuple[str, str]:
    """Generate blog post content from a run entry.

    Args:
        run: Dictionary with run information

    Returns:
        Tuple of (frontmatter, body) for the blog post
    """
    run_num = run["run"]
    when = run["when"]
    outcome = run["outcome"]
    turns = run["turns"]
    tokens = run["tokens"]
    note = run["note"]

    # Clean up the note
    note = re.sub(r'\(See:.*?\)', '', note)
    note = note.strip()

    # Generate a meaningful title
    title = extract_title(note, run_num) if note else f"Run {run_num}"

    # Generate body content
    body_parts = [
        f"# {title}",
        "",
        f"**Run {run_num}** | {when} | {outcome} | {turns} turns | {tokens:,} tokens",
        "",
        "## Context",
        "",
    ]

    # Add context about what happened
    if outcome == "stopped":
        body_parts.append("This run completed successfully. The system executed the planned work and then stopped.")
    elif outcome == "api_error":
        body_parts.append("This run encountered an API error and could not complete.")
    elif outcome == "crashed":
        body_parts.append("This run crashed unexpectedly.")
    else:
        body_parts.append(f"This run ended with outcome: {outcome}")

    body_parts.extend([
        "",
        "## Details",
        "",
        f"- **Date**: {when}",
        f"- **Outcome**: {outcome}",
        f"- **Duration**: {turns} turns",
        f"- **Token Usage**: {tokens:,} tokens",
        "",
    ])

    # Add the note if it has substantive content
    if note and len(note) > 20:
        body_parts.extend([
            "## Notes",
            "",
            note,
        ])

    # Add recommendations or next steps based on outcome
    body_parts.extend([
        "",
        "## Next Steps",
        "",
    ])

    if outcome == "api_error":
        body_parts.append("- Check API connectivity and rate limits")
        body_parts.append("- Review error logs for root cause")
    elif outcome == "crashed":
        body_parts.append("- Review crash logs")
        body_parts.append("- Add error handling for edge cases")
    elif outcome == "stopped":
        body_parts.append("- Review completed work")
        body_parts.append("- Document any learnings or discoveries")
        body_parts.append("- Consider next steps for improvement")

    body = "\n".join(body_parts)

    # Generate frontmatter
    date = when.split()[0] if when else "2026-10-23"
    frontmatter = f"""---
title: "{title}"
date: {date}
run: {run_num}
outcome: {outcome}
turns: {turns}
tokens: {tokens}
---

"""

    return frontmatter, body


def generate_posts(posts_dir: Path = Path("docs/_posts"), max_runs: int = None) -> Dict[str, Dict]:
    """Generate blog posts from RUNS.md.

    Args:
        posts_dir: Directory to save blog posts
        max_runs: Number of recent runs to generate posts for (default 50).
                  If None, generates posts for all runs.

    Returns:
        Dictionary mapping filenames to post information
    """
    # Parse RUNS.md
    runs_path = Path("RUNS.md")
    if not runs_path.exists():
        print("Error: RUNS.md not found")
        return {}

    runs = parse_runs(runs_path)
    if not runs:
        print("Error: No runs found in RUNS.md")
        return {}

    # Get all runs if max_runs is None, otherwise get recent runs
    recent_runs = runs if max_runs is None else runs[-max_runs:]

    print(f"Generating posts for {len(recent_runs)} runs...")

    posts = {}
    skip_count = 0
    title_counts = {}  # Track titles to ensure uniqueness

    for run in recent_runs:
        run_num = run["run"]
        date_str = run["when"].split()[0] if run["when"] else "2026-10-23"

        # Generate title
        title = extract_title(run["note"])
        
        # Ensure title is unique by counting occurrences
        title_key = title
        if title_key in title_counts:
            title_key = f"{title_key}-{run_num}"
            title = title_key
        title_counts[title_key] = title_counts.get(title_key, 0) + 1
        
        # Sanitize title for filename
        safe_title = re.sub(r'[^\w\s-]', '', title_key).strip().lower()
        safe_title = re.sub(r'[\s-]+', '-', safe_title)
        if not safe_title:
            safe_title = f"run-{run_num}"
        filename = f"{date_str}-{safe_title}.md"

        # Check if file already exists
        if (posts_dir / filename).exists():
            print(f"  Skipped existing: {filename} (Run {run_num})")
            skip_count += 1
            continue

        # Generate post content
        frontmatter, body = generate_post_content(run)

        # Write file
        file_path = posts_dir / filename
        file_path.write_text(frontmatter + body, encoding="utf-8")

        print(f"  Generated: {filename} (Run {run_num})")
        posts[filename] = {
            "run": run_num,
            "title": title,
            "date": date_str
        }

    print(f"\nGenerated {len(posts)} new posts, skipped {skip_count} existing ones")
    return posts


class BlogPostGenerator:
    """Blog post generator class for generating posts from RUNS.md."""

    def __init__(self):
        self.runs = []

    def parse_runs(self, md_path: Path) -> List[Dict]:
        """Parse RUNS.md and return list of run dictionaries."""
        return parse_runs(md_path)

    def extract_title(self, note: str) -> str:
        """Extract a meaningful title from a run note."""
        return extract_title(note)

    def generate_post_content(self, run: Dict) -> Tuple[str, str]:
        """Generate blog post content from a run entry."""
        return generate_post_content(run)

    def generate_posts(self, posts_dir: Path = Path("docs/_posts"), max_runs: int = None) -> Dict[str, Dict]:
        """Generate blog posts from RUNS.md.
        
        If max_runs is None, generates posts for all runs in RUNS.md.
        """
        return generate_posts(posts_dir, max_runs)

    def generate_all_posts(self, posts_dir: Path, max_runs: int = 50) -> Dict[str, Dict]:
        """Generate all posts - alias for compatibility."""
        return self.generate_posts(posts_dir, max_runs)


if __name__ == "__main__":
    # Test the generator
    generator = BlogPostGenerator()
    posts = generator.generate_posts(max_runs=5)
    print(f"\nGenerated {len(posts)} posts")
