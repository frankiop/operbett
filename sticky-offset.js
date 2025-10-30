// Ajuste fino: calcula el offset del thead sticky según la altura real del header
;(function () {
  const set = () => {
    try {
      const header = document.querySelector('.header');
      const h = header ? header.getBoundingClientRect().height : 56;
      const extra = 1; // compensa el borde inferior del header
      document.documentElement.style.setProperty('--thead-offset', `${Math.ceil(h) + extra}px`);
    } catch {}
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', set, { once: true });
  } else {
    set();
  }
  window.addEventListener('resize', set);
})();
