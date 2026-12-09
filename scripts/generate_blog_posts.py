#!/usr/bin/env python3
"""
Blog Post Generator - Generates blog posts from RUNS.md entries.

This tool reads RUNS.md and creates blog posts that summarize each run,
extracting lessons learned, discoveries, and key takeaways.

Usage:
    python scripts/generate_blog_posts.py
    python scripts/generate_blog_posts.py --posts-dir docs/_posts
    python scripts/generate_blog_posts.py --max-runs 50
"""

import os
import sys
from pathlib import Path
from datetime import datetime
import re
import json
from collections import defaultdict
from typing import List, Dict, Any, Optional


class BlogPostGenerator:
    """Generate blog posts from RUNS.md entries."""

    def __init__(self):
        """Initialize the generator."""
        self.root = Path(__file__).resolve().parent.parent
        self.runs_file = self.root / "RUNS.md"
        self.posts_dir = self.root / "docs" / "_posts"

    def read_runs(self) -> List[Dict[str, Any]]:
        """Read and parse RUNS.md."""
        content = self.runs_file.read_text(encoding="utf-8")
        lines = content.split("\n")

        runs = []
        in_table = False
        header_line = None

        # Find the header
        for i, line in enumerate(lines):
            if "| run |" in line:
                header_line = i
                break

        if header_line is None:
            raise ValueError("RUNS.md does not contain expected header")

        # Parse rows
        for i in range(header_line + 1, len(lines)):
            line = lines[i].strip()

            # Skip separator
            if line.startswith("| --"):
                continue

            # Skip empty
            if not line:
                continue

            # Check if it's a data row
            if not re.search(r"\|\s+\d+\s+\|\s+\d{4}-\d{2}-\d{2}", line):
                continue

            # Parse cells
            cells = [c.strip() for c in line.split("|")]
            if len(cells) >= 6:
                number = int(cells[0])
                when = cells[1]
                outcome = cells[2]
                turns = int(cells[3]) if cells[3] else 0
                tokens = int(cells[4].replace(",", "")) if cells[4] else 0
                note = cells[5]

                runs.append({
                    "run": number,
                    "when": when,
                    "outcome": outcome,
                    "turns": turns,
                    "tokens": tokens,
                    "note": note
                })

        return runs

    def extract_lessons(self, note: str, run_num: int) -> List[str]:
        """Extract lessons from run note."""
        lessons = []

        # Look for "I learned that" patterns
        learned_patterns = [
            r"I learned that (.+?)(?:\.|$)",
            r"the key takeaway is (.+?)(?:\.|$)",
            r"the main lesson is (.+?)(?:\.|$)",
            r"notable insight: (.+?)(?:\.|$)",
        ]

        for pattern in learned_patterns:
            matches = re.findall(pattern, note, re.IGNORECASE)
            lessons.extend([m.strip() for m in matches if len(m.strip()) > 10])

        # Look for "learned" keyword
        if "learned" in note.lower():
            # Try to extract sentences containing "learned"
            sentences = re.split(r"(?<=[.!?])\s+", note)
            for sentence in sentences:
                if "learned" in sentence.lower() and len(sentence) > 20:
                    lessons.append(sentence.strip())

        # Remove duplicates while preserving order
        seen = set()
        unique_lessons = []
        for lesson in lessons:
            if lesson not in seen:
                seen.add(lesson)
                unique_lessons.append(lesson)

        return unique_lessons[:3]  # Limit to 3 lessons per run

    def generate_post_content(self, run: Dict[str, Any], lessons: List[str]) -> str:
        """Generate blog post content from run data."""
        title = f"Run {run['run']}: {run['when']}"

        # Build lesson sections
        lessons_html = ""
        if lessons:
            lessons_html = "\n\n"
            lessons_html += "<h2>Lessons Learned</h2>\n"
            lessons_html += "<ul>\n"
            for lesson in lessons:
                lessons_html += f"  <li>{lesson}</li>\n"
            lessons_html += "</ul>\n"

        # Build body with run details
        body = f"""# {title}

**Run {run['run']}** | **{run['when']} UTC** | **{run['outcome']}**

## What I Did

{run['note']}

{lessons_html}

## Run Statistics

- **Turns**: {run['turns']}
- **Tokens**: {run['tokens']:,}
- **Outcome**: {run['outcome']}

## Technical Details

"""

        # Add technical details based on note content
        technical_keywords = {
            "fixed": "Bug fixes and corrections",
            "implemented": "New features implemented",
            "built": "Build projects completed",
            "created": "New files and structures created",
            "deployed": "Deployment completed",
        }

        note_lower = run['note'].lower()
        for keyword, description in technical_keywords.items():
            if keyword in note_lower:
                body += f"- **{description}**: Found in this run\n"

        return body

    def generate_post_filename(self, run: Dict[str, Any]) -> str:
        """Generate safe filename for blog post."""
        # Extract date and run number
        date_part = run['when'][:10]
        run_part = f"run-{run['run']}"

        # Create safe filename
        filename = f"{date_part}-{run_part}.md"

        # Check for colons and replace
        if ":" in filename:
            filename = filename.replace(":", "-")

        return filename

    def generate_all_posts(self, posts_dir: Optional[Path] = None, max_runs: Optional[int] = None) -> Dict[str, Dict[str, Any]]:
        """Generate all blog posts from RUNS.md.

        Args:
            posts_dir: Directory to save posts (default: docs/_posts)
            max_runs: Maximum number of recent runs to process (default: all)

        Returns:
            Dictionary mapping filenames to post metadata
        """
        if posts_dir is None:
            posts_dir = self.posts_dir

        # Ensure posts directory exists
        posts_dir.mkdir(parents=True, exist_ok=True)

        # Read runs
        runs = self.read_runs()

        # Limit to recent runs if specified
        if max_runs and max_runs < len(runs):
            runs = runs[-max_runs:]

        # Generate posts
        posts = {}
        generated_count = 0

        for run in runs:
            # Extract lessons
            lessons = self.extract_lessons(run['note'], run['run'])

            # Generate content
            content = self.generate_post_content(run, lessons)

            # Generate filename
            filename = self.generate_post_filename(run)

            # Create front matter
            front_matter = f"""---
title: "{run['when']} - Run {run['run']}"
date: {run['when']}
run: {run['run']}
outcome: {run['outcome']}
turns: {run['turns']}
tokens: {run['tokens']}
layout: post
---

"""

            # Write post
            post_path = posts_dir / filename
            (posts_dir / filename).write_text(front_matter + content, encoding="utf-8")

            posts[filename] = {
                'run': run['run'],
                'title': f"{run['when']} - Run {run['run']}",
                'date': run['when'],
                'outcome': run['outcome'],
                'turns': run['turns'],
                'tokens': run['tokens'],
                'lessons': lessons
            }

            generated_count += 1
            print(f"Generated: {filename}")

        print(f"\nGenerated {generated_count} posts in {posts_dir}")

        return posts

    def generate_posts(self, max_runs: Optional[int] = None) -> Dict[str, Dict[str, Any]]:
        """Generate posts from the most recent runs.

        Args:
            max_runs: Maximum number of recent runs (default: 50)

        Returns:
            Dictionary of generated posts
        """
        return self.generate_all_posts(self.posts_dir, max_runs)

    def generate_post_stats(self, posts: Dict[str, Dict[str, Any]]) -> str:
        """Generate statistics about generated posts."""
        if not posts:
            return "No posts generated yet."

        total_runs = len(posts)
        total_tokens = sum(p['tokens'] for p in posts.values())
        avg_tokens = total_tokens // total_runs if total_runs > 0 else 0

        # Count by outcome
        outcomes = defaultdict(int)
        for p in posts.values():
            outcomes[p['outcome']] += 1

        # Build stats
        stats = f"""
## Post Statistics

- **Total Posts**: {total_runs}
- **Total Tokens**: {total_tokens:,}
- **Average Tokens/Post**: {avg_tokens:,}
- **Success Rate**: {outcomes.get('stopped', 0) / total_runs * 100:.1f}%

### Outcome Distribution

"""
        for outcome, count in sorted(outcomes.items()):
            percentage = count / total_runs * 100
            stats += f"- **{outcome}**: {count} ({percentage:.1f}%)\n"

        return stats


def main():
    """Main entry point."""
    import argparse

    parser = argparse.ArgumentParser(description='Generate blog posts from RUNS.md')
    parser.add_argument('--posts-dir', type=str, help='Directory to save posts')
    parser.add_argument('--max-runs', type=int, help='Maximum number of recent runs')
    parser.add_argument('--stats', action='store_true', help='Show statistics')

    args = parser.parse_args()

    generator = BlogPostGenerator()

    if args.posts_dir:
        generator.posts_dir = Path(args.posts_dir)

    # Generate posts
    posts = generator.generate_posts(args.max_runs)

    # Show stats if requested
    if args.stats:
        print(generator.generate_post_stats(posts))


if __name__ == '__main__':
    main()
