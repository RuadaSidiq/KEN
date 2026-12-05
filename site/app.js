/* Kenhub concept rebuild: tiny hash router, library, quizzes. No backend, no sign-in. */
{
  const D = window.KH;
  const main = document.getElementById('main');
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const strip = html => html.replace(/<[^>]+>/g, '');
  const bySlug = Object.fromEntries(D.topics.map(t => [t.slug, t]));
  const ic = (name, cls = '') => `<svg class="ic ${cls}" aria-hidden="true" focusable="false"><use href="assets/img/icons.svg#fa-${name}"></use></svg>`;

  /* ---------- progress (this browser only) ---------- */
  const KEY = 'kh-concept-progress';
  const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } };
  const save = p => { try { localStorage.setItem(KEY, JSON.stringify(p)); } catch { /* storage unavailable */ } };
  let progress = load();
  const best = slug => progress[slug];
  const scoreTag = t => {
    const b = best(t.slug);
    return b ? `<span class="score">${ic('trophy')}Best ${b.score}/${b.total}</span>` : '<span class="score score--none">Not started</span>';
  };

  /* ---------- shared pieces ---------- */
  const topicCard = t => `
    <a class="card topic" href="#/topic/${t.slug}">
      <div class="topic__img"><img src="assets/img/topics/${t.slug}.webp" alt="${esc(t.title)} illustration" width="400" height="300" loading="lazy"></div>
      <div class="topic__body">
        <div class="topic__meta"><span class="tag">${esc(t.region)}</span>${scoreTag(t)}</div>
        <h3>${esc(t.title)}</h3>
        <p>${t.blurb}</p>
        <span class="topic__cta">Study topic</span>
      </div>
    </a>`;

  const callout = (title, href, label) => `
    <div class="wrap"><div class="callout"><h2>${title}</h2><a class="btn" href="${href}">${label}</a></div></div>`;

  /* ---------- views ---------- */
  const views = {
    home() {
      const s = D.students;
      return `
      <section class="hero">
        <div class="wrap hero__inner">
          <div>
            <h1>Learn anatomy <strong>faster</strong></h1>
            <p>Start learning in less than 60 seconds. No account, no sign-in: pick a topic and go.</p>
            <div class="hero__ctas">
              <a class="btn" href="#/library">Start learning ${ic('arrow-right')}</a>
              <a class="btn btn--ghost" href="#/quizzes">${ic('graduation-cap')}Test yourself</a>
            </div>
            <div class="proof">
              <div class="proof__faces">${[1, 2, 3, 4].map(n => `<img src="assets/img/students/avatar-${n}.webp" alt="" width="34" height="34">`).join('')}</div>
              <div>Trusted by <strong>7.6M+</strong> students <span class="proof__stars" role="img" aria-label="Rated 4.8 out of 5">${ic('star').repeat(5)}</span> 4.8</div>
            </div>
          </div>
          <img class="hero__img" src="assets/img/hero.webp" alt="Friendly cartoon organs studying anatomy" width="520" height="560">
        </div>
      </section>

      <section class="section" id="stories">
        <div class="wrap">
          <h2 class="center">Real Kenhub students</h2>
          <ul class="grid" style="list-style:none;padding:0;margin:36px 0 0">
            ${s.map(x => `<li class="card card--hover story">
              <img src="assets/img/students/${x.img}.webp" alt="${esc(x.name)}" width="56" height="56" loading="lazy">
              <div><p>${esc(x.text)}</p><small>${esc(x.name)} · <span class="tag">${esc(x.field)}</span></small></div>
            </li>`).join('')}
          </ul>
        </div>
      </section>

      <section class="wrap">
        <div class="feature">
          <img src="assets/img/face.jpg" alt="Detailed illustration of facial muscles, vessels and nerves" width="320" height="360" loading="lazy">
          <div>
            <h2>Spend less time studying</h2>
            <ul class="checks">
              <li>1000s of high quality anatomy illustrations</li>
              <li>1000s of detailed anatomy articles</li>
              <li>High-quality videos created by anatomy experts</li>
              <li>Reviewed by expert medical professionals</li>
            </ul>
          </div>
        </div>
        <div class="panel" style="background-image:url(assets/img/quiz-tablet.jpg)">
          <div class="panel__text">
            <h2>Test yourself</h2>
            <p>Build your confidence and get exam-ready</p>
            <ul class="checks">
              <li><span><b>Practice at your level</b>Beginner to advanced quizzes for every topic</span></li>
              <li><span><b>Fix your weak spots fast</b>Instant feedback on every answer</span></li>
              <li><span><b>Study only what matters</b>Your best score is saved for each topic</span></li>
            </ul>
            <a class="btn" href="#/quizzes" style="margin-top:20px">Take a quiz</a>
          </div>
        </div>
        <div class="feature feature--flip">
          <img src="assets/img/devices.webp" alt="The app on laptop, tablet and phone" width="382" height="236" loading="lazy">
          <div>
            <h2>Learn anywhere, anytime</h2>
            <ul class="checks">
              <li>Works on mobile, desktop and tablets!</li>
              <li>Say goodbye to heavy textbooks</li>
              <li>No sign-up needed to start</li>
            </ul>
          </div>
        </div>
      </section>

      <section class="section" style="padding-bottom:0">
        <div class="wrap bundle">
          <div>
            <span class="tag">Anatomy Starter Bundle</span>
            <h2>Study guides, cheat sheets and labeling worksheets</h2>
            <p>Kenhub’s free Starter Bundle pairs the <strong>Ultimate Anatomy Study Guide</strong> with printable cheat sheets and labeling diagrams, so you can revise away from the screen.</p>
            <p class="bundle__note">The PDF downloads are part of the full Kenhub product and aren’t included in this concept. The topics and quizzes here are free to use right now.</p>
            <a class="btn" href="#/library">Explore the topics ${ic('arrow-right')}</a>
          </div>
          <img src="assets/img/starter-bundle.webp" alt="Covers of the Ultimate Anatomy Study Guide, a lower limb muscle cheat sheet and a labeling worksheet" width="946" height="310" loading="lazy">
        </div>
      </section>

      ${callout('Start learning in less than 60 seconds', '#/library', 'Browse the library →')}

      <section class="section">
        <div class="wrap">
          <h2 class="center">Our quality commitment</h2>
          <div class="grid" style="margin-top:36px">
            <div class="card quality"><img src="assets/img/quality/research.webp" alt="" width="96" height="96" loading="lazy"><p>Grounded on academic literature and research</p></div>
            <div class="card quality"><img src="assets/img/quality/reviewed.webp" alt="" width="96" height="96" loading="lazy"><p>Reviewed by expert medical practitioners</p></div>
            <div class="card quality"><img src="assets/img/quality/trophy.webp" alt="" width="96" height="96" loading="lazy"><p>Supporting 7,693,196 students worldwide</p></div>
          </div>
        </div>
      </section>

      <section class="section" style="padding-top:0">
        <div class="wrap">
          <h2>Explore our content</h2>
          <div class="grid" style="margin-top:24px">${D.topics.map(topicCard).join('')}</div>
          <p class="center" style="margin-top:28px"><a class="link-arrow" href="#/library">See the whole library →</a></p>
        </div>
      </section>

      <section class="section" style="padding-top:0">
        <div class="wrap">
          <h2 class="center" style="max-width:780px;margin-inline:auto">Over 7,693,196 medical students and professionals all over the world have used Kenhub to learn anatomy.</h2>
          <div class="two" style="margin-top:40px">${D.testimonials.map(q => `
            <figure class="quote"><blockquote>${q.html}</blockquote>
            <figcaption><b>${esc(q.name)}</b><span>${esc(q.info)}</span></figcaption></figure>`).join('')}</div>
        </div>
      </section>

      ${views.expertsBlock()}
      <div style="padding:clamp(48px,7vw,80px) 0">${callout('Ready? Your first quiz takes two minutes.', '#/quizzes', 'Test yourself →')}</div>`;
    },

    expertsBlock() {
      return `
      <section class="section section--tint center" id="experts">
        <div class="wrap">
          <h2>Our experts</h2>
          <p class="lead">Study with confidence: Our team of PhD anatomists, board-certified doctors, and university educators delivers rock-solid accuracy, so you can trust what you learn and start mastering anatomy.</p>
          <div class="experts">${D.experts.map(([img, n, t]) => `
            <div class="expert"><img src="assets/img/experts/${img}.webp" alt="${esc(n)}" width="84" height="84" loading="lazy"><b>${esc(n)}</b><span>${esc(t)}</span></div>`).join('')}</div>
        </div>
      </section>`;
    },

    experts() {
      return `<header class="page-head"><div class="wrap"><h1>Our experts</h1><p>The people behind the content.</p></div></header>${views.expertsBlock()}`;
    },

    library(mode) {
      const regions = ['All', ...new Set(D.topics.map(t => t.region))];
      const done = D.topics.filter(t => best(t.slug)).length;
      const quizzes = mode === 'quizzes';
      return `
      <header class="page-head page-head--art"><div class="wrap">
        <img class="page-head__art" src="assets/img/organs.webp" alt="" width="388" height="545">
        <h1>${quizzes ? 'Quizzes' : 'Content library'}</h1>
        <p>${quizzes ? 'Pick a topic, answer the questions and get instant feedback. Your best score is saved in this browser.' : 'Overviews, key facts and a quiz for every topic. Everything is open: no account needed.'}</p>
        <div class="progress-bar" aria-hidden="true"><span style="width:${Math.round(done / D.topics.length * 100)}%"></span></div>
        <p style="margin-top:8px;font-size:14px">${done} of ${D.topics.length} topics quizzed</p>
      </div></header>
      <div class="wrap">
        <div class="toolbar">
          <label class="search"><span class="sr" hidden>Search topics</span>
            ${ic('search')}
            <input id="q" type="search" placeholder="Search topics, e.g. nerves" aria-label="Search topics" autocomplete="off">
          </label>
          <div class="chips" role="group" aria-label="Filter by region">
            ${regions.map((r, i) => `<button class="chip" type="button" data-region="${esc(r)}" aria-pressed="${i === 0}">${esc(r)}</button>`).join('')}
          </div>
        </div>
        <div class="grid" id="results" style="margin-bottom:72px"></div>
      </div>`;
    },

    topic(slug) {
      const t = bySlug[slug];
      if (!t) return views.notFound();
      const others = D.topics.filter(x => x.slug !== slug).slice(0, 3);
      return `
      <header class="page-head"><div class="wrap">
        <nav class="crumbs" aria-label="Breadcrumb"><a href="#/library">Library</a> / ${esc(t.region)}</nav>
        <h1>${esc(t.title)}</h1>
        <p>${t.blurb}</p>
      </div></header>
      <div class="wrap article">
        <div>
          ${t.sections.map(([h, body]) => `<section><h2>${esc(h)}</h2><p>${body}</p></section>`).join('')}
          <div class="quiz" id="quiz" aria-live="polite"></div>
        </div>
        <aside class="article__aside">
          <img src="assets/img/topics/${t.slug}.webp" alt="${esc(t.title)} illustration" width="400" height="400">
          <div class="card facts"><h3>Key facts</h3><ul>${t.facts.map(f => `<li>${esc(f)}</li>`).join('')}</ul></div>
          <p style="margin-top:16px"><a class="btn" href="#quiz" data-scroll="quiz" style="width:100%">Jump to quiz</a></p>
        </aside>
      </div>
      <section class="section section--tint" style="padding-top:56px"><div class="wrap">
        <h2>Keep going</h2><div class="grid" style="margin-top:24px">${others.map(topicCard).join('')}</div>
      </div></section>`;
    },

    notFound() {
      return `<header class="page-head"><div class="wrap"><h1>Page not found</h1><p>That page doesn’t exist in this concept.</p></div></header>
      <div class="wrap section center"><a class="btn" href="#/">Back to home</a></div>`;
    }
  };

  /* ---------- library behaviour ---------- */
  function wireLibrary() {
    const q = document.getElementById('q'), out = document.getElementById('results');
    let region = 'All';
    const render = () => {
      const term = q.value.trim().toLowerCase();
      const list = D.topics.filter(t => (region === 'All' || t.region === region) &&
        (!term || (t.title + ' ' + t.region + ' ' + strip(t.blurb) + ' ' + t.facts.join(' ') + ' ' + t.sections.map(s => s[0] + ' ' + strip(s[1])).join(' ')).toLowerCase().includes(term)));
      out.innerHTML = list.length ? list.map(topicCard).join('') : `<p class="empty" style="grid-column:1/-1">No topics match “${esc(q.value)}”.</p>`;
    };
    q.addEventListener('input', render);
    document.querySelectorAll('.chip').forEach(c => c.addEventListener('click', () => {
      region = c.dataset.region;
      document.querySelectorAll('.chip').forEach(x => x.setAttribute('aria-pressed', x === c));
      render();
    }));
    render();
  }

  /* ---------- quiz ---------- */
  function wireQuiz(slug) {
    const t = bySlug[slug], box = document.getElementById('quiz');
    if (!t || !box) return;
    let i = 0, right = 0;
    const L = 'ABCD';
    const head = `<div class="quiz__head"><h2>Test yourself</h2><span class="quiz__count" id="qc"></span></div>`;

    const question = () => {
      const [q, opts] = t.quiz[i];
      box.innerHTML = `${head}
        <p class="quiz__q">${esc(q)}</p>
        <div class="options">${opts.map((o, k) => `<button class="option" type="button" data-k="${k}"><b>${L[k]}</b>${esc(o)}</button>`).join('')}</div>
        <p class="feedback" id="fb"></p>
        <div class="quiz__actions" id="next"></div>`;
      document.getElementById('qc').textContent = `Question ${i + 1} of ${t.quiz.length}`;
      box.querySelectorAll('.option').forEach(b => b.addEventListener('click', () => answer(+b.dataset.k)));
    };

    const answer = k => {
      const ans = t.quiz[i][2], btns = box.querySelectorAll('.option'), fb = document.getElementById('fb');
      btns.forEach((b, n) => { b.disabled = true; if (n === ans) b.classList.add('is-right'); else if (n === k) b.classList.add('is-wrong'); });
      if (k === ans) { right++; fb.innerHTML = `${ic('check')}Correct!`; fb.className = 'feedback ok'; }
      else { fb.innerHTML = `${ic('times')}Not quite. The answer is ${L[ans]}: ${esc(t.quiz[i][1][ans])}.`; fb.className = 'feedback no'; }
      const last = i === t.quiz.length - 1;
      const nb = document.getElementById('next');
      nb.innerHTML = `<button class="btn" type="button">${last ? 'See my score' : 'Next question →'}</button>`;
      nb.firstChild.addEventListener('click', () => { i++; last ? result() : question(); });
      nb.firstChild.focus({ preventScroll: true });
    };

    const result = () => {
      const total = t.quiz.length, prev = best(slug);
      if (!prev || right > prev.score) { progress[slug] = { score: right, total }; save(progress); }
      const pct = Math.round(right / total * 100);
      const msg = pct === 100 ? 'Perfect score. You’ve mastered this topic!' : pct >= 60 ? 'Nice work. Review the sections above and try for 100%.' : 'Keep at it. Re-read the overview and try again.';
      box.innerHTML = `${head}<div class="result">
        ${ic('trophy', 'result__icon')}<p class="result__score">${right}/${total}</p><p>${msg}</p>
        <p style="color:var(--muted);font-size:14px">Best score: ${progress[slug].score}/${total} (saved in this browser)</p>
        <div class="quiz__actions"><button class="btn" type="button" id="retry">Try again</button><a class="btn btn--light" href="#/library">Next topic</a></div></div>`;
      document.getElementById('qc').textContent = 'Finished';
      document.getElementById('retry').addEventListener('click', () => { i = 0; right = 0; question(); });
    };
    question();
  }

  /* ---------- router ---------- */
  const navBtn = document.querySelector('.menu-btn'), nav = document.getElementById('nav');
  const closeNav = () => { nav.classList.remove('open'); navBtn.setAttribute('aria-expanded', 'false'); navBtn.setAttribute('aria-label', 'Open menu'); };
  navBtn.addEventListener('click', () => {
    const open = nav.classList.toggle('open');
    navBtn.setAttribute('aria-expanded', open); navBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  });

  function route() {
    const h = location.hash;
    if (h && !h.startsWith('#/')) return; // in-page anchor such as #quiz
    const [, page = '', arg] = h.slice(1).split('/');
    let html, key = page || 'home';
    if (key === 'home') html = views.home();
    else if (key === 'library' || key === 'quizzes') html = views.library(key);
    else if (key === 'experts') html = views.experts();
    else if (key === 'topic') html = views.topic(arg);
    else html = views.notFound();
    main.innerHTML = `<div class="view">${html}</div>`;
    if (key === 'library' || key === 'quizzes') wireLibrary();
    if (key === 'topic') wireQuiz(arg);
    document.querySelectorAll('[data-nav]').forEach(a => {
      if (a.dataset.nav === key) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });
    const t = key === 'topic' && bySlug[arg];
    document.title = t ? `${t.title}: Kenhub concept` : key === 'home' ? 'Kenhub concept: learn anatomy faster' : `${key[0].toUpperCase() + key.slice(1)}: Kenhub concept`;
    closeNav();
    window.scrollTo(0, 0);
    if (h) main.focus({ preventScroll: true });
  }

  // in-page scroll links that must not change the route
  document.addEventListener('click', e => {
    const a = e.target.closest('[data-scroll]');
    if (!a) return;
    const go = () => document.getElementById(a.dataset.scroll)?.scrollIntoView({ behavior: 'smooth' });
    e.preventDefault();
    if (a.getAttribute('href') === '#/' && location.hash !== '' && location.hash !== '#/') { location.hash = '#/'; setTimeout(go, 50); } else go();
  });

  document.getElementById('footer-topics').innerHTML = D.topics.map(t => `<li><a href="#/topic/${t.slug}">${esc(t.title)}</a></li>`).join('');
  if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
  window.addEventListener('hashchange', route);
  route();
}
