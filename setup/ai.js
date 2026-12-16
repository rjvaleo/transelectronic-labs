(function () {
  var JOBS = [
    { ask: 'Find every domain I’ve ever bought, even the ones I let go.',
      steps: ['Searching my Gmail for registrar receipts, back to 2004', 'Reading orders, renewals, transfers and refunds', 'Checking who owns each name today', 'Sorting it into one list with dates'],
      img: '../classes/img/domains.jpg',
      out: '<mark>113 domains.</mark> 8 still mine. 33 bought in one night in June 2008.' },
    { ask: 'Every morning at 6, find five jobs that fit me and draft the applications.',
      steps: ['6:00 AM: searching job boards', 'Checking each listing against my real résumé', 'Refusing to invent skills I don’t have', 'Drafting five applications'],
      img: '../classes/img/tdp/jobapp-fitcheck.jpg',
      out: '<mark>Five applications</mark> waiting when I wake up. I say yes or no.' },
    { ask: 'Rebuild SideWinder, a 1988 Amiga game, from its floppy disk image.',
      steps: ['Decoding the disk: 31 sprite sheets and 12 sounds', 'Decompiling 254 routines to learn how it plays', 'Rebuilding it to run in any browser, with a gamepad', 'Adding six new worlds'],
      img: '../classes/img/tdp/sw-city.jpg',
      out: '<mark>Playable from a link</mark>, 12 worlds instead of 6. Four days, start to finish.' }
  ];
  var box = document.getElementById('replay');
  if (box) {
    var tabs = box.querySelectorAll('[role=tab]'), ask = box.querySelector('.r-ask'), list = box.querySelector('.r-steps'),
        fig = box.querySelector('.r-out'), img = fig.querySelector('img'), cap = fig.querySelector('figcaption'),
        still = matchMedia('(prefers-reduced-motion: reduce)').matches, timers = [], cur = 0, held = false;
    JOBS.forEach(function (j) { var p = new Image(); p.src = j.img; });
    var clear = function () { timers.forEach(clearTimeout); timers = []; };
    var later = function (f, ms) { timers.push(setTimeout(f, ms)); };
    var play = function (i, auto) {
      clear(); cur = i;
      tabs.forEach(function (t, k) { t.setAttribute('aria-selected', k === i ? 'true' : 'false'); t.tabIndex = k === i ? 0 : -1; });
      var j = JOBS[i];
      ask.textContent = j.ask; list.innerHTML = ''; fig.hidden = true;
      img.src = j.img; cap.innerHTML = j.out;
      if (still) {
        j.steps.forEach(function (s) { var li = document.createElement('li'); li.textContent = s; list.appendChild(li); });
        fig.hidden = false; return;
      }
      var t = 500;
      j.steps.forEach(function (s) {
        later(function () {
          var prev = list.lastElementChild; if (prev) prev.classList.remove('run');
          var li = document.createElement('li'); li.textContent = s; li.className = 'run'; list.appendChild(li);
        }, t);
        t += 1100;
      });
      later(function () { var l = list.lastElementChild; if (l) l.classList.remove('run'); fig.hidden = false; }, t);
      later(function () { if (!held) play((cur + 1) % JOBS.length, true); }, t + 6000);
    };
    tabs.forEach(function (t, k) {
      t.addEventListener('click', function () { play(k); });
      t.addEventListener('keydown', function (e) {
        var d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
        if (d) { e.preventDefault(); var n = (k + d + tabs.length) % tabs.length; tabs[n].focus(); play(n); }
      });
    });
    box.addEventListener('mouseenter', function () { held = true; });
    box.addEventListener('mouseleave', function () { held = false; });
    play(0, true);
  }

  // offer buttons preselect the booking type
  document.querySelectorAll('[data-pick]').forEach(function (a) {
    a.addEventListener('click', function () { document.getElementById('b-type').value = a.dataset.pick; });
  });

  var FORM = { action: 'https://docs.google.com/forms/d/e/1FAIpQLSeGWPztXRiv2l3wZ4FCs_pFJpDatwy_zj6JskslHMy8qnhAXw/formResponse',
               name: 'entry.1025069870', email: 'entry.304691836', want: 'entry.1576778743' };
  var form = document.getElementById('bk');
  if (!form) return;
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var $ = function (id) { return document.getElementById(id); };
    var email = $('b-email'), err = $('b-err'), btn = form.querySelector('[type=submit]'), name = $('b-name').value.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim())) {
      err.textContent = 'Enter your full email address, like name@example.com.';
      email.setAttribute('aria-invalid', 'true'); email.focus(); return;
    }
    err.textContent = ''; email.removeAttribute('aria-invalid');
    var body = new URLSearchParams();
    body.set(FORM.name, name);
    body.set(FORM.email, email.value.trim());
    body.set(FORM.want, 'AGENT SETUP - ' + $('b-type').value + ': ' + $('b-job').value.trim());
    btn.disabled = true;
    fetch(FORM.action, { method: 'POST', mode: 'no-cors', body: body }).then(function () {
      if (window.gtag) gtag('event', 'agent_setup_book');
      form.hidden = true;
      var d = $('b-done'); d.hidden = false;
      d.textContent = 'Booked' + (name ? ', ' + name : '') + '. I’ll email you within a day with times and a payment link.';
      d.focus();
    }, function () {
      btn.disabled = false;
      err.textContent = 'That didn’t send. Check your connection and try again.';
    });
  });
})();
