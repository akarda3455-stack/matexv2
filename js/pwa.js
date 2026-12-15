(() => {
    if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
        window.addEventListener('load', () => navigator.serviceWorker.register('./sw.js').catch(err => console.warn('Service worker:', err)));
    }
    const button = document.getElementById('matexInstall');
    if (!button) return;
    let pending = null;
    const isStandalone = window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
    const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    if (!isStandalone && isIOS) button.hidden = false;
    window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); pending = e; button.hidden = false; });
    button.addEventListener('click', async () => {
        if (pending) {
            const prompt = pending; pending = null; button.hidden = true;
            await prompt.prompt();
        } else if (isIOS) {
            alert('MATEX’i yüklemek için Safari’de Paylaş düğmesine dokunun, ardından “Ana Ekrana Ekle” seçeneğini seçin.');
        }
    });
    window.addEventListener('appinstalled', () => { pending = null; button.hidden = true; });
})();
