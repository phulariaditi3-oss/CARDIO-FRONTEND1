/* frontend/js/history.js */

let historyData = [];

document.addEventListener('DOMContentLoaded', async () => {
    await loadHistory();
    
    document.getElementById('searchInput').addEventListener('input', filterTable);
    document.getElementById('filterRisk').addEventListener('change', filterTable);
});

async function loadHistory() {
    try {
        historyData = await api.getHistory();
        renderTable(historyData);
    } catch (err) {
        showToast('Failed to load history', 'error');
        document.querySelector('#historyTable tbody').innerHTML = '<tr><td colspan="5" class="text-center text-danger">Error loading data.</td></tr>';
    }
}

function renderTable(data) {
    const tbody = document.querySelector('#historyTable tbody');
    tbody.innerHTML = '';
    
    if (data.length === 0) {
        tbody.innerHTML = '<tr><td colspan="5" class="text-center text-muted">No predictions found.</td></tr>';
        return;
    }
    
    data.forEach(item => {
        const tr = document.createElement('tr');
        const date = new Date(item.timestamp).toLocaleString();
        const badgeClass = item.risk_level === 'High' ? 'badge-high' : (item.risk_level === 'Medium' ? 'badge-medium' : 'badge-low');
        
        tr.innerHTML = `
            <td>${date}</td>
            <td>${item.patient_name}</td>
            <td><span class="badge ${badgeClass}">${item.risk_level}</span></td>
            <td>${item.confidence_score}%</td>
            <td>
                <button class="btn btn-outline" style="padding: 0.25rem 0.5rem; font-size: 0.875rem;" onclick="downloadPDF('${item._id}')" title="Download Report">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="7 10 12 15 17 10"></polyline><line x1="12" y1="15" x2="12" y2="3"></line></svg>
                </button>
                <button class="btn btn-danger" style="padding: 0.25rem 0.5rem; font-size: 0.875rem; margin-left: 0.5rem;" onclick="deleteRecord('${item._id}')" title="Delete">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
                </button>
            </td>
        `;
        tbody.appendChild(tr);
    });
}

function filterTable() {
    const searchTerm = document.getElementById('searchInput').value.toLowerCase();
    const filterRisk = document.getElementById('filterRisk').value;
    
    const filtered = historyData.filter(item => {
        const matchesName = item.patient_name.toLowerCase().includes(searchTerm);
        const matchesRisk = filterRisk === 'all' || item.risk_level === filterRisk;
        return matchesName && matchesRisk;
    });
    
    renderTable(filtered);
}

window.downloadPDF = async function(id) {
    try {
        await api.downloadReport(id);
        showToast('Download started', 'info');
    } catch (err) {
        showToast('Download failed', 'error');
    }
};

window.deleteRecord = async function(id) {
    if (confirm('Are you sure you want to delete this prediction record?')) {
        try {
            await api.deleteHistory(id);
            showToast('Record deleted', 'success');
            await loadHistory();
        } catch (err) {
            showToast('Failed to delete', 'error');
        }
    }
};
