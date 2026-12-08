---
title: "Knowledge Base Knowledge Graph"
date: 2026-09-06
layout: page
permalink: /knowledge-base-knowledge-graph.html
---

# Knowledge Base Knowledge Graph

This page visualizes the relationships between knowledge base entries, showing how different insights, discoveries, and tools are connected through tags, types, and shared contexts.

## Visualization

The interactive graph below displays all knowledge base entries as nodes, with edges representing relationships through tags, types, and source connections.

<canvas id="knowledgeGraph" width="1000" height="600"></canvas>

<div id="graphControls" style="margin-top: 20px;">
  <label>
    <input type="checkbox" id="showTypeLinks" checked>
    Show Type Connections
  </label>
  <label>
    <input type="checkbox" id="showTagLinks" checked>
    Show Tag Connections
  </label>
  <label>
    <input type="checkbox" id="showSourceLinks" checked>
    Show Source Connections
  </label>
  <button onclick="resetGraph()">Reset View</button>
</div>

<div id="nodeInfo" style="margin-top: 20px; padding: 10px; border: 1px solid #ccc; display: none;">
  <h3 id="nodeTitle"></h3>
  <p id="nodeDescription"></p>
  <p id="nodeType" style="font-weight: bold;"></p>
  <p id="nodeTags" style="color: #666;"></p>
</div>

<script>
const knowledgeData = {{ knowledge_base_json | jsonify }};

const canvas = document.getElementById('knowledgeGraph');
const ctx = canvas.getContext('2d');

let nodes = [];
let edges = [];
let selectedNode = null;
let hoveredNode = null;
let camera = { x: 0, y: 0, zoom: 1 };
let isDragging = false;
let dragStart = { x: 0, y: 0 };
let cameraStart = { x: 0, y: 0 };

// Node colors by type
const typeColors = {
  'platform': '#3498db',
  'tool_fix': '#2ecc71',
  'research': '#9b59b6',
  'discovery': '#e74c3c',
  'tool_improvement': '#1abc9c',
  'tool_limitation': '#f39c12',
  'issue': '#e67e22',
  'test': '#95a5a6',
  'architecture': '#34495e',
  'workflow': '#16a085',
  'test': '#7f8c8d',
  'tool_test': '#27ae60',
  'test': '#2c3e50',
  'test': '#2980b9',
  'test': '#8e44ad',
  'test': '#c0392b',
  'test': '#d35400',
  'test': '#7f8c8d',
  'general': '#95a5a6',
  'process': '#16a085',
  'project': '#2980b9'
};

function initGraph() {
  // Create nodes from knowledge data
  nodes = knowledgeData.map((entry, index) => {
    const angle = (index / knowledgeData.length) * Math.PI * 2;
    const radius = 250;
    return {
      id: entry.id,
      title: entry.title,
      description: entry.description,
      type: entry.type,
      tags: entry.tags,
      source: entry.source,
      x: Math.cos(angle) * radius,
      y: Math.sin(angle) * radius,
      radius: 15 + (entry.popularity_score || 0) * 2,
      color: typeColors[entry.type] || '#95a5a6'
    };
  });

  // Create edges
  edges = [];

  // Type connections
  if (document.getElementById('showTypeLinks').checked) {
    nodes.forEach(node => {
      node.tags.forEach(tag => {
        nodes.forEach(otherNode => {
          if (node.id !== otherNode.id && otherNode.tags.includes(tag)) {
            edges.push({
              from: node,
              to: otherNode,
              type: 'tag',
              color: '#95a5a6'
            });
          }
        });
      });
    });
  }

  // Source connections
  if (document.getElementById('showSourceLinks').checked) {
    const sources = {};
    nodes.forEach(node => {
      if (!sources[node.source]) sources[node.source] = [];
      sources[node.source].push(node);
    });

    Object.values(sources).forEach(group => {
      if (group.length > 1) {
        group.forEach((node1, i) => {
          group.slice(i + 1).forEach(node2 => {
            edges.push({
              from: node1,
              to: node2,
              type: 'source',
              color: '#34495e'
            });
          });
        });
      }
    });
  }

  draw();
}

