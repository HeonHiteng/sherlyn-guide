(() => {
  if ('IntersectionObserver' in window) {
    const links = [...document.querySelectorAll('.links a')];
    const setActive = id => links.forEach(link => {
      const active = link.hash === '#' + id;
      link.classList.toggle('is-active', active);
      if (active) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
    // The guide grid can be several screens tall. Track the end of the intro
    // just below the sticky header instead of comparing section heights.
    const sections = new IntersectionObserver(([intro]) => {
      setActive(intro.isIntersecting ? 'about' : 'guides');
    }, { rootMargin: '-112px 0px 0px' });
    sections.observe(document.getElementById('about'));
    setActive(location.hash === '#guides' ? 'guides' : 'about');
  }

  const cards = [...document.querySelectorAll('.card-visual')];
  const filter = document.createElement('select');
  filter.setAttribute('aria-label', 'Filter guides by topic');
  const topics = cards.map(card => card.querySelector('.tags span').textContent.trim());
  filter.add(new Option('All guides (' + cards.length + ')', ''));
  [...new Set(topics)].sort().forEach(topic => filter.add(new Option(topic, topic)));
  filter.onchange = () => cards.forEach((card, index) => {
    card.hidden = Boolean(filter.value) && filter.value !== topics[index];
  });
  document.querySelector('.section-head').append(filter);
})();
