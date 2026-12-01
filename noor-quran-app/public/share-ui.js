/* Share page for Noor al-Quran. Used by the app (Share this app) and by share.html. Needs qr.js. */
(function (root) {
  'use strict';
  var TEXT = 'Noor al-Quran: a free Quran app with Urdu and English translation, tafsir, hadith and a Namaz guide.';
  function baseUrl() { return /^https?:/.test(location.protocol) ? location.origin + '/' : location.href; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function render(el, opt) {
    opt = opt || {}; var url = opt.url || baseUrl(), qr = '';
    try { qr = root.QR ? root.QR.svg(url, { margin: 0 }) : ''; } catch (e) { qr = ''; }
    el.innerHTML = '<div class="shw">' +
      '<section class="shhero"><img class="shlogo" src="icon-192.png" alt="" width="64" height="64"><div><h2 class="shname">Noor al-Quran</h2><p class="shtag">Read, listen and reflect.</p></div></section>' +
      '<section class="shqr">' + (qr ? '<div class="shqrbox">' + qr + '</div><div><h3>Scan to open</h3><p>Point a phone camera at this code to open the app.</p></div>' : '<div><h3>Share the link</h3><p>Copy the link below and send it to anyone.</p></div>') + '</section>' +
      '<section class="shlink"><label for="shurl">App link</label><div class="shrow"><input id="shurl" type="text" readonly value="' + esc(url) + '"><button class="shbtn" type="button" data-sh-copy>Copy</button></div><p class="shstat" role="status"></p></section>' +
      '<button class="shbtn shprim" type="button" data-sh-native hidden>Share with other apps</button>' +
      '<h3 class="shh">Send it with</h3><div class="shg" data-sh-links></div>' +
      '<section class="shmsgw"><label for="shmsg">Your message</label><textarea id="shmsg" rows="3">' + esc(TEXT) + '</textarea></section>' +
      '<p class="shfoot">Free to use, with no accounts, ads or tracking.</p></div>';
    var ta = el.querySelector('#shmsg'), box = el.querySelector('[data-sh-links]'), stat = el.querySelector('.shstat');
    function links() {
      var m = ta.value || TEXT, eu = encodeURIComponent(url), em = encodeURIComponent(m), both = encodeURIComponent(m + ' ' + url);
      var L = [['WhatsApp', 'W', '#1FA855', 'https://wa.me/?text=' + both, 1], ['Telegram', 'T', '#229ED9', 'https://t.me/share/url?url=' + eu + '&text=' + em, 1],
        ['Facebook', 'f', '#1877F2', 'https://www.facebook.com/sharer/sharer.php?u=' + eu, 1], ['X', 'X', '#111111', 'https://twitter.com/intent/tweet?text=' + em + '&url=' + eu, 1],
        ['Email', '@', '#6B4B2A', 'mailto:?subject=' + encodeURIComponent('Noor al-Quran') + '&body=' + encodeURIComponent(m + '\n\n' + url), 0], ['SMS', 'SMS', '#2F7D5B', 'sms:?&body=' + both, 0]];
      box.innerHTML = L.map(function (x) { return '<a class="shl" style="--c:' + x[2] + '" href="' + esc(x[3]) + '"' + (x[4] ? ' target="_blank" rel="noopener"' : '') + '><i>' + x[1] + '</i><span>' + x[0] + '</span></a>'; }).join('');
    }
    links(); ta.addEventListener('input', links);
    el.querySelector('[data-sh-copy]').addEventListener('click', function () {
      var inp = el.querySelector('#shurl');
      (navigator.clipboard ? navigator.clipboard.writeText(url) : Promise.reject()).then(function () { stat.textContent = 'Link copied'; }).catch(function () { inp.select(); stat.textContent = 'Select the link and copy it.'; });
    });
    var nb = el.querySelector('[data-sh-native]');
    if (navigator.share) { nb.hidden = false; nb.addEventListener('click', function () { navigator.share({ title: 'Noor al-Quran', text: ta.value || TEXT, url: url }).catch(function () {}); }); }
  }
  root.NoorShare = { render: render, url: baseUrl };
})(window);
