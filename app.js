function start() {
  var I = window.I18N;
  var dbError = !Array.isArray(window.PROJECTS);
  var data = dbError ? [] : window.PROJECTS;
  var $ = function (s) { return document.querySelector(s); };
  var list = $('#list'), q = $('#q'), count = $('#count'), empty = $('#empty');
  var view = $('#view'), doc = $('#doc'), returnFocus = null;

  function parseRepo(url) {
    var m = (url || '').match(/github\.com\/([^\/]+)\/([^\/#?]+)/);
    return m ? { o: m[1], r: m[2].replace(/\.git$/, '') } : null;
  }

  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text) e.textContent = text;
    return e;
  }

  function link(text, href, cls) {
    var a = el('a', 'btn ' + (cls || ''), text);
    a.href = href; a.target = '_blank'; a.rel = 'noopener';
    return a;
  }

  function card(p) {
    var c = el('article', 'card');
    var t = el('div', 'thumb');
    var ph = function () {
      t.textContent = '';
      t.appendChild(el('span', 'ph', (I.loc(p.name) || '?').charAt(0).toUpperCase()));
    };
    if (p.icon) {
      var img = el('img');
      img.src = p.icon; img.alt = ''; img.loading = 'lazy';
      img.onerror = ph;
      t.appendChild(img);
    } else ph();
    c.appendChild(t);

    var b = el('div', 'body');
    b.appendChild(el('h3', '', I.loc(p.name)));
    b.appendChild(el('p', '', I.loc(p.description)));
    var a = el('div', 'actions');
    var repo = parseRepo(p.github);

    if (p.site) a.appendChild(link(I.t('site'), p.site, 'main'));
    else if (repo) {
      var rb = el('button', 'btn main', 'README');
      rb.type = 'button';
      rb.onclick = function () { openReadme(p, repo); };
      a.appendChild(rb);
    }
    if (p.github) a.appendChild(link('GitHub', p.github));
    if (repo) a.appendChild(link(I.t('releases'), 'https://github.com/' + repo.o + '/' + repo.r + '/releases'));
    b.appendChild(a);
    c.appendChild(b);
    return c;
  }

  var text = data.map(function (p) {
    return (I.all(p.name) + ' ' + I.all(p.description) + ' ' + (p.tags || []).join(' ')).toLowerCase();
  });

  function render() {
    var s = q.value.trim().toLowerCase(), n = 0;
    list.textContent = '';
    data.forEach(function (p, i) {
      if (!s || text[i].indexOf(s) !== -1) { list.appendChild(card(p)); n++; }
    });
    count.textContent = n + ' / ' + data.length;
    empty.textContent = I.t(dbError ? 'dberr' : 'empty');
    empty.hidden = n > 0;
  }

  var timer;
  q.addEventListener('input', function () { clearTimeout(timer); timer = setTimeout(render, 120); });
  document.addEventListener('keydown', function (e) {
    if (!view.hidden) {
      if (e.key === 'Escape') { e.preventDefault(); closeView(); return; }
      if (e.key === 'Tab') {
        var focusable = view.querySelectorAll('a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])');
        if (!focusable.length) { e.preventDefault(); return; }
        var first = focusable[0], last = focusable[focusable.length - 1];
        if (!view.contains(document.activeElement)) { e.preventDefault(); first.focus(); }
        else if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
      return;
    }
    if (e.key === '/' && document.activeElement !== q) { e.preventDefault(); q.focus(); }
  });

  /* README (Markdown + базовий HTML з README) */
  function md(s, base, repoUrl) {
    var esc = function (t) { return t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); };
    var q = function (t) { return t.replace(/"/g, '&quot;'); };
    var blocks = [];
    var keep = function (h) { blocks.push(h); return '\u0000' + (blocks.length - 1) + '\u0000'; };
    var abs = function (u) { return /^(https?:|mailto:)/i.test(u); };
    var imgUrl = function (u) { return (abs(u) ? u : base + u.replace(/^\.?\//, '')).replace(/"/g, '%22'); };
    var linkUrl = function (u) {
      if (!abs(u)) u = u.charAt(0) === '#' ? repoUrl + u : repoUrl + '/blob/HEAD/' + u.replace(/^\.?\//, '');
      return u.replace(/"/g, '%22');
    };

    /* 1. блоки коду */
    s = s.replace(/```[^\n]*\n([\s\S]*?)```/g, function (_, c) { return '\n' + keep('<pre><code>' + esc(c) + '</code></pre>') + '\n'; });

    /* 2. HTML з README: img, a, br, h1-h6 підтримуємо, решту тегів прибираємо */
    s = s.replace(/<!--[\s\S]*?-->/g, '')
      .replace(/<img\b[^>]*>/gi, function (t) {
        var src = (t.match(/\bsrc=["']([^"']+)["']/i) || [])[1];
        if (!src) return '';
        var alt = (t.match(/\balt=["']([^"']*)["']/i) || [])[1] || '';
        var h = (t.match(/\bheight=["']?(\d{1,3})/i) || [])[1];
        var w = (t.match(/\bwidth=["']?(\d{1,3})/i) || [])[1];
        var st = (h ? 'height:' + h + 'px;' : '') + (w ? 'width:' + w + 'px;' : '');
        return keep('<img src="' + esc(imgUrl(src)) + '" alt="' + q(esc(alt)) + '"' + (st ? ' style="' + st + '"' : '') + '>');
      })
      .replace(/<a\b[^>]*?\bhref=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi, function (_, h, c) { return '[' + c.replace(/\s+/g, ' ').trim() + '](' + h + ')'; })
      .replace(/<br\s*\/?>/gi, '\n')
      .replace(/<h([1-6])\b[^>]*>([\s\S]*?)<\/h\1>/gi, function (_, n, c) { return '\n' + '######'.slice(0, +n) + ' ' + c.replace(/<[^>]*>/g, '').trim() + '\n'; })
      .replace(/<\/?[a-z][^>]*>/gi, '');

    s = esc(s);

    /* 3. рядкові елементи */
    var inl = function (t) {
      return t.replace(/`([^`]+)`/g, '<code>$1</code>')
        .replace(/!\[([^\]]*)\]\(([^)\s]+)[^)]*\)/g, function (_, a, u) { return keep('<img alt="' + q(a) + '" src="' + imgUrl(u) + '">'); })
        .replace(/\[([^\]]+)\]\(([^)\s]+)[^)]*\)/g, function (_, a, u) { return '<a href="' + linkUrl(u) + '" target="_blank" rel="noopener">' + a + '</a>'; })
        .replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>')
        .replace(/\*([^*]+)\*/g, '<i>$1</i>');
    };

    /* 4. блоки: заголовки, списки, таблиці, цитати */
    var cells = function (l) { return l.trim().replace(/^\||\|$/g, '').split('|').map(function (c) { return c.trim(); }); };
    var sep = /^\s*\|?\s*:?-+:?\s*(\|\s*:?-+:?\s*)*\|?\s*$/;
    var lines = s.split('\n'), out = [], list = null, para = [];
    var flush = function () { if (para.length) { out.push('<p>' + inl(para.join(' ')) + '</p>'); para = []; } };
    var close = function () { if (list) { out.push('</' + list + '>'); list = null; } };
    var cell = function (tag) { return function (c) { return '<' + tag + '>' + inl(c) + '</' + tag + '>'; }; };

    for (var i = 0; i < lines.length; i++) {
      var l = lines[i], m;
      if ((m = l.match(/^\u0000(\d+)\u0000$/)) && /^<pre>/.test(blocks[m[1]])) { flush(); close(); out.push(blocks[m[1]]); }
      else if (l.indexOf('|') !== -1 && i + 1 < lines.length && lines[i + 1].indexOf('|') !== -1 && sep.test(lines[i + 1])) {
        flush(); close();
        var t = '<div class="tw"><table><thead><tr>' + cells(l).map(cell('th')).join('') + '</tr></thead><tbody>';
        i += 2;
        while (i < lines.length && lines[i].trim() && lines[i].indexOf('|') !== -1) { t += '<tr>' + cells(lines[i]).map(cell('td')).join('') + '</tr>'; i++; }
        i--;
        out.push(t + '</tbody></table></div>');
      }
      else if ((m = l.match(/^(#{1,6})\s+(.*)/))) { flush(); close(); out.push('<h' + m[1].length + '>' + inl(m[2]) + '</h' + m[1].length + '>'); }
      else if (/^&gt;/.test(l)) {
        flush(); close();
        var bq = [];
        while (i < lines.length && /^&gt;/.test(lines[i])) { bq.push(lines[i].replace(/^&gt;\s?/, '')); i++; }
        i--;
        var head = '', a = (bq[0] || '').match(/^\[!(\w+)\]\s*(.*)$/);
        if (a) { head = '<b>' + a[1].charAt(0) + a[1].slice(1).toLowerCase() + '</b><br>'; bq[0] = a[2]; }
        out.push('<blockquote>' + head + inl(bq.join(' ').trim()) + '</blockquote>');
      }
      else if ((m = l.match(/^\s*([-*+]|\d+[.)])\s+(.*)/))) {
        flush();
        var tag = /\d/.test(m[1]) ? 'ol' : 'ul';
        if (list !== tag) { close(); out.push('<' + tag + '>'); list = tag; }
        out.push('<li>' + inl(m[2]) + '</li>');
      }
      else if (/^\s*(---+|\*\*\*+|___+)\s*$/.test(l)) { flush(); close(); out.push('<hr>'); }
      else if (!l.trim()) { flush(); close(); }
      else { close(); para.push(l.trim()); }
    }
    flush(); close();
    return out.join('').replace(/\u0000(\d+)\u0000/g, function (_, n) { return blocks[n]; });
  }

  function openReadme(p, repo) {
    var base = 'https://raw.githubusercontent.com/' + repo.o + '/' + repo.r + '/HEAD/';
    returnFocus = document.activeElement;
    doc.textContent = I.t('loading');
    doc.setAttribute('aria-busy', 'true');
    view.hidden = false;
    document.body.classList.add('lock');
    $('#close').focus();
    fetch(base + 'README.md')
      .then(function (r) { if (!r.ok) throw 0; return r.text(); })
      .then(function (t) {
        doc.innerHTML = md(t, base, 'https://github.com/' + repo.o + '/' + repo.r);
        doc.setAttribute('aria-busy', 'false');
      })
      .catch(function () {
        doc.textContent = I.t('fail');
        doc.appendChild(link('GitHub', p.github));
        doc.setAttribute('aria-busy', 'false');
      });
  }

  function closeView() {
    if (view.hidden) return;
    view.hidden = true;
    document.body.classList.remove('lock');
    if (returnFocus && document.documentElement.contains(returnFocus)) returnFocus.focus();
    else q.focus();
    returnFocus = null;
  }
  $('#close').onclick = closeView;
  view.addEventListener('click', function (e) { if (e.target === view) closeView(); });

  var sel = $('#lang');
  Object.keys(I.names).forEach(function (k) {
    var o = el('option', '', I.names[k]); o.value = k; sel.appendChild(o);
  });
  I.onchange = render;
  I.init();
  sel.value = I.lang;
  sel.onchange = function () { I.set(sel.value); };
  render();
}

/* Завантаження database.js з кореня сайту (з обходом кешу), потім запуск */
(function () {
  var s = document.createElement('script');
  s.src = 'database.js?v=' + Date.now();
  s.onload = s.onerror = start;
  document.head.appendChild(s);
})();
