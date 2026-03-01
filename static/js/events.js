let currentActiveEvent = null;

window.initPage = async function () {
    // Set today's date in pickers
    const today = new Date().toISOString().split('T')[0];
    document.getElementById('eventDate').value = today;
    document.getElementById('incDate').value = today;
    document.getElementById('expDate').value = today;

    await fetchAndRenderEvents();

    document.getElementById('backToEventsBtn').addEventListener('click', () => {
        document.getElementById('eventDetailsSection').style.display = 'none';
        document.getElementById('eventsListContainer').style.display = 'flex';
        currentActiveEvent = null;
    });

    setupForms();
};

async function fetchAndRenderEvents() {
    const container = document.getElementById('eventsListContainer');
    try {
        const events = await api.getEvents();
        container.innerHTML = '';

        if (events.length === 0) {
            container.innerHTML = `
                <div class="col-12 text-center py-5">
                    <img src="https://cdn-icons-png.flaticon.com/512/7486/7486776.png" width="100" class="opacity-50 mb-3">
                    <h4 class="text-muted">No events found</h4>
                    <p class="text-muted">Create an event to get started.</p>
                </div>
            `;
            return;
        }

        events.forEach(ev => {
            const col = document.createElement('div');
            col.className = 'col-md-6 col-lg-4 mb-4';
            col.innerHTML = `
                <div class="glass-card event-card h-100" onclick="openEventDetails(${ev.id})">
                    <div class="d-flex justify-content-between align-items-start mb-2">
                        <h4 class="fw-bold mb-0">${ev.name}</h4>
                        <span class="badge bg-light text-primary">${ev.date}</span>
                    </div>
                    <div class="mb-3 text-muted small">
                        <i class="fas fa-map-marker-alt me-1"></i> ${ev.location} | <i class="fas fa-tag me-1 ms-1"></i> ${ev.category}
                    </div>
                    <div class="d-flex justify-content-between align-items-end mt-4">
                        <div>
                            <p class="mb-0 text-muted small">Planned Budget</p>
                            <h5 class="fw-bold mb-0 text-primary">₹${ev.planned_budget.toLocaleString()}</h5>
                        </div>
                        <i class="fas fa-chevron-right text-muted opacity-50 fs-5"></i>
                    </div>
                </div>
            `;
            container.appendChild(col);
        });
    } catch (err) {
        console.error("Failed to load events", err);
    }
}

async function openEventDetails(eventId) {
    try {
        const ev = await api.getEvent(eventId);
        currentActiveEvent = ev;

        // Hide list, show details
        document.getElementById('eventsListContainer').style.display = 'none';
        document.getElementById('eventDetailsSection').style.display = 'block';

        // Populate header
        document.getElementById('detailEventName').textContent = ev.name;
        document.getElementById('detailEventLocation').textContent = ev.location;
        document.getElementById('detailEventAttendees').textContent = ev.expected_attendees.toLocaleString();
        document.getElementById('detailEventBudget').textContent = `₹${ev.planned_budget.toLocaleString()}`;
        document.getElementById('detailEventDate').textContent = ev.date;

        renderEventLists(ev);
    } catch (err) {
        console.error("Failed to load event details", err);
        alert("Error loading event details");
    }
}

