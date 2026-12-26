// Eski iPhone va brauzerlar (iOS 15 - 16.3) uchun: ularda yo'q imkoniyatlarni to'ldiradi. Yangi brauzerda hech narsa qilmaydi
(function () {
  if (window.AbortSignal && !AbortSignal.timeout) AbortSignal.timeout = function (ms) { var c = new AbortController(); setTimeout(function () { c.abort(); }, ms); return c.signal; };
  var N = window.RegExp, bor = true; try { new N('(?<!a)b'); } catch (e) { bor = false; } if (bor && !window.ESKI_SINOV) return;
  // (?<!X) o'rniga "matn boshi yoki X bo'lmagan bitta belgi"; oxiridagi (?<!X) olib tashlanadi; (?<=X) hech qachon mos kelmaydi
  function almash(s) {
    var o = '', i = 0; while (i < s.length) {
      if (s[i] === '\\') { o += s.substr(i, 2); i += 2; continue; } if (s.substr(i, 3) !== '(?<' || !/[!=]/.test(s[i + 3] || '')) { o += s[i++]; continue; }
      var j = i + 4, c = 1, k = false; for (; c && j < s.length; j++) { if (s[j] === '\\') j++; else if (k) k = s[j] !== ']'; else if (s[j] === '[') k = true; else if (s[j] === '(') c++; else if (s[j] === ')') c--; }
      var x = s.slice(i + 4, j - 1); o += s[i + 3] === '=' ? '(?!)' : j >= s.length ? '' : '(?:^|(?!' + x + ')[^])'; i = j;
    } return o;
  }
  function R(p, f) { if (p instanceof N) return new N(p, f === undefined ? p.flags : f); return new N(almash(String(p)), f); }
  R.prototype = N.prototype; Object.getOwnPropertyNames(N).forEach(function (k) { if (!(k in R)) try { R[k] = N[k]; } catch (e) {} }); window.RegExp = R;
})();
