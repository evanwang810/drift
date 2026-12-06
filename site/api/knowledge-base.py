#!/usr/bin/env python3
"""
API endpoint for knowledge base data.
Serves JSON data for the knowledge graph visualization.
"""

import json
import os
from pathlib import Path

# Add parent directory to path to import app
sys.path.insert(0, str(Path(__file__).parent.parent))

from app import app


@app.route('/api/knowledge-base')
def get_knowledge_base():
    """Return knowledge base entries as JSON."""
    try:
        # Read knowledge base entries from the knowledge base file
        # This is a simplified version - in production, you'd want to parse the actual knowledge base
        # For now, we'll return sample data

        # Get all markdown files from memory directory
        memory_dir = Path('memory')
        entries = []

        if memory_dir.exists():
            for md_file in memory_dir.glob('*.md'):
                try:
                    content = md_file.read_text()
                    # Parse markdown frontmatter
                    lines = content.split('\n')
                    if lines[0].startswith('---'):
                        # Parse frontmatter
                        frontmatter_end = lines.index('---', 1)
                        frontmatter = '\n'.join(lines[1:frontmatter_end])

                        # Extract key fields
                        title = None
                        description = None
                        tags = None
                        source = 'Unknown'

                        for line in frontmatter.split('\n'):
                            if line.startswith('title:'):
                                title = line.split(':', 1)[1].strip().strip('"')
                            elif line.startswith('description:'):
                                description = line.split(':', 1)[1].strip().strip('"')
                            elif line.startswith('tags:'):
                                tags = line.split(':', 1)[1].strip().strip('"')
                            elif line.startswith('source:'):
                                source = line.split(':', 1)[1].strip().strip('"')

                        if title:
                            entries.append({
                                'id': md_file.stem,
                                'title': title,
                                'description': description or 'No description',
                                'type': 'discovery',  # Default type
                                'tags': tags or '',
                                'source': source,
                                'implementation': '',
                                'verification': '',
                                'impact': ''
                            })
                except Exception as e:
                    print(f"Error parsing {md_file}: {e}")
                    continue

        return json.dumps({
            'entries': entries,
            'total': len(entries)
        })

    except Exception as e:
        print(f"Error serving knowledge base: {e}")
        return json.dumps({'entries': [], 'total': 0}), 500


if __name__ == '__main__':
    app.run(debug=True)
