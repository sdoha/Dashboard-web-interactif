export class UIManager {
    constructor() { this.charts = {}; }

    updateStatus(msg, isError = false) {
        const el = document.getElementById('status-indicator');
        if (el) {
            el.innerHTML = `<span class="dot" style="background:${isError ? '#ef4444' : '#10b981'}"></span> ${msg}`;
        }
    }

    // Fonction générique pour remplir n'importe quel select
    updateSelect(elementId, list, defaultLabel = 'Tous') {
        const sel = document.getElementById(elementId);
        if (!sel) return;

        sel.innerHTML = `<option value="all">${defaultLabel}</option>`;
        list.forEach(item => {
            const opt = document.createElement('option');
            opt.value = item;
            opt.textContent = item;
            sel.appendChild(opt);
        });
        sel.disabled = false;
    }

    // --- Graphiques  ---
    _renderChart(id, type, labels, data, labelData, color, options = {}) {
        const ctx = document.getElementById(id);
        if (!ctx) return;
        if (this.charts[id]) this.charts[id].destroy();

        this.charts[id] = new Chart(ctx, {
            type: type,
            data: {
                labels: labels,
                datasets: [{
                    label: labelData, data: data,
                    backgroundColor: color, borderColor: color,
                    borderWidth: 1, fill: type === 'line'
                }]
            },
            options: { responsive: true, maintainAspectRatio: false, ...options }
        });
    }

    renderSalaryExp(stats) {
        this._renderChart('chart-salary-exp', 'line', stats.labels, stats.values, 'Salaire moyen (€)', 'rgba(79, 70, 229, 0.5)', { tension: 0.4 });
    }
    renderEducation(stats) {
        this._renderChart('chart-education', 'bar', stats.labels, stats.values, 'Salaire moyen (€)', '#4f46e5', { indexAxis: 'y' });
    }
    renderCloud(stats) {
        this._renderChart('chart-cloud', 'bar', stats.labels, stats.values, 'Salaire moyen (€)', '#8b5cf6');
    }
    renderFrameworks(stats) {
        this._renderChart('chart-frameworks', 'bar', stats.labels, stats.values, 'Salaire moyen (€)', '#ec4899', { indexAxis: 'y' });
    }
    renderOS(stats) {
        const id = 'chart-os'; const ctx = document.getElementById(id);
        if (this.charts[id]) this.charts[id].destroy();
        this.charts[id] = new Chart(ctx, {
            type: 'doughnut',
            data: { labels: stats.labels, datasets: [{ data: stats.values, backgroundColor: ['#4f46e5', '#ec4899', '#38bdf8', '#f59e0b', '#8b5cf6', '#10b981', '#6366f1'], borderWidth: 0 }] },
            options: { responsive: true, maintainAspectRatio: false, cutout: '60%' }
        });
    }
    renderComTools(stats) {
        const id = 'chart-comtools'; const ctx = document.getElementById(id);
        if (this.charts[id]) this.charts[id].destroy();
        this.charts[id] = new Chart(ctx, {
            type: 'polarArea',
            data: { labels: stats.labels, datasets: [{ label: 'Utilisateurs', data: stats.values, backgroundColor: ['rgba(79, 70, 229, 0.7)', 'rgba(236, 72, 153, 0.7)', 'rgba(56, 189, 248, 0.7)', 'rgba(245, 158, 11, 0.7)', 'rgba(139, 92, 246, 0.7)', 'rgba(16, 185, 129, 0.7)'], borderWidth: 0 }] },
            options: { responsive: true, maintainAspectRatio: false }
        });
    }
}