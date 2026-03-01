// Theme Handling
function toggleTheme() {
    const html = document.documentElement;
    const currentTheme = html.getAttribute('data-theme');
    const newTheme = currentTheme === 'light' ? 'dark' : 'light';
    html.setAttribute('data-theme', newTheme);
    localStorage.setItem('theme', newTheme);

    const icon = document.getElementById('themeIcon');
    if (icon) {
        icon.className = newTheme === 'light' ? 'fas fa-moon' : 'fas fa-sun';
    }
}

// Global state
window.currentUser = null;
window.currentEventId = null;

// Load saved theme and initialized features
document.addEventListener('DOMContentLoaded', () => {
    const savedTheme = localStorage.getItem('theme') || 'light';
    document.documentElement.setAttribute('data-theme', savedTheme);
    const icon = document.getElementById('themeIcon');
    if (icon) {
        icon.className = savedTheme === 'light' ? 'fas fa-moon' : 'fas fa-sun';
    }

    // Check auth state for protected pages
    const path = window.location.pathname;
    const isAuthPage = path === '/login' || path === '/register';

    if (!isAuthPage) {
        const token = localStorage.getItem('token');
        if (!token) {
            window.location.href = '/login';
        } else {
            // Load user data to verify token
            api.getMe().then(user => {
                window.currentUser = user;
                const userNameEl = document.getElementById('userNameDisplay');
                const userRoleBadge = document.getElementById('userRoleBadge');
                if (userNameEl) userNameEl.textContent = user.name;

                if (userRoleBadge) {
                    if (user.role === 'event_manager') {
                        userRoleBadge.textContent = 'Event Manager';
                        userRoleBadge.className = 'badge bg-primary rounded-pill small';
                    } else if (user.role === 'finance_team') {
                        userRoleBadge.textContent = 'Finance Team';
                        userRoleBadge.className = 'badge bg-success rounded-pill small';
                    } else {
                        userRoleBadge.textContent = 'Admin';
                        userRoleBadge.className = 'badge bg-dark rounded-pill small';
                    }
                }

                // Global RBAC Enforcements
                if (user.role === 'finance_team') {
                    // Hide creation functionalities across the app
                    const dbNewEventBtn = document.getElementById('dashboardNewEventBtn');
                    if (dbNewEventBtn) dbNewEventBtn.style.display = 'none';

                    const createEventBtn = document.getElementById('createEventBtn');
                    if (createEventBtn) createEventBtn.style.display = 'none';

                    const addCategoryBtn = document.getElementById('addCategoryBtn');
                    if (addCategoryBtn) addCategoryBtn.style.display = 'none';
                }

                if (user.role === 'event_manager') {
                    // Hide logging actions
                    const addIncomeBtn = document.getElementById('addIncomeBtn');
                    if (addIncomeBtn) addIncomeBtn.style.display = 'none';

                    const addExpenseBtn = document.getElementById('addExpenseBtn');
                    if (addExpenseBtn) addExpenseBtn.style.display = 'none';
                }

                // Trigger page specific loading if function exists
                if (typeof window.initPage === 'function') {
                    window.initPage();
                }
            }).catch(() => {
                // To avoid looping if token is invalid - api.js handles removal
            });
        }
    } else if (isAuthPage) {
        const token = localStorage.getItem('token');
        if (token) {
            window.location.href = '/';
        }
    }

    // Auth Forms setup
    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
        loginForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const email = document.getElementById('loginEmail').value;
            const password = document.getElementById('loginPassword').value;
            const errorEl = document.getElementById('loginError');

            try {
                const btn = loginForm.querySelector('button');
                btn.disabled = true;
                btn.textContent = 'Logging in...';
                await api.login(email, password);
                window.location.href = '/';
            } catch (err) {
                errorEl.textContent = err.message;
                errorEl.style.display = 'block';
                const btn = loginForm.querySelector('button');
                btn.disabled = false;
                btn.innerHTML = 'Log In to Dashboard <i class="fas fa-arrow-right ms-2"></i>';
            }
        });
    }

    const regForm = document.getElementById('registerForm');
    if (regForm) {
        regForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const name = document.getElementById('regName').value;
            const email = document.getElementById('regEmail').value;
            const password = document.getElementById('regPassword').value;
            const role = document.getElementById('regRole').value;
            const errorEl = document.getElementById('regError');
            const successEl = document.getElementById('regSuccess');

            try {
                const btn = regForm.querySelector('button');
                btn.disabled = true;
                btn.textContent = 'Creating...';

                await api.register(name, email, password, role);

                successEl.style.display = 'block';
                errorEl.style.display = 'none';
                regForm.reset();

                // Switch to login tab
                setTimeout(() => {
                    document.getElementById('login-tab').click();
                }, 2000);
            } catch (err) {
                errorEl.textContent = err.message;
                errorEl.style.display = 'block';
                successEl.style.display = 'none';
            } finally {
                const btn = regForm.querySelector('button');
                btn.disabled = false;
                btn.textContent = 'Create Account';
            }
        });
    }

    // Setup logout button
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', (e) => {
            e.preventDefault();
            api.logout();
        });
    }
});
