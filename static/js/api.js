const API_URL = '/api';

const api = {
    // Auth
    async login(email, password) {
        const formData = new URLSearchParams();
        formData.append('username', email);
        formData.append('password', password);

        const response = await fetch(`${API_URL}/users/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
            body: formData
        });
        if (!response.ok) throw new Error("Invalid credentials");
        const data = await response.json();
        localStorage.setItem('token', data.access_token);
        return data;
    },

    async register(name, email, password, role = 'event_manager') {
        const response = await fetch(`${API_URL}/users/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name, email, password, role })
        });
        if (!response.ok) {
            const err = await response.json();
            throw new Error(err.detail || "Registration failed");
        }
        return await response.json();
    },

    logout() {
        localStorage.removeItem('token');
        window.location.href = '/login';
    },

    getAuthHeaders() {
        const token = localStorage.getItem('token');
        return {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
        };
    },

    // User
    async getMe() {
        const res = await fetch(`${API_URL}/users/me`, { headers: this.getAuthHeaders() });
        if (!res.ok) { this.logout(); throw new Error("Unauthorized"); }
        return await res.json();
    },

    // Events
    async getEvents() {
        const res = await fetch(`${API_URL}/events/`, { headers: this.getAuthHeaders() });
        return await res.json();
    },

    async createEvent(eventData) {
        const res = await fetch(`${API_URL}/events/`, {
            method: 'POST',
            headers: this.getAuthHeaders(),
            body: JSON.stringify(eventData)
        });
        return await res.json();
    },

    async getEvent(id) {
        const res = await fetch(`${API_URL}/events/${id}`, { headers: this.getAuthHeaders() });
        return await res.json();
    },

    // Budget Categories
    async addCategory(eventId, categoryData) {
        const res = await fetch(`${API_URL}/events/${eventId}/categories`, {
            method: 'POST',
            headers: this.getAuthHeaders(),
            body: JSON.stringify(categoryData)
        });
        return await res.json();
    },

    // Transactions
    async addIncome(eventId, incomeData) {
        const res = await fetch(`${API_URL}/transactions/events/${eventId}/income`, {
            method: 'POST',
            headers: this.getAuthHeaders(),
            body: JSON.stringify(incomeData)
        });
        return await res.json();
    },

    async addExpense(eventId, expenseData) {
        const res = await fetch(`${API_URL}/transactions/events/${eventId}/expenses`, {
            method: 'POST',
            headers: this.getAuthHeaders(),
            body: JSON.stringify(expenseData)
        });
        return await res.json();
    },
    
    // Analytics
    async getDashboardStats(eventId) {
        const res = await fetch(`${API_URL}/analytics/events/${eventId}/dashboard`, { headers: this.getAuthHeaders() });
        if (!res.ok) throw new Error("Failed to load analytics");
        return await res.json();
    }
};
