// @ts-nocheck
/* Entrepreneur Awards homepage motion.
   initEaHome(host, markup) fills host with the page and starts the motion; it returns cleanup(), which stops every
   loop, timer, listener and observer and removes the classes it put on <html>. Safe to call again (React StrictMode). */
export function initEaHome(host, markup) {
  var root = document.documentElement, dead = false, timers = new Set(), frames = new Set(), offs = [];
  var setTimeout = function (fn, ms) { var id = window.setTimeout(function () { timers.delete(id); if (!dead) fn(); }, ms); timers.add(id); return id; };
  var clearTimeout = function (id) { window.clearTimeout(id); timers.delete(id); };
  var requestAnimationFrame = function (fn) { var id = window.requestAnimationFrame(function (t) { frames.delete(id); if (!dead) fn(t); }); frames.add(id); return id; };
  function on(target, ev, fn, opts) { target.addEventListener(ev, fn, opts); offs.push(function () { target.removeEventListener(ev, fn, opts); }); }
  var io = null, ROOT_CLASSES = ['ea-ready', 'ea-splash-on', 'ea-cinema', 'ea-opened'];
  function cleanup() {
    dead = true;
    timers.forEach(function (id) { window.clearTimeout(id); }); timers.clear();
    frames.forEach(function (id) { window.cancelAnimationFrame(id); }); frames.clear();
    offs.forEach(function (off) { off(); }); offs = [];
    if (io) io.disconnect();
    ROOT_CLASSES.forEach(function (c) { root.classList.remove(c); });
  }

  host.innerHTML = markup;
  var reduceNow = false;
  try { reduceNow = window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (err) {}
  if (!reduceNow) {
    root.classList.add('ea-ready', 'ea-splash-on');
    if (window.innerWidth >= 960 && window.innerHeight >= 600) root.classList.add('ea-cinema');
  }
  try {
    run();
  } catch (err) {
    /* if anything fails, fall back to the static page with everything visible */
    console.error('ea-home motion failed', err);
    cleanup();
  }
  return cleanup;

  function run() {
    var HEADER = 64, RATIO = 616 / 1600;
    var $ = function (s) { return host.querySelector(s); };
    var $$ = function (s) { return Array.prototype.slice.call(host.querySelectorAll(s)); };
    var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
    function clamp(v, a, b) { return Math.min(b, Math.max(a, v)); }
    function lerp(a, b, t) { return a + (b - a) * t; }
    function sm(a, b, t) { var x = clamp((t - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); }
    function easeOut(t) { return 1 - Math.pow(1 - t, 3); }
    function inOut(t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
    function moving() { return root.classList.contains('ea-ready') && !reduce.matches; }
    function cinema() { return root.classList.contains('ea-cinema'); }

    /* ---------- split text ---------- */
    function splitWords(el) {
      (function walk(node) {
        Array.prototype.slice.call(node.childNodes).forEach(function (ch) {
          if (ch.nodeType === 3) {
            var frag = document.createDocumentFragment();
            ch.textContent.split(/(\s+)/).forEach(function (t) {
              if (!t) return;
              if (/^\s+$/.test(t)) { frag.appendChild(document.createTextNode(' ')); return; }
              var w = document.createElement('span'); w.className = 'ea-w';
              var i = document.createElement('span'); i.className = 'ea-wi'; i.textContent = t;
              w.appendChild(i); frag.appendChild(w);
            });
            node.replaceChild(frag, ch);
          } else if (ch.nodeType === 1 && ch.tagName !== 'BR') { walk(ch); }
        });
      })(el);
      el.classList.add('ea-split');
    }
    function splitLetters(el) {
      var text = el.textContent; el.textContent = ''; var n = 0;
      text.split(/(\s+)/).forEach(function (word) {
        if (!word) return;
        if (/^\s+$/.test(word)) { el.appendChild(document.createTextNode(' ')); return; }
        var lw = document.createElement('span'); lw.className = 'ea-lw';
        word.split('').forEach(function (c) { var li = document.createElement('span'); li.className = 'ea-li'; li.textContent = c; li.style.setProperty('--li', n++); lw.appendChild(li); });
        el.appendChild(lw);
      });
      el.classList.add('ea-letters');
    }
    var heads = $$('.ea-split-me'); heads.forEach(splitWords);
    $$('.ea-letters-me').forEach(splitLetters);
    function measure() {
      heads.forEach(function (el) {
        var line = -1, last = null;
        Array.prototype.forEach.call(el.querySelectorAll('.ea-w'), function (w) {
          var t = w.getBoundingClientRect().top;
          if (last === null || Math.abs(t - last) > 6) { line++; last = t; }
          w.firstChild.style.setProperty('--dl', line);
        });
        var holder = el.closest('.ea-head') || el;
        holder.style.setProperty('--lines', line + 1);
      });
    }

    /* ---------- reveals ---------- */
    var groups = $$('[data-rv]');
    groups.forEach(function (g) { Array.prototype.forEach.call(g.children, function (k, i) { k.classList.add('ea-ri'); k.style.setProperty('--i', i); }); });
    $$('.ea-strip li').forEach(function (li, i) { li.style.setProperty('--i', i); });
    var stats = $$('.ea-stat-num').map(function (el) { var t = el.textContent.trim(); return { el: el, prefix: t.charAt(0) === '+' ? '+' : '', suffix: t.slice(-1) === '+' ? '+' : '', n: parseInt(t.replace(/\D/g, ''), 10) }; });
    var statsGroup = $('#stats'), countRun = 0;
    function setFinal() { countRun++; stats.forEach(function (s) { s.el.textContent = s.prefix + s.n + s.suffix; }); }
    function setZero() { countRun++; stats.forEach(function (s) { s.el.textContent = s.prefix + '0' + s.suffix; }); }
    function runCount() {
      var run = ++countRun, t0 = performance.now();
      (function tick(now) {
        if (run !== countRun) return;
        var done = true;
        stats.forEach(function (s, i) { var t = clamp((now - t0 - i * 120) / 1300, 0, 1); if (t < 1) done = false; s.el.textContent = s.prefix + Math.round(s.n * easeOut(t)) + s.suffix; });
        if (!done) requestAnimationFrame(tick);
      })(t0);
    }
    if (moving()) setZero();
    var statement = $('#statement');
    io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        if (e.target === statement) { if (!cinema()) statement.classList.add('ea-on'); return; }
        if (e.target.classList.contains('ea-in')) return;
        e.target.classList.add('ea-in');
        if (e.target === statsGroup) { if (moving()) runCount(); else setFinal(); }
      });
    }, { rootMargin: '0px 0px -14% 0px', threshold: 0 });
    groups.concat($$('.ea-head, .ea-head-solo, .ea-kit-giant, .ea-foot-mark'), [statement]).forEach(function (el) { io.observe(el); });

    /* ---------- FAQ: smooth open and close ---------- */
    $$('.ea-qa').forEach(function (d) {
      var s = d.querySelector('summary'), a = d.querySelector('.ea-ans');
      s.addEventListener('click', function (e) {
        if (reduce.matches) return;
        e.preventDefault();
        if (d.open) {
          a.style.height = a.scrollHeight + 'px';
          requestAnimationFrame(function () { a.style.height = '0px'; });
          setTimeout(function () { d.open = false; a.style.height = ''; }, 450);
        } else {
          d.open = true; a.style.height = '0px';
          requestAnimationFrame(function () { a.style.height = a.scrollHeight + 'px'; });
          setTimeout(function () { a.style.height = ''; }, 460);
        }
      });
    });

    /* ---------- ribbons ---------- */
    var dropSvg = '<svg viewBox="0 0 100 130"><use href="#drop-flat"/></svg>';
    function fill(el, phrases) { if (!el) return; var s = ''; for (var k = 0; k < 6; k++) phrases.forEach(function (p) { s += '<span>' + p + dropSvg + '</span>'; }); el.innerHTML = s; }
    fill($('#rib1'), ['Independent decision', 'Reply within five business days', 'Assessed on what you built']);
    fill($('#rib2'), ['Payment does not buy a win', 'No membership', 'Awarded to the founder']);
    var rib = [{ el: $('#rib1'), x: 0, dir: -1 }, { el: $('#rib2'), x: -1, dir: 1 }];

    /* ---------- hero category switcher ---------- */
    var CATS = [
      { word: 'Growth.', title: 'Business Growth', line: 'Your business is measurably larger than a year ago, with at least two years of trading.' },
      { word: 'Innovation.', title: 'Innovation', line: 'Something you introduced works better than the alternative, and it’s already in use.' },
      { word: 'Turnaround.', title: 'Business Turnaround', line: 'You brought a struggling business back to stronger performance.' },
      { word: 'Workplace.', title: 'Workplace', line: 'A better place to work, with proof that people stay. For teams of five or more.' },
      { word: 'Impact.', title: 'Social or Environmental Impact', line: 'A measurable benefit for people, a community or the environment.' },
      { word: 'New business.', title: 'New Business', line: 'You started trading within the last three years and have paying customers.' }
    ];
    /* droplets stay in the gaps beside the trophy: clear of the giant word, the copy and the category card */
    var LAYOUTS = [
      [[0, 0.1], [0, 0.35], [0, 0.0]],
      [[-6, -0.05], [0, 0.7], [4, 0.12]],
      [[4, 0.18], [0, 0.15], [-2, -0.08]],
      [[-4, 0.02], [0, 0.55], [4, 0.2]],
      [[6, 0.14], [0, 0.85], [-4, 0.06]],
      [[0, -0.04], [0, 0.25], [2, 0.16]]
    ];
    var giant = $('#giant'), giantWrap = $('#giantWrap'), ccNum = $('#ccNum'), ccTitle = $('#ccTitle'), ccLine = $('#ccLine'), ccBody = $('#ccBody'), ccBar = $('#ccBar'), glint = $('#glint'), catCard = $('#catCard');
    var cat = 0, slideMs = 5200, timer = null, paused = false, pulse = 0;
    function fitGiant() {
      var avail = Math.min(window.innerWidth - 48, 1180 - 48);
      var cap = cinema() ? Z.capFs : 200 / 0.8;
      giant.style.fontSize = '100px';
      var w = giant.scrollWidth || 1;
      var fs = Math.min(100 * avail / w, cap);
      giant.style.fontSize = fs.toFixed(1) + 'px';
    }
    /* the giant word sits on a fixed baseline and ends above the headline and the card; the award rises in front of its lower half */
    function measureHero() {
      var H = window.innerHeight;
      giantWrap.style.height = '';
      var gTop = giantWrap.offsetTop;
      var blocksTop = Math.min(heroLeft.offsetTop, heroRight.offsetTop);
      Z.capFs = Math.max(90, Math.min(H * 0.25 / 0.8, (blocksTop - 32 - gTop) / 1.04));
      Z.gTop = gTop;
      Z.giantBottom = gTop + Z.capFs * 1.04;
      giantWrap.style.height = (Z.capFs * 0.86).toFixed(1) + 'px';
      var cr = heroRight.getBoundingClientRect();
      Z.cardTop = heroRight.offsetTop; Z.cardLeft = heroRight.offsetLeft || cr.left;
    }
    function show(i, instant) {
      cat = (i + CATS.length) % CATS.length;
      var c = CATS[cat];
      var swap = function () {
        giant.textContent = c.word; fitGiant();
        ccNum.textContent = ('0' + (cat + 1)).slice(-2); ccTitle.textContent = c.title; ccLine.textContent = c.line;
      };
      floats.forEach(function (f, k) { f.tx = LAYOUTS[cat][k][0]; f.ty = LAYOUTS[cat][k][1]; });
      if (instant || !moving()) { swap(); return; }
      giant.classList.add('ea-out'); ccBody.classList.add('ea-fade');
      setTimeout(function () {
        swap();
        giant.classList.remove('ea-out'); giant.classList.add('ea-pre');
        void giant.offsetWidth;
        giant.classList.remove('ea-pre'); ccBody.classList.remove('ea-fade');
        pulse = 1;
        glint.classList.remove('ea-run'); void glint.offsetWidth; glint.classList.add('ea-run');
      }, 300);
      restartBar();
    }
    function restartBar() {
      ccBar.classList.remove('ea-run'); void ccBar.offsetWidth;
      if (!paused && moving()) { ccBar.style.setProperty('--slide', slideMs + 'ms'); ccBar.classList.add('ea-run'); }
    }
    function schedule() {
      clearTimeout(timer);
      if (paused || !moving()) return;
      timer = setTimeout(function () { show(cat + 1); schedule(); }, slideMs);
    }
    catCard.addEventListener('mouseenter', function () { paused = true; clearTimeout(timer); ccBar.classList.remove('ea-run'); });
    catCard.addEventListener('mouseleave', function () { paused = false; restartBar(); schedule(); });
    catCard.addEventListener('focusin', function () { paused = true; clearTimeout(timer); ccBar.classList.remove('ea-run'); });
    catCard.addEventListener('focusout', function () { paused = false; restartBar(); schedule(); });

    /* ---------- elements ---------- */
    var stage = $('#stage'), sticky = $('#stageSticky'), award = $('#award'), awSt = $('#awSt'), sbgB = $('#sbgB'),
        heroLeft = $('#heroLeft'), heroRight = $('#heroRight'), strip = $('#strip'), splash = $('#splash'), header = $('#siteHeader');
    var floats = [
      { el: $('#fA'), size: 78, depth: 1.25, per: 7, amp: 8, ox: 0, oy: 0.1, tx: 0, ty: 0.1 },
      { el: $('#fB'), size: 48, depth: 0.95, per: 6, amp: 6, ox: 0, oy: 0.35, tx: 0, ty: 0.35 },
      { el: $('#fC'), size: 32, depth: 0.6, per: 5, amp: 5, ox: 0, oy: 0, tx: 0, ty: 0 }
    ];
    var kit = $('#kit'), board = $('#board'), assets = $$('.ea-asset'), kitItems = $$('#kitList li');
    assets.forEach(function (a) { var f = a.getAttribute('data-from').split(',').map(Number); a._from = f; a._rot = parseFloat(a.getAttribute('data-rot')); });
    var ccards = $$('.ea-ccard'), darkGlass = $$('.ea-dark-glass'), enterTrophy = $('#enterTrophy'), etA = $('#etA');
    var track = $('#track'), steps = $$('#steps .ea-step'), pathBase = $('#pathBase'), pathDone = $('#pathDone'), traveller = $('#traveller'), pathLen = 0, stepAt = [];
    var G = { w: 300, h: 700 }, Z = { gTop: 95, giantBottom: 300, cardTop: 600, cardLeft: 1000, capFs: 220 };

    /* ---------- journey path ---------- */
    function layoutJourney() {
      var W = track.clientWidth, cine = cinema();
      var pts = [];
      if (cine) {
        var H = 1100, gapY = H / 4;
        steps.forEach(function (s, i) {
          var left = i % 2 === 0;
          s.style.left = left ? '0px' : ''; s.style.right = left ? '' : '0px';
          s.style.top = (i * gapY + 20) + 'px';
        });
        steps.forEach(function (s, i) {
          var left = i % 2 === 0, cy = i * gapY + 20 + s.offsetHeight / 2;
          pts.push({ x: left ? W / 2 - 90 : W / 2 + 90, y: cy });
        });
        var d = 'M ' + (W / 2) + ' -40';
        var prev = { x: W / 2, y: -40 };
        pts.forEach(function (p) {
          var my = (prev.y + p.y) / 2;
          d += ' C ' + prev.x + ' ' + my + ', ' + p.x + ' ' + my + ', ' + p.x + ' ' + p.y;
          prev = p;
        });
        d += ' C ' + prev.x + ' ' + (prev.y + 120) + ', ' + (W / 2) + ' ' + (H - 40) + ', ' + (W / 2) + ' ' + (H + 40);
        pathBase.setAttribute('d', d); pathDone.setAttribute('d', d);
      } else {
        steps.forEach(function (s) { s.style.left = s.style.right = s.style.top = ''; });
        var x = 12, h = track.scrollHeight;
        var d2 = 'M ' + x + ' 0 L ' + x + ' ' + h;
        pathBase.setAttribute('d', d2); pathDone.setAttribute('d', d2);
        steps.forEach(function (s) { pts.push({ x: x, y: s.offsetTop + 32 }); });
      }
      pathLen = pathBase.getTotalLength();
      pathDone.style.strokeDasharray = pathLen + ' ' + pathLen;
      stepAt = pts.map(function (p) {
        var best = 0, bd = 1e9;
        for (var L = 0; L <= pathLen; L += 8) { var q = pathBase.getPointAtLength(L), dd = (q.x - p.x) * (q.x - p.x) + (q.y - p.y) * (q.y - p.y); if (dd < bd) { bd = dd; best = L; } }
        return best;
      });
    }
    function journeyScene() {
      if (!pathLen) return;
      var r = track.getBoundingClientRect(), vh = window.innerHeight;
      if (r.bottom < -200 || r.top > vh + 200) return;
      var p = clamp((vh * 0.62 - r.top) / (r.height), 0, 1);
      if (!moving()) p = 1;
      var L = p * pathLen;
      var pt = pathBase.getPointAtLength(L);
      var tw = traveller.offsetWidth || 46;
      traveller.style.transform = 'translate3d(' + (pt.x - tw / 2).toFixed(1) + 'px,' + (pt.y - tw * 0.95).toFixed(1) + 'px,0)';
      pathDone.style.strokeDashoffset = (pathLen - L).toFixed(1);
      steps.forEach(function (s, i) { s.classList.toggle('ea-lit', L >= stepAt[i] - 4 || !moving()); });
    }

    function layout() {
      var want = moving() && window.innerWidth >= 960 && window.innerHeight >= 600;
      root.classList.toggle('ea-cinema', want);
      var H = window.innerHeight;
      G.h = Math.min(H - 150, 900); G.w = G.h * RATIO;
      sticky.style.setProperty('--gw', G.w.toFixed(1) + 'px');
      sticky.style.setProperty('--gh', G.h.toFixed(1) + 'px');
      if (want) {
        kit.style.height = ((H - HEADER) * 2.5).toFixed(0) + 'px';
        var eh = enterTrophy.offsetHeight || 560, ew = eh * RATIO;
        [etA].forEach(function (e) { e.style.width = ew + 'px'; e.style.height = eh + 'px'; e.style.marginLeft = (-ew / 2) + 'px'; });
      } else {
        kit.style.height = ''; giantWrap.style.height = '';
        [award, awSt, heroLeft, heroRight, strip, sbgB, giantWrap].forEach(function (e) { e.style.transform = ''; e.style.opacity = ''; e.style.filter = ''; e.style.visibility = ''; });
        floats.forEach(function (f) { f.el.style.transform = ''; f.el.style.opacity = ''; });
        ccards.forEach(function (c) { c.style.transform = ''; c.style.filter = ''; });
        assets.forEach(function (a) { a.style.transform = ''; a.style.opacity = ''; });
        kitItems.forEach(function (li) { li.classList.add('ea-on'); });
      }
      if (want) measureHero();
      fitGiant(); measure(); layoutJourney();
    }

    /* ---------- splash intro ---------- */
    var introStart = null, introDone = !moving(), tHit, tOpen, tGo, tEnd;
    function introFactor(now) {
      if (introDone && introStart === null) return 1;
      if (introStart === null) return 0;
      return easeOut(clamp((now - introStart) / 1100, 0, 1));
    }
    function go() { stage.classList.add('ea-go'); introStart = performance.now(); introDone = true; restartBar(); schedule(); }
    function finishSplash() { root.classList.remove('ea-splash-on', 'ea-opened'); splash.classList.remove('ea-hit'); }
    function runIntro() {
      [tHit, tOpen, tGo, tEnd].forEach(clearTimeout);
      if (!moving()) { finishSplash(); stage.classList.add('ea-go'); introDone = true; introStart = null; return; }
      introDone = false; introStart = null; stage.classList.remove('ea-go');
      root.classList.add('ea-splash-on'); root.classList.remove('ea-opened'); splash.classList.remove('ea-hit');
      tHit = setTimeout(function () { splash.classList.add('ea-hit'); root.classList.add('ea-opened'); }, 640);
      tGo = setTimeout(go, 1050);
      tEnd = setTimeout(finishSplash, 1800);
    }
    function skipIntro() {
      if (introDone) return;
      [tHit, tOpen, tGo, tEnd].forEach(clearTimeout);
      finishSplash(); go();
    }
    ['wheel', 'touchstart', 'keydown'].forEach(function (ev) { on(window, ev, skipIntro, { passive: true }); });

    /* ---------- pointer ---------- */
    var ptr = { x: 0, y: 0, tx: 0, ty: 0 };
    on(window, 'mousemove', function (e) { ptr.tx = (e.clientX / window.innerWidth - .5) * 2; ptr.ty = (e.clientY / window.innerHeight - .5) * 2; }, { passive: true });

    /* ---------- scenes ---------- */
    var statementOn = false;
    function stageScene(now) {
      var W = window.innerWidth, H = window.innerHeight;
      var r = stage.getBoundingClientRect(); if (r.bottom < 0) return;
      var total = stage.offsetHeight - H, p = total > 0 ? clamp(-r.top / total, 0, 1) : 0, t = now / 1000;
      var stripH = 88;
      var floorY = H - stripH - 14;
      var hA = clamp(floorY - (Z.gTop + Z.capFs * 0.45), 300, 760), hB = G.h;
      var xA = W / 2, yA = floorY - hA / 2, xB = Math.max(W * 0.27, G.w / 2 + 40), yB = (H + HEADER) / 2;
      var k = inOut(sm(0.02, 0.44, p));
      var h = lerp(hA, hB, k), cx = lerp(xA, xB, k), cy = lerp(yA, yB, k);
      var intro = introFactor(now);
      pulse *= 0.9;
      var rot = -6 * Math.sin(Math.PI * k) + Math.sin(t * 0.6) * 0.8;
      var bob = Math.sin(t * 2 * Math.PI / 6) * 7;
      var px = ptr.x * 14 * (1 - k * 0.5), py = ptr.y * 8;
      var s = h / G.h * (1 + pulse * 0.035);
      var tx = cx - G.w / 2 + px, ty = cy - G.h / 2 + bob + py + (1 - intro) * 140;
      var tr = 'translate3d(' + tx.toFixed(1) + 'px,' + ty.toFixed(1) + 'px,0) rotate(' + rot.toFixed(2) + 'deg) scale(' + s.toFixed(4) + ')';
      var blur = (1 - intro) * 16;
      award.style.transform = tr; award.style.opacity = intro.toFixed(3); award.style.filter = blur > .2 ? 'blur(' + blur.toFixed(1) + 'px)' : '';
      awSt.style.opacity = sm(0.15, 0.4, p).toFixed(3);
      sticky.style.setProperty('--sx', (cx + px).toFixed(0) + 'px');
      sticky.style.setProperty('--sy', (cy + py).toFixed(0) + 'px');
      sbgB.style.opacity = sm(0.06, 0.42, p).toFixed(3);
      giantWrap.style.transform = 'translate3d(' + (-ptr.x * 10).toFixed(1) + 'px,' + (-k * 120).toFixed(1) + 'px,0)';
      giantWrap.style.opacity = (stage.classList.contains('ea-go') ? 1 - sm(0.02, 0.24, p) : 0).toFixed(3);
      heroLeft.style.transform = 'translate3d(' + (-k * 120).toFixed(1) + 'px,0,0)';
      heroRight.style.transform = 'translate3d(' + (k * 120).toFixed(1) + 'px,0,0)';
      heroLeft.style.opacity = heroRight.style.opacity = (1 - sm(0.02, 0.2, p)).toFixed(3);
      heroLeft.style.visibility = heroRight.style.visibility = p > 0.25 ? 'hidden' : '';
      strip.style.transform = 'translate3d(0,' + (sm(0, 0.16, p) * 90).toFixed(1) + 'px,0)';
      strip.style.opacity = (1 - sm(0, 0.14, p)).toFixed(3);
      if (p > 0.3 && !statementOn) { statementOn = true; statement.classList.add('ea-on'); }
      if (p < 0.2 && statementOn) { statementOn = false; statement.classList.remove('ea-on'); }
      if (p > 0.12) { if (!paused) { paused = 'scroll'; clearTimeout(timer); ccBar.classList.remove('ea-run'); } }
      else if (paused === 'scroll') { paused = false; restartBar(); schedule(); }
      var tw = hA * RATIO, tL = W / 2 - tw / 2, tR = W / 2 + tw / 2, tTop = yA - hA / 2;
      var gB = Z.giantBottom, cTop = Z.cardTop, cLeft = Z.cardLeft;
      var anchors = [
        { x: tR - 6, y: yA + hA * 0.36 },                                        /* big drop, overlapping the trophy's right edge below the engraving */
        { x: Math.min((tR + cLeft) / 2, tR + 70), y: gB + 24 + Math.max(0, cTop - gB - 110) * 0 },  /* medium drop in the gap above the card */
        { x: tL + 8, y: yA - hA * 0.04 }                                         /* small drop on the trophy's left edge, just under the teal layer */
      ];
      floats.forEach(function (f, i) {
        f.ox += (f.tx - f.ox) * 0.05; f.oy += (f.ty - f.oy) * 0.05;
        var a = anchors[i], room = i === 1 ? Math.max(0, cTop - gB - 140) : hA * 0.22;
        var fx = a.x + f.ox + ptr.x * 18 * f.depth;
        var fy = a.y + (i === 1 ? f.oy * room + 40 : f.oy * room) + Math.sin(t * 2 * Math.PI / f.per + i * 1.7) * f.amp - p * f.depth * H * 1.25 + ptr.y * 16 * f.depth + (1 - intro) * 220 * f.depth;
        f.el.style.transform = 'translate3d(' + (fx - f.size / 2).toFixed(1) + 'px,' + (fy - f.size * 0.78).toFixed(1) + 'px,0) rotate(' + (Math.sin(t / f.per * 2 + i) * 8).toFixed(1) + 'deg)';
        f.el.style.opacity = (intro * (1 - sm(0.12, 0.36, p))).toFixed(3);
      });
    }
    function kitScene(now) {
      var H = window.innerHeight - HEADER, r = kit.getBoundingClientRect();
      if (r.bottom < 0 || r.top > window.innerHeight) return;
      var total = kit.offsetHeight - H, p = total > 0 ? clamp((HEADER - r.top) / total, 0, 1) : 0;
      var bw = board.offsetWidth, t = now / 1000, on = {};
      assets.forEach(function (a, i) {
        var q = easeOut(clamp((p - 0.04 - i * 0.075) / 0.3, 0, 1));
        var f = a._from, rot = f[2] * (1 - q) + a._rot;
        var settle = q >= 1 ? Math.sin(t * 0.8 + i) * 2.5 : 0;
        a.style.transform = 'translate3d(' + (f[0] * bw * (1 - q)).toFixed(1) + 'px,' + (f[1] * bw * (1 - q) + settle).toFixed(1) + 'px,0) rotate(' + rot.toFixed(2) + 'deg) scale(' + (0.86 + 0.14 * q).toFixed(3) + ')';
        a.style.opacity = Math.min(1, q * 1.6).toFixed(3);
        on[i] = q > 0.55;
      });
      kitItems.forEach(function (li) { li.classList.toggle('ea-on', !!on[li.getAttribute('data-a')]); });
    }
    function critScene() {
      ccards.forEach(function (c, i) {
        var next = ccards[i + 1];
        if (!next) { c.style.transform = ''; c.style.filter = ''; return; }
        var nt = next.getBoundingClientRect().top, stuck = HEADER + 56 + (i + 1) * 26;
        var d = clamp(1 - (nt - stuck) / (window.innerHeight * 0.55), 0, 1);
        c.style.transform = 'scale(' + (1 - 0.06 * d).toFixed(4) + ')';
        c.style.filter = d > 0.01 ? 'brightness(' + (1 - 0.05 * d).toFixed(3) + ')' : '';
      });
    }
    function sideScenes(now) {
      var vh = window.innerHeight, t = now / 1000;
      if (darkGlass.length) {
        var d = darkGlass[0].getBoundingClientRect();
        if (d.bottom > -100 && d.top < vh + 100) {
          var o2 = ((d.top + d.height / 2) - vh / 2) / vh;
          var dtr = 'translate3d(0,calc(-50% + ' + (o2 * -70 + Math.sin(t * 2 * Math.PI / 6) * 8).toFixed(1) + 'px),0) rotate(' + (o2 * 6).toFixed(2) + 'deg)';
          darkGlass.forEach(function (x) { x.style.transform = dtr; });
        }
      }
      if (cinema()) {
        var e = enterTrophy.getBoundingClientRect();
        if (e.bottom > -100 && e.top < vh + 100) {
          var q = easeOut(clamp((vh - e.top) / (vh * 0.8), 0, 1));
          var tr = 'translate3d(0,' + ((1 - q) * 180 + Math.sin(t * 2 * Math.PI / 6) * 6).toFixed(1) + 'px,0) rotate(' + ((1 - q) * -8).toFixed(2) + 'deg)';
          etA.style.transform = tr; etA.style.opacity = q.toFixed(3);
        }
      }
    }
    var wave = $('#wavePath');
    function waveScene(t) {
      var d = 'M0 22 L0 12';
      for (var x = 0; x <= 1440; x += 40) d += ' L' + x + ' ' + (11 + Math.sin(x / 120 + t * 1.4) * 4 + Math.sin(x / 47 - t * 0.9) * 1.5).toFixed(2);
      wave.setAttribute('d', d + ' L1440 22 Z');
    }
    function headerTheme() {
      var r = stage.getBoundingClientRect();
      var onBlue = r.bottom > HEADER + 2;
      header.classList.toggle('ea-on-blue', onBlue);
    }

    var lastY = window.scrollY, vel = 0, lastT = performance.now();
    function ribbons(dt) {
      var y = window.scrollY; var v = Math.abs(y - lastY) / Math.max(dt, 1) * 1000; lastY = y;
      vel += (Math.min(v, 2400) - vel) * 0.1;
      if (!moving()) return;
      rib.forEach(function (r) {
        if (!r.el) return;
        var half = r.el.scrollWidth / 2; if (!half) return;
        r.x += r.dir * (46 + vel * 0.35) * dt / 1000;
        if (r.x < -half) r.x += half;
        if (r.x > 0) r.x -= half;
        r.el.style.transform = 'translate3d(' + r.x.toFixed(1) + 'px,0,0)';
      });
    }

    function loop(now) {
      var dt = Math.min(64, now - lastT); lastT = now;
      ptr.x += (ptr.tx - ptr.x) * 0.06; ptr.y += (ptr.ty - ptr.y) * 0.06;
      if (cinema()) { stageScene(now); kitScene(now); critScene(); }
      if (moving()) { sideScenes(now); waveScene(now / 1000); }
      journeyScene();
      headerTheme();
      ribbons(dt);
      requestAnimationFrame(loop);
    }

    var rt;
    on(window, 'resize', function () { clearTimeout(rt); rt = setTimeout(layout, 120); });
    on(reduce, 'change', function () { if (reduce.matches) { root.classList.remove('ea-ready', 'ea-splash-on'); setFinal(); } layout(); });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { if (!dead) layout(); });

    show(0, true);
    layout();
    runIntro();
    requestAnimationFrame(loop);
  }
}
