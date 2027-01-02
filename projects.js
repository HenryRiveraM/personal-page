(() => {
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const showcase = document.querySelector('[data-work-showcase]');
  if (showcase) {
    const stage = showcase.querySelector('.work-stage');
    const slides = [...showcase.querySelectorAll('[data-work-slide]')];
    const selectors = [...showcase.querySelectorAll('[data-work-select]')];
    const play = showcase.querySelector('[data-work-play]');
    const playLabel = play.querySelector('[data-play-label]');
    let current = 0;
    let playing = !motion.matches;
    let visible = false;
    let hovered = false;
    let timer;
    let swipe;
    let blockClick = false;

    function schedule() {
      clearTimeout(timer);
      if (playing && visible && !hovered && !swipe && !document.hidden) {
        timer = setTimeout(() => { show(current + 1); }, 6500);
      }
    }
    function updatePlay() {
      const action = playing ? 'pause' : 'start';
      play.setAttribute('aria-label', play.dataset[action]);
      play.toggleAttribute('data-playing', playing);
      playLabel.textContent = playLabel.dataset[action];
      schedule();
    }
    function stop() { playing = false; updatePlay(); }
    function show(index, manual = false) {
      if (swipe) resetSwipe();
      current = (index + slides.length) % slides.length;
      slides.forEach((slide, i) => {
        // Place the two neighbors on opposite sides, including at the wraparound.
        const distance = (i - current + slides.length) % slides.length;
        slide.classList.toggle('is-before', distance > slides.length / 2);
        slide.classList.toggle('is-neighbor', distance === 1 || distance === slides.length - 1);
        slide.classList.toggle('is-active', i === current);
        slide.inert = i !== current;
        slide.setAttribute('aria-hidden', String(i !== current));
      });
      selectors.forEach((button, i) => button.setAttribute('aria-pressed', String(i === current)));
      showcase.querySelector('[data-work-position]').textContent = `0${current + 1} / 0${slides.length}`;
      if (manual) {
        stop();
        showcase.querySelector('[data-work-announcement]').textContent = slides[current].getAttribute('aria-label');
      }
      schedule();
    }
    function resetSwipe() {
      swipe = null;
      stage.classList.remove('is-dragging');
      stage.style.removeProperty('--drag-x');
      schedule();
    }

    stage.addEventListener('pointerdown', (event) => {
      if (!event.isPrimary) {
        if (swipe) resetSwipe();
        return;
      }
      blockClick = false;
      if (event.pointerType !== 'touch') return;
      swipe = {
        id: event.pointerId, x: event.clientX, y: event.clientY,
        time: event.timeStamp, width: stage.clientWidth, dragging: false
      };
      clearTimeout(timer);
    });

    stage.addEventListener('pointermove', (event) => {
      if (event.pointerId !== swipe?.id) return;
      const dx = event.clientX - swipe.x;
      if (!swipe.dragging) {
        const dy = event.clientY - swipe.y;
        if (Math.max(Math.abs(dx), Math.abs(dy)) < 8) return;
        if (Math.abs(dx) <= Math.abs(dy)) return resetSwipe();
        // Pick up an unfinished transition at its current position.
        swipe.offset = slides[current].getBoundingClientRect().left - stage.getBoundingClientRect().left;
        swipe.dragging = true;
        blockClick = true;
        stage.setPointerCapture(event.pointerId);
        stage.classList.add('is-dragging');
      }
      if (!motion.matches) {
        const offset = Math.max(-swipe.width, Math.min(swipe.width, swipe.offset + dx));
        stage.style.setProperty('--drag-x', offset + 'px');
      }
    });

    stage.addEventListener('pointerup', (event) => {
      if (event.pointerId !== swipe?.id) return;
      const dx = event.clientX - swipe.x;
      const distance = Math.abs(dx);
      const flick = distance >= 28 && distance > (event.timeStamp - swipe.time) * .45;
      if (swipe.dragging && (distance >= Math.min(swipe.width * .22, 100) || flick)) {
        show(current - Math.sign(dx), true);
      } else {
        resetSwipe();
      }
    });

    function cancelSwipe(event) {
      if (event.pointerId === swipe?.id) resetSwipe();
    }
    stage.addEventListener('pointercancel', cancelSwipe);
    stage.addEventListener('lostpointercapture', (event) => {
      if (event.target === stage) cancelSwipe(event);
    });
    // A drag starting on the artwork must not also open its link.
    stage.addEventListener('click', (event) => {
      if (blockClick && event.detail) event.preventDefault();
      blockClick = false;
    }, true);

    showcase.classList.add('is-enhanced');
    showcase.querySelector('.work-controls').hidden = false;
    showcase.querySelector('.work-selectors').hidden = false;
    show(0);
    updatePlay();
    selectors.forEach((button, i) => button.addEventListener('click', () => show(i, true)));
    showcase.querySelector('[data-work-prev]').addEventListener('click', () => show(current - 1, true));
    showcase.querySelector('[data-work-next]').addEventListener('click', () => show(current + 1, true));
    play.addEventListener('click', () => { playing = !playing; updatePlay(); });
    showcase.addEventListener('pointerenter', (event) => {
      if (event.pointerType !== 'mouse') return;
      hovered = true;
      schedule();
    });
    showcase.addEventListener('pointerleave', (event) => {
      if (event.pointerType !== 'mouse') return;
      hovered = false;
      schedule();
    });
    // Reading or navigating a project must never be interrupted by rotation.
    showcase.addEventListener('focusin', (event) => { if (!play.contains(event.target)) stop(); });
    showcase.addEventListener('keydown', (event) => {
      if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
      if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
        event.preventDefault();
        const focusInSlide = slides[current].contains(document.activeElement);
        show(current + (event.key === 'ArrowRight' ? 1 : -1), true);
        if (focusInSlide) slides[current].querySelector('a').focus({ preventScroll: true });
      }
    });
    new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; schedule(); }, { threshold: .25 }).observe(showcase);
    document.addEventListener('visibilitychange', schedule);
    motion.addEventListener('change', () => { if (motion.matches) stop(); });
  }

  const cards = [...document.querySelectorAll('[data-project-card]')];
  if (!cards.length) return;
  const filters = [...document.querySelectorAll('[data-filter]')];
  const filterCount = document.querySelector('[data-filter-count]');
  document.querySelector('[data-gallery-toolbar]').hidden = false;
  function filterProjects(value) {
    let count = 0;
    cards.forEach((card) => {
      card.hidden = value !== 'all' && !card.dataset.category.split(' ').includes(value);
      if (!card.hidden) count++;
    });
    filters.forEach((button) => button.setAttribute('aria-pressed', String(button.dataset.filter === value)));
    filterCount.textContent = `${count} ${count === 1 ? filterCount.dataset.singular : filterCount.dataset.plural}`;
  }
  filters.forEach((button) => button.addEventListener('click', () => filterProjects(button.dataset.filter)));

  const dialog = document.querySelector('[data-project-dialog]');
  const content = dialog.querySelector('[data-project-content]');
  const closeButton = dialog.querySelector('[data-project-close]');
  const dialogLanguages = document.querySelector('.header-actions .language-switch').cloneNode(true);
  closeButton.before(dialogLanguages);
  let opener;
  let pushed = false;
  let backdropPressed = false;

  function openProject(card) {
    dialogLanguages.querySelector('a').hash = card.id;
    if (card.hidden) filterProjects('all');
    if (!opener || !card.contains(opener)) opener = card.querySelector('[data-project-open]');
    content.querySelector('video')?.pause();
    content.replaceChildren(card.querySelector('template').content.cloneNode(true));
    if (!dialog.open) dialog.showModal();
    dialog.scrollTop = 0;
    document.body.classList.add('project-open');
    closeButton.focus({ preventScroll: true });
  }
  function syncHash() {
    const card = cards.find((item) => `#${item.id}` === location.hash);
    if (card) openProject(card);
    else if (dialog.open) dialog.close();
  }
  function closeProject() {
    if (pushed) { pushed = false; history.back(); }
    else {
      history.replaceState(null, '', location.pathname + location.search);
      dialog.close();
    }
  }
  document.querySelectorAll('[data-project-open]').forEach((link) => {
    link.setAttribute('aria-haspopup', 'dialog');
    link.addEventListener('click', (event) => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      opener = link;
      const card = link.closest('[data-project-card]');
      history.pushState(null, '', `#${card.id}`);
      pushed = true;
      openProject(card);
    });
  });
  closeButton.addEventListener('click', closeProject);
  dialog.addEventListener('cancel', (event) => { event.preventDefault(); closeProject(); });
  dialog.addEventListener('pointerdown', (event) => { backdropPressed = event.target === dialog; });
  dialog.addEventListener('click', (event) => { if (backdropPressed && event.target === dialog) closeProject(); backdropPressed = false; });
  dialog.addEventListener('close', () => {
    content.querySelector('video')?.pause();
    document.body.classList.remove('project-open');
    opener?.focus({ preventScroll: true });
  });
  window.addEventListener('hashchange', syncHash);
  syncHash();
})();
