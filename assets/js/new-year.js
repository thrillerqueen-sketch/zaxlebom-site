(function () {
  'use strict';

  var CONFIG = window.ZH_NEW_YEAR;
  if (!CONFIG) return;

  var doc = document;
  var root = doc.documentElement;
  var stage = root.getAttribute('data-ny-stage') || 'soon';
  var promoCode = resolvePromoCode();
  var selectedDate = '';
  var selectedTime = '';
  var selectedDateHint = doc.querySelector('[data-ny-date-hint]');
  var inlineTimeInput = doc.querySelector('[data-ny-time-inline]');
  var callBar = doc.querySelector('[data-ny-call-bar]');
  var callToggle = doc.querySelector('[data-ny-call-toggle]');
  var callOptions = doc.querySelector('[data-ny-call-options]');
  var headerOrder = doc.querySelector('[data-ny-header-order]');
  var headerOrderToggle = doc.querySelector('[data-ny-header-order-toggle]');
  var headerOrderPanel = doc.querySelector('[data-ny-header-order-panel]');

  function reachGoal(name) {
    if (CONFIG.metrika && CONFIG.metrika.id && typeof window.ym === 'function') {
      window.ym(CONFIG.metrika.id, 'reachGoal', name);
    }
    if (CONFIG.topMailRu && CONFIG.topMailRu.id && window._tmr) {
      window._tmr.push({ id: CONFIG.topMailRu.id, type: 'reachGoal', goal: name });
    }
  }

  function make(tag, className, text) {
    var node = doc.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function setupGoalLinks() {
    doc.addEventListener('click', function (event) {
      if (event.target.closest('a[href^="tel:"]')) {
        reachGoal(CONFIG.metrika.goals.phoneClick);
      }
      if (event.target.closest('.ny-order-product, .ny-call-options a[href*="vk.com/write"]')) {
        reachGoal(CONFIG.metrika.goals.vkClick);
      }
    });
  }

  function storageGet(key) {
    try { return window.sessionStorage.getItem(key); } catch (e) { return null; }
  }

  function storageSet(key, value) {
    try { window.sessionStorage.setItem(key, value); } catch (e) {}
  }

  function resolvePromoCode() {
    var params = new URLSearchParams(window.location.search);
    var source = (params.get('utm_source') || '').trim().toLowerCase();
    if (source) storageSet('zh-ny-utm-source', source);
    else source = (storageGet('zh-ny-utm-source') || '').toLowerCase();
    return CONFIG.promo.codes[source] || CONFIG.promo.defaultCode;
  }

  function vkUrl() {
    return CONFIG.contact.vkMessages;
  }

  function formatPrice(value) {
    return String(Math.round(value)).replace(/\B(?=(\d{3})+(?!\d))/g, '\u00a0') + '\u00a0₽';
  }

  function renderImage(product) {
    var image = make('img');
    image.src = '/assets/img/' + product.image + '-640.webp?v=20261204';
    image.srcset = '/assets/img/' + product.image + '-640.webp?v=20261204 640w, /assets/img/' +
      product.image + '-960.webp?v=20261204 960w';
    image.sizes = '(max-width: 760px) 90vw, (max-width: 1080px) 45vw, 30vw';
    image.alt = product.alt;
    image.width = 640;
    image.height = 800;
    image.loading = 'lazy';
    image.decoding = 'async';
    return image;
  }

  function renderDetailImage(stem, index, product) {
    var image = make('img');
    image.src = '/assets/img/' + stem + '-320.webp?v=20261204';
    image.srcset = '/assets/img/' + stem + '-320.webp?v=20261204 320w, /assets/img/' +
      stem + '-480.webp?v=20261204 480w';
    image.sizes = '(max-width: 760px) 42vw, 14vw';
    image.alt = product.title + ' — дополнительное фото ' + (index + 1);
    image.width = 320;
    image.height = 480;
    image.loading = 'lazy';
    image.decoding = 'async';
    return image;
  }

  function renderGiftContentsImage(product) {
    var image = make('img', 'ny-gift-contents-image');
    image.src = '/assets/img/' + product.giftContentsImage + '-320.webp?v=20261204';
    image.srcset = '/assets/img/' + product.giftContentsImage + '-320.webp?v=20261204 320w, /assets/img/' +
      product.giftContentsImage + '-480.webp?v=20261204 480w';
    image.sizes = '(max-width: 760px) 80vw, 24vw';
    image.alt = product.title + ' — содержимое подарочного набора';
    image.width = 320;
    image.height = 320;
    image.loading = 'lazy';
    image.decoding = 'async';
    return image;
  }

  function makeCard(product, discountEligible) {
    var card = make('article', 'ny-card');
    card.id = 'ny-product-' + product.id;
    if (product.gift) card.classList.add('ny-card-gift');
    if (product.gift || !discountEligible) card.classList.add('ny-card-no-discount');
    var inner = make('div', 'ny-card-inner');
    var front = make('div', 'ny-card-face ny-card-front');
    var back = make('div', 'ny-card-face ny-card-back');
    var frontId = 'ny-card-front-' + product.id;
    var backId = 'ny-card-back-' + product.id;
    front.id = frontId;
    back.id = backId;
    front.setAttribute('data-ny-face', 'front');
    back.setAttribute('data-ny-face', 'back');
    front.setAttribute('aria-hidden', 'false');
    back.setAttribute('aria-hidden', 'true');
    back.setAttribute('inert', '');
    back.setAttribute('tabindex', '0');
    back.setAttribute('role', 'group');
    back.setAttribute('aria-label', 'Описание товара ' + product.title + '. Нажмите, чтобы вернуться к карточке.');

    var media = make('button', 'ny-card-media ny-card-image-flip');
    media.type = 'button';
    media.setAttribute('aria-label', 'Подробнее о товаре: ' + product.title);
    media.setAttribute('aria-controls', backId);
    media.setAttribute('aria-expanded', 'false');
    media.setAttribute('data-ny-flip', 'front');
    media.appendChild(renderImage(product));
    front.appendChild(media);

    var frontBody = make('div', 'ny-card-body');
    frontBody.appendChild(make('h3', '', product.title));
    var prices = make('div', 'ny-card-prices');
    if (!product.gift && discountEligible) {
      prices.appendChild(make('s', 'ny-card-price-old', product.price));
      prices.appendChild(make('span', 'ny-card-price ny-card-price-discounted',
        formatPrice(product.priceValue * (100 - CONFIG.promo.percent) / 100)));
    }
    prices.appendChild(make('p', 'ny-card-price ny-card-price-regular', product.price));
    frontBody.appendChild(prices);
    if (product.weight) frontBody.appendChild(make('p', 'ny-card-weight', product.weight));
    var flipFront = make('button', 'btn btn-solid btn-sm ny-flip-trigger', 'Подробнее');
    flipFront.type = 'button';
    flipFront.setAttribute('aria-controls', backId);
    flipFront.setAttribute('aria-expanded', 'false');
    flipFront.setAttribute('data-ny-flip', 'front');
    frontBody.appendChild(flipFront);
    front.appendChild(frontBody);

    var backBody = make('div', 'ny-card-body');
    backBody.appendChild(make('h3', '', product.title));
    if (product.description) {
      var description = make('div', 'ny-card-description');
      var paragraphs = Array.isArray(product.description)
        ? product.description
        : [product.description];
      for (var d = 0; d < paragraphs.length; d++) {
        description.appendChild(make('p', '', paragraphs[d]));
      }
      backBody.appendChild(description);
    }
    if (product.composition) {
      var list = make('ul', 'ny-composition');
      for (var i = 0; i < product.composition.length; i++) {
        list.appendChild(make('li', '', product.composition[i]));
      }
      backBody.appendChild(list);
    }
    if (product.detailImages && product.detailImages.length) {
      card.classList.add('has-back-gallery');
      var gallery = make('div', 'ny-detail-gallery');
      for (var g = 0; g < product.detailImages.length; g++) {
        gallery.appendChild(renderDetailImage(product.detailImages[g], g, product));
      }
      backBody.appendChild(gallery);
    }
    if (product.giftContentsImage) {
      card.classList.add('has-back-placeholder');
      backBody.appendChild(renderGiftContentsImage(product));
    } else if (product.gift) {
      card.classList.add('has-back-placeholder');
      backBody.appendChild(make('div', 'ny-gift-placeholder', 'Скоро здесь будет фото'));
    }
    var actions = make('div', 'ny-card-actions');
    var order = make('a', 'btn btn-solid btn-sm ny-order-product', 'Заказать в ВКонтакте');
    order.href = vkUrl();
    order.target = '_blank';
    order.rel = 'noopener';
    var flipBack = make('button', 'btn btn-solid btn-sm ny-flip-trigger ny-flip-back', 'Обратно');
    flipBack.type = 'button';
    flipBack.setAttribute('aria-controls', frontId);
    flipBack.setAttribute('aria-expanded', 'false');
    flipBack.setAttribute('data-ny-flip', 'back');
    actions.appendChild(order);
    actions.appendChild(flipBack);
    backBody.appendChild(actions);
    back.appendChild(backBody);
    inner.appendChild(front);
    inner.appendChild(back);
    card.appendChild(inner);
    return card;
  }

  function renderProducts() {
    for (var s = 0; s < CONFIG.sections.length; s++) {
      var section = CONFIG.sections[s];
      var target = doc.querySelector('[data-ny-products="' + section.id + '"]');
      if (!target) continue;
      for (var p = 0; p < section.products.length; p++) {
        target.appendChild(makeCard(section.products[p], section.discountEligible !== false));
      }
    }
  }

  function setupFlipCards() {
    var triggers = doc.querySelectorAll('[data-ny-flip]');
    for (var i = 0; i < triggers.length; i++) {
      triggers[i].addEventListener('click', function () {
        var card = this.closest('.ny-card');
        if (!card) return;
        var flipped = this.getAttribute('data-ny-flip') === 'front';
        card.classList.toggle('is-flipped', flipped);
        var faces = card.querySelectorAll('[data-ny-face]');
        for (var f = 0; f < faces.length; f++) {
          var isFront = faces[f].getAttribute('data-ny-face') === 'front';
          var active = isFront !== flipped;
          faces[f].setAttribute('aria-hidden', active ? 'false' : 'true');
          if (active) faces[f].removeAttribute('inert');
          else faces[f].setAttribute('inert', '');
        }
        var buttons = card.querySelectorAll('[data-ny-flip]');
        for (var b = 0; b < buttons.length; b++) {
          var opensBack = buttons[b].getAttribute('data-ny-flip') === 'front';
          buttons[b].setAttribute('aria-expanded', opensBack === flipped ? 'true' : 'false');
        }
        var nextFocus = card.querySelector('[data-ny-flip="' + (flipped ? 'back' : 'front') + '"]');
        if (nextFocus) nextFocus.focus();
      });
    }
    var backs = doc.querySelectorAll('.ny-card-back');
    for (var b = 0; b < backs.length; b++) {
      backs[b].addEventListener('click', function (event) {
        if (event.target.closest('button, a, input, select, textarea')) return;
        var flipBack = this.querySelector('[data-ny-flip="back"]');
        if (flipBack) flipBack.click();
      });
      backs[b].addEventListener('keydown', function (event) {
        if (event.target !== this || (event.key !== 'Enter' && event.key !== ' ')) return;
        event.preventDefault();
        var flipBack = this.querySelector('[data-ny-flip="back"]');
        if (flipBack) flipBack.click();
      });
    }
  }

  function moscowDateKey(now) {
    if (window.Intl && Intl.DateTimeFormat.prototype.formatToParts) {
      var partsList = new Intl.DateTimeFormat('en-CA', {
        timeZone: 'Europe/Moscow',
        year: 'numeric',
        month: '2-digit',
        day: '2-digit'
      }).formatToParts(now);
      var parts = {};
      for (var i = 0; i < partsList.length; i++) {
        parts[partsList[i].type] = partsList[i].value;
      }
      return parts.year + '-' + parts.month + '-' + parts.day;
    }
    var date = new Date(now.getTime() + 3 * 60 * 60 * 1000);
    return date.getUTCFullYear() + '-' +
      ('0' + (date.getUTCMonth() + 1)).slice(-2) + '-' +
      ('0' + date.getUTCDate()).slice(-2);
  }

  function cutoffFor(date) {
    return date === '2026-12-31' ? '17:00' : '20:00';
  }

  function isOrderDate(date, now) {
    var available = (date >= '2026-12-21' && date <= '2026-12-31') ||
      (date >= '2027-01-03' && date <= '2027-01-07');
    return available && Date.parse(date + 'T' + cutoffFor(date) + ':00+03:00') > now.getTime();
  }

  function dateLabel(date) {
    var parts = date.split('-');
    var day = Number(parts[2]);
    var month = Number(parts[1]);
    var months = ['', 'января', 'февраля', 'марта', 'апреля', 'мая', 'июня',
      'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'];
    return day + ' ' + months[month] + ' ' + parts[0] + ' года';
  }

  function renderCalendarMonth(year, month) {
    var monthNames = ['Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь',
      'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь'];
    var monthNode = make('section', 'ny-calendar-month');
    monthNode.setAttribute('aria-label', monthNames[month] + ' ' + year);
    monthNode.appendChild(make('h3', '', monthNames[month] + ' ' + year));
    var grid = make('div', 'ny-calendar-grid');
    grid.setAttribute('role', 'group');
    grid.setAttribute('aria-label', monthNames[month] + ' ' + year);
    var weekdays = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'];
    for (var w = 0; w < weekdays.length; w++) {
      var weekday = make('span', 'ny-weekday', weekdays[w]);
      weekday.setAttribute('aria-hidden', 'true');
      grid.appendChild(weekday);
    }
    var firstWeekday = (new Date(Date.UTC(year, month, 1)).getUTCDay() + 6) % 7;
    var days = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
    for (var blank = 0; blank < firstWeekday; blank++) {
      grid.appendChild(make('span', 'ny-calendar-blank'));
    }
    var now = new Date();
    var today = moscowDateKey(now);
    for (var day = 1; day <= days; day++) {
      var date = year + '-' + ('0' + (month + 1)).slice(-2) + '-' +
        ('0' + day).slice(-2);
      var button = make('button', 'ny-calendar-day', String(day));
      button.type = 'button';
      button.setAttribute('data-ny-date', date);
      button.disabled = !isOrderDate(date, now);
      if (date === '2027-01-01') {
        button.classList.add('is-closed');
        button.setAttribute('aria-label', day + ' января — выходной, предзаказ не принимается');
      } else if (date === '2027-01-02') {
        button.classList.add('is-closed');
        button.setAttribute('aria-label', '2 января — пекарни работают с 12:00, но предзаказы не принимаются');
      } else if (button.disabled) {
        button.setAttribute('aria-label', dateLabel(date) + ' — недоступно');
      } else {
        button.classList.add('is-available');
        button.setAttribute('aria-label', dateLabel(date) + ', выдача до ' + cutoffFor(date));
      }
      if (date === today) button.classList.add('is-today');
      button.setAttribute('aria-pressed', 'false');
      grid.appendChild(button);
    }
    monthNode.appendChild(grid);
    return monthNode;
  }

  function renderCalendar() {
    var target = doc.querySelector('[data-ny-calendar]');
    if (!target) return;
    target.appendChild(renderCalendarMonth(2026, 11));
    target.appendChild(renderCalendarMonth(2027, 0));
  }

  function refreshDateAvailability() {
    var now = new Date();
    var days = doc.querySelectorAll('[data-ny-date]');
    for (var i = 0; i < days.length; i++) {
      var date = days[i].getAttribute('data-ny-date');
      var isAvailable = isOrderDate(date, now);
      days[i].disabled = !isAvailable;
      days[i].classList.toggle('is-available', isAvailable);
      if (date === '2027-01-01') {
        days[i].classList.add('is-closed');
        days[i].setAttribute('aria-label', '1 января — выходной, предзаказ не принимается');
      } else if (date === '2027-01-02') {
        days[i].classList.add('is-closed');
        days[i].setAttribute('aria-label', '2 января — пекарни работают с 12:00, но предзаказы не принимаются');
      } else if (!isAvailable) {
        days[i].setAttribute('aria-label', dateLabel(date) + ' — недоступно');
      } else if (isAvailable) {
        days[i].setAttribute('aria-label', dateLabel(date) + ', выдача до ' + cutoffFor(date));
      }
    }
    if (selectedDate && !isOrderDate(selectedDate, now)) {
      selectedDate = '';
      selectedTime = '';
      syncTimeInputs();
      setSelectedDate();
    }
  }

  function timeValues(date) {
    if (!date) return [];
    var end = cutoffFor(date);
    var endMinutes = Number(end.slice(0, 2)) * 60 + Number(end.slice(3, 5));
    var values = [];
    for (var minute = 8 * 60; minute <= endMinutes; minute += 30) {
      var hours = ('0' + Math.floor(minute / 60)).slice(-2);
      var mins = ('0' + (minute % 60)).slice(-2);
      values.push(hours + ':' + mins);
    }
    return values;
  }

  function renderTimeOptions(select, date) {
    while (select.firstChild) select.removeChild(select.firstChild);
    var placeholder = make('option', '', date ? 'Выберите время' : 'Сначала выберите дату');
    placeholder.value = '';
    select.appendChild(placeholder);
    var values = timeValues(date);
    select.disabled = !values.length;
    for (var i = 0; i < values.length; i++) {
      var option = make('option', '', values[i]);
      option.value = values[i];
      select.appendChild(option);
    }
  }

  function syncTimeInputs() {
    var values = timeValues(selectedDate);
    if (selectedTime && values.indexOf(selectedTime) === -1) selectedTime = '';
    if (!inlineTimeInput) return;
    renderTimeOptions(inlineTimeInput, selectedDate);
    inlineTimeInput.value = selectedTime;
  }

  function setSelectedDate() {
    var days = doc.querySelectorAll('[data-ny-date]');
    for (var i = 0; i < days.length; i++) {
      var selected = days[i].getAttribute('data-ny-date') === selectedDate;
      days[i].classList.toggle('is-selected', selected);
      days[i].setAttribute('aria-pressed', selected ? 'true' : 'false');
    }
    syncTimeInputs();
    if (selectedDateHint) {
      selectedDateHint.textContent = selectedDate
        ? 'Крайнее время выдачи заказа ' + dateLabel(selectedDate) + ' — ' + cutoffFor(selectedDate) + '.'
        : 'Выберите доступную дату — крайнее время выдачи появится здесь.';
    }
    updatePhonePromo();
  }

  function setupOrderBuilder() {
    var calendar = doc.querySelector('[data-ny-calendar]');
    if (calendar) {
      calendar.addEventListener('click', function (event) {
        var day = event.target.closest('[data-ny-date]');
        if (!day || day.disabled) return;
        selectedDate = selectedDate === day.getAttribute('data-ny-date')
          ? ''
          : day.getAttribute('data-ny-date');
        if (selectedDate) reachGoal(CONFIG.metrika.goals.dateSelect);
        if (!selectedDate) {
          selectedTime = '';
          syncTimeInputs();
        }
        setSelectedDate();
      });
    }
    var clearDate = doc.querySelector('[data-ny-clear-date]');
    if (clearDate) clearDate.addEventListener('click', function () {
      selectedDate = '';
      selectedTime = '';
      syncTimeInputs();
      setSelectedDate();
    });
    if (inlineTimeInput) inlineTimeInput.addEventListener('change', function () {
      selectedTime = this.value;
      syncTimeInputs();
    });
  }

  function setupCalendarToggle() {
    var toggle = doc.querySelector('[data-ny-calendar-toggle]');
    var content = doc.querySelector('[data-ny-calendar-content]');
    if (!toggle || !content) return;
    toggle.addEventListener('click', function () {
      var expanded = content.hidden;
      content.hidden = !expanded;
      toggle.setAttribute('aria-expanded', expanded ? 'true' : 'false');
    });
  }

  function updateStage(nextStage) {
    stage = nextStage;
    var copyNodes = doc.querySelectorAll('[data-ny-stage-copy]');
    for (var i = 0; i < copyNodes.length; i++) {
      var text = copyNodes[i].getAttribute('data-ny-copy-' + stage);
      if (text !== null) copyNodes[i].textContent = text;
    }
    var complimentLead = doc.querySelector('[data-ny-compliment-lead]');
    var complimentConfig = CONFIG.sections[2];
    if (complimentLead) {
      complimentLead.textContent = stage === 'early'
        ? complimentConfig.leadEarly
        : stage === 'archive'
          ? complimentConfig.leadArchive
          : complimentConfig.leadRegular;
    }
    updatePhonePromo();
    refreshDateAvailability();
    updateCallBar();
    updateHeaderOrder();
  }

  function updatePhonePromo() {
    var nodes = doc.querySelectorAll('[data-ny-phone-promo]');
    for (var i = 0; i < nodes.length; i++) nodes[i].textContent = promoCode;
  }

  function updateHeaderOrder() {
    if (!headerOrder) return;
    headerOrder.hidden = stage !== 'early' && stage !== 'regular';
    if (headerOrder.hidden) {
      if (headerOrderPanel) headerOrderPanel.hidden = true;
      if (headerOrderToggle) headerOrderToggle.setAttribute('aria-expanded', 'false');
    }
  }

  function updateCallBar() {
    if (!callBar) return;
    var visibleStage = stage === 'early' || stage === 'regular';
    if (!visibleStage) callBar.classList.remove('is-forced');
    var smallScreen = window.matchMedia('(max-width: 900px)').matches;
    var forced = callBar.classList.contains('is-forced');
    var shouldShow = visibleStage && (forced ||
      (smallScreen && window.scrollY > window.innerHeight * 0.75));
    if (shouldShow && callBar.hidden) {
      callBar.hidden = false;
      window.requestAnimationFrame(function () { callBar.classList.add('is-visible'); });
    } else if (!shouldShow && !callBar.hidden) {
      callBar.classList.remove('is-visible');
      callBar.classList.remove('is-expanded');
      if (callOptions) callOptions.hidden = true;
      if (callToggle) callToggle.setAttribute('aria-expanded', 'false');
      window.setTimeout(function () {
        if (!callBar.classList.contains('is-visible')) callBar.hidden = true;
      }, 320);
    }
  }

  function expandHeaderOrder() {
    if (!headerOrderPanel || !headerOrderToggle) return false;
    if (headerOrderPanel.hidden) reachGoal(CONFIG.metrika.goals.preorderMenuOpen);
    headerOrderPanel.hidden = false;
    headerOrderToggle.setAttribute('aria-expanded', 'true');
    return true;
  }

  function setupCallBar() {
    if (!callBar) return;
    if (callToggle && callOptions) {
      callToggle.addEventListener('click', function () {
        var expanded = callOptions.hidden;
        callOptions.hidden = !expanded;
        callToggle.setAttribute('aria-expanded', expanded ? 'true' : 'false');
        callBar.classList.toggle('is-expanded', expanded);
        if (expanded) reachGoal(CONFIG.metrika.goals.preorderMenuOpen);
      });
    }
    var orderButtons = doc.querySelectorAll('[data-ny-open-order-menu]');
    for (var i = 0; i < orderButtons.length; i++) {
      orderButtons[i].addEventListener('click', function () {
        if (stage !== 'early' && stage !== 'regular') return;
        if (window.matchMedia('(min-width: 901px)').matches && expandHeaderOrder()) return;
        callBar.classList.add('is-forced');
        var wasHidden = callBar.hidden;
        callBar.hidden = false;
        var expand = function () {
          if (callOptions && callOptions.hidden) {
            reachGoal(CONFIG.metrika.goals.preorderMenuOpen);
          }
          if (callOptions) callOptions.hidden = false;
          if (callToggle) callToggle.setAttribute('aria-expanded', 'true');
          callBar.classList.add('is-expanded');
        };
        if (wasHidden) {
          window.requestAnimationFrame(function () {
            callBar.classList.add('is-visible');
            window.requestAnimationFrame(expand);
          });
        } else {
          callBar.classList.add('is-visible');
          expand();
        }
      });
    }
    window.addEventListener('scroll', updateCallBar, { passive: true });
    window.addEventListener('resize', updateCallBar, { passive: true });
  }

  function setupHeaderOrder() {
    if (!headerOrderToggle || !headerOrderPanel) return;
    headerOrderToggle.addEventListener('click', function () {
      var expanded = headerOrderPanel.hidden;
      if (expanded) expandHeaderOrder();
      else {
        headerOrderPanel.hidden = true;
        headerOrderToggle.setAttribute('aria-expanded', 'false');
      }
    });
    doc.addEventListener('click', function (event) {
      var orderTrigger = event.target.closest('[data-ny-open-order-menu]');
      if (!headerOrder.contains(event.target) && !orderTrigger) {
        headerOrderPanel.hidden = true;
        headerOrderToggle.setAttribute('aria-expanded', 'false');
      }
    });
    doc.addEventListener('keydown', function (event) {
      if (event.key === 'Escape') {
        headerOrderPanel.hidden = true;
        headerOrderToggle.setAttribute('aria-expanded', 'false');
      }
    });
  }

  function setupPhoneIcons() {
    var links = doc.querySelectorAll('.ny-call-options a[href^="tel:"]');
    for (var i = 0; i < links.length; i++) {
      var icon = doc.createElementNS('http://www.w3.org/2000/svg', 'svg');
      icon.setAttribute('viewBox', '0 0 24 24');
      icon.setAttribute('width', '18');
      icon.setAttribute('height', '18');
      icon.setAttribute('aria-hidden', 'true');
      icon.setAttribute('focusable', 'false');
      var path = doc.createElementNS('http://www.w3.org/2000/svg', 'path');
      path.setAttribute('d', 'M6.6 3.8 9 3.3l2.1 4.9-1.6 1.4a15 15 0 0 0 4.9 4.9l1.4-1.6 4.9 2.1-.5 2.4a2 2 0 0 1-2.2 1.6A16.5 16.5 0 0 1 4.9 6a2 2 0 0 1 1.7-2.2Z');
      path.setAttribute('fill', 'none');
      path.setAttribute('stroke', 'currentColor');
      path.setAttribute('stroke-width', '1.8');
      path.setAttribute('stroke-linecap', 'round');
      path.setAttribute('stroke-linejoin', 'round');
      icon.appendChild(path);
      links[i].insertBefore(icon, links[i].firstChild);
    }
  }

  renderProducts();
  renderCalendar();
  setupCalendarToggle();
  setupFlipCards();
  setupOrderBuilder();
  setupCallBar();
  setupHeaderOrder();
  setupPhoneIcons();
  setupGoalLinks();
  updateStage(stage);
  doc.addEventListener('zh:ny-stage-change', function (event) {
    updateStage(event.detail.stage);
  });
  window.setInterval(refreshDateAvailability, 60 * 1000);
})();
