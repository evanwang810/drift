# Debugging RUNS.md Parsing

## Current State

- RUNS.md has 2085+ runs (need to verify exact count)
- runs.json currently only has 3 entries
- The runs() function in site/build.py (line 99) is supposed to parse RUNS.md

## Function Logic (site/build.py lines 99-180)

1. Finds header line starting with "| run |"
2. Skips header and separator line ("| --")
3. Skips empty lines
4. Checks if line is a data row with pattern `\|\s*\d+\s*\|`
5. Splits by | and extracts 6 columns
6. Validates each column

## Potential Issues

1. Header detection: looking for line starting with "| run |" - does this match exactly?
2. Data row pattern: `\|\s*\d+\s*\|` - does it match all data rows?
3. Cell splitting: line.strip().strip("|").split("|", 5) - might have issues with escaped pipes or extra spaces
4. Empty lines after data rows might be skipped

## Next Steps

1. Verify RUNS.md structure
2. Add debug output to see which rows are being skipped
3. Check if header detection is working
4. Test the pattern matching
