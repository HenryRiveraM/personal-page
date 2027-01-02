(() => {
  const dialog = document.querySelector('#about-card');
  const opener = document.querySelector('[data-about-trigger]');
  const rig = dialog.querySelector('[data-badge-rig]');
  const turn = dialog.querySelector('[data-badge-turn]');
  const front = turn.querySelector('.badge-front');
  const back = turn.querySelector('.badge-back');
  const flip = dialog.querySelector('[data-badge-flip]');
  const status = dialog.querySelector('[data-badge-status]');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');

  let angle = 0;
  let angularSpeed = 0;
  let stretch = 0;
  let speed = 0;
  let length = 1;
  let frame;
  let lastTime;
  let grip;
  let backdropPressed = false;

  const clamp = (value, limit) => Math.min(limit, Math.max(-limit, value));

  function measure() {
    const drop = rig.offsetTop;
    length = Math.max(1, drop + rig.offsetHeight / 2);
    rig.style.setProperty('--pivot', -drop + 'px');
  }

  function paint() {
    rig.style.transform = 'rotate(' + angle + 'rad) translateY(' + stretch + 'px)';
  }

  function rest() {
    cancelAnimationFrame(frame);
    angle = angularSpeed = stretch = speed = 0;
    paint();
  }

  // Damped pendulum with an elastic strap. Small substeps keep it stable on slow frames.
  function tick(now) {
    let elapsed = Math.min((now - lastTime) / 1000, .05);
    lastTime = now;
    while (elapsed > 0) {
      const dt = Math.min(elapsed, 1 / 120);
      angularSpeed -= (16000 / length * Math.sin(angle) + 4.6 * angularSpeed) * dt;
      angle += angularSpeed * dt;
      speed -= (160 * stretch + 15 * speed) * dt;
      stretch += speed * dt;
      elapsed -= dt;
    }
    if (Math.abs(angle) + Math.abs(angularSpeed) < .001 && Math.abs(stretch) + Math.abs(speed) < .1) {
      rest();
      return;
    }
    paint();
    frame = requestAnimationFrame(tick);
  }

  function release() {
    cancelAnimationFrame(frame);
    if (motion.matches) return rest();
    lastTime = performance.now();
    frame = requestAnimationFrame(tick);
  }

  function setSide(reversed) {
    turn.classList.toggle('is-reversed', reversed);
    front.inert = reversed;
    back.inert = !reversed;
    flip.querySelector('span').textContent = reversed ? flip.dataset.front : flip.dataset.back;
    status.textContent = reversed ? back.querySelector('h2').textContent : 'Henry Rivera, Frontend Developer';
  }

  function turnOver() {
    setSide(!front.inert);
    if (grip) return;
    angularSpeed += front.inert ? .32 : -.32;
    release();
  }

  rig.addEventListener('pointerdown', (event) => {
    if (!event.isPrimary || event.button !== 0 || event.target.closest('a')) return;
    cancelAnimationFrame(frame);
    const originX = rig.offsetLeft + rig.offsetWidth / 2;
    const originY = -dialog.scrollTop;
    grip = {
      id: event.pointerId, x: event.clientX, y: event.clientY,
      originX, originY, initialAngle: angle, initialStretch: stretch,
      bearing: Math.atan2(originX - event.clientX, event.clientY - originY),
      time: event.timeStamp, moved: false
    };
    angularSpeed = speed = 0;
    rig.setPointerCapture(event.pointerId);
    rig.classList.add('is-held');
  });

  rig.addEventListener('pointermove', (event) => {
    if (event.pointerId !== grip?.id) return;
    const dx = event.clientX - grip.x;
    const dy = event.clientY - grip.y;
    if (!grip.moved && Math.hypot(dx, dy) < 5) return;
    grip.moved = true;
    const dt = Math.max(.008, (event.timeStamp - grip.time) / 1000);
    const bearing = Math.atan2(grip.originX - event.clientX, Math.max(48, event.clientY - grip.originY));
    const nextAngle = clamp(grip.initialAngle + bearing - grip.bearing, .6);
    const nextStretch = clamp(grip.initialStretch + dy * .6, 65);
    angularSpeed = .55 * angularSpeed + .45 * clamp((nextAngle - angle) / dt, 2.4);
    speed = .55 * speed + .45 * clamp((nextStretch - stretch) / dt, 520);
    angle = nextAngle;
    stretch = nextStretch;
    grip.time = event.timeStamp;
    paint();
  });

  function drop(event) {
    if (event.pointerId !== grip?.id) return;
    const tap = !grip.moved && event.type === 'pointerup';
    if (event.timeStamp - grip.time > 75) angularSpeed = speed = 0;
    grip = null;
    rig.classList.remove('is-held');
    if (tap) turnOver();
    else release();
  }
  rig.addEventListener('pointerup', drop);
  rig.addEventListener('pointercancel', drop);
  rig.addEventListener('lostpointercapture', drop);
  flip.addEventListener('click', turnOver);

  dialog.addEventListener('keydown', (event) => {
    if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;
    if (event.metaKey || event.ctrlKey || event.altKey || grip) return;
    event.preventDefault();
    if (!event.repeat) {
      flip.focus({preventScroll: true});
      turnOver();
    }
  });

  const resize = new ResizeObserver(measure);
  opener.hidden = false;
  opener.addEventListener('click', () => {
    document.body.classList.add('about-open');
    setSide(false);
    dialog.showModal();
    dialog.scrollTop = 0;
    measure();
    resize.observe(dialog);
    resize.observe(rig);
    if (!motion.matches) {
      angle = -.09;
      stretch = -20;
      paint();
      release();
    }
  });
  dialog.querySelector('[data-about-close]').addEventListener('click', () => dialog.close());
  dialog.addEventListener('pointerdown', (event) => {
    backdropPressed = event.target === dialog;
  });
  dialog.addEventListener('click', (event) => {
    if (backdropPressed && event.target === dialog) dialog.close();
    backdropPressed = false;
  });
  dialog.addEventListener('close', () => {
    resize.disconnect();
    grip = null;
    rig.classList.remove('is-held');
    rest();
    document.body.classList.remove('about-open');
    opener.focus({preventScroll: true});
  });
  motion.addEventListener('change', () => { if (motion.matches) rest(); });
})();
