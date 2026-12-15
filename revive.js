(() => {
    'use strict';
    let purchases = 0;
    let pending = null;
    const el = id => document.getElementById(id);
    const money = n => Number.isFinite(n) ? n.toLocaleString('tr-TR') : 'Çok yüksek';
    const cost = () => 500 * Math.pow(2, purchases);
    function hide() { el('reviveModal').hidden = true; pending = null; }
    window.matexRevive = {
        reset() { purchases = 0; hide(); },
        offer({ resume, decline, note }) {
            if (pending) return false;
            const price = cost();
            pending = { resume, decline, price };
            const balance = Number(totalRankPoints) || 0;
            el('revivePrice').textContent = money(price) + ' puan';
            el('reviveBalance').textContent = money(balance) + ' puan';
            el('reviveNote').textContent = note || 'Bir kalp alarak kaldığın yerden devam edebilirsin.';
            const canBuy = Number.isSafeInteger(price) && balance >= price;
            el('reviveBuy').disabled = !canBuy;
            el('reviveInfo').textContent = canBuy ? 'Bir sonraki kalbin fiyatı iki katına çıkar.' : 'Yeterli puanın yok. “Alma” seçeneğiyle oyun sonuna geçebilirsin.';
            el('reviveModal').hidden = false;
            (canBuy ? el('reviveBuy') : el('reviveDecline')).focus();
            return true;
        }
    };
    el('reviveBuy').addEventListener('click', () => {
        if (!pending) return;
        const choice = pending;
        if (!Number.isSafeInteger(choice.price) || totalRankPoints < choice.price) return;
        spendPoints(choice.price);
        purchases++;
        hide();
        choice.resume();
    });
    el('reviveDecline').addEventListener('click', () => {
        if (!pending) return;
        const choice = pending;
        hide();
        choice.decline();
    });
    document.addEventListener('keydown', e => {
        if (!pending) return;
        if (e.key === 'Tab') return;
        if (e.key === 'Enter' || e.key === ' ') { e.stopImmediatePropagation(); return; }
        e.preventDefault(); e.stopImmediatePropagation();
    }, true);
})();