function renderEventLists(ev) {
    // Categories
    const catList = document.getElementById('categoriesList');
    catList.innerHTML = '';
    if (ev.budget_categories.length === 0) {
        catList.innerHTML = '<li class="list-group-item text-muted text-center py-4">No allocations yet.</li>';
    }
    ev.budget_categories.forEach(c => {
        catList.innerHTML += `
            <li class="list-group-item d-flex justify-content-between align-items-center px-0">
                <span class="fw-medium">${c.category_name}</span>
                <span class="fw-bold text-primary">₹${c.allocated_amount.toLocaleString()}</span>
            </li>
        `;
    });

    // Incomes
    const incList = document.getElementById('incomesList');
    incList.innerHTML = '';
    if (ev.incomes.length === 0) {
        incList.innerHTML = '<li class="list-group-item text-muted text-center py-4">No incoming records.</li>';
    }
    ev.incomes.forEach(i => {
        incList.innerHTML += `
            <li class="list-group-item d-flex justify-content-between align-items-center px-0">
                <div>
                    <span class="fw-medium d-block">${i.source}</span>
                    <small class="text-muted">${i.date}</small>
                </div>
                <span class="fw-bold text-success">+₹${i.amount.toLocaleString()}</span>
            </li>
        `;
    });

    // Expenses
    const expList = document.getElementById('expensesList');
    expList.innerHTML = '';
    if (ev.expenses.length === 0) {
        expList.innerHTML = '<li class="list-group-item text-muted text-center py-4">No outgoing records.</li>';
    }
    ev.expenses.forEach(e => {
        expList.innerHTML += `
            <li class="list-group-item d-flex justify-content-between align-items-center px-0">
                 <div>
                    <span class="fw-medium d-block">${e.category} <small class="fw-normal text-muted ms-1">${e.vendor ? `(${e.vendor})` : ''}</small></span>
                    <small class="text-muted">${e.date} • ${e.payment_method || 'N/A'}</small>
                </div>
                <span class="fw-bold text-danger">-₹${e.amount.toLocaleString()}</span>
            </li>
        `;
    });
}

function setupForms() {
    // Bootstrap Modal instances
    const createEvModal = new bootstrap.Modal(document.getElementById('createEventModal'));
    const addCatModal = new bootstrap.Modal(document.getElementById('addCategoryModal'));
    const addIncModal = new bootstrap.Modal(document.getElementById('addIncomeModal'));
    const addExpModal = new bootstrap.Modal(document.getElementById('addExpenseModal'));

    // Create Event Form
    document.getElementById('createEventForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        const data = {
            name: document.getElementById('eventName').value,
            date: document.getElementById('eventDate').value,
            location: document.getElementById('eventLocation').value,
            category: document.getElementById('eventCategory').value,
            expected_attendees: parseInt(document.getElementById('eventAttendees').value),
            planned_budget: parseFloat(document.getElementById('eventBudget').value)
        };
        try {
            await api.createEvent(data);
            e.target.reset();
            createEvModal.hide();
            fetchAndRenderEvents();
        } catch (err) { alert(err.message); }
    });

    // Add Category Form
    document.getElementById('addCategoryForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        if (!currentActiveEvent) return;
        const data = {
            category_name: document.getElementById('catName').value,
            allocated_amount: parseFloat(document.getElementById('catAmount').value)
        };
        try {
            await api.addCategory(currentActiveEvent.id, data);
            e.target.reset();
            addCatModal.hide();
            openEventDetails(currentActiveEvent.id); // refresh
        } catch (err) { alert(err.message); }
    });

    // Add Income Form
    document.getElementById('addIncomeForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        if (!currentActiveEvent) return;
        const data = {
            source: document.getElementById('incSource').value,
            amount: parseFloat(document.getElementById('incAmount').value),
            date: document.getElementById('incDate').value
        };
        try {
            await api.addIncome(currentActiveEvent.id, data);
            e.target.reset();
            addIncModal.hide();
            openEventDetails(currentActiveEvent.id); // refresh
        } catch (err) { alert(err.message); }
    });

    // Add Expense Form
    document.getElementById('addExpenseForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        if (!currentActiveEvent) return;
        const data = {
            category: document.getElementById('expCategory').value,
            amount: parseFloat(document.getElementById('expAmount').value),
            vendor: document.getElementById('expVendor').value || null,
            payment_method: document.getElementById('expMethod').value,
            date: document.getElementById('expDate').value
        };
        try {
            await api.addExpense(currentActiveEvent.id, data);
            e.target.reset();
            addExpModal.hide();
            openEventDetails(currentActiveEvent.id); // refresh
        } catch (err) { alert(err.message); }
    });
}
