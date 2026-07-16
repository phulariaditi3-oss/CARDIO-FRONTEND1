/* frontend/js/predict.js */

document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('predictForm');
    const resultSection = document.getElementById('resultSection');
    const formSection = document.getElementById('formSection');
    let currentPredictionId = null;
    
    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const btn = document.getElementById('submitBtn');
        const originalText = btn.innerText;
        btn.innerHTML = '<span class="spinner"></span>';
        btn.disabled = true;
        
        const data = {
            full_name: document.getElementById('full_name').value,
            age: parseInt(document.getElementById('age').value),
            sex: parseInt(document.getElementById('sex').value),
            cp: parseInt(document.getElementById('cp').value),
            trestbps: parseInt(document.getElementById('trestbps').value),
            chol: parseInt(document.getElementById('chol').value),
            fbs: parseInt(document.getElementById('fbs').value),
            restecg: parseInt(document.getElementById('restecg').value),
            thalach: parseInt(document.getElementById('thalach').value),
            exang: parseInt(document.getElementById('exang').value),
            oldpeak: parseFloat(document.getElementById('oldpeak').value),
            slope: parseInt(document.getElementById('slope').value),
            ca: parseInt(document.getElementById('ca').value),
            thal: parseInt(document.getElementById('thal').value)
        };
        
        try {
            const result = await api.makePrediction(data);
            
            // Populate result section
            currentPredictionId = result._id;
            
            const riskLevelEl = document.getElementById('riskLevel');
            riskLevelEl.innerText = result.risk_level;
            riskLevelEl.className = result.risk_level === 'High' ? 'text-danger' : (result.risk_level === 'Medium' ? 'text-warning' : 'text-success');
            
            document.getElementById('confidenceScore').innerText = result.confidence_score;
            
            const expList = document.getElementById('aiExplanation');
            expList.innerHTML = '';
            result.explanation.forEach(exp => {
                const li = document.createElement('li');
                li.innerText = exp;
                expList.appendChild(li);
            });
            
            const recList = document.getElementById('recommendationsList');
            recList.innerHTML = '';
            result.recommendations.forEach(rec => {
                const li = document.createElement('li');
                li.innerText = rec;
                recList.appendChild(li);
            });
            
            // Show result, hide form
            formSection.classList.add('d-none');
            resultSection.classList.remove('d-none');
            
            showToast('Prediction completed successfully', 'success');
            
        } catch (err) {
            showToast(err.message, 'error');
        } finally {
            btn.innerText = originalText;
            btn.disabled = false;
        }
    });
    
    document.getElementById('newPredictionBtn').addEventListener('click', () => {
        form.reset();
        resultSection.classList.add('d-none');
        formSection.classList.remove('d-none');
        currentPredictionId = null;
    });
    
    document.getElementById('downloadReportBtn').addEventListener('click', async (e) => {
        if (!currentPredictionId) return;
        
        const btn = e.target;
        const originalText = btn.innerText;
        btn.innerHTML = '<span class="spinner"></span> Downloading...';
        btn.disabled = true;
        
        try {
            await api.downloadReport(currentPredictionId);
            showToast('Report downloaded', 'success');
        } catch (err) {
            showToast('Failed to download report', 'error');
        } finally {
            btn.innerText = originalText;
            btn.disabled = false;
        }
    });
});
