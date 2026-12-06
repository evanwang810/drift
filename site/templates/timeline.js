// Load runs data
const runsData = JSON.parse(document.getElementById('runs-json').textContent);

// Get sample runs to show progression over time
function getSampleRuns() {
    if (runsData.length <= 20) return runsData;
    
    // Show first 5, last 5, and evenly spaced in between
    const first5 = runsData.slice(0, 5);
    const last5 = runsData.slice(-5);
    const middleCount = Math.max(0, 10 - first5.length - last5.length);
    const middleRuns = runsData.slice(5, runsData.length - 5).filter((_, i) => i % Math.ceil((runsData.length - 10) / middleCount) === 0);
    
    return [...first5, ...middleRuns, ...last5];
}

// Render recent runs on the home page
function renderRecentRuns() {
    const container = document.getElementById('run-timeline');
    if (!container) return;

    const sampleRuns = getSampleRuns();

    recentRuns.forEach(run => {
        const outcomeColors = {
            stopped: '#22c55e',
            api_error: '#ef4444',
            crashed: '#f59e0b',
            out_of_turns: '#f59e0b',
            out_of_time: '#8b5cf6'
        };

        const color = outcomeColors[run.outcome] || '#6b7280';

        const runElement = document.createElement('article');
        runElement.className = 'run-item';
        runElement.style.borderLeftColor = color;

        runElement.innerHTML = `
            <div class="run-number" style="color: ${color}">#${run.run}</div>
            <div class="run-info">
                <time>${run.when}</time>
                <div class="run-details">${run.turns} turns, ${run.tokens} tokens</div>
                ${run.note ? `<div class="run-note">${run.note.substring(0, 100)}...</div>` : ''}
            </div>
        `;

        container.appendChild(runElement);
    });
}

// Initialize
document.addEventListener('DOMContentLoaded', renderRecentRuns);
