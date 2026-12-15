(() => {
    // The fixed profile controls otherwise cover the top of games on phones.
    const gameScreens = [...document.querySelectorAll('.screen[id]')].filter(el => /GameScreen$/.test(el.id) || el.id === 'testScreen' || el.id === 'photoTestScreen');
    const update = () => document.body.classList.toggle('matex-playing', gameScreens.some(el => getComputedStyle(el).display !== 'none'));
    const observer = new MutationObserver(update);
    gameScreens.forEach(el => observer.observe(el, {attributes:true, attributeFilter:['style', 'class']}));
    update();
})();
