/* The Astrocast — homepage behaviour: stars, latest episodes, Walk-In Radio.
   Episodes load live from the Buzzsprout feed. The list below is a fallback
   that shows instantly and keeps the page working if the feed can't load. */
(function () {
  var FEED_URL = "https://rss.buzzsprout.com/2299708.rss";
  var FALLBACK = [
    { title: "New Video on Reflect Orbital/Light Pollution", date: "2026-12-12", secs: 156, mp3: "https://www.buzzsprout.com/2299708/episodes/20264157-new-video-on-reflect-orbital-light-pollution.mp3" },
    { title: "Episode 111 - The PixInsight Drama", date: "2026-11-25", secs: 5155, mp3: "https://www.buzzsprout.com/2299708/episodes/20182327-episode-111-the-pixinsight-drama.mp3" },
    { title: "Episode 110: Mono, the hard way!", date: "2026-11-11", secs: 2949, mp3: "https://www.buzzsprout.com/2299708/episodes/20111326-episode-110-mono-the-hard-way.mp3" },
    { title: "Episode 109 - Collimation Participation", date: "2026-10-29", secs: 2350, mp3: "https://www.buzzsprout.com/2299708/episodes/20043628-episode-109-collimation-participation.mp3" },
    { title: "Episode 108 - He found a Green Star!", date: "2026-10-20", secs: 3808, mp3: "https://www.buzzsprout.com/2299708/episodes/19994671-episode-108-he-found-a-green-star.mp3" },
    { title: "Episode 107 - Let's talk Astro", date: "2026-10-13", secs: 2009, mp3: "https://www.buzzsprout.com/2299708/episodes/19955894-episode-107-let-s-talk-astro.mp3" }
  ].map(function (e) {
    return { title: e.title, enclosure: e.mp3, page: pageFor(e.mp3), date: new Date(e.date + "T12:00:00"), secs: e.secs };
  });

  var episodes = FALLBACK.slice();
  var current = null;
  var $ = function (id) { return document.getElementById(id); };

  function pageFor(mp3) {
    return mp3 ? mp3.replace(/\.mp3(\?.*)?$/, "") : "https://www.buzzsprout.com/2299708";
  }
  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function parseDur(d) {
    if (!d) return 0;
    if (d.indexOf(":") === -1) return parseInt(d, 10) || 0;
    return d.split(":").reduce(function (t, p) { return t * 60 + (parseInt(p, 10) || 0); }, 0);
  }
  function fmtDur(secs) {
    if (!secs) return "";
    var h = Math.floor(secs / 3600), m = Math.round((secs % 3600) / 60);
    if (h) return h + " hr " + m + " min";
    return Math.max(1, m) + " min";
  }
  function fmtDate(d) {
    return isNaN(d) ? "" : d.toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });
  }
  function fmtTime(s) {
    if (!isFinite(s)) return "0:00";
    var m = Math.floor(s / 60), sec = Math.floor(s % 60);
    return m + ":" + (sec < 10 ? "0" : "") + sec;
  }
  function label(ep) {
    var m = ep.title.match(/Episode\s+(\d+)/i);
    return m ? "Episode " + m[1] : "Bonus";
  }
  function cleanTitle(ep) {
    return ep.title.replace(/^Episode\s+\d+\s*[-:–]\s*/i, "");
  }

  function renderLatest() {
    var grid = $("epGrid");
    if (grid) {
      grid.innerHTML = episodes.slice(0, 6).map(function (ep) {
        var meta = [fmtDate(ep.date), fmtDur(ep.secs)].filter(Boolean).join(" · ");
        return '<a class="ep-card" href="' + esc(ep.page) + '" target="_blank" rel="noopener">' +
          '<span class="ep-num">' + esc(label(ep)) + '</span>' +
          '<span class="ep-card-title">' + esc(cleanTitle(ep)) + '</span>' +
          '<span class="ep-card-meta">' + esc(meta) + '</span></a>';
      }).join("");
    }
    var newest = episodes[0];
    if (newest && $("latestTitle")) {
      $("latestEyebrow").textContent = "Newest · " + label(newest);
      $("latestTitle").textContent = cleanTitle(newest);
      $("latestMeta").textContent = [fmtDate(newest.date), fmtDur(newest.secs)].filter(Boolean).join(" · ");
      $("latestLink").href = newest.page;
    }
  }

  function loadFeed() {
    if (!window.fetch || !window.DOMParser) return;
    fetch(FEED_URL).then(function (r) { return r.text(); }).then(function (txt) {
      var xml = new DOMParser().parseFromString(txt, "text/xml");
      var items = Array.prototype.slice.call(xml.querySelectorAll("item")).map(function (it) {
        var enc = it.querySelector("enclosure");
        var t = it.querySelector("title");
        var p = it.querySelector("pubDate");
        var d = it.getElementsByTagName("itunes:duration")[0];
        var mp3 = enc ? enc.getAttribute("url") : "";
        return { title: t ? t.textContent : "Untitled episode", enclosure: mp3, page: pageFor(mp3),
                 date: p ? new Date(p.textContent) : new Date(NaN), secs: d ? parseDur(d.textContent) : 0 };
      }).filter(function (e) { return e.enclosure; });
      if (items.length) {
        episodes = items;
        renderLatest();
        if (!current) loadEpisode(pick());
      }
    }).catch(function () { /* keep the fallback list */ });
  }

  function pick() {
    return episodes[Math.floor(Math.random() * episodes.length)];
  }
  function loadEpisode(ep) {
    if (!ep || !$("audioEl")) return;
    current = ep;
    $("audioEl").src = ep.enclosure;
    $("playerTitle").textContent = ep.title;
    $("playerEpisodeNum").textContent = label(ep);
    $("fullEpisodeLink").href = ep.page;
    $("progressFill").style.width = "0%";
    $("timeLabel").textContent = "0:00 / " + (ep.secs ? fmtTime(ep.secs) : "0:00");
  }
  function play(ep) {
    if (ep) loadEpisode(ep);
    var p = $("audioEl").play();
    if (p && p.catch) p.catch(function () {});
  }

  function buildWave(id, n) {
    var el = $(id);
    if (!el) return;
    var html = "";
    for (var i = 0; i < n; i++) {
      html += '<span style="animation-delay:' + (Math.random()).toFixed(2) + 's;--h:' + Math.round(20 + Math.random() * 80) + '%"></span>';
    }
    el.innerHTML = html;
  }
  function buildStars() {
    var c = $("stars");
    if (!c) return;
    var html = "";
    for (var i = 0; i < 140; i++) {
      var s = (Math.random() * 2 + 1).toFixed(1);
      html += '<i style="left:' + (Math.random() * 100).toFixed(2) + '%;top:' + (Math.random() * 100).toFixed(2) +
        '%;width:' + s + 'px;height:' + s + 'px;animation-duration:' + (2 + Math.random() * 4).toFixed(1) +
        's;animation-delay:' + (Math.random() * 4).toFixed(1) + 's"></i>';
    }
    c.innerHTML = html;
  }

  document.addEventListener("DOMContentLoaded", function () {
    buildStars();
    buildWave("heroWave", 34);
    buildWave("playerWave", 26);
    renderLatest();

    var audio = $("audioEl");
    if (audio) {
      loadEpisode(pick());
      $("playBtn").addEventListener("click", function () {
        if (audio.paused) play(); else audio.pause();
      });
      $("shuffleBtn").addEventListener("click", function () { play(pick()); });
      audio.addEventListener("play", function () { $("playBtn").textContent = "❚❚"; $("playBtn").setAttribute("aria-label", "Pause"); $("playerWave").classList.add("playing"); });
      audio.addEventListener("pause", function () { $("playBtn").textContent = "▶"; $("playBtn").setAttribute("aria-label", "Play"); $("playerWave").classList.remove("playing"); });
      audio.addEventListener("timeupdate", function () {
        if (audio.duration) {
          $("progressFill").style.width = (audio.currentTime / audio.duration * 100) + "%";
          $("timeLabel").textContent = fmtTime(audio.currentTime) + " / " + fmtTime(audio.duration);
        }
      });
      var newestBtn = $("playNewest");
      if (newestBtn) newestBtn.addEventListener("click", function () {
        play(episodes[0]);
        var radio = $("tune-in");
        if (radio) radio.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    }
    loadFeed();
  });
})();
