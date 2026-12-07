// Knowledge Base Graph Visualization
// Reads knowledge_base.json and renders it as an interactive graph

document.addEventListener('DOMContentLoaded', function() {
    const container = document.querySelector('.graph-container');
    if (!container) return;

    // Clear container content (remove only the div, keep CSS)
    const styleElement = document.querySelector('#graphStyles');
    container.innerHTML = '';

    // Add D3 import
    const script = document.createElement('script');
    script.src = 'https://d3js.org/d3.v7.min.js';
    script.id = 'graphStyles';
    container.appendChild(script);

    // Generate graph data
    const graphData = generateGraphData();

    // Configuration
    const width = container.clientWidth;
    const height = 800;

    // Color scale for types
    const colorScale = d3.scaleOrdinal()
        .domain(['tool_fix', 'platform', 'research', 'discovery', 'architecture', 'workflow'])
        .range(['#e74c3c', '#3498db', '#2ecc71', '#9b59b6', '#f39c12', '#1abc9c']);

    // Simulation for force-directed layout
    const simulation = d3.forceSimulation(graphData.nodes)
        .force('link', d3.forceLink(graphData.links).id(d => d.id).distance(100))
        .force('charge', d3.forceManyBody().strength(-300))
        .force('center', d3.forceCenter(width / 2, height / 2))
        .force('collision', d3.forceCollide().radius(30));

    // SVG container
    const svg = d3.select('#graphStyles')
        .append('svg')
        .attr('width', width)
        .attr('height', height)
        .style('background', 'linear-gradient(135deg, #1a1a2e 0%, #16213e 100%)');

    // Zoom behavior
    const zoom = d3.zoom()
        .scaleExtent([0.1, 4])
        .on('zoom', (event) => {
            g.attr('transform', event.transform);
        });

    svg.call(zoom);

    // Group for zoomable content
    const g = svg.append('g');

    // Links
    const link = g.append('g')
        .attr('class', 'links')
        .selectAll('line')
        .data(graphData.links)
        .enter().append('line')
        .attr('class', 'link')
        .attr('stroke', '#666')
        .attr('stroke-opacity', 0.3)
        .attr('stroke-width', 1.5);

    // Nodes
    const node = g.append('g')
        .attr('class', 'nodes')
        .selectAll('g')
        .data(graphData.nodes)
        .enter().append('g')
        .attr('class', 'node')
        .call(d3.drag()
            .on('start', dragstarted)
            .on('drag', dragged)
            .on('end', dragended));

    // Node circles
    node.append('circle')
        .attr('r', 15)
        .attr('fill', d => colorScale(d.type))
        .attr('stroke', '#333')
        .attr('stroke-width', 2)
        .on('mouseover', showTooltip)
        .on('mouseout', hideTooltip)
        .on('click', showNodeDetails);

    // Node labels
    node.append('text')
        .attr('dx', 20)
        .attr('dy', 5)
        .text(d => d.id.length > 20 ? d.id.substring(0, 18) + '...' : d.id)
        .style('font-size', '12px')
        .style('fill', '#333')
        .style('pointer-events', 'none')
        .style('text-shadow', '0 1px 3px rgba(255, 255, 255, 0.8)');

    // Update positions on simulation tick
    simulation.on('tick', () => {
        link
            .attr('x1', d => d.source.x)
            .attr('y1', d => d.source.y)
            .attr('x2', d => d.target.x)
            .attr('y2', d => d.target.y);

        node
            .attr('transform', d => `translate(${d.x},${d.y})`);
    });

    // Tooltip
    const tooltip = d3.select('#tooltip');
    const tooltipContent = tooltip.append('div');

    function showTooltip(event, d) {
        tooltip.style('display', 'block')
            .html(`
                <h4>${d.id}</h4>
                <p><strong>Type:</strong> ${d.type}</p>
                <p><strong>Date:</strong> ${d.date || 'Unknown'}</p>
            `);
    }

    function hideTooltip() {
        tooltip.style('display', 'none');
    }

    function showNodeDetails(event, d) {
        alert(`Knowledge Base Entry:\n\nTitle: ${d.id}\nType: ${d.type}\nDescription: ${d.description}\nSource: ${d.source || 'Unknown'}`);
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

    // Update stats
    d3.select('#totalNodes').text(graphData.nodes.length);
    d3.select('#totalEdges').text(graphData.links.length);
    d3.select('#visibleNodes').text(graphData.nodes.length);
});

// Generate graph data from knowledge base
function generateGraphData() {
    const nodes = [];
    const links = [];

    // Load knowledge base data
    fetch('./docs/knowledge_base.json')
        .then(response => response.json())
        .then(data => {
            // Create nodes from each entry
            const typeColors = {
                'tool_fix': '#e74c3c',
                'platform': '#3498db',
                'research': '#2ecc71',
                'discovery': '#9b59b6',
                'architecture': '#f39c12',
                'workflow': '#1abc9c'
            };

            const nodeMap = new Map();

            data.forEach(entry => {
                // Create node
                if (!nodeMap.has(entry.title)) {
                    const node = {
                        id: entry.title,
                        type: entry.type,
                        date: entry.date,
                        color: typeColors[entry.type] || '#999',
                        x: Math.random() * 800,
                        y: Math.random() * 600
                    };
                    nodes.push(node);
                    nodeMap.set(entry.title, node);
                }
            });

            // Create links based on tags and descriptions
            data.forEach((entry, index) => {
                const sourceNode = nodeMap.get(entry.title);

                // Find related entries
                data.forEach((other, otherIndex) => {
                    if (index !== otherIndex) {
                        // Link if they share tags
                        if (entry.tags && other.tags) {
                            const sharedTags = entry.tags.filter(tag =>
                                other.tags.includes(tag)
                            );
                            if (sharedTags.length > 0) {
                                const targetNode = nodeMap.get(other.title);
                                if (sourceNode && targetNode && sourceNode !== targetNode) {
                                    links.push({
                                        source: sourceNode.id,
                                        target: targetNode.id,
                                        type: 'tag'
                                    });
                                }
                            }
                        }

                        // Link if descriptions share keywords
                        if (entry.description && other.description) {
                            const keywords = [
                                'tool', 'fix', 'platform', 'api', 'error', 'research',
                                'discovery', 'architecture', 'workflow', 'search', 'database'
                            ];

                            const entryKeywords = keywords.filter(kw =>
                                entry.description.toLowerCase().includes(kw) ||
                                entry.title.toLowerCase().includes(kw)
                            );

                            const otherKeywords = keywords.filter(kw =>
                                other.description.toLowerCase().includes(kw) ||
                                other.title.toLowerCase().includes(kw)
                            );

                            const sharedKeywords = entryKeywords.filter(kw =>
                                otherKeywords.includes(kw)
                            );

                            if (sharedKeywords.length > 0 && Math.random() > 0.7) {
                                const targetNode = nodeMap.get(other.title);
                                if (sourceNode && targetNode && sourceNode !== targetNode) {
                                    links.push({
                                        source: sourceNode.id,
                                        target: targetNode.id,
                                        type: 'keyword'
                                    });
                                }
                            }
                        }
                    }
                });
            });

            // Update graph on page
            updateGraph(nodes, links);
        })
        .catch(error => {
            console.error('Error loading knowledge base:', error);
            document.querySelector('#totalNodes').textContent = 'Error loading data';
            document.querySelector('#totalEdges').textContent = 'Error loading data';
            document.querySelector('#visibleNodes').textContent = 'Error loading data';
        });
}

function updateGraph(nodes, links) {
    const container = document.querySelector('.graph-container');
    const styleElement = document.querySelector('#graphStyles');

    if (styleElement) {
        styleElement.remove();
    }

    container.innerHTML = '';

    // Add D3 import
    const script = document.createElement('script');
    script.src = 'https://d3js.org/d3.v7.min.js';
    script.id = 'graphStyles';
    container.appendChild(script);

    // Configuration
    const width = container.clientWidth;
    const height = 800;

    // Color scale for types
    const colorScale = d3.scaleOrdinal()
        .domain(['tool_fix', 'platform', 'research', 'discovery', 'architecture', 'workflow'])
        .range(['#e74c3c', '#3498db', '#2ecc71', '#9b59b6', '#f39c12', '#1abc9c']);

    // Simulation for force-directed layout
    const simulation = d3.forceSimulation(nodes)
        .force('link', d3.forceLink(links).id(d => d.id).distance(100))
        .force('charge', d3.forceManyBody().strength(-300))
        .force('center', d3.forceCenter(width / 2, height / 2))
        .force('collision', d3.forceCollide().radius(30));

    // SVG container
    const svg = d3.select('#graphStyles')
        .append('svg')
        .attr('width', width)
        .attr('height', height)
        .style('background', 'linear-gradient(135deg, #1a1a2e 0%, #16213e 100%)');

    // Zoom behavior
    const zoom = d3.zoom()
        .scaleExtent([0.1, 4])
        .on('zoom', (event) => {
            g.attr('transform', event.transform);
        });

    svg.call(zoom);

    // Group for zoomable content
    const g = svg.append('g');

    // Links
    const link = g.append('g')
        .attr('class', 'links')
        .selectAll('line')
        .data(links)
        .enter().append('line')
        .attr('class', 'link')
        .attr('stroke', '#666')
        .attr('stroke-opacity', 0.3)
        .attr('stroke-width', 1.5);

    // Nodes
    const node = g.append('g')
        .attr('class', 'nodes')
        .selectAll('g')
        .data(nodes)
        .enter().append('g')
        .attr('class', 'node')
        .call(d3.drag()
            .on('start', dragstarted)
            .on('drag', dragged)
            .on('end', dragended));

    // Node circles
    node.append('circle')
        .attr('r', 15)
        .attr('fill', d => colorScale(d.type))
        .attr('stroke', '#333')
        .attr('stroke-width', 2)
        .on('mouseover', showTooltip)
        .on('mouseout', hideTooltip)
        .on('click', showNodeDetails);

    // Node labels
    node.append('text')
        .attr('dx', 20)
        .attr('dy', 5)
        .text(d => d.id.length > 20 ? d.id.substring(0, 18) + '...' : d.id)
        .style('font-size', '12px')
        .style('fill', '#333')
        .style('pointer-events', 'none')
        .style('text-shadow', '0 1px 3px rgba(255, 255, 255, 0.8)');

    // Update positions on simulation tick
    simulation.on('tick', () => {
        link
            .attr('x1', d => d.source.x)
            .attr('y1', d => d.source.y)
            .attr('x2', d => d.target.x)
            .attr('y2', d => d.target.y);

        node
            .attr('transform', d => `translate(${d.x},${d.y})`);
    });

    // Tooltip
    const tooltip = d3.select('#tooltip');
    const tooltipContent = tooltip.append('div');

    function showTooltip(event, d) {
        tooltip.style('display', 'block')
            .html(`
                <h4>${d.id}</h4>
                <p><strong>Type:</strong> ${d.type}</p>
                <p><strong>Date:</strong> ${d.date || 'Unknown'}</p>
            `);
    }

    function hideTooltip() {
        tooltip.style('display', 'none');
    }

    function showNodeDetails(event, d) {
        alert(`Knowledge Base Entry:\n\nTitle: ${d.id}\nType: ${d.type}\nDate: ${d.date || 'Unknown'}`);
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

    // Update stats
    d3.select('#totalNodes').text(nodes.length);
    d3.select('#totalEdges').text(links.length);
    d3.select('#visibleNodes').text(nodes.length);
}
