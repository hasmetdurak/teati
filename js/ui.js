(function (global) {
  'use strict';

  var Core = global.TeatiCore;
  if (!Core && typeof require === 'function') Core = require('./core.js');

  function esc(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;')
      .replace(/`/g, '&#96;');
  }

  function davaLabel(tur) {
    if (tur === 'Asıl dava') return 'Asıl';
    return tur || 'Asıl';
  }

  function arefeNoteHtml(iso) {
    if (!Core.isHalfHoliday(iso)) return '';
    return '<small class="arefe-note">Arefe günü (13:00\'ten sonra tatil)</small>';
  }

  function stepCellHtml(step, label, today, options) {
    var st = step || { t: '', d: 'yok' };
    var title = esc(label);
    if (st.d === 'yok') {
      return '<td class="step-cell step-yok" title="' + title + '"><span class="muted-italic">Yok</span></td>';
    }
    if (st.d === 'tamam') {
      if (!st.t) {
        return '<td class="step-cell step-done" title="' + title + '"><span class="muted-italic">Tamamlandı</span></td>';
      }
      var due = Core.dueDate(st, options);
      return '<td class="step-cell step-done" title="' + title + '">' +
        '<b>' + Core.formatDate(st.t) + ' <span class="check" aria-hidden="true">✓</span></b>' +
        (due ? '<small>Süre sonu ' + Core.formatDate(due) + '</small>' : '') +
        arefeNoteHtml(due) +
        '</td>';
    }
    // bekliyor
    if (!st.t) {
      return '<td class="step-cell step-waiting" title="' + title + '"><span class="muted-italic">Bekleniyor</span></td>';
    }
    var dueWait = Core.dueDate(st, options);
    var late = Core.isStepLate(st, today, options);
    var suffix = '';
    if (late) suffix = ' – doldu';
    else if (dueWait === today) suffix = ' – son gün';
    return '<td class="step-cell step-waiting' + (late ? ' late' : '') + '" title="' + title + '">' +
      '<b>' + Core.formatDate(st.t) + '</b>' +
      (dueWait ? '<small>Süre sonu ' + Core.formatDate(dueWait) + suffix + '</small>' : '') +
      arefeNoteHtml(dueWait) +
      '</td>';
  }

  function oiCellHtml(c, info, rowCount) {
    var html = '';
    if (c.onInc) {
      html += '<div class="oi-date ' + info.status + '">' + Core.formatDate(c.onInc) + '</div>';
    }
    html += '<span class="pill ' + info.status + '">' + esc(info.label) + '</span>';
    if (info.status === 'devam') {
      var p = Core.pendingStepInfo(c);
      if (p) {
        html += '<small class="oi-hint">Sıradaki: ' + esc(davaLabel(p.row.tur)) + ' · ' + esc(p.stepLabel) + '</small>';
      }
    } else if (info.status === 'uyari') {
      html += '<small class="oi-hint">Ön inceleme tarihi yok</small>';
    }
    return '<td rowspan="' + rowCount + '" class="oi-cell oi-' + info.status + '">' + html + '</td>';
  }

  function renderTable(cases, todayInput, opts) {
    var today = Core.isValidISO(todayInput) ? todayInput : Core.todayISO();
    var o = opts || {};
    var selectable = !!o.selectable;
    var selected = o.selected && typeof o.selected === 'object' ? o.selected : {};
    var isChosen = function (c) { return Core.hasOwn(selected, c.id) && !!selected[c.id]; };
    var list = (cases || []).filter(function (c) { return c && typeof c === 'object'; });
    if (!list.length) {
      return '<div class="empty"><b>Bu görünümde dosya yok.</b><small>Aramayı temizleyebilir veya yeni dosya ekleyebilirsiniz.</small></div>';
    }
    var selectedVisible = selectable ? list.filter(isChosen).length : 0;
    var head = '<div class="tw"><table class="cases-table">' +
      '<thead><tr>' +
      (selectable ? '<th class="col-select"><label class="select-hit" title="Görünen tüm dosyaları seç"><input type="checkbox" id="selectAllRows" aria-label="Görünen tüm dosyaları seç"' + (selectedVisible === list.length ? ' checked' : '') + '></label></th>' : '') +
      '<th class="col-no">Esas no</th>' +
      '<th class="col-dava">Dava</th>' +
      '<th>Cevap dilekçesi<small>tebliğ tarihi</small></th>' +
      '<th>Cevaba cevap<small>tebliğ tarihi</small></th>' +
      '<th>İkinci cevap<small>tebliğ tarihi</small></th>' +
      '<th class="col-oi">Ön inceleme</th>' +
      '</tr></thead>';
    var body = list.map(function (c) {
      var info = Core.statusInfo(c, today);
      var legal = Core.legalOptions(c);
      var rows = (c.rows && c.rows.length ? c.rows : [Core.blankRow('Asıl dava')]).filter(function (r) {
        return r && typeof r === 'object';
      });
      if (!rows.length) rows = [Core.blankRow('Asıl dava')];
      var karsi = Core.partyRoles(c).hasKarsi;
      var isSelected = selectable && isChosen(c);
      var rowsHtml = rows.map(function (r, i) {
        var davaHtml = '';
        if (i === 0) {
          davaHtml = '<span class="dava-type">' + esc(davaLabel(r.tur)) + '</span>';
          if (karsi) davaHtml += '<small class="row-parties">Karşı dava var · davacı taraf Davacı-Karşı Davalı</small>';
        } else if (r.tur === 'Karşı dava') {
          davaHtml = '<span class="dava-type">Karşı dava</span>' +
            '<small class="row-parties">' + esc(c.davali || 'Asıl davalı') + ' – ' + esc(c.davaci || 'Asıl davacı') + '</small>';
        } else if (r.tur === 'Birleşen dava') {
          davaHtml = '<span class="dava-type">Birleşen dava' + (r.ad ? ' <b>' + esc(r.ad) + '</b>' : '') + '</span>';
          if (r.davaci || r.davali) {
            davaHtml += '<small class="row-parties">' +
              (r.davaci ? esc(r.davaci) + ' (Davacı-Davalı)' : '') +
              (r.davaci && r.davali ? ' – ' : '') +
              (r.davali ? esc(r.davali) + ' (Davalı-Davacı)' : '') +
              '</small>';
          }
        }
        var noCell = '';
        if (i === 0) {
          var caseTags = '';
          if (c.bekletici) {
            caseTags += '<span class="case-tag bekletici" title="HMK m.165 – Bekletici mesele">Bekletici: ' +
              esc(c.bekleticiMahkeme || '—') + (c.bekleticiEsas ? ' · ' + esc(c.bekleticiEsas) : '') + '</span>';
          }
          if (c.yurtdisi) {
            caseTags += '<span class="case-tag yurtdisi" title="Yurtdışı tebligat">Yurtdışı: ' +
              esc(c.yurtdisiUlke || '—') + (c.yurtdisiKonsolosluk ? ' · ' + esc(c.yurtdisiKonsolosluk) : '') + '</span>';
          }
          noCell = '<td rowspan="' + rows.length + '" class="no-cell st-' + info.status + '">' +
            '<div class="case-title">' + esc(c.yil) + '/' + esc(c.esas) + '</div>' +
            '<div class="case-parties">' + esc(c.davaci) + ' – ' + esc(c.davali) + '</div>' +
            (c.konu ? '<div class="case-konu">' + esc(c.konu) + '</div>' : '') +
            (caseTags ? '<div class="case-tags">' + caseTags + '</div>' : '') +
            '</td>';
        }
        var selectCell = '';
        if (i === 0 && selectable) {
          selectCell = '<td rowspan="' + rows.length + '" class="select-cell">' +
            '<label class="select-hit" title="Dosyayı seç">' +
              '<input type="checkbox" class="row-check" data-select-case="' + esc(c.id) + '"' + (isSelected ? ' checked' : '') + ' aria-label="' + esc(c.yil + '/' + c.esas + ' dosyasını seç') + '">' +
            '</label>' +
          '</td>';
        }
        var stepsForRow = Array.isArray(r.adimlar) ? r.adimlar : Core.blankSteps();
        var stepsHtml = Core.STEPS.map(function (_, j) {
          return stepCellHtml(stepsForRow[j], Core.STEPS[j], today, legal);
        }).join('');
        return '<tr class="case-row' + (i === 0 ? ' first' : ' sub') + ' st-' + info.status + '" data-open="' + esc(c.id) + '" tabindex="0" aria-label="' + esc(c.yil + '/' + c.esas + ' dosyasını düzenle') + '">' +
          selectCell +
          noCell +
          '<td class="dava-cell">' + davaHtml + '</td>' +
          stepsHtml +
          (i === 0 ? oiCellHtml(c, info, rows.length) : '') +
          '</tr>';
      }).join('');
      return '<tbody class="case-group' + (isSelected ? ' selected' : '') + '">' + rowsHtml + '</tbody>';
    }).join('');
    return head + body + '</table></div>';
  }

  function renderLegend() {
    var items = [
      ['uyari', 'Teati bitti'],
      ['devam', 'Teati devam'],
      ['yaklasan', 'Ön inceleme yaklaşan (14 gün)'],
      ['planlandi', 'Planlandı'],
      ['gecmis', 'Tarihi geçen'],
      ['yapildi', 'Yapıldı']
    ];
    return '<div class="lg" aria-label="Renk açıklamaları">' +
      items.map(function (it) {
        return '<span><i class="lg-dot ' + it[0] + '"></i>' + it[1] + '</span>';
      }).join('') +
      '<span class="lg-hint">Satıra tıklayarak düzenleyin; soldan seçerek silin</span></div>';
  }

  function dayBadgeClass(cases, today) {
    if (!cases.length) return '';
    var statuses = cases.map(function (c) { return Core.caseStatus(c, today); });
    if (statuses.indexOf('gecmis') > -1) return 'red';
    if (statuses.indexOf('yaklasan') > -1) return 'orange';
    if (statuses.indexOf('planlandi') > -1) return 'blue';
    if (statuses.indexOf('devam') > -1) return 'green';
    if (statuses.every(function (s) { return s === 'yapildi'; })) return 'gray';
    return 'gray';
  }

  function renderCalendar(cases, opts) {
    var o = opts || {};
    var today = Core.isValidISO(o.today) ? o.today : Core.todayISO();
    var year = Math.trunc(Number(o.year));
    var month = Math.trunc(Number(o.month));
    if (!isFinite(year) || !isFinite(month) || year < Core.LIMITS.MIN_YEAR || year > Core.LIMITS.MAX_YEAR || month < 0 || month > 11) {
      var base = Core.parseISO(today) || new Date();
      year = base.getFullYear();
      month = base.getMonth();
    }
    var selected = Core.isValidISO(o.selected) ? o.selected : '';
    var by = Object.create(null);
    (cases || []).forEach(function (c) {
      if (!c || !Core.isValidISO(c.onInc)) return;
      if (!by[c.onInc]) by[c.onInc] = [];
      by[c.onInc].push(c);
    });
    Object.keys(by).forEach(function (k) { by[k] = Core.sortCases(by[k]); });
    var firstDay = new Date(year, month, 1).getDay();
    var offset = (firstDay + 6) % 7;
    var daysInMonth = new Date(year, month + 1, 0).getDate();
    var weekLabels = ['Pt', 'Sa', 'Ça', 'Pe', 'Cu', 'Ct', 'Pz'];
    var h = '<div class="cal-grid">' + weekLabels.map(function (w) {
      return '<div class="cal-weekday">' + w + '</div>';
    }).join('');
    for (var i = 0; i < offset; i += 1) h += '<div class="cal-blank"></div>';
    for (var d = 1; d <= daysInMonth; d += 1) {
      var iso = year + '-' + Core.pad2(month + 1) + '-' + Core.pad2(d);
      var dayCases = by[iso] || [];
      var classes = 'cal-day';
      if (iso === today) classes += ' today';
      if (iso === selected) classes += ' selected';
      if (dayCases.length) classes += ' has-items';
      h += '<button type="button" class="' + classes + '" data-day="' + esc(iso) + '" aria-label="' + esc(Core.formatDate(iso)) + (dayCases.length ? ', ' + dayCases.length + ' ön inceleme' : '') + '" aria-pressed="' + (iso === selected ? 'true' : 'false') + '">' +
        '<span class="cal-daynum">' + d + '</span>' +
        (dayCases.length ? '<span class="day-badge ' + dayBadgeClass(dayCases, today) + '">' + dayCases.length + '</span>' : '') +
        '</button>';
    }
    h += '</div>';
    h += '<div class="cal-details">';
    if (selected) {
      var list = by[selected] || [];
      h += '<div class="cal-detail-head"><b>' + esc(Core.formatDateLong(selected)) + '</b><span>' + list.length + ' dosya</span></div>';
      if (!list.length) {
        h += '<div class="cal-empty">Bu gün için ön inceleme kaydı yok.</div>';
      } else {
        h += '<div class="cal-items">' + list.map(function (c) {
          var info = Core.statusInfo(c, today);
          return '<button type="button" class="cal-item" data-open="' + esc(c.id) + '">' +
            '<span class="cal-item-no">' + esc(c.yil) + '/' + esc(c.esas) + '</span>' +
            '<span class="cal-item-parties">' + esc(c.davaci) + ' – ' + esc(c.davali) + '</span>' +
            '<span class="pill ' + info.status + '">' + esc(info.label) + '</span>' +
            '</button>';
        }).join('') + '</div>';
      }
    } else {
      h += '<div class="cal-hint">Bir güne tıklayarak o günün ön incelemelerini görün. ' +
        '<span class="day-badge orange inline">1</span> yaklaşan, ' +
        '<span class="day-badge red inline">1</span> tarihi geçen, ' +
        '<span class="day-badge blue inline">1</span> planlanan, ' +
        '<span class="day-badge gray inline">1</span> yapılan dosyaları gösterir.</div>';
    }
    h += '</div>';
    return h;
  }

  function toast(message, type, duration) {
    if (typeof document === 'undefined') return;
    var host = document.getElementById('toastHost');
    if (!host) {
      host = document.createElement('div');
      host.id = 'toastHost';
      host.className = 'toast-host';
      host.setAttribute('aria-live', 'polite');
      document.body.appendChild(host);
    }
    var el = document.createElement('div');
    el.className = 'toast ' + (type === 'err' ? 'err' : (type === 'warn' ? 'warn' : 'ok'));
    el.setAttribute('role', type === 'err' ? 'alert' : 'status');
    el.textContent = message;
    host.appendChild(el);
    var ms = typeof duration === 'number' && duration > 0 ? duration : 3400;
    setTimeout(function () {
      el.classList.add('out');
      setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 260);
    }, ms);
  }

  var api = {
    esc: esc,
    davaLabel: davaLabel,
    stepCellHtml: stepCellHtml,
    renderTable: renderTable,
    renderLegend: renderLegend,
    renderCalendar: renderCalendar,
    dayBadgeClass: dayBadgeClass,
    toast: toast
  };

  global.TeatiUI = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
