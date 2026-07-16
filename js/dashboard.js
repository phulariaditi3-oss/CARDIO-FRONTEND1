/* frontend/js/dashboard.js */

document.addEventListener('DOMContentLoaded', async () => {
    try {
        const data = await api.getDashboardData();
        
        // Update summary metrics
        document.getElementById('totalPredictions').innerText = data.summary.total_predictions;
        document.getElementById('highRiskCases').innerText = data.summary.high_risk_count;
        
        // Populate recent table
        const tbody = document.querySelector('#recentTable tbody');
        if (data.recent_predictions.length === 0) {
            tbody.innerHTML = '<tr><td colspan="3" class="text-center text-muted">No predictions yet.</td></tr>';
        } else {
            data.recent_predictions.forEach(p => {
                const tr = document.createElement('tr');
                const date = new Date(p.timestamp).toLocaleDateString();
                const badgeClass = p.risk_level === 'High' ? 'badge-high' : (p.risk_level === 'Medium' ? 'badge-medium' : 'badge-low');
                
                tr.innerHTML = `
                    <td>${date}</td>
                    <td>${p.patient_name}</td>
                    <td><span class="badge ${badgeClass}">${p.risk_level}</span></td>
                `;
                tbody.appendChild(tr);
            });
        }
        
        // Render Charts
        renderCharts(data.charts);
        
    } catch (err) {
        showToast('Failed to load dashboard data', 'error');
        console.error(err);
    }
});

function renderCharts(chartsData) {
    const riskCtx = document.getElementById('riskChart').getContext('2d');
    const ageCtx = document.getElementById('ageChart').getContext('2d');
    
    // Risk Chart (Doughnut)
    new Chart(riskCtx, {
        type: 'doughnut',
        data: {
            labels: ['Low', 'Medium', 'High'],
            datasets: [{
                data: [
                    chartsData.risk_distribution['Low'] || 0,
                    chartsData.risk_distribution['Medium'] || 0,
                    chartsData.risk_distribution['High'] || 0
                ],
                backgroundColor: [
                    '#10B981', // green
                    '#F59E0B', // orange
                    '#EF4444'  // red
                ],
                borderWidth: 0
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { position: 'bottom' }
            }
        }
    });
    
    // Age Chart (Bar)
    new Chart(ageCtx, {
        type: 'bar',
        data: {
            labels: ['<30', '30-45', '46-60', '>60'],
            datasets: [{
                label: 'Patients',
                data: [
                    chartsData.age_distribution['<30'] || 0,
                    chartsData.age_distribution['30-45'] || 0,
                    chartsData.age_distribution['46-60'] || 0,
                    chartsData.age_distribution['>60'] || 0
                ],
                backgroundColor: '#2563EB', // blue
                borderRadius: 4
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { display: false }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: { precision: 0 }
                }
            }
        }
    });
}