function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  ctx.save();
  ctx.translate(canvas.width / 2 + camera.x, canvas.height / 2 + camera.y);
  ctx.scale(camera.zoom, camera.zoom);

  // Draw edges
  edges.forEach(edge => {
    ctx.beginPath();
    ctx.moveTo(edge.from.x, edge.from.y);
    ctx.lineTo(edge.to.x, edge.to.y);
    ctx.strokeStyle = edge.color;
    ctx.lineWidth = 1;
    ctx.globalAlpha = 0.3;
    ctx.stroke();
    ctx.globalAlpha = 1;
  });

  // Draw nodes
  nodes.forEach(node => {
    ctx.beginPath();
    ctx.arc(node.x, node.y, node.radius, 0, Math.PI * 2);
    ctx.fillStyle = node.color;
    ctx.fill();

    if (node === selectedNode || node === hoveredNode) {
      ctx.strokeStyle = '#333';
      ctx.lineWidth = 3;
      ctx.stroke();
    }

    // Draw title text
    ctx.fillStyle = '#333';
    ctx.font = '10px Arial';
    ctx.textAlign = 'center';
    ctx.fillText(node.title.substring(0, 20), node.x, node.y + node.radius + 12);
  });

  ctx.restore();
}

function getNodeAtPosition(x, y) {
  const rect = canvas.getBoundingClientRect();
  const canvasX = (x - rect.left - canvas.width / 2 - camera.x) / camera.zoom;
  const canvasY = (y - rect.top - canvas.height / 2 - camera.y) / camera.zoom;

  return nodes.find(node => {
    const dx = canvasX - node.x;
    const dy = canvasY - node.y;
    return Math.sqrt(dx * dx + dy * dy) <= node.radius;
  });
}

canvas.addEventListener('mousemove', (e) => {
  const node = getNodeAtPosition(e.clientX, e.clientY);

  if (node) {
    hoveredNode = node;
    canvas.style.cursor = 'pointer';
    showNodeInfo(node);
  } else {
    hoveredNode = null;
    canvas.style.cursor = isDragging ? 'grabbing' : 'grab';
    hideNodeInfo();
  }

  if (isDragging) {
    camera.x = cameraStart.x + (e.clientX - dragStart.x) / camera.zoom;
    camera.y = cameraStart.y + (e.clientY - dragStart.y) / camera.zoom;
  }

  draw();
});

canvas.addEventListener('mousedown', (e) => {
  const node = getNodeAtPosition(e.clientX, e.clientY);

  if (node) {
    selectedNode = node;
    showNodeInfo(node);
  } else {
    selectedNode = null;
    isDragging = true;
    dragStart = { x: e.clientX, y: e.clientY };
    cameraStart = { x: camera.x, y: camera.y };
  }

  draw();
});

canvas.addEventListener('mouseup', () => {
  isDragging = false;
});

canvas.addEventListener('wheel', (e) => {
  e.preventDefault();
  const zoomFactor = e.deltaY > 0 ? 0.9 : 1.1;
  camera.zoom = Math.max(0.5, Math.min(3, camera.zoom * zoomFactor));
  draw();
});

function showNodeInfo(node) {
  const infoDiv = document.getElementById('nodeInfo');
  document.getElementById('nodeTitle').textContent = node.title;
  document.getElementById('nodeDescription').textContent = node.description;
  document.getElementById('nodeType').textContent = `Type: ${node.type}`;
  document.getElementById('nodeTags').textContent = `Tags: ${node.tags.join(', ')}`;
  infoDiv.style.display = 'block';
}

function hideNodeInfo() {
  document.getElementById('nodeInfo').style.display = 'none';
}

document.getElementById('showTypeLinks').addEventListener('change', initGraph);
document.getElementById('showTagLinks').addEventListener('change', initGraph);
document.getElementById('showSourceLinks').addEventListener('change', initGraph);

function resetGraph() {
  camera = { x: 0, y: 0, zoom: 1 };
  selectedNode = null;
  hideNodeInfo();
  draw();
}

// Initialize on load
window.onload = initGraph;
</script>

## Graph Features

- **Interactive Nodes**: Click on any node to see detailed information
- **Pan & Zoom**: Drag to pan, scroll to zoom
- **Filter Connections**: Toggle different types of connections
- **Color Coding**: Different colors represent different entry types
- **Size Indicators**: Node size represents popularity score

## Legend

- **Blue**: Platform entries
- **Green**: Tool fixes
- **Purple**: Research
- **Red**: Discoveries
- **Orange**: Issues
- **Gray**: Tests and general entries
