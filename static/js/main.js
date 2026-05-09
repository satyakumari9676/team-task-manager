// Initialize theme
function initTheme() {
    const savedTheme = localStorage.getItem('theme');
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    
    if (savedTheme === 'dark' || (!savedTheme && prefersDark)) {
        document.body.classList.add('dark-mode');
        document.body.classList.remove('light-mode');
        const icon = document.getElementById('themeIcon');
        if(icon) {
            icon.classList.remove('bx-moon');
            icon.classList.add('bx-sun');
        }
    }
}

document.addEventListener('DOMContentLoaded', () => {
    initTheme();

    // Sidebar Toggle
    const menuToggle = document.getElementById('menuToggle');
    const closeSidebar = document.getElementById('closeSidebar');
    const sidebar = document.getElementById('sidebar');

    if (menuToggle && sidebar) {
        menuToggle.addEventListener('click', () => {
            sidebar.classList.add('active');
        });
    }

    if (closeSidebar && sidebar) {
        closeSidebar.addEventListener('click', () => {
            sidebar.classList.remove('active');
        });
    }

    // Dark Mode Toggle
    const themeToggle = document.getElementById('themeToggle');
    if (themeToggle) {
        themeToggle.addEventListener('click', () => {
            document.body.classList.toggle('dark-mode');
            document.body.classList.toggle('light-mode');
            
            const isDark = document.body.classList.contains('dark-mode');
            localStorage.setItem('theme', isDark ? 'dark' : 'light');
            
            const icon = document.getElementById('themeIcon');
            if (isDark) {
                icon.classList.remove('bx-moon');
                icon.classList.add('bx-sun');
            } else {
                icon.classList.remove('bx-sun');
                icon.classList.add('bx-moon');
            }
        });
    }

    // Notification Dropdown Toggle
    const notificationBtn = document.getElementById('notificationBtn');
    const notificationDropdown = document.getElementById('notificationDropdown');

    if (notificationBtn && notificationDropdown) {
        notificationBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            notificationDropdown.classList.toggle('active');
        });

        // Close dropdown when clicking outside
        document.addEventListener('click', (e) => {
            if (!notificationBtn.contains(e.target) && !notificationDropdown.contains(e.target)) {
                notificationDropdown.classList.remove('active');
            }
        });
    }

    // Render Dashboard Chart
    renderChart();

    // Process Task Cards (Priority & Overdue)
    processTaskCards();

    // Search Listeners
    const searchInput = document.getElementById('taskSearch');
    if (searchInput) {
        searchInput.addEventListener('input', filterTasks);
    }

    // Dashboard Tabs (Team vs Main)
    handleDashboardTabs();
    window.addEventListener('hashchange', handleDashboardTabs);

    // Render Team Members
    if (document.getElementById('teamGrid')) {
        renderTeamMembers();
    }

    // Initialize Password Validation
    initPasswordValidation();
});

// Calculate priority and highlight overdue tasks
function processTaskCards() {
    const taskCards = document.querySelectorAll('.task-card');
    const today = new Date();
    today.setHours(0,0,0,0); // reset time to start of day

    taskCards.forEach(card => {
        const dueDateElement = card.querySelector('.due-date-value');
        if (!dueDateElement) return;

        const dateStr = dueDateElement.textContent.trim();
        if (dateStr === 'No date' || !dateStr) {
            addPriorityBadge(card, 'Low', 'priority-low');
            return;
        }

        const dueDate = new Date(dateStr);
        if (isNaN(dueDate)) {
            addPriorityBadge(card, 'Low', 'priority-low');
            return;
        }

        // Calculate differences in days
        const diffTime = dueDate - today;
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

        if (diffDays < 0) {
            // Overdue
            card.classList.add('overdue');
            addPriorityBadge(card, 'High', 'priority-high');
        } else if (diffDays <= 3) {
            // Due soon
            addPriorityBadge(card, 'High', 'priority-high');
        } else if (diffDays <= 7) {
            // Due within a week
            addPriorityBadge(card, 'Medium', 'priority-medium');
        } else {
            // Due later
            addPriorityBadge(card, 'Low', 'priority-low');
        }
    });
}

