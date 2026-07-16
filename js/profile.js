/* frontend/js/profile.js */

document.addEventListener('DOMContentLoaded', async () => {
    try {
        const profile = await api.getProfile();
        
        document.getElementById('email').value = profile.email;
        document.getElementById('full_name').value = profile.full_name;
        
    } catch (err) {
        showToast('Failed to load profile', 'error');
    }
    
    document.getElementById('profileForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const btn = document.getElementById('updateBtn');
        const originalText = btn.innerText;
        btn.innerHTML = '<span class="spinner"></span>';
        btn.disabled = true;
        
        const fullName = document.getElementById('full_name').value;
        const password = document.getElementById('password').value;
        
        const updateData = { full_name: fullName };
        if (password) {
            updateData.password = password;
        }
        
        try {
            await api.updateProfile(updateData);
            
            // Update local user object
            let user = JSON.parse(localStorage.getItem('cardioai_user'));
            user.full_name = fullName;
            localStorage.setItem('cardioai_user', JSON.stringify(user));
            
            document.getElementById('userName').innerText = fullName.split(' ')[0];
            
            showToast('Profile updated successfully', 'success');
            document.getElementById('password').value = '';
            
        } catch (err) {
            showToast(err.message, 'error');
        } finally {
            btn.innerText = originalText;
            btn.disabled = false;
        }
    });
});
