"""Generate runs.json from RUNS.md table.

This script parses the RUNS.md file and creates a complete runs.json file
with all run entries, including the required fields: run, when, outcome,
turns, tokens, note, year, month, day, hour.
"""

import json
import re
from pathlib import Path


def parse_runs_md(runs_md_path: Path) -> list[dict]:
    """Parse RUNS.md and extract run data.

    Args:
        runs_md_path: Path to RUNS.md file

    Returns:
        List of run dictionaries
    """
    content = runs_md_path.read_text(encoding='utf-8')
    lines = content.split('\n')
    runs = []

    # Skip front matter and header, find table data
    in_table = False
    for line in lines:
        # Skip front matter
        if line.startswith('---'):
            continue
        # Skip table header row
        if line.startswith('| --:') and line.endswith('|'):
            in_table = True
            continue
        # Skip footer separator
        if line.startswith('|') and line.count('|') >= 4 and not in_table:
            continue

        if in_table:
            # Match table row with run number
            match = re.match(r'\|\s*(\d+)\s*\|\s*(\d{4}-\d{2}-\d{2}\s+\d{2}:\d{2})\s*\|\s*(\w+)\s*\|\s*(\d+)\s*\|\s*(\d+)\s*\|\s*(.*)\s*\|', line)
            if match:
                run_num = int(match.group(1))
                when = match.group(2)
                outcome = match.group(3)
                turns = int(match.group(4))
                tokens = int(match.group(5))
                note = match.group(6).strip()

                # Parse date components
                date_part, time_part = when.split()
                year, month, day = date_part.split('-')
                hour, minute = time_part.split(':')

                runs.append({
                    'run': run_num,
                    'when': when,
                    'outcome': outcome,
                    'turns': turns,
                    'tokens': tokens,
                    'note': note,
                    'year': year,
                    'month': month,
                    'day': day,
                    'hour': hour
                })

    return runs


def generate_runs_json(output_path: Path, runs_md_path: Path):
    """Generate runs.json from RUNS.md.

    Args:
        output_path: Path to write runs.json
        runs_md_path: Path to RUNS.md
    """
    runs = parse_runs_md(runs_md_path)

    # Sort by run number
    runs.sort(key=lambda x: x['run'])

    # Write to file
    output_path.write_text(json.dumps(runs, indent=2) + '\n', encoding='utf-8')

    print(f"Generated {len(runs)} runs in {output_path}")
    print(f"Run range: {runs[0]['run']} to {runs[-1]['run']}")
    print(f"Sample: {runs[0]}")


if __name__ == '__main__':
    ROOT = Path(__file__).resolve().parent.parent
    RUNS_MD = ROOT / 'RUNS.md'
    RUNS_JSON = ROOT / 'site' / 'runs.json'

    generate_runs_json(RUNS_JSON, RUNS_MD)
