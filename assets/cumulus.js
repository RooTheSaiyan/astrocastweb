/* The Astrocast — easter egg: click the hero waveform and Captain Cumulus flies a lap of the page. */
(function () {
  "use strict";
  var SRC = "images/captain-cumulus.webp";
  var FLIGHT = 5.5;      // seconds
  var SAYS = 2.6;        // seconds the speech bubble stays up
  var wave = document.getElementById("heroWave");
  var logo = document.querySelector(".logo-text");
  if (!wave || !logo) return;

  var img = new Image();
  var flying = false;
  function preload() { if (!img.src) { img.alt = ""; img.className = "cumulus-hero"; img.src = SRC; } }
  wave.addEventListener("pointerenter", preload);
  wave.addEventListener("focus", preload);

  function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }

  // Smooth curve through the waypoints (Catmull-Rom); u runs 0..1
  function along(p, u) {
    var n = p.length - 1, f = Math.min(u, 0.99999) * n, i = Math.floor(f), t = f - i;
    var a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(n, i + 2)];
    function q(k) {
      return 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t +
        (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t * t * t);
    }
    return [q(0), q(1)];
  }

  function launch() {
    if (flying) return;
    flying = true;
    preload();
    wave.classList.add("launch");
    setTimeout(function () { wave.classList.remove("launch"); }, 600);
    if (img.complete && img.naturalWidth) fly();
    else {
      img.onload = fly;
      img.onerror = function () { flying = false; img.onload = null; img.removeAttribute("src"); };
    }
  }

  function fly() {
    img.onload = null;
    var W = document.documentElement.clientWidth, H = window.innerHeight;
    var calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    // Orbitron capitals are 0.72em tall. At 0.67em he fits inside the "A" even when tilted.
    var h = parseFloat(getComputedStyle(logo).fontSize) * 0.67;
    var w = h * img.naturalWidth / img.naturalHeight;

    var sky = document.createElement("div");
    sky.className = "cumulus-sky";
    sky.setAttribute("aria-hidden", "true");
    var canvas = document.createElement("canvas");
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = W * dpr; canvas.height = H * dpr;
    var ctx = canvas.getContext("2d");
    ctx.scale(dpr, dpr);
    img.style.height = h + "px";
    var says = document.createElement("div");
    says.className = "cumulus-says";
    says.textContent = "Cumulus awaaaay!";
    sky.appendChild(canvas); sky.appendChild(img); sky.appendChild(says);
    document.body.appendChild(sky);
    var bw = says.offsetWidth, bh = says.offsetHeight;

    var box = wave.getBoundingClientRect();
    var x0 = clamp(box.left + box.width / 2, w, W - w), y0 = clamp(box.top + box.height / 2, h, H - h);
    var path = [
      [x0, y0], [W * 0.62, H * 0.2], [W * 0.88, H * 0.42], [W * 0.6, H * 0.74],
      [W * 0.16, H * 0.66], [W * 0.14, H * 0.32], [W * 0.5, H * 0.36], [W + h * 3, H * 0.1]
    ];
    var life = calm ? 3 : FLIGHT;
    var t = 0, last = 0, lean = 0, stars = [];

    function frame(now) {
      var dt = last ? Math.min((now - last) / 1000, 0.05) : 0;
      last = now; t += dt;
      if (t >= life) { sky.remove(); flying = false; return; }

      var x = x0, y = y0, fade = 1;
      if (calm) {
        y = clamp(y0 - h, h, H - h);
        fade = Math.min(1, t / 0.4, (life - t) / 0.4);
      } else {
        var u = t / life, p = along(path, u), ahead = along(path, u + 0.01);
        x = p[0]; y = p[1];
        var vx = ahead[0] - x, vy = ahead[1] - y, speed = Math.sqrt(vx * vx + vy * vy) || 1;
        var ease = 1 - Math.exp(-dt * 9);
        // The artwork points straight up, so turn it to face along the path (shortest way round)
        var turn = Math.atan2(vy, vx) * 180 / Math.PI + 90 - lean;
        lean += (((turn % 360) + 540) % 360 - 180) * ease;
        for (var k = 0; k < 2; k++) stars.push({
          x: x - vx / speed * h * 0.6 + (Math.random() - 0.5) * h * 0.4, y: y - vy / speed * h * 0.6 + (Math.random() - 0.5) * h * 0.4,
          r: (1 + Math.random() * 2.2) * clamp(h / 51, 0.6, 1), age: 0, life: 0.5 + Math.random() * 0.7,
          c: Math.random() < 0.5 ? "#35d4ff" : "#ff3ec8"
        });
        ctx.clearRect(0, 0, W, H);
        stars = stars.filter(function (s) { return (s.age += dt) < s.life; });
        stars.forEach(function (s) {
          var left = 1 - s.age / s.life, r = s.r * (0.5 + left) * 1.8;
          ctx.globalAlpha = left;
          ctx.fillStyle = s.c;
          ctx.beginPath();
          for (var a = 0; a < 8; a++) {
            var rr = a % 2 ? r * 0.32 : r;
            ctx.lineTo(s.x + rr * Math.cos(a * Math.PI / 4), s.y + rr * Math.sin(a * Math.PI / 4));
          }
          ctx.fill();
        });
      }
      img.style.opacity = fade;
      img.style.transform = "translate(" + (x - w / 2) + "px," + (y - h / 2) + "px) rotate(" + lean + "deg)";
      var end = calm ? life : SAYS;
      says.style.opacity = clamp(Math.min(t / 0.15, (end - t) / 0.3), 0, 1) * fade;
      var by = y - h * 0.75 - bh;
      if (by < 8) by = y + h * 0.75;
      says.style.transform = "translate(" + clamp(x - bw / 2, 8, W - bw - 8) + "px," + by + "px)";
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  wave.addEventListener("click", launch);
})();
