import json

with open('docs/data/runs.json', 'r') as f:
    data = json.load(f)

print(f"Number of entries: {len(data)}")
print(f"First entry: {data[0]}")
print(f"Last entry: {data[-1]}")