function addPriorityBadge(card, text, className) {
    const headerRow = card.querySelector('.task-header-row');
    if (headerRow && !card.querySelector('.priority-badge')) {
        const badge = document.createElement('span');
        badge.className = `priority-badge ${className}`;
        badge.textContent = text;
        headerRow.appendChild(badge);
    }
}

// Filter tasks
function filterTasks() {
    const searchTerm = document.getElementById('taskSearch').value.toLowerCase();
    const taskCards = document.querySelectorAll('.task-card');

    taskCards.forEach(card => {
        const title = card.querySelector('h4').textContent.toLowerCase();
        if (title.includes(searchTerm)) {
            card.style.display = 'flex';
        } else {
            card.style.display = 'none';
        }
    });
}

// Render SVG Donut Chart
function renderChart() {
    const totalEl = document.getElementById('statTotal');
    const completedEl = document.getElementById('statCompleted');
    const donutChart = document.getElementById('donutChart');
    const chartPercentage = document.getElementById('chartPercentage');

    if (totalEl && completedEl && donutChart) {
        const total = parseInt(totalEl.textContent) || 0;
        const completed = parseInt(completedEl.textContent) || 0;
        
        let percentage = 0;
        if (total > 0) {
            percentage = Math.round((completed / total) * 100);
        }

        // animate the stroke-dasharray (percentage, remaining)
        // Set a slight delay for the animation to be visible
        setTimeout(() => {
            donutChart.setAttribute('stroke-dasharray', `${percentage}, 100`);
            chartPercentage.textContent = `${percentage}%`;
        }, 300);
    }
}

// Function to update task status using Fetch API
async function updateTaskStatus(taskId, status) {
    try {
        const response = await fetch(`/api/tasks/${taskId}/status`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ status: status })
        });

        const data = await response.json();
        if (data.success) {
            // Instead of just updating the select visually, reload the page to move the card to the correct Kanban column
            window.location.reload();
        } else {
            alert('Failed to update status: ' + data.message);
            window.location.reload();
        }
    } catch (error) {
        console.error('Error updating task status:', error);
        alert('An error occurred while updating the task status.');
        window.location.reload();
    }
}

// Close modals when clicking outside of them
window.onclick = function(event) {
    const modals = document.querySelectorAll('.modal');
    modals.forEach(modal => {
        if (event.target == modal) {
            modal.style.display = "none";
        }
    });
}

