(function () {
  'use strict';

  var root = document.documentElement;
  var path = window.location.pathname.replace(/\/+$/, '');
  var isLanding = path === '/new-year';
  var previewMatch = /[?&]preview=(soon|early|regular|archive)\b/.exec(window.location.search);
  var previewStage = previewMatch ? previewMatch[1] : '';
  var transitions = [
    { time: Date.parse('2026-12-07T00:00:00+03:00'), stage: 'early' },
    { time: Date.parse('2026-12-21T00:00:00+03:00'), stage: 'regular' },
    { time: Date.parse('2027-01-08T00:00:00+03:00'), stage: 'archive' }
  ];
  var timer = null;

  function resolveStage(now) {
    if (previewStage && (previewStage === 'archive' || now < transitions[2].time)) {
      return previewStage;
    }
    if (now < transitions[0].time) return 'soon';
    if (now < transitions[1].time) return 'early';
    if (now < transitions[2].time) return 'regular';
    return 'archive';
  }

  function updateRobots(stage) {
    var meta = document.querySelector('meta[data-ny-robots]');
    var needsNoindex = Boolean(previewStage) || (isLanding && stage === 'archive');
    if (needsNoindex && !meta) {
      meta = document.createElement('meta');
      meta.name = 'robots';
      meta.setAttribute('data-ny-robots', '');
      document.head.appendChild(meta);
    }
    if (meta) {
      if (needsNoindex) meta.content = 'noindex,follow';
      else meta.remove();
    }
  }

  function updateArchiveMetadata(stage) {
    if (!isLanding) return;
    var title = document.querySelector('title');
    var description = document.querySelector('meta[name="description"]');
    var socialTitle = document.querySelector('meta[property="og:title"]');
    var socialDescription = document.querySelector('meta[property="og:description"]');
    if (stage === 'archive') {
      if (title) title.textContent = 'Архив: Новогоднее настроение 2026–2027 — «за Хлебом»';
      if (description) description.content = 'Архив новогодней коллекции пекарни «за Хлебом» 2026–2027. Предзаказ и праздничные продажи завершены.';
      if (socialTitle) socialTitle.content = 'Архив: Новогоднее предложение 2026–2027 — «за Хлебом»';
      if (socialDescription) socialDescription.content = 'Предзаказ и праздничные продажи новогодней коллекции завершены.';
    }
  }

  function refreshStage() {
    if (timer) {
      window.clearTimeout(timer);
      timer = null;
    }

    var stage = resolveStage(Date.now());
    root.setAttribute('data-ny-stage', stage);
    window.ZH_NEW_YEAR_STAGE = stage;
    updateRobots(stage);
    updateArchiveMetadata(stage);
    document.dispatchEvent(new CustomEvent('zh:ny-stage-change', {
      detail: { stage: stage }
    }));

    if (previewStage) return;
    for (var i = 0; i < transitions.length; i++) {
      if (transitions[i].time > Date.now()) {
        timer = window.setTimeout(refreshStage,
          Math.min(transitions[i].time - Date.now(), 2147483000));
        break;
      }
    }
  }

  refreshStage();
  document.addEventListener('visibilitychange', function () {
    if (!document.hidden) refreshStage();
  });
})();
