/* Sign-ups go to a Google Form. While FORM.action is empty, the page says sign-up is not open yet. */
var FORM = {
  action: 'https://docs.google.com/forms/d/e/1FAIpQLSeGWPztXRiv2l3wZ4FCs_pFJpDatwy_zj6JskslHMy8qnhAXw/formResponse',
  name: 'entry.1025069870',
  email: 'entry.304691836',
  want: 'entry.1576778743'
};

(function () {
  var $ = function (id) { return document.getElementById(id); };

  if ($('cmp-r')) $('cmp-r').addEventListener('input', function () { $('cmp').style.setProperty('--at', this.value + '%'); });

  if (window.SKILLS) (function () {
    var list = SKILLS, i = 0, timer, btns = document.querySelectorAll('.skills button'), calm = matchMedia('(prefers-reduced-motion: reduce)').matches, f = document.querySelector('.flip');
    var show = function (n) {
      i = (n + list.length) % list.length; var s = list[i];
      $('skill').textContent = s[0]; $('ex-img').src = s[1]; $('ex-cap').textContent = s[2];
      var a = $('ex-link'); if (s[3]) a.href = s[3]; else a.removeAttribute('href');
      f.classList.remove('in'); void $('ex-img').offsetWidth; f.classList.add('in');
    };
    var go = function () { clearInterval(timer); if (!calm) timer = setInterval(function () { show(i + 1); }, 2800); };
    btns.forEach(function (b) { b.addEventListener('click', function () {
      var g = b.dataset.g;
      list = g === 'all' ? SKILLS : SKILLS.filter(function (s) { return s[4] === g; });
      btns.forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
      show(0); go();
    }); });
    f.querySelector('.flip-pic').addEventListener('mouseenter', function () { clearInterval(timer); });
    f.querySelector('.flip-pic').addEventListener('mouseleave', go);
    SKILLS.forEach(function (s) { new Image().src = s[1]; });
    go();
  })();

  document.querySelectorAll('.pick').forEach(function (a) { a.addEventListener('click', function () { if ($('j-class') && a.dataset.class) $('j-class').value = a.dataset.class; }); });

  document.querySelectorAll('.ab').forEach(function (box) {
    var play = box.querySelector('.ab-play'), au = box.querySelectorAll('audio'), cur = au[0], on = false;
    var set = function (v) {
      var next = box.querySelector('audio[data-v="' + v + '"]'), t = cur.currentTime;
      box.querySelectorAll('.ab-sw button').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.v === v ? 'true' : 'false'); });
      if (next === cur) return;
      cur.pause(); next.currentTime = t; cur = next; if (on) cur.play();
    };
    box.querySelectorAll('.ab-sw button').forEach(function (b) { b.addEventListener('click', function () { set(b.dataset.v); }); });
    play.addEventListener('click', function () {
      on = !on; if (on) cur.play(); else cur.pause();
      play.textContent = on ? 'Pause' : 'Play'; play.setAttribute('aria-label', on ? 'Pause' : 'Play');
    });
    au.forEach(function (a) { a.addEventListener('ended', function () { on = false; play.textContent = 'Play'; }); });
  });

  var form = $('join-form'), email = $('j-email'), err = $('j-err');
  if (!form) return;
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var button = form.querySelector('button[type=submit]'), name = $('j-name').value.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim())) {
      err.textContent = 'Enter your full email address, like name@example.com.';
      email.setAttribute('aria-invalid', 'true');
      email.focus();
      return;
    }
    err.textContent = '';
    email.removeAttribute('aria-invalid');
    if (!FORM.action) { err.textContent = 'Sign-up isn’t open yet. Email rjvaleo@gmail.com to be added.'; return; }
    var body = new URLSearchParams();
    body.set(FORM.name, name);
    body.set(FORM.email, email.value.trim());
    body.set(FORM.want, (form.dataset.tag ? form.dataset.tag + ($('j-class') ? ' - ' + $('j-class').value : '') + ': ' : '') + $('j-want').value.trim());
    button.disabled = true;
    fetch(FORM.action, { method: 'POST', mode: 'no-cors', body: body }).then(function () {
      if (window.gtag) gtag('event', form.dataset.tag ? 'class_reserve' : 'class_join');
      if (form.dataset.next) { location.href = form.dataset.next; return; }
      form.classList.add('sent');
      $('j-done').textContent = 'Thanks' + (name ? ', ' + name : '') + '. I’ll email you the date of the free session.';
      $('j-done').focus();
    }, function () {
      button.disabled = false;
      err.textContent = 'That didn’t send. Check your connection and try again, or email rjvaleo@gmail.com.';
    });
  });
})();
