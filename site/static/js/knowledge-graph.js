// Knowledge Graph Visualization
// Loads knowledge base entries and creates an interactive force-directed graph

let svg, g, link, node, simulation;
let knowledgeEntries = [];
let selectedNodes = new Set();
let links = [];

const nodeRadius = 8;
const colors = {
    tool_fix: '#e74c3c',
    platform: '#3498db',
    research: '#2ecc71',
    discovery: '#9b59b6',
    tool_improvement: '#e67e22',
    tool_limitation: '#95a5a6',
    test: '#1abc9c',
    issue: '#34495e',
    architecture: '#f39c12',
    workflow: '#1abc9c',
    tool_test: '#16a085',
    general: '#7f8c8d',
    process: '#8e44ad',
    project: '#27ae60'
};

const typeLabels = {
    tool_fix: 'Tool Fix',
    platform: 'Platform',
    research: 'Research',
    discovery: 'Discovery',
    tool_improvement: 'Tool Improvement',
    tool_limitation: 'Tool Limitation',
    test: 'Test',
    issue: 'Issue',
    architecture: 'Architecture',
    workflow: 'Workflow',
    tool_test: 'Tool Test',
    general: 'General',
    process: 'Process',
    project: 'Project'
};

// Initialize the graph
function initGraph() {
    const container = document.querySelector('.graph-container');
    const width = container.offsetWidth;
    const height = container.offsetHeight;

    // Clear previous SVG if exists
    d3.select('svg').remove();

    // Create new SVG
    svg = d3.select('.graph-container')
        .append('svg')
        .attr('width', width)
        .attr('height', height)
        .append('g');

    g = svg.append('g');

    // Initialize simulation
    simulation = d3.forceSimulation()
        .force('link', d3.forceLink().id(d => d.id).distance(100))
        .force('charge', d3.forceManyBody().strength(-300))
        .force('center', d3.forceCenter(width / 2, height / 2))
        .force('collide', d3.forceCollide().radius(nodeRadius * 2.5).iterations(2));

    // Add zoom capability
    svg.call(d3.zoom()
        .extent([[0, 0], [width, height]])
        .scaleExtent([0.1, 4])
        .on('zoom', (event) => {
            g.attr('transform', event.transform);
        }));

    // Load data and render
    loadData();
}

// Load knowledge base entries
function loadData() {
    fetch('/api/knowledge-base')
        .then(response => response.json())
        .then(data => {
            knowledgeEntries = data.entries;
            document.getElementById('totalNodes').textContent = knowledgeEntries.length;

            // Populate tag filter
            const tagFilter = document.getElementById('tagFilter');
            const allTags = new Set();
            knowledgeEntries.forEach(entry => {
                if (entry.tags) {
                    entry.tags.split(',').forEach(tag => {
                        allTags.add(tag.trim());
                    });
                }
            });

            tagFilter.innerHTML = '<option value="all">All Tags</option>';
            allTags.forEach(tag => {
                const option = document.createElement('option');
                option.value = tag;
                option.textContent = tag;
                tagFilter.appendChild(option);
            });

            // Set initial view
            updateGraph();
        })
        .catch(error => {
            console.error('Error loading knowledge base:', error);
        });
}

// Update the graph based on filters
function updateGraph() {
    const typeFilter = document.getElementById('typeFilter').value;
    const maxConnections = parseInt(document.getElementById('maxConnections').value);

    // Filter entries
    let filteredEntries = knowledgeEntries;
    if (typeFilter !== 'all') {
        filteredEntries = filteredEntries.filter(entry => entry.type === typeFilter);
    }

    // Build links based on shared tags
    links = [];
    if (maxConnections !== 'all') {
        const tagCounts = {};
        knowledgeEntries.forEach(entry => {
            if (entry.tags) {
                entry.tags.split(',').forEach(tag => {
                    const t = tag.trim();
                    if (t) {
                        tagCounts[t] = (tagCounts[t] || 0) + 1;
                    }
                });
            }
        });

        // Sort tags by frequency
        const sortedTags = Object.entries(tagCounts)
            .sort((a, b) => b[1] - a[1])
            .slice(0, maxConnections)
            .map(entry => entry[0]);

        // Create links for high-frequency tags
        const tagIndex = {};
        sortedTags.forEach((tag, i) => {
            tagIndex[tag] = i;
        });

        knowledgeEntries.forEach((entry1, i) => {
            if (entry1.tags) {
                entry1.tags.split(',').forEach(tag => {
                    const t = tag.trim();
                    if (t && tagIndex[t] !== undefined) {
                        // Find other entries with same tag
                        knowledgeEntries.forEach((entry2, j) => {
                            if (i !== j && entry2.tags && entry2.tags.includes(t)) {
                                links.push({
                                    source: i,
                                    target: j,
                                    tag: t
                                });
                            }
                        });
                    }
                });
            }
        });
    }

    // Update visible nodes count
    document.getElementById('visibleNodes').textContent = filteredEntries.length;

    // Render links
    g.selectAll('.link').remove();
    link = g.append('g')
        .selectAll('.link')
        .data(links)
        .enter()
        .append('line')
        .attr('class', 'link')
        .attr('stroke', d => colors[tagIndex[d.tag]] || '#666')
        .attr('stroke-opacity', 0.3)
        .attr('stroke-width', 1.5);

    // Render nodes
    g.selectAll('.node').remove();
    node = g.append('g')
        .selectAll('.node')
        .data(filteredEntries)
        .enter()
        .append('g')
        .attr('class', 'node')
        .call(d3.drag()
            .on('start', dragstarted)
            .on('drag', dragged)
            .on('end', dragended));

    node.append('circle')
        .attr('r', nodeRadius)
        .attr('fill', d => colors[d.type] || '#7f8c8d')
        .attr('stroke', '#333')
        .attr('stroke-width', 2);

    node.append('text')
        .attr('dy', nodeRadius + 15)
        .attr('text-anchor', 'middle')
        .text(d => {
            const title = d.title || 'Unknown';
            return title.length > 20 ? title.substring(0, 18) + '...' : title;
        });

    // Update simulation
    simulation.nodes(filteredEntries).on('tick', ticked);

    simulation.force('link')
        .links(links);

    simulation.alpha(1).restart();
}

