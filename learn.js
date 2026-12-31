(() => {
  'use strict';
  const Q = window.Quest,
    root = document.querySelector('#quest'),
    status = document.querySelector('#status');
  const KEY = 'sherlyn-ai-vibe-v1';
  let state = { quiz: [] },
    step = 0,
    screen = 'welcome',
    storageIssue = '';
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) state.quiz = Q.validateQuiz(JSON.parse(raw).quiz);
    else {
      const previous = localStorage.getItem('sherlyn-ai-quest-v2');
      if (previous) state.quiz = Q.validateQuiz(JSON.parse(previous).quiz);
    }
  } catch {
    storageIssue = 'Saved answers could not be loaded. You can still take the quiz.';
  }
  function save() {
    try {
      localStorage.setItem(KEY, JSON.stringify(state));
    } catch {
      storageIssue = 'Answers will only last for this session.';
      status.textContent = storageIssue;
    }
  }
  function say(text) {
    status.textContent = text;
  }
  const audioKey = 'sherlyn-sound-v1';
  let muted = false;
  try {
    muted = localStorage.getItem(audioKey) === 'muted';
  } catch {}
  const sounds = new Map();
  function play(cue) {
    if (muted || !window.Audio) return;
    const clip = sounds.get(cue) || new Audio('sounds/' + cue + '.mp3');
    sounds.set(cue, clip);
    clip.volume = cue === 'reveal' ? 0.56 : 0.38;
    clip.currentTime = 0;
    clip.play().catch(() => {});
  }
  function toggleSound() {
    muted = !muted;
    try {
      localStorage.setItem(audioKey, muted ? 'muted' : 'on');
    } catch {}
    const toggle = root.querySelector('[data-action="sound"]');
    toggle.setAttribute('aria-pressed', String(!muted));
    toggle.querySelector('span').textContent = muted ? 'Sound off' : 'Sound on';
    if (muted) sounds.forEach((clip) => clip.pause());
    else play('start');
  }
  function burst(anchor, large = false) {
    if (!anchor?.animate || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const count = large ? 24 : 7;
    for (let i = 0; i < count; i++) {
      const bit = document.createElement('i');
      bit.className = 'vibe-bit';
      bit.setAttribute('aria-hidden', 'true');
      bit.textContent = ['♥', '✦', '✧'][i % 3];
      bit.style.color = ['#ef699e', '#aa61df', '#ec9b22', '#6099e9'][i % 4];
      anchor.append(bit);
      const angle = (2 * Math.PI * i) / count;
      const distance = (large ? 130 : 34) * (1 + 0.33 * (i % 3));
      const dx = Math.cos(angle) * distance,
        dy = Math.sin(angle) * distance;
      const motion = bit.animate(
        [
          { transform: 'scale(.3)', opacity: 0 },
          { opacity: 1, offset: 0.16 },
          {
            transform:
              'translate(' + dx + 'px,' + dy + 'px) rotate(' + (i % 2 ? 32 : -32) + 'deg) scale(1.2)',
            opacity: 0,
          },
        ],
        { duration: large ? 1150 : 580, delay: (i % 5) * 35, easing: 'ease-out' },
      );
      motion.oncancel = motion.onfinish = () => bit.remove();
    }
  }
  function button(label, action, primary = false, extra = '') {
    return `<button type="button" class="btn ${primary ? 'btn-accent' : 'btn-soft'}" data-action="${action}" ${extra}>${label}</button>`;
  }
  function character(type = 0, accessory = 'none') {
    const t = Q.styles[type];
    return `<svg class="companion" viewBox="0 0 320 280" role="img" aria-label="${t.name} companion${accessory === 'none' ? '' : ', wearing ' + accessory}"><ellipse cx="160" cy="252" rx="86" ry="12" fill="#e4d5ef"/><circle cx="160" cy="134" r="116" fill="#f3eafa"/><path d="M90 152Q56 146 63 182Q67 198 89 188M230 152Q264 146 257 182Q253 198 231 188" fill="${t.color}"/><rect x="85" y="63" width="150" height="171" rx="62" fill="${t.color}"/><rect x="101" y="94" width="118" height="89" rx="33" fill="#fffaf4"/><ellipse cx="119" cy="150" rx="11" ry="6" fill="#f3b7c8"/><ellipse cx="202" cy="150" rx="11" ry="6" fill="#f3b7c8"/><g class="blink"><ellipse cx="133" cy="132" rx="7" ry="9" fill="#30223d"/><ellipse cx="188" cy="132" rx="7" ry="9" fill="#30223d"/><circle cx="135" cy="129" r="2.5" fill="white"/><circle cx="190" cy="129" r="2.5" fill="white"/></g><path class="shimmer" d="M48 71l4 10 10 4-10 4-4 10-4-10-10-4 10-4Z M267 194l3 8 8 3-8 3-3 8-3-8-8-3 8-3Z" fill="#d7ac49"/><circle cx="263" cy="87" r="5" fill="#d7b8ed"/><path d="M147 152Q160 163 174 152" fill="none" stroke="#30223d" stroke-width="4" stroke-linecap="round"/><path d="M115 230v12M204 230v12" stroke="${t.color}" stroke-width="18" stroke-linecap="round"/><text x="160" y="213" text-anchor="middle" fill="white" font-size="26">${t.icon}</text><path d="M160 64V44" stroke="${t.color}" stroke-width="6"/><circle cx="160" cy="36" r="10" fill="${t.color}"/>${accessory === 'glasses' ? '<g fill="none" stroke="#392248" stroke-width="4"><circle cx="133" cy="135" r="19"/><circle cx="188" cy="135" r="19"/><path d="M152 132h17"/></g>' : accessory === 'scarf' ? '<path d="M96 184Q160 205 224 184L220 204Q160 219 100 204Z" fill="#ffe0a4"/><path d="M190 201v39l22-8-8-31" fill="#ffe0a4"/>' : accessory === 'halo' ? '<ellipse cx="160" cy="28" rx="56" ry="14" fill="none" stroke="#dca443" stroke-width="6"/>' : ''}${type === 0 ? '<g transform="translate(212 79) rotate(19)" stroke="#8e4279" stroke-width="3"><path d="M0 0Q-30 -26 -30 -6Q-31 18 0 3Q31 18 30 -6Q30 -26 0 0" fill="#ff9cbd"/><circle r="8" fill="#ffda78"/></g>' : ''}</svg>`;
  }
  function quiz() {
    const q = Q.questions[step];
    return `<section class="panel quiz-panel"><div class="section-title"><div class="quiz-friend" aria-hidden="true">${character(step % 6, step % 2 ? 'glasses' : 'none')}</div><span class="eyebrow">Find your AI vibe</span><span class="fine">${step + 1} / ${Q.questions.length}</span></div><progress max="${Q.questions.length}" value="${state.quiz[step] === undefined ? step : step + 1}" aria-label="Questions completed"></progress><div class="heart-trail" aria-hidden="true">${Q.questions.map((_, i) => `<span class="${i < step ? 'filled' : i === step ? (state.quiz[step] === undefined ? 'here' : 'here filled') : ''}">♥</span>`).join('')}</div><fieldset><legend data-focus tabindex="-1">${q[0]}</legend><p class="fine">Pick A, B, C, or D. Go with your first instinct.</p><div class="answer-list">${q[1].map((a, i) => `<label class="answer"><input type="radio" name="quiz-answer" value="${i}" ${state.quiz[step] === i ? 'checked' : ''}><span class="answer-letter">${String.fromCharCode(65 + i)}</span><span>${a[0]}</span></label>`).join('')}</div></fieldset><div class="actions between">${button(step ? '← Back' : '← Introduction', 'back')}${button(step === Q.questions.length - 1 ? 'Reveal my vibe →' : 'Next →', 'next', true, state.quiz[step] === undefined ? 'disabled' : '')}</div><p class="fine">No wrong answers. Just you.</p></section>`;
  }

  function render(focus = true) {
    root.innerHTML = `<div class="quest-top"><a class="quest-brand" href="learn.html"><span>✦</span> AI VIBE</a><button class="sound-toggle" type="button" data-action="sound" aria-label="Quiz sounds" aria-pressed="${!muted}"><svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9h4l6-5v16l-6-5H3Z"/><path class="waves" d="M16 9q3 3 0 6m3-9q6 6 0 12"/><path class="mute" d="m16 10 5 5m0-5 -5 5"/></svg><span>${muted ? 'Sound off' : 'Sound on'}</span></button><a class="vibe-guides" href="index.html#guides">Explore guides ↗</a></div>${storageIssue ? `<p class="storage-note" role="status">${storageIssue}</p>` : ''}${screen === 'quiz' ? quiz() : screen === 'result' ? result() : welcome()}`;
    bind();
    if (focus) {
      root.querySelector('[data-focus]')?.focus();
      window.scrollTo({ top: 0, behavior: 'instant' });
    }
  }
  function welcome() {
    return `<section class="welcome-grid"><div><p class="eyebrow">A little personality. A little AI.</p><h1 data-focus tabindex="-1">Find your<br><em>AI vibe.</em></h1><p class="intro">Eight quick choices. Your AI character. Something cool to try next.</p><div class="actions">${button(state.quiz.length === 8 ? 'See my vibe →' : state.quiz.length ? 'Continue my quiz →' : 'Find my vibe →', 'start', true)}</div><p class="fine">8 questions · About 2 minutes · No sign-up</p></div><div class="welcome-art">${character(0, 'scarf')}<span class="floating-label label-one">✦ Which one are you?</span></div></section><section class="panel"><p class="eyebrow">Meet the six vibes</p><div class="style-grid">${Q.styles.map((t, i) => `<div class="style-card"><div class="style-mini">${character(i)}</div><strong>${t.name}</strong><small>${t.strengths[0]}</small></div>`).join('')}</div><p class="fine">For fun and reflection—not a scientific personality test or a measure of ability. Answers stay in this browser.</p></section>`;
  }
  const guides = [
    [
      'Build a foggy mirror with AI',
      'Turn a creative idea into an interactive experiment.',
      'build-a-foggy-mirror.html',
    ],
    [
      'Build a foggy mirror with AI',
      'Try something unexpected, then explore how it works.',
      'build-a-foggy-mirror.html',
    ],
    [
      'Connect Claude to your WhatsApp',
      'Explore how a tool can help you search your own conversations.',
      'connect-whatsapp-to-claude.html',
    ],
    [
      'Give your AI agents a 3D office',
      'Give your next agent project a place to come to life.',
      'give-ai-agents-a-3d-office.html',
    ],
    [
      'Connect Claude to your WhatsApp',
      'Explore a practical way to catch up on conversations.',
      'connect-whatsapp-to-claude.html',
    ],
    [
      'Give your AI agents a 3D office',
      'See tasks and agent activity together in one place.',
      'give-ai-agents-a-3d-office.html',
    ],
  ];
  function result() {
    const r = Q.ranking(state.quiz),
      t = Q.styles[r.order[0]],
      second = r.secondary === null ? null : Q.styles[r.secondary],
      g = guides[r.order[0]];
    return `<section class="panel result-grid"><div class="result-art">${character(r.order[0])}<span class="pill">Your vibe, not a fixed label</span></div><div><p class="eyebrow">${r.blend ? 'A blend of two good things' : 'Your AI vibe is'}</p><h1 data-focus tabindex="-1">${r.blend ? `${t.name} <span class="blend-plus">+</span> ${second.name}` : `The ${t.name}`}</h1>${second && !r.blend ? `<p class="secondary-style">With a ${second.name} streak.</p>` : ''}<p class="intro">${t.line}</p><div class="strengths">${t.strengths.map((s) => `<span>✦ ${s}</span>`).join('')}</div><p><b>One thing to try:</b> ${t.habit}</p><div class="actions">${button('Save my character card', 'download', true)}${button('Copy quiz link', 'share')}${button('Retake quiz', 'retake')}</div><p class="fine">Download an SVG image to keep or share.</p></div></section><section class="panel vibe-recommendation"><img src="images/covers/${g[2].replace('.html', '.svg')}" alt="" width="960" height="480"><div><p class="eyebrow">Your next experiment</p><h2>${g[0]}</h2><p>${g[1]}</p><a class="btn btn-accent" href="guides/${g[2]}">Try this guide ↗</a></div></section><details class="vibe-method"><summary>How your vibe is picked</summary><p>Each answer gives two points to one preference and one to another. A secondary style appears when it reaches at least 60% of your leading score and four points. Close scores (within two points) are shown as a blend. Exact ties use a fixed display order.</p><p>This is a playful quiz, not a validated assessment. Your preferences can change.</p></details>`;
  }
  function action(name) {
    if (name === 'sound') {
      toggleSound();
      return;
    }
    if (name === 'start' || name === 'retake' || name === 'next' || name === 'back') say('');
    if (name === 'start') {
      step = Math.min(state.quiz.length, 7);
      screen = state.quiz.length === 8 ? 'result' : 'quiz';
    } else if (name === 'back') {
      if (step) step--;
      else screen = 'welcome';
    } else if (name === 'next') {
      if (state.quiz[step] === undefined) return;
      if (step === 7) screen = 'result';
      else step++;
    } else if (name === 'retake') {
      state.quiz = [];
      step = 0;
      save();
      screen = 'quiz';
    } else if (name === 'download') {
      downloadCard();
      return;
    } else if (name === 'share') {
      copyLink();
      return;
    }
    render();
    if (screen === 'result') {
      play('reveal');
      burst(root.querySelector('.result-art'), true);
    } else if (name === 'start' || name === 'retake') play('start');
  }
  function bind() {
    root.querySelectorAll('[data-action]').forEach((b) => (b.onclick = () => action(b.dataset.action)));
    root.querySelectorAll('[name="quiz-answer"]').forEach(
      (el) =>
        (el.onchange = () => {
          state.quiz[step] = Number(el.value);
          save();
          play('select');
          burst(el.nextElementSibling);
          const friend = root.querySelector('.quiz-friend');
          if (friend && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
            friend.animate?.(
              [
                { transform: 'none' },
                { transform: 'translateY(-8px) rotate(-10deg)' },
                { transform: 'none' },
              ],
              { duration: 390 },
            );
          }
          root.querySelector('.heart-trail .here')?.classList.add('filled');
          root.querySelector('progress').value = step + 1;
          root.querySelector('[data-action="next"]').disabled = false;
        }),
    );
  }
  function download(name, content, mime) {
    const url = URL.createObjectURL(new Blob([content], { type: mime })),
      a = document.createElement('a');
    a.href = url;
    a.download = name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  async function copyLink() {
    try {
      await navigator.clipboard.writeText('https://sherlynheon.com/learn.html');
      say('Quiz link copied. Send it to a friend to compare your vibes.');
    } catch {
      say('Share this link: https://sherlynheon.com/learn.html');
    }
  }
  function downloadCard() {
    const r = Q.ranking(state.quiz),
      t = Q.styles[r.order[0]],
      second = r.secondary === null ? null : Q.styles[r.secondary];
    const title = r.blend ? `${t.name} + ${second.name}` : `The ${t.name}`;
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1080"><rect width="1080" height="1080" rx="44" fill="#faf8ff"/><circle cx="850" cy="220" r="300" fill="#f0e4f8"/><g font-family="Arial,sans-serif" fill="#402152"><text x="80" y="110" font-size="26">SHERLYN HEON · AI VIBE</text></g><svg x="300" y="135" width="480" height="420" viewBox="0 0 320 280">${character(r.order[0], 'none').replace(/^<svg[^>]*>|<\/svg>$/g, '')}</svg><g font-family="Arial,sans-serif" fill="#402152"><text x="80" y="610" font-size="${r.blend ? 46 : 72}" font-weight="bold">${title}</text><text x="80" y="675" font-size="28">${second && !r.blend ? `With a ${second.name} streak.` : 'A curious mind. My own way to learn.'}</text><text x="80" y="835" font-size="28">What’s your AI vibe?</text><text x="80" y="890" font-size="28">sherlynheon.com/learn.html</text><text x="80" y="1000" font-size="20">A playful reflection, not a scientific assessment.</text></g></svg>`;
    download('my-ai-vibe.svg', svg, 'image/svg+xml');
    say('Your illustrated result card was downloaded as an SVG.');
  }
  render(false);
})();
