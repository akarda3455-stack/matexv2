(() => {
    'use strict';
    window.matexAdmin = false;
    const el = id => document.getElementById(id);
    const status = el('adminStatus'), key = el('adminKey');
    function setAdmin(on) {
        window.matexAdmin = !!on;
        el('adminLoginForm').hidden = on;
        el('adminLoggedIn').hidden = !on;
        el('adminButton').textContent = on ? '👑 Admin aktif' : '🔐 Admin';
        document.querySelectorAll('.admin-answer-hint').forEach(button => { button.hidden = !on; });
        if (!on) document.querySelectorAll('.admin-answer-message').forEach(message => { message.hidden = true; message.textContent = ''; });
        status.textContent = '';
        key.value = '';
        try {
            if (!on) {
                // Admin-only selections are not retained after logout.
                loadShopState(); applyShopCustomizations();
            }
            updateRankDisplay();
        } catch (e) { console.warn(e); }
    }
    window.openAdmin = () => { el('adminModal').hidden = false; if (!window.matexAdmin) key.focus(); };
    window.closeAdmin = () => { el('adminModal').hidden = true; key.value = ''; status.textContent = ''; };
    el('adminLoginForm').addEventListener('submit', async e => {
        e.preventDefault(); status.textContent = 'Kontrol ediliyor…';
        try {
            const response = await fetch('/api/admin', {method:'POST', credentials:'same-origin', cache:'no-store', headers:{'Content-Type':'application/json'}, body:JSON.stringify({action:'login',key:key.value})});
            const data = await response.json();
            if (!response.ok || !data.admin) { status.textContent = data.hata || 'Giriş yapılamadı.'; key.value = ''; return; }
            setAdmin(true); window.closeAdmin();
        } catch (_) { status.textContent = 'Admin sunucusuna ulaşılamadı. Siteyi Vercel üzerinden açın.'; }
    });
    el('adminLogout').addEventListener('click', async () => {
        try {
            const res = await fetch('/api/admin', {method:'POST', credentials:'same-origin', cache:'no-store', headers:{'Content-Type':'application/json'}, body:JSON.stringify({action:'logout'})});
            if (!res.ok) throw new Error();
            setAdmin(false); window.closeAdmin();
        } catch (_) { status.textContent = 'Çıkış yapılamadı; bağlantıyı kontrol edin.'; }
    });
    const refresh = () => fetch('/api/admin', {credentials:'same-origin', cache:'no-store'}).then(r => r.ok ? r.json() : null).then(data => { if (data && !!data.admin !== window.matexAdmin) setAdmin(!!data.admin); }).catch(() => {});
    refresh();
    setInterval(refresh, 60000);
    document.addEventListener('visibilitychange', () => { if (!document.hidden) refresh(); });
})();
