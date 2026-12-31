(() => {
  const rail = document.createElement('div');
  rail.className = 'reading-rail';
  rail.setAttribute('aria-hidden', 'true');
  rail.innerHTML = '<span></span><i></i>';
  document.body.append(rail);
  let frame;
  function measure() {
    frame = null;
    const distance = document.documentElement.scrollHeight - innerHeight;
    rail.hidden = distance < 120;
    if (!rail.hidden) rail.style.setProperty('--read', Math.min(1, Math.max(0, scrollY / distance)));
  }
  const refresh = () => {
    if (!frame) frame = requestAnimationFrame(measure);
  };
  addEventListener('scroll', refresh, { passive: true });
  addEventListener('resize', refresh);
  addEventListener('pageshow', refresh);
  if ('ResizeObserver' in window) new ResizeObserver(refresh).observe(document.body);
  measure();
})();