// Tick handler for simulation
function ticked() {
    link
        .attr('x1', d => d.source.x)
        .attr('y1', d => d.source.y)
        .attr('x2', d => d.target.x)
        .attr('y2', d => d.target.y);

    node
        .attr('transform', d => `translate(${d.x},${d.y})`);
}

// Drag functions
function dragstarted(event, d) {
    if (!event.active) simulation.alphaTarget(0.3).restart();
    d.fx = d.x;
    d.fy = d.y;
}

function dragged(event, d) {
    d.fx = event.x;
    d.fy = event.y;
}

function dragended(event, d) {
    if (!event.active) simulation.alphaTarget(0);
    d.fx = null;
    d.fy = null;
}

// Search functionality
document.getElementById('searchInput').addEventListener('input', function(e) {
    const query = e.target.value.toLowerCase();
    const resultsDiv = document.getElementById('searchResults');
    const resultsList = document.getElementById('searchResultsList');

    if (query.length < 2) {
        resultsDiv.style.display = 'none';
        return;
    }

    const results = knowledgeEntries.filter(entry =>
        entry.title &&
        entry.title.toLowerCase().includes(query) ||
        entry.description &&
        entry.description.toLowerCase().includes(query) ||
        entry.tags &&
        entry.tags.toLowerCase().includes(query)
    );

    resultsList.innerHTML = '';
    results.forEach(result => {
        const item = document.createElement('div');
        item.className = 'search-results-item';
        item.innerHTML = `<strong>${result.title}</strong><br><small>${result.type} • ${result.tags || 'No tags'}</small>`;
        item.addEventListener('click', () => highlightNode(result.id));
        resultsList.appendChild(item);
    });

    resultsDiv.style.display = results.length > 0 ? 'block' : 'none';
});

// Highlight node on click
function highlightNode(id) {
    // Find node by ID
    const nodeData = knowledgeEntries.find(e => e.id === id);
    if (!nodeData) return;

    // Center on node
    const container = document.querySelector('.graph-container');
    const width = container.offsetWidth;
    const height = container.offsetHeight;

    svg.transition()
        .duration(750)
        .call(d3.zoom()
            .transform,
            d3.zoomIdentity.translate(width / 2, height / 2)
                .scale(1.5)
                .translate(-nodeData.x, -nodeData.y));

    // Show tooltip
    showTooltip(nodeData);
}

// Show tooltip
function showTooltip(data) {
    const tooltip = document.getElementById('tooltip');
    tooltip.innerHTML = `
        <h4>${data.title}</h4>
        <p><strong>Type:</strong> ${typeLabels[data.type] || data.type}</p>
        <p><strong>Tags:</strong> ${data.tags || 'None'}</p>
        <p><strong>Source:</strong> Run ${data.source}</p>
        <p><strong>Implementation:</strong> ${data.implementation || 'Not documented'}</p>
        <p><strong>Verification:</strong> ${data.verification || 'Not documented'}</p>
        <p><strong>Impact:</strong> ${data.impact || 'Not documented'}</p>
    `;
    tooltip.style.display = 'block';
    tooltip.style.left = (event.pageX + 15) + 'px';
    tooltip.style.top = (event.pageY + 15) + 'px';
}

// Event listeners for controls
document.getElementById('refreshGraph').addEventListener('click', updateGraph);
document.getElementById('resetView').addEventListener('click', () => {
    const container = document.querySelector('.graph-container');
    const width = container.offsetWidth;
    const height = container.offsetHeight;

    svg.transition()
        .duration(750)
        .call(d3.zoom()
            .transform,
            d3.zoomIdentity);
});

// Close tooltip when clicking elsewhere
document.addEventListener('click', (e) => {
    const tooltip = document.getElementById('tooltip');
    if (!e.target.closest('.node') && !e.target.closest('.graph-controls')) {
        tooltip.style.display = 'none';
    }
});

// Initialize on load
window.addEventListener('load', initGraph);
window.addEventListener('resize', () => {
    const container = document.querySelector('.graph-container');
    svg.attr('width', container.offsetWidth)
       .attr('height', container.offsetHeight);
    simulation.force('center', d3.forceCenter(container.offsetWidth / 2, container.offsetHeight / 2));
    simulation.alpha(0.3).restart();
});