// ----------------------------------------------------
// Password Validation Logic
// ----------------------------------------------------
function initPasswordValidation() {
    const passwordInput = document.getElementById('password');
    if (!passwordInput) return; // Only run on signup page

    const toggleBtn = document.getElementById('togglePassword');
    const signupBtn = document.getElementById('signupBtn');
    const strengthBar = document.getElementById('strengthBar');
    const strengthText = document.getElementById('strengthText');

    const rules = {
        length: { regex: /.{8,}/, el: document.getElementById('rule-length') },
        upper: { regex: /[A-Z]/, el: document.getElementById('rule-upper') },
        lower: { regex: /[a-z]/, el: document.getElementById('rule-lower') },
        number: { regex: /[0-9]/, el: document.getElementById('rule-number') },
        special: { regex: /[!@#$%^&*]/, el: document.getElementById('rule-special') }
    };

    // Toggle show/hide
    if (toggleBtn) {
        toggleBtn.addEventListener('click', () => {
            const type = passwordInput.getAttribute('type') === 'password' ? 'text' : 'password';
            passwordInput.setAttribute('type', type);
            toggleBtn.innerHTML = type === 'password' ? "<i class='bx bx-show'></i>" : "<i class='bx bx-hide'></i>";
        });
    }

    // Validate on input
    passwordInput.addEventListener('input', (e) => {
        const val = e.target.value;
        let validCount = 0;

        for (const [key, rule] of Object.entries(rules)) {
            if (!rule.el) continue;
            const isValid = rule.regex.test(val);
            if (isValid) {
                validCount++;
                rule.el.classList.add('valid');
                rule.el.classList.remove('invalid');
                rule.el.querySelector('i').className = 'bx bx-check';
            } else {
                rule.el.classList.add('invalid');
                rule.el.classList.remove('valid');
                rule.el.querySelector('i').className = 'bx bx-x';
            }
        }

        // Update strength bar
        const totalRules = Object.keys(rules).length;
        const percentage = (validCount / totalRules) * 100;
        strengthBar.style.width = `${percentage}%`;

        if (validCount <= 2) {
            strengthBar.style.backgroundColor = 'var(--danger)';
            strengthText.textContent = 'Weak';
            strengthText.style.color = 'var(--danger)';
        } else if (validCount < 5) {
            strengthBar.style.backgroundColor = 'var(--warning)';
            strengthText.textContent = 'Medium';
            strengthText.style.color = 'var(--warning)';
        } else {
            strengthBar.style.backgroundColor = 'var(--success)';
            strengthText.textContent = 'Strong';
            strengthText.style.color = 'var(--success)';
        }

        // Enable submit button only if all rules pass
        if (validCount === totalRules) {
            signupBtn.removeAttribute('disabled');
        } else {
            signupBtn.setAttribute('disabled', 'true');
        }
    });
}

// ----------------------------------------------------
// Team Members (Mock Data logic)
// ----------------------------------------------------

const mockTeamMembers = [
    { id: 1, name: "Admin User", role: "admin", tasks: 12, initials: "AU", color: "var(--primary-color)" },
    { id: 2, name: "Demo User", role: "member", tasks: 8, initials: "DU", color: "var(--success)" },
    { id: 3, name: "Sarah Connor", role: "member", tasks: 4, initials: "SC", color: "var(--warning)" },
    { id: 4, name: "John Smith", role: "admin", tasks: 15, initials: "JS", color: "var(--danger)" },
    { id: 5, name: "Jane Doe", role: "member", tasks: 2, initials: "JD", color: "var(--primary-color)" },
    { id: 6, name: "Alice Johnson", role: "member", tasks: 7, initials: "AJ", color: "var(--success)" },
];

function handleDashboardTabs() {
    const dashboardView = document.getElementById('dashboard-view');
    const teamView = document.getElementById('team-view');
    
    // Only run on dashboard page
    if (!dashboardView || !teamView) return;

    if (window.location.hash === '#team') {
        dashboardView.style.display = 'none';
        teamView.style.display = 'block';
    } else {
        dashboardView.style.display = 'block';
        teamView.style.display = 'none';
    }
}

function renderTeamMembers() {
    const teamGrid = document.getElementById('teamGrid');
    const teamSearch = document.getElementById('teamSearch');
    const roleFilter = document.getElementById('roleFilter');

    if (!teamGrid) return;

    function drawGrid() {
        const searchTerm = teamSearch ? teamSearch.value.toLowerCase() : '';
        const role = roleFilter ? roleFilter.value : 'all';

        teamGrid.innerHTML = '';

        mockTeamMembers.forEach(member => {
            const matchesSearch = member.name.toLowerCase().includes(searchTerm);
            const matchesRole = role === 'all' || member.role === role;

            if (matchesSearch && matchesRole) {
                const card = document.createElement('div');
                card.className = 'team-card';
                card.innerHTML = `
                    <div class="team-avatar" style="color: ${member.color}; border-color: ${member.color}20;">
                        ${member.initials}
                    </div>
                    <h3>${member.name}</h3>
                    <span class="team-role ${member.role}">${member.role}</span>
                    
                    <div class="team-stats">
                        <div class="team-stat-item">
                            <span class="team-stat-label">Assigned Tasks</span>
                            <span class="team-stat-val">${member.tasks}</span>
                        </div>
                        <div class="team-stat-item" style="margin-top: 0.5rem;">
                            <span class="team-stat-label">Status</span>
                            <span class="team-stat-val" style="color: var(--success);">Active</span>
                        </div>
                    </div>
                `;
                teamGrid.appendChild(card);
            }
        });

        if (teamGrid.children.length === 0) {
            teamGrid.innerHTML = `<div style="grid-column: 1/-1; text-align: center; padding: 2rem; color: var(--text-muted);">No team members found.</div>`;
        }
    }

    if (teamSearch) teamSearch.addEventListener('input', drawGrid);
    if (roleFilter) roleFilter.addEventListener('change', drawGrid);

    drawGrid(); // Initial draw
}
