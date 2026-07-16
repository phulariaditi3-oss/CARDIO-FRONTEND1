/* frontend/js/app.js */

// Check authentication
document.addEventListener('DOMContentLoaded', () => {
    const token = localStorage.getItem('cardioai_token');
    const user = JSON.parse(localStorage.getItem('cardioai_user') || '{}');
    
    // Protected routes check
    const publicPages = ['index.html', 'login.html', 'register.html', ''];
    const currentPath = window.location.pathname.split('/').pop();
    
    if (!token && !publicPages.includes(currentPath)) {
        window.location.href = 'login.html';
        return;
    }
    
    if (token && (currentPath === 'login.html' || currentPath === 'register.html')) {
        window.location.href = 'dashboard.html';
        return;
    }
    
    // Set user name in UI if exists
    const userNameEl = document.getElementById('userName');
    if (userNameEl && user.full_name) {
        userNameEl.innerText = user.full_name.split(' ')[0];
    }
    
    // Logout handler
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', (e) => {
            e.preventDefault();
            localStorage.removeItem('cardioai_token');
            localStorage.removeItem('cardioai_user');
            window.location.href = 'login.html';
        });
    }

    // Theme Toggle
    const themeToggle = document.getElementById('themeToggle');
    if (themeToggle) {
        const currentTheme = localStorage.getItem('cardioai_theme') || 'light';
        document.documentElement.setAttribute('data-theme', currentTheme);
        
        themeToggle.addEventListener('click', () => {
            let theme = document.documentElement.getAttribute('data-theme');
            if (theme === 'dark') {
                theme = 'light';
            } else {
                theme = 'dark';
            }
            document.documentElement.setAttribute('data-theme', theme);
            localStorage.setItem('cardioai_theme', theme);
        });
    }
});
