(() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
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

  // Only animate as a section enters. Reading and navigation never depend on this observer.
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        observer.unobserve(entry.target);
        if (!reduced.matches)
          entry.target.animate?.(
            [
              { opacity: 0.5, transform: 'translateY(12px)' },
              { opacity: 1, transform: 'none' },
            ],
            { duration: 420, easing: 'ease-out' },
          );
      }
    });
    document
      .querySelectorAll('.guide-cover,.article h2,.resource-preview,.resource-hero')
      .forEach((el) => observer.observe(el));
  }
})();
