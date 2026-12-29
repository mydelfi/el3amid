/* منصة العميد — الشل المشترك + بيانات النسخة التجريبية (بتتسجل في localStorage) */
(function () {
  var KEY = '3amid_student_v2';
  var AR = '٠١٢٣٤٥٦٧٨٩';
  var ar = function (n) { return String(n).replace(/\d/g, function (d) { return AR[d]; }); };
  var pct = function (n) { return ar(Math.round(n)) + '٪'; };

  var UNITS = { 1: 'الوحدة الأولى', 2: 'الوحدة التانية', 3: 'الوحدة التالتة', 4: 'الوحدة الرابعة' };
  var LECTURES = [
    { n: 1, u: 1, t: 'مدخل لعلم التاريخ' },
    { n: 2, u: 1, t: 'مصر الفرعونية' },
    { n: 3, u: 1, t: 'اليونان والرومان في مصر' },
    { n: 4, u: 2, t: 'الدولة الفاطمية' },
    { n: 5, u: 2, t: 'الحروب الصليبية' },
    { n: 6, u: 2, t: 'الدولة الأيوبية وصلاح الدين' },
    { n: 7, u: 2, t: 'دولة المماليك' },
    { n: 8, u: 2, t: 'مصر تحت الحكم العثماني' },
    { n: 9, u: 3, t: 'الحملة الفرنسية على مصر' },
    { n: 10, u: 3, t: 'محمد علي وبناء مصر الحديثة' },
    { n: 11, u: 3, t: 'الاحتلال البريطاني' },
    { n: 12, u: 3, t: 'ثورة ١٩١٩' },
    { n: 13, u: 4, t: 'ثورة ٢٣ يوليو' },
    { n: 14, u: 4, t: 'حرب أكتوبر ١٩٧٣' },
    { n: 15, u: 4, t: 'مصر من ١٩٧٤ لحد دلوقتي' },
    { n: 16, u: 4, t: 'مراجعة عامة على المنهج' }
  ];
  var PEERS = [
    { name: 'محمد م.', pts: 980 }, { name: 'أحمد ط.', pts: 940 }, { name: 'سارة ع.', pts: 900 },
    { name: 'ياسمين ح.', pts: 860 }, { name: 'عمر خ.', pts: 820 }, { name: 'كريم ف.', pts: 780 },
    { name: 'نورهان س.', pts: 740 }, { name: 'زياد م.', pts: 700 }, { name: 'حبيبة أ.', pts: 660 },
    { name: 'مصطفى ر.', pts: 620 }, { name: 'ملك ه.', pts: 560 },
    { name: 'يوسف س.', pts: 410 }, { name: 'جنى و.', pts: 380 }, { name: 'طه إ.', pts: 350 },
    { name: 'لينا ب.', pts: 320 }, { name: 'آدم ن.', pts: 280 }, { name: 'هنا ق.', pts: 250 },
    { name: 'سيف د.', pts: 210 }, { name: 'ريم ش.', pts: 180 }, { name: 'علي ز.', pts: 150 }
  ];
  var DEFAULT = {
    name: 'رامي وديع',
    phone: '٠١٠ ٠٠٠٠ ٠٠٠٠',
    gradeId: 'g1',
    gradeName: 'أولى ثانوي عام',
    pack: 'السنة كاملة',
    videoDone: {},
    exams: {
      1: { score: 8, date: '٥ ديسمبر' },
      2: { score: 9, date: '٩ ديسمبر' },
      3: { score: 8, date: '١٣ ديسمبر' },
      4: { score: 9, date: '١٨ ديسمبر' },
      5: { score: 8, date: '٢٢ ديسمبر' }
    },
    posts: [],
    bellRead: false
  };
  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  function load() {
    try {
      var raw = localStorage.getItem(KEY);
      if (raw) {
        var s = JSON.parse(raw), d = clone(DEFAULT);
        for (var k in s) d[k] = s[k];
        return d;
      }
    } catch (e) {}
    return clone(DEFAULT);
  }
  var state = load();
  function save() { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {} }

  function passed(n) { return !!(state.exams[n] && state.exams[n].score >= 5); }
  function current() {
    for (var i = 0; i < LECTURES.length; i++) if (!passed(LECTURES[i].n)) return LECTURES[i].n;
    return LECTURES.length;
  }
  function doneCount() { var c = 0; LECTURES.forEach(function (L) { if (passed(L.n)) c++; }); return c; }
  function examList() { return Object.keys(state.exams).map(Number).sort(function (a, b) { return a - b; }); }
  function avg() {
    var ks = examList(); if (!ks.length) return null;
    var s = ks.reduce(function (a, k) { return a + state.exams[k].score; }, 0);
    return s / ks.length / 10 * 100;
  }
  function points() { return examList().reduce(function (a, k) { return a + state.exams[k].score; }, 0) * 10; }
  function board() {
    var me = { name: state.name + ' (إنت)', pts: points(), me: true };
    var all = PEERS.map(function (p) { return { name: p.name, pts: p.pts }; }).concat([me]).sort(function (a, b) { return b.pts - a.pts; });
    return { all: all, meIdx: all.findIndex(function (x) { return x.me; }), total: 340 };
  }
  function lec(n) { for (var i = 0; i < LECTURES.length; i++) if (LECTURES[i].n === n) return LECTURES[i]; return null; }
  function statusOf(n) { if (passed(n)) return 'done'; if (n === current()) return 'now'; return 'lock'; }

  /* ===== الشل ===== */
  var NAV = [
    { key: 'home', href: 'platform.html', label: 'الرئيسية' },
    { key: 'mine', href: 'my-courses.html', label: 'كورساتي' },
    { key: 'courses', href: 'platform-courses.html', label: 'كورسات', group: true },
    { key: 'forum', href: 'forum.html', label: 'المنتدى' },
    { key: 'account', href: 'account.html', label: 'حسابي' },
    { key: 'charge', href: 'charge.html', label: 'شحن كود' },
    { key: 'support', href: 'support.html', label: 'الدعم' }
  ];

  function buildSide() {
    var side = document.getElementById('side'); if (!side) return;
    var page = document.body.dataset.page || '';
    var active = (page === 'lecture' || page === 'exam') ? 'mine' : page;
    var t = new URLSearchParams(location.search).get('t');
    var html = '<a class="brand" href="platform.html"><span class="brand-mark">العميد</span>' +
      '<span><span class="brand-name">العميد</span><span class="brand-sub">أحمد زايد — مدرس التاريخ</span></span></a>' +
      '<button type="button" class="collapse-btn" id="collapseBtn">تصغير القايمة</button>' +
      '<nav class="snav" aria-label="قايمة المنصة">';
    NAV.forEach(function (item) {
      if (item.group) {
        var open = active === 'courses';
        html += '<button type="button" class="sgroup-btn' + (open ? ' on' : '') + '" id="grpBtn" aria-expanded="' + open + '">كورسات <span class="cv">▾</span></button>' +
          '<div class="sgroup-list' + (open ? ' open' : '') + '" id="grpList">' +
          ['عام', 'أزهر', 'بكالوريا'].map(function (x) {
            return '<a href="platform-courses.html?t=' + encodeURIComponent(x) + '"' + (open && t === x ? ' class="on"' : '') + '>' + x + '</a>';
          }).join('') + '</div>';
      } else {
        html += '<a href="' + item.href + '"' + (active === item.key ? ' class="on" aria-current="page"' : '') + '>' + item.label + '</a>';
      }
    });
    html += '</nav>';
    side.innerHTML = html;

    document.getElementById('collapseBtn').addEventListener('click', function () {
      document.getElementById('app').classList.add('side-hidden');
    });
    var gb = document.getElementById('grpBtn');
    gb.addEventListener('click', function () {
      var list = document.getElementById('grpList');
      var isOpen = list.classList.toggle('open');
      gb.setAttribute('aria-expanded', isOpen);
    });
  }

  function buildTop() {
    var top = document.getElementById('top'); if (!top) return;
    var title = document.body.dataset.title || '';
    var wantSearch = document.body.dataset.search === '1';
    top.innerHTML =
      '<button type="button" class="menu-btn" id="menuBtn">☰ القايمة</button>' +
      '<h1 class="ptitle">' + title + '</h1>' +
      (wantSearch ? '<input class="psearch" id="psearch" type="search" placeholder="ابحث هنا …" aria-label="بحث">' : '') +
      '<div class="tleft">' +
        '<span class="notif-wrap"><button type="button" class="bell" id="bellBtn" aria-expanded="false">الإشعارات' + (state.bellRead ? '' : '<b>٣</b>') + '</button>' +
        '<div class="notif-pop hide" id="notifPop" role="dialog" aria-label="الإشعارات">' +
          '<div class="lrow"><span class="t">العميد ردّ على سؤالك في المنتدى</span></div>' +
          '<div class="lrow"><span class="t">امتحان المحاضرة ٦ جاهز مستنيك</span></div>' +
          '<div class="lrow"><span class="t">محاضرة جديدة نزلت</span></div>' +
        '</div></span>' +
        '<span class="wallet">رصيدك: ' + ar(0) + ' جنيه</span>' +
        '<a class="ava" href="account.html" title="حسابي" aria-label="حسابي">' + state.name.trim().charAt(0) + '</a>' +
        '<a class="logout" href="journey.html">خروج</a>' +
      '</div>';

    document.getElementById('menuBtn').addEventListener('click', function () {
      document.getElementById('app').classList.toggle('side-hidden');
    });

    var bell = document.getElementById('bellBtn'), pop = document.getElementById('notifPop');
    bell.addEventListener('click', function (e) {
      e.stopPropagation();
      var closed = pop.classList.toggle('hide');
      bell.setAttribute('aria-expanded', String(!closed));
      if (!closed && !state.bellRead) {
        state.bellRead = true; save();
        var b = bell.querySelector('b'); if (b) b.remove();
      }
    });
    document.addEventListener('click', function (e) {
      if (!pop.classList.contains('hide') && !pop.contains(e.target) && e.target !== bell) {
        pop.classList.add('hide');
        bell.setAttribute('aria-expanded', 'false');
      }
    });

    var ps = document.getElementById('psearch');
    if (ps) ps.addEventListener('input', function () {
      var q = ps.value.trim();
      document.querySelectorAll('[data-search]').forEach(function (el) {
        el.classList.toggle('hide', q !== '' && el.dataset.search.indexOf(q) === -1);
      });
    });

    if (window.innerWidth < 921) document.getElementById('app').classList.add('side-hidden');
  }

  /* قايمة المحاضرات بالوحدات — مستخدمة في الرئيسية وكورساتي */
  function renderLectures(box) {
    var html = '', lastU = 0;
    LECTURES.forEach(function (L) {
      if (L.u !== lastU) { lastU = L.u; html += '<div class="unit-label">' + UNITS[L.u] + '</div>'; }
      var st = statusOf(L.n);
      var chip = st === 'done' ? '<span class="chip done">خلصت ✓</span>'
        : st === 'now' ? '<span class="chip now">دلوقتي ◀</span>'
        : '<span class="chip lock">مقفولة</span>';
      html += '<a class="lrow" href="lecture.html?l=' + L.n + '" data-search="' + ar(L.n) + ' ' + L.t + '">' +
        '<span class="n">' + ar(L.n) + '</span><span class="t">' + L.t + '</span>' + chip + '</a>';
    });
    box.innerHTML = html;
  }

  window.P = {
    ar: ar, pct: pct, state: state, save: save, clone: clone,
    UNITS: UNITS, LECTURES: LECTURES, PEERS: PEERS, NAV: NAV,
    passed: passed, current: current, doneCount: doneCount, examList: examList,
    avg: avg, points: points, board: board, lec: lec, statusOf: statusOf,
    renderLectures: renderLectures
  };

  buildSide();
  buildTop();
})();
