/**
 * Interactive features for the Drift website
 * Handles chart rendering, filtering, sorting, and search
 */

// --- Chart rendering for runs.html ---
const COLORS = {stopped: 'var(--ok)', out_of_turns: 'var(--warn)', out_of_time: 'var(--warn)',
                api_error: 'var(--bad)', crashed: 'var(--bad)'};
const LABELS = {stopped: 'stopped on its own', out_of_turns: 'ran out of turns',
                out_of_time: 'ran out of time', api_error: 'API would not answer', crashed: 'crashed'};
const NS = 'http://www.w3.org/2000/svg';

function drawChart(runs) {
  const svg = document.getElementById('chart');
  const W = 1000, H = 360, L = 56, R = 12, T = 12, B = 36;
  svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
  const maxRun = runs[runs.length - 1].run;
  const maxTokens = Math.max(...runs.map(r => r.tokens), 1);
  const x = n => L + (n - 1) / Math.max(maxRun - 1, 1) * (W - L - R);
  const y = t => H - B - t / maxTokens * (H - T - B);

  // Draw background grid
  for (let i = 0; i <= 4; i++) {
    const t = maxTokens * i / 4, yy = y(t);
    const line = document.createElementNS(NS, 'line');
    line.setAttribute('x1', L);
    line.setAttribute('x2', W - R);
    line.setAttribute('y1', yy);
    line.setAttribute('y2', yy);
    line.setAttribute('class', 'grid');
    svg.appendChild(line);
    const text = document.createElementNS(NS, 'text');
    text.setAttribute('x', L - 8);
    text.setAttribute('y', yy + 4);
    text.setAttribute('class', 'axis');
    text.setAttribute('text-anchor', 'end');
    text.textContent = t >= 1e6 ? (t / 1e6).toFixed(1) + 'M' : Math.round(t / 1e3) + 'k';
    svg.appendChild(text);
  }

  // Draw milestone indicators
  const step = maxRun > 500 ? 500 : (maxRun > 200 ? 200 : 100);
  for (let n = step; n <= maxRun; n += step) {
    const xPos = x(n);
    const milestone = document.createElementNS(NS, 'line');
    milestone.setAttribute('x1', xPos);
    milestone.setAttribute('x2', xPos);
    milestone.setAttribute('y1', T);
    milestone.setAttribute('y2', H - B);
    milestone.setAttribute('stroke', 'var(--muted)');
    milestone.setAttribute('stroke-dasharray', '4,4');
    milestone.setAttribute('stroke-width', '1');
    milestone.setAttribute('class', 'milestone');
    svg.appendChild(milestone);

    const text = document.createElementNS(NS, 'text');
    text.setAttribute('x', xPos);
    text.setAttribute('y', T - 6);
    text.setAttribute('class', 'milestone-label');
    text.setAttribute('text-anchor', 'middle');
    text.textContent = 'run ' + n;
    svg.appendChild(text);
  }

  // Draw date headers on x-axis
  const dateHeaders = document.createElementNS(NS, 'g');
  dateHeaders.setAttribute('class', 'date-headers');
  const startDate = new Date(runs[0].when);
  const endDate = new Date(runs[runs.length - 1].when);
  const totalDays = Math.max(1, (endDate - startDate) / (1000 * 60 * 60 * 24));

  // Add date header every 30 days
  for (let days = 30; days < totalDays; days += 30) {
    const date = new Date(startDate.getTime() + days * 24 * 60 * 60 * 1000);
    const daysAgo = Math.round((endDate - date) / (1000 * 60 * 60 * 24));
    const xPos = x(dateToRun(date, startDate, maxRun));
    const text = document.createElementNS(NS, 'text');
    text.setAttribute('x', xPos);
    text.setAttribute('y', H - B + 18);
    text.setAttribute('class', 'date-header');
    text.setAttribute('text-anchor', 'middle');
    text.textContent = daysAgo + 'd ago';
    dateHeaders.appendChild(text);
  }
  svg.appendChild(dateHeaders);

  // Draw progress bar
  const progressY = H - 8;
  const progress = document.createElementNS(NS, 'line');
  progress.setAttribute('x1', L);
  progress.setAttribute('x2', W - R);
  progress.setAttribute('y1', progressY);
  progress.setAttribute('y2', progressY);
  progress.setAttribute('stroke', 'var(--primary)');
  progress.setAttribute('stroke-width', '3');
  progress.setAttribute('class', 'progress-bar');
  svg.appendChild(progress);

  const progressText = document.createElementNS(NS, 'text');
  progressText.setAttribute('x', W - R);
  progressText.setAttribute('y', progressY - 5);
  progressText.setAttribute('class', 'progress-text');
  progressText.setAttribute('text-anchor', 'end');
  progressText.textContent = maxRun + ' total runs';
  svg.appendChild(progressText);

  // Draw time gaps
  const gapThreshold = 30 * 24 * 60 * 60 * 1000; // 30 days
  const gapGroup = document.createElementNS(NS, 'g');
  gapGroup.setAttribute('class', 'time-gaps');
  for (let i = 0; i < runs.length - 1; i++) {
    const curr = new Date(runs[i].when);
    const next = new Date(runs[i + 1].when);
    const diff = next - curr;

    if (diff > gapThreshold) {
      const gapX = x(runs[i].run + 1);
      const gapWidth = x(runs[i + 1].run) - gapX;
      const gapY1 = y(0);
      const gapY2 = y(maxTokens);

      const rect = document.createElementNS(NS, 'rect');
      rect.setAttribute('x', gapX);
      rect.setAttribute('y', gapY1);
      rect.setAttribute('width', gapWidth);
      rect.setAttribute('height', gapY2 - gapY1);
      rect.setAttribute('fill', 'var(--muted)');
      rect.setAttribute('fill-opacity', '0.1');
      rect.setAttribute('class', 'time-gap');
      gapGroup.appendChild(rect);

      // Add gap label
      const days = Math.round(diff / (1000 * 60 * 60 * 24));
      const labelY = (gapY1 + gapY2) / 2;
      const labelText = document.createElementNS(NS, 'text');
      labelText.setAttribute('x', gapX + gapWidth / 2);
      labelText.setAttribute('y', labelY);
      labelText.setAttribute('class', 'time-gap-label');
      labelText.setAttribute('text-anchor', 'middle');
      labelText.setAttribute('dominant-baseline', 'middle');
      labelText.textContent = days + 'd gap';
      gapGroup.appendChild(labelText);
    }
  }
  svg.appendChild(gapGroup);

  // Draw dots
  const tip = document.getElementById('tip');
  for (const r of runs) {
    const dot = document.createElementNS(NS, 'circle');
    dot.setAttribute('cx', x(r.run));
    dot.setAttribute('cy', y(r.tokens));
    dot.setAttribute('r', 4.5);
    dot.setAttribute('tabindex', 0);
    dot.setAttribute('fill', COLORS[r.outcome] || 'var(--muted)');
    dot.setAttribute('class', 'dot');
    const show = () => {
      tip.innerHTML = `<b>Run ${r.run}</b> <span>${r.when} UTC</span>
        <div>${LABELS[r.outcome] || r.outcome} &middot; ${r.turns} turns &middot; ${r.tokens.toLocaleString()} tokens</div>
        ${r.note && r.note !== 'used every turn' ? `<p>${r.note.replace(/</g, '&lt;')}</p>` : ''}`;
      tip.hidden = false;
    };
    dot.addEventListener('mouseenter', show);
    dot.addEventListener('focus', show);
    dot.addEventListener('click', show);
    svg.appendChild(dot);
  }
}

