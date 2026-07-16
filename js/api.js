/* frontend/js/api.js */

const API_BASE_URL = 'http://localhost:8000';

const api = {
    async request(endpoint, options = {}) {
        const token = localStorage.getItem('cardioai_token');
        const headers = {
            'Content-Type': 'application/json',
            ...(token && { 'Authorization': `Bearer ${token}` }),
            ...options.headers
        };

        const response = await fetch(`${API_BASE_URL}${endpoint}`, {
            ...options,
            headers
        });

        if (response.status === 401) {
            // Unauthorized, clear token and redirect
            localStorage.removeItem('cardioai_token');
            localStorage.removeItem('cardioai_user');
            if (!window.location.pathname.includes('login.html')) {
                window.location.href = 'login.html';
            }
        }

        const data = await response.json();
        
        if (!response.ok) {
            throw new Error(data.detail || data.error || 'An error occurred');
        }

        return data;
    },

    async login(email, password) {
        const data = await this.request('/auth/login', {
            method: 'POST',
            body: JSON.stringify({ email, password })
        });
        localStorage.setItem('cardioai_token', data.access_token);
        localStorage.setItem('cardioai_user', JSON.stringify(data.user));
        return data;
    },

    async register(fullName, email, password) {
        return this.request('/auth/register', {
            method: 'POST',
            body: JSON.stringify({ full_name: fullName, email, password })
        });
    },

    async getDashboardData() {
        return this.request('/dashboard/');
    },

    async makePrediction(data) {
        return this.request('/predict/', {
            method: 'POST',
            body: JSON.stringify(data)
        });
    },

    async getHistory() {
        return this.request('/predict/history');
    },

    async deleteHistory(id) {
        return this.request(`/predict/history/${id}`, {
            method: 'DELETE'
        });
    },

    async getProfile() {
        return this.request('/profile/');
    },

    async updateProfile(data) {
        return this.request('/profile/', {
            method: 'PUT',
            body: JSON.stringify(data)
        });
    },
    
    getReportUrl(predictionId) {
        const token = localStorage.getItem('cardioai_token');
        // A hacky way for downloading with token in a simple frontend
        return `${API_BASE_URL}/report/${predictionId}?token=${token}`; 
        // We will fetch it manually and create a blob URL instead.
    },
    
    async downloadReport(predictionId) {
        const token = localStorage.getItem('cardioai_token');
        const response = await fetch(`${API_BASE_URL}/report/${predictionId}`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        
        if (!response.ok) {
            throw new Error('Failed to download report');
        }
        
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `CardioAI_Report_${predictionId}.pdf`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        window.URL.revokeObjectURL(url);
    }
};

function showToast(message, type = 'info') {
    const container = document.getElementById('toast-container') || createToastContainer();
    
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.innerText = message;
    
    container.appendChild(toast);
    
    // Trigger animation
    setTimeout(() => toast.classList.add('show'), 10);
    
    // Remove after 3 seconds
    setTimeout(() => {
        toast.classList.remove('show');
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}

function createToastContainer() {
    const container = document.createElement('div');
    container.id = 'toast-container';
    container.className = 'toast-container';
    document.body.appendChild(container);
    return container;
}
