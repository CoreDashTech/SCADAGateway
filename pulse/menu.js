/* CoreDash Pulse – เพิ่มเมนู Pulse ในหน้าหลัก (index.html / en.html)
   วางบรรทัดนี้ก่อน </body>:  <script src="pulse/menu.js" defer></script>
   สคริปต์จะคัดลอกการ์ด "CoreDash Watch" ในแถบเมนูบริการ และลิงก์ "HydroLink" ในเมนูหลัก
   แล้วเปลี่ยนเป็น Pulse (ถ้าหาไม่เจอจะไม่ทำอะไร ไม่กระทบหน้าเดิม) */
(function () {
  var en = /en\.html/.test(location.pathname) || document.documentElement.lang === 'en';
  var href = 'pulse/' + (en ? '?lang=en' : '');
  var SUB = en ? 'Pulse \u2022 Exercise \u2022 Sleep' : '\u0e0a\u0e35\u0e1e\u0e08\u0e23 \u2022 \u0e2d\u0e2d\u0e01\u0e01\u0e33\u0e25\u0e31\u0e07\u0e01\u0e32\u0e22 \u2022 \u0e19\u0e2d\u0e19';

  function textNodes(root) {
    var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), a = [], n;
    while ((n = w.nextNode())) if (n.nodeValue.trim() && !/SCRIPT|STYLE/.test(n.parentNode.nodeName)) a.push(n);
    return a;
  }
  function find(txt) {
    var t = textNodes(document.body);
    for (var i = 0; i < t.length; i++) if (t[i].nodeValue.trim() === txt) return t[i];
    return null;
  }
  function setText(n, s) { n.nodeValue = n.nodeValue.replace(n.nodeValue.trim(), s); }
  function link(el) {
    if (el.tagName === 'A') { el.setAttribute('href', href); el.removeAttribute('target'); return; }
    var a = el.querySelector('a');
    if (a) { a.setAttribute('href', href); a.removeAttribute('target'); }
    else { el.style.cursor = 'pointer'; el.onclick = function () { location.href = href; }; }
  }
  function clean(el) {
    el.setAttribute('data-pulse', '1');
    el.className = el.className.replace(/\b(active|current|selected|on)\b/g, '').trim();
    el.removeAttribute('aria-current');
  }
  function card() {
    var n = find('CoreDash Watch'); if (!n) return false;
    var e = n.parentNode;
    while (e && e !== document.body) {
      var p = e.parentNode, same = [].filter.call(p.children, function (c) { return c.tagName === e.tagName && c.className === e.className; });
      if (same.length >= 3 && e.textContent.length < 140) {
        var c = e.cloneNode(true), t = textNodes(c);
        clean(c); setText(t[0], 'CoreDash Pulse'); setText(t[t.length - 1], SUB); link(c);
        p.insertBefore(c, e.nextSibling); return true;
      }
      e = p;
    }
    return false;
  }
  function nav() {
    var n = find('HydroLink'); if (!n) return false;
    var a = n.parentNode.closest ? n.parentNode.closest('a') : null; if (!a) return false;
    var c = a.cloneNode(true), t = textNodes(c);
    clean(c); setText(t[0], 'Pulse'); c.setAttribute('href', href); c.removeAttribute('target');
    a.parentNode.insertBefore(c, a.nextSibling); return true;
  }
  var tries = 0, doneC = false, doneN = false;
  (function go() {
    try {
      if (!doneC) doneC = card();
      if (!doneN) doneN = nav();
    } catch (e) {}
    if ((!doneC || !doneN) && ++tries < 20) setTimeout(go, 300);
  })();
})();