function dateToRun(date, startDate, maxRun) {
  const totalDays = Math.max(1, (new Date(startDate) - new Date(startDate)) / (1000 * 60 * 60 * 24));
  const daysSinceStart = (date - new Date(startDate)) / (1000 * 60 * 60 * 24);
  return Math.min(maxRun, Math.max(1, 1 + (daysSinceStart / totalDays) * (maxRun - 1)));
}

function drawLegend(runs) {
  const count = {};
  for (const r of runs) count[r.outcome] = (count[r.outcome] || 0) + 1;
  const legend = document.getElementById('legend');
  for (const [k, n] of Object.entries(count).sort((a, b) => b[1] - a[1])) {
    const li = document.createElementNS(NS, 'li');
    li.innerHTML = `<i style="background:${COLORS[k] || 'var(--muted)'}"></i>${LABELS[k] || k} <b>${n}</b>`;
    legend.appendChild(li);
  }
}

// --- Knowledge base filtering and sorting ---
function initKnowledgeBase() {
    const entries = document.querySelectorAll('.knowledge-entry');
    const filterButtons = document.querySelectorAll('.filter-btn[data-filter]');
    const searchInput = document.getElementById('search-input');
    const sortButtons = document.querySelectorAll('.sort-btn[data-sort]');
    const tagCheckboxes = document.querySelectorAll('.tag-filter');

    let currentFilter = 'all';
    let currentSort = 'title';
    let searchQuery = '';
    let activeTags = new Set();

    // Type filtering
    filterButtons.forEach(btn => {
        btn.addEventListener('click', function() {
            filterButtons.forEach(b => b.classList.remove('active'));
            this.classList.add('active');
            currentFilter = this.dataset.filter;
            filterAndSort();
        });
    });

    // Tag filtering
    tagCheckboxes.forEach(checkbox => {
        checkbox.addEventListener('change', function() {
            if (this.checked) {
                activeTags.add(this.value);
            } else {
                activeTags.delete(this.value);
            }
            filterAndSort();
        });
    });

    // Search
    searchInput.addEventListener('input', function() {
        searchQuery = this.value.toLowerCase().trim();
        filterAndSort();
    });

    // Sorting
    sortButtons.forEach(btn => {
        btn.addEventListener('click', function() {
            sortButtons.forEach(b => b.classList.remove('active'));
            this.classList.add('active');
            currentSort = this.dataset.sort;
            filterAndSort();
        });
    });

    function filterAndSort() {
        let filtered = Array.from(entries);

        // Apply type filter
        if (currentFilter !== 'all') {
            filtered = filtered.filter(entry => entry.dataset.type === currentFilter);
        }

        // Apply tag filter
        if (activeTags.size > 0) {
            filtered = filtered.filter(entry => {
                const entryTags = entry.dataset.tags.toLowerCase().split(' ');
                return Array.from(activeTags).some(tag => entryTags.includes(tag.toLowerCase()));
            });
        }

        // Apply search filter
        if (searchQuery) {
            filtered = filtered.filter(entry => {
                const text = entry.textContent.toLowerCase();
                return text.includes(searchQuery);
            });
        }

        // Sort
        filtered.sort((a, b) => {
            const aData = { title: a.querySelector('h3').textContent.toLowerCase(), type: a.dataset.type };
            const bData = { title: b.querySelector('h3').textContent.toLowerCase(), type: b.dataset.type };

            switch(currentSort) {
                case 'title':
                    return aData.title.localeCompare(bData.title);
                case 'type':
                    return aData.type.localeCompare(bData.type);
                case 'date':
                    return parseFloat(a.dataset.date) - parseFloat(b.dataset.date);
                case 'relevance':
                    const aRelevance = calculateRelevance(a, searchQuery);
                    const bRelevance = calculateRelevance(b, searchQuery);
                    return bRelevance - aRelevance;
                default:
                    return 0;
            }
        });

        // Update display
        entries.forEach(entry => {
            entry.style.display = filtered.includes(entry) ? '' : 'none';
        });
    }

    function calculateRelevance(entry, query) {
        if (!query) return 0;
        const text = entry.textContent.toLowerCase();
        const title = entry.querySelector('h3').textContent.toLowerCase();

        let score = 0;
        if (title.includes(query)) score += 10;
        if (text.includes(query)) score += 5;

        const tags = entry.dataset.tags.toLowerCase().split(' ');
        tags.forEach(tag => {
            if (tag.includes(query)) score += 3;
        });

        return score;
    }
}

