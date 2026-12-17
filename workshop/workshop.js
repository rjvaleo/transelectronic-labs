// The PayPal payment link for one $295 seat.
var PAY = 'https://www.paypal.com/ncp/payment/U95VTAJ36Q42A';
document.querySelectorAll('[data-buy]').forEach(function (a) {
  if (!PAY) { a.classList.add('off'); a.textContent = 'Checkout opens soon'; return; }
  a.href = PAY;
  a.addEventListener('click', function () { if (window.gtag) gtag('event', 'begin_checkout', { item_id: 'workshop', value: 295, currency: 'USD' }); });
});

var claims = document.querySelectorAll('.claims button'), none = document.querySelector('.none');
function pick(b) {
  var ids = b.dataset.src.split(' ').filter(Boolean);
  claims.forEach(function (c) { c.setAttribute('aria-pressed', c === b); });
  document.querySelectorAll('.src li').forEach(function (li) { li.classList.toggle('on', ids.indexOf(li.id) > -1); });
  // On a phone the sources sit far below, so the answer opens under the line.
  (matchMedia('(max-width:860px)').matches ? b.parentNode : document.querySelector('.src')).appendChild(none);
  none.textContent = ids.length
    ? 'Source: ' + ids.map(function (i) { return document.querySelector('#' + i + ' b').textContent; }).join(' and ') + '.'
    : 'No ticket or note mentions cost, so the agent says so and doesn’t guess.';
}
claims.forEach(function (b) { b.addEventListener('click', function () { pick(b); }); });
pick(claims[2]);
