(() => {
  const button = document.querySelector('[data-cherries]');
  if (!button) return;

  const note = button.querySelector('.cherry-note');
  const prompt = note.firstChild.textContent;
  const pair = button.querySelector('.cherry-pair');
  const track = matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)');
  button.disabled = false;

  button.addEventListener('click', () => {
    const wearing = button.getAttribute('aria-pressed') === 'true';
    button.setAttribute('aria-pressed', String(!wearing));
    note.firstChild.textContent = wearing ? prompt : button.dataset.shades;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    pair.animate([
      { transform: 'none' },
      { transform: 'translateY(-22px) rotate(-6deg)', offset: .42 },
      { transform: 'rotate(3deg)', offset: .8 },
      { transform: 'none' }
    ], { duration: 490, easing: 'ease-out' });
  });

  function lookAt(event) {
    const box = button.getBoundingClientRect();
    const dx = (event.clientX - box.left) / box.width - .48;
    const dy = (event.clientY - box.top) / box.height - .62;
    const scale = 5 / Math.max(.2, Math.hypot(dx, dy));
    pair.style.setProperty('--look-x', dx * scale + 'px');
    pair.style.setProperty('--look-y', dy * scale + 'px');
  }

  function updateTracking() {
    if (track.matches) document.addEventListener('pointermove', lookAt);
    else {
      document.removeEventListener('pointermove', lookAt);
      pair.style.removeProperty('--look-x');
      pair.style.removeProperty('--look-y');
    }
  }
  track.addEventListener('change', updateTracking);
  updateTracking();
})();