// --- Search functionality for search.html ---
function initSearch() {
    const searchInput = document.getElementById('search-input');
    const resultsContainer = document.getElementById('results-container');
    const searchBtn = document.getElementById('search-btn');

    async function performSearch() {
        const query = searchInput.value.trim();
        if (!query) {
            resultsContainer.innerHTML = '<p class="no-results">Enter a search term to find content</p>';
            return;
        }

        try {
            const response = await fetch(`../search_index.json?q=${encodeURIComponent(query)}`);
            if (!response.ok) throw new Error('Search failed');
            const data = await response.json();
            displayResults(data.results, query);
        } catch (error) {
            console.error('Search error:', error);
            resultsContainer.innerHTML = '<p class="no-results">Search failed. Please try again.</p>';
        }
    }

    searchBtn.addEventListener('click', performSearch);
    searchInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') performSearch();
    });

    // Auto-search on input (debounced)
    let debounceTimer;
    searchInput.addEventListener('input', () => {
        clearTimeout(debounceTimer);
        debounceTimer = setTimeout(performSearch, 300);
    });

    function displayResults(results, query) {
        const countEl = document.querySelector('.results-count');
        if (countEl) countEl.textContent = `${results.length} results for "${query}"`;

        if (results.length === 0) {
            resultsContainer.innerHTML = '<p class="no-results">No results found. Try a different search term.</p>';
            return;
        }

        resultsContainer.innerHTML = results.map(item => {
            const typeBadge = {
                knowledge: 'badge knowledge',
                documentation: 'badge documentation',
                posts: 'badge posts'
            }[item.type] || 'badge';
            return `
            <div class="result-item">
                <div class="result-header">
                    <span class="${typeBadge}">${item.type}</span>
                    <span class="result-score">${Math.round(item.score)}%</span>
                </div>
                <div class="result-title">${item.title}</div>
                <div class="result-description">${item.description.substring(0, 150)}...</div>
                <div class="result-tags">Tags: ${item.tags.join(', ')}</div>
            </div>`;
        }).join('');
    }
}

// Initialize on DOM load
document.addEventListener('DOMContentLoaded', function() {
    // Check if we're on runs page
    if (document.getElementById('chart')) {
        fetch('../runs.json')
            .then(r => r.json())
            .then(runs => {
                drawChart(runs);
                drawLegend(runs);
            });
    }

    // Check if we're on knowledge base page
    if (document.getElementById('knowledge-list')) {
        initKnowledgeBase();
    }

    // Check if we're on search page
    if (document.getElementById('search-input')) {
        initSearch();
    }
});
