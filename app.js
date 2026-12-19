/* Shared behaviour for the script pages: copy buttons and arrow-key paging. */
(function () {
  document.querySelectorAll('.copy[data-copy]').forEach(function (box) {
    var text = box.innerText.trim();
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.textContent = 'Copy';
    btn.addEventListener('click', function () {
      if (!navigator.clipboard) { btn.textContent = 'Select it'; return; }
      navigator.clipboard.writeText(text).then(function () {
        btn.textContent = 'Copied';
        setTimeout(function () { btn.textContent = 'Copy'; }, 1600);
      }).catch(function () { btn.textContent = 'Select it'; });
    });
    box.appendChild(btn);
  });

  /* Lightbox: open any Story card or Reel at full size, over the page. */
  var lb = document.createElement('div');
  lb.className = 'lb';
  lb.setAttribute('role', 'dialog');
  lb.setAttribute('aria-modal', 'true');
  lb.innerHTML = '<button type="button" class="x" aria-label="Close">&times;</button>' +
                 '<div class="lb-stage"></div>' +
                 '<p class="lb-hint">Click anywhere, or press Esc, to close</p>';
  document.body.appendChild(lb);
  var stage = lb.querySelector('.lb-stage');

  function openLB(node) {
    stage.innerHTML = '';
    stage.appendChild(node);
    lb.classList.add('on');
    document.body.style.overflow = 'hidden';
    var v = node.tagName === 'VIDEO' ? node : null;
    if (v) { try { v.play(); } catch (err) {} }
    lb.querySelector('.x').focus();
  }

  function closeLB() {
    var v = stage.querySelector('video');
    if (v) { try { v.pause(); } catch (err) {} }
    lb.classList.remove('on');
    stage.innerHTML = '';
    document.body.style.overflow = '';
  }

  lb.addEventListener('click', function (e) {
    if (e.target === lb || e.target.classList.contains('x') ||
        e.target.classList.contains('lb-hint')) closeLB();
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && lb.classList.contains('on')) closeLB();
  });

  /* Images open on click. */
  document.querySelectorAll('.post img').forEach(function (img) {
    img.classList.add('zoomable');
    img.setAttribute('tabindex', '0');
    img.setAttribute('role', 'button');
    img.setAttribute('title', 'Click to open full size');
    function go() {
      var big = document.createElement('img');
      big.src = img.getAttribute('src');
      big.alt = img.getAttribute('alt') || '';
      openLB(big);
    }
    img.addEventListener('click', go);
    img.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); }
    });
  });

  /* Video gets its own button, so the player's own controls still work. */
  document.querySelectorAll('.post video').forEach(function (vid) {
    var col = vid.parentNode.querySelector('.dlbtn');
    var host = col ? col.parentNode : vid.parentNode;
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'expandbtn';
    btn.innerHTML = 'Play full size &#10530;';
    btn.addEventListener('click', function () {
      var big = document.createElement('video');
      big.src = vid.getAttribute('src');
      big.controls = true;
      big.playsInline = true;
      openLB(big);
    });
    if (col) { col.insertAdjacentElement('afterend', btn); } else { host.appendChild(btn); }
  });

  document.addEventListener('keydown', function (e) {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (lb.classList.contains('on')) return;
    var t = e.target.tagName;
    if (t === 'INPUT' || t === 'TEXTAREA') return;
    var links = document.querySelectorAll('.pager a');
    if (e.key === 'ArrowLeft' && links[0]) links[0].click();
    if (e.key === 'ArrowRight' && links[1]) links[1].click();
  });
})();

/* One-click downloads: every Download button saves the file shown beside it. */
(function () {
  function local(u) { return !!u && !/^([a-z][a-z0-9+.-]*:|\/\/)/i.test(u); }
  document.querySelectorAll('.ccard img').forEach(function (img) {
    var a = document.createElement('a');
    a.className = 'dlbtn';
    a.href = img.getAttribute('src');
    a.innerHTML = 'Download &darr;';
    img.insertAdjacentElement('afterend', a);
  });
  document.querySelectorAll('a.dlbtn').forEach(function (a) {
    var file = local(a.getAttribute('href')) ? a.getAttribute('href') : null;
    if (!file) {
      var box = a.closest('.post, .ccard');
      var m = box && box.querySelector('video[src], img[src]');
      if (m && local(m.getAttribute('src'))) file = m.getAttribute('src');
    }
    if (!file) return;
    a.href = file;
    a.setAttribute('download', file.split('/').pop());
    a.removeAttribute('target');
  });
})();
