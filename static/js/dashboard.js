let charts = {};

window.initPage = async function () {
    await loadEvents();
};

async function loadEvents() {
    try {
        const events = await api.getEvents();
        const selector = document.getElementById('eventSelector');
        const dashboardContent = document.getElementById('dashboardContent');
        const noEventsMessage = document.getElementById('noEventsMessage');

        selector.innerHTML = '';

        if (events.length === 0) {
            selector.innerHTML = '<option value="">No Events Available</option>';
            selector.disabled = true;
            dashboardContent.style.display = 'none';
            noEventsMessage.style.display = 'block';
            return;
        }

        selector.disabled = false;
        dashboardContent.style.display = 'block';
        noEventsMessage.style.display = 'none';

        events.forEach(event => {
            const option = document.createElement('option');
            option.value = event.id;
            option.textContent = event.name;
            selector.appendChild(option);
        });

        // Use the first event by default or specifically stored one
        window.currentEventId = events[0].id;

        selector.addEventListener('change', (e) => {
            window.currentEventId = e.target.value;
            loadDashboardData(window.currentEventId);
        });

        await loadDashboardData(window.currentEventId);
    } catch (err) {
        console.error("Failed to load events", err);
    }
}

async function loadDashboardData(eventId) {
    if (!eventId) return;
    try {
        const data = await api.getDashboardStats(eventId);
        updateKPIs(data.summary);
        updateInsights(data.insights);
        renderCharts(data);
    } catch (err) {
        console.error("Failed to load dashboard data", err);
    }
}

function updateKPIs(summary) {
    document.getElementById('statPlannedBudget').textContent = `₹${summary.planned_budget.toLocaleString()}`;
    document.getElementById('statTotalIncome').textContent = `₹${summary.total_income.toLocaleString()}`;
    document.getElementById('statTotalExpense').textContent = `₹${summary.total_expense.toLocaleString()}`;

    const balanceEl = document.getElementById('statBalance');
    const balanceCard = document.getElementById('balanceCard');
    const balanceIcon = document.getElementById('balanceIcon');

    balanceEl.textContent = `₹${Math.abs(summary.balance).toLocaleString()}`;

    if (summary.balance >= 0) {
        balanceEl.className = 'fw-bold text-success';
        balanceIcon.className = 'fas fa-arrow-trend-up stat-icon text-success mb-2';
    } else {
        balanceEl.textContent = `-₹${Math.abs(summary.balance).toLocaleString()}`;
        balanceEl.className = 'fw-bold text-danger';
        balanceIcon.className = 'fas fa-arrow-trend-down stat-icon text-danger mb-2';
    }

    document.getElementById('utilizationText').textContent = `${summary.budget_utilization}%`;
}

function updateInsights(insights) {
    const container = document.getElementById('aiInsightsContainer');
    container.innerHTML = '';

    if (insights.length === 0) {
        container.innerHTML = '<p class="text-muted"><i class="fas fa-check-circle text-success me-2"></i> Finances look healthy! Keep it up.</p>';
        return;
    }

    insights.forEach(insight => {
        const div = document.createElement('div');
        div.className = `insight-alert ${insight.severity} p-3 mb-3 d-flex align-items-start shadow-sm`;

        let icon = 'fa-info-circle';
        if (insight.severity === 'error') icon = 'fa-exclamation-triangle';
        else if (insight.severity === 'warning') icon = 'fa-exclamation-circle';

        div.innerHTML = `
            <i class="fas ${icon} me-3 mt-1 fs-5"></i>
            <div>
                <p class="mb-1 fw-medium">${insight.message}</p>
                <small class="opacity-75"><i class="far fa-clock me-1"></i> ${new Date(insight.created_at).toLocaleString()}</small>
            </div>
        `;
        container.appendChild(div);
    });
}

function renderCharts(data) {
    // Colors
    const primaryStr = getComputedStyle(document.documentElement).getPropertyValue('--primary-color').trim();
    const bgColors = ['#4361ee', '#3f37c9', '#4cc9f0', '#f72585', '#7209b7', '#f8961e', '#e76f51', '#2a9d8f'];

    // 1. Utilization Doughnut
    const utilCtx = document.getElementById('utilizationChart').getContext('2d');
    if (charts.util) charts.util.destroy();

    const utilVal = data.summary.budget_utilization;
    const remainingVal = Math.max(0, 100 - utilVal);
    const overageVal = Math.max(0, utilVal - 100);

    let utilData = [utilVal, remainingVal];
    let utilColors = [primaryStr, 'rgba(150, 150, 150, 0.2)'];

    if (overageVal > 0) {
        utilData = [100, overageVal];
        utilColors = [primaryStr, '#e63946']; // Red for overage
    }

    charts.util = new Chart(utilCtx, {
        type: 'doughnut',
        data: {
            labels: ['Used', overageVal > 0 ? 'Over' : 'Remaining'],
            datasets: [{
                data: utilData,
                backgroundColor: utilColors,
                borderWidth: 0,
                cutout: '80%'
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: { legend: { display: false } },
            animation: { animateScale: true, animateRotate: true }
        }
    });

    // 2. Expense Category Pie
    const catCtx = document.getElementById('expenseCategoryChart').getContext('2d');
    if (charts.cat) charts.cat.destroy();

    const textColor = getComputedStyle(document.body).color;

    charts.cat = new Chart(catCtx, {
        type: 'pie',
        data: {
            labels: data.charts.expense_by_category_labels.length > 0 ? data.charts.expense_by_category_labels : ['No Data'],
            datasets: [{
                data: data.charts.expense_by_category_data.length > 0 ? data.charts.expense_by_category_data : [1],
                backgroundColor: data.charts.expense_by_category_data.length > 0 ? bgColors : ['rgba(150, 150, 150, 0.2)'],
                borderWidth: 1,
                borderColor: 'rgba(255,255,255,0.1)'
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { position: 'right', labels: { color: textColor } },
                tooltip: { enabled: data.charts.expense_by_category_data.length > 0 }
            },
            animation: {
                duration: 1500,
                easing: 'easeOutQuart'
            }
        }
    });

    // 3. Planned vs Actual Bar Chart
    const pvaCtx = document.getElementById('plannedVsActualChart').getContext('2d');
    if (charts.pva) charts.pva.destroy();

    const pvaLabels = data.planned_vs_actual.map(d => d.category);
    const pvaAllocated = data.planned_vs_actual.map(d => d.allocated);
    const pvaSpent = data.planned_vs_actual.map(d => d.spent);

    charts.pva = new Chart(pvaCtx, {
        type: 'bar',
        data: {
            labels: pvaLabels.length > 0 ? pvaLabels : ['No Categories'],
            datasets: [
                {
                    label: 'Allocated',
                    data: pvaAllocated.length > 0 ? pvaAllocated : [0],
                    backgroundColor: 'rgba(67, 97, 238, 0.2)',
                    borderColor: '#4361ee',
                    borderWidth: 1,
                    borderRadius: 4
                },
                {
                    label: 'Spent',
                    data: pvaSpent.length > 0 ? pvaSpent : [0],
                    backgroundColor: '#f72585',
                    borderRadius: 4
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
                y: {
                    beginAtZero: true,
                    grid: { color: 'rgba(150, 150, 150, 0.1)' },
                    ticks: { color: textColor }
                },
                x: {
                    grid: { display: false },
                    ticks: { color: textColor }
                }
            },
            plugins: {
                legend: { labels: { color: textColor } }
            },
            animation: {
                duration: 1500,
                easing: 'easeOutBounce'
            }
        }
    });
}
