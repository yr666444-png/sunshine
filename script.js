(function () {
  'use strict';

  /* ---------- Helpers ---------- */
  var $ = function (s, r) {
    return (r || document).querySelector(s);
  };

  var $$ = function (s, r) {
    return Array.prototype.slice.call((r || document).querySelectorAll(s));
  };

  var screens = $$('.screen');
  var current = 'welcome';
  var darkTimer = null;

  function playVideo(v) {
    if (!v) return;
    v.muted = true;
    var p = v.play();
    if (p && p.catch) p.catch(function () { });
  }

  function syncVideos() {
    $$('video').forEach(function (v) {
      var scr = v.closest('.screen');
      var overlay = v.closest('.overlay');
      var visible = scr && scr.classList.contains('active') &&
        (!overlay || !overlay.hidden) && !v.closest('[hidden]');
      if (visible) playVideo(v);
      else v.pause();
    });
  }

  function show(id) {
    if (!document.getElementById(id)) return;
    current = id;
    screens.forEach(function (s) {
      s.classList.toggle('active', s.id === id);
    });

    document.body.classList.toggle('is-dark', id === 'dark');
    $('#' + id).scrollTop = 0;

    if (id === 'dark') resetDark();
    if (id === 'quiz') startQuiz();
    if (id === 'cake') {
      resetCake();
      celebrate();
    }
    if (id === 'balloons') setupBalloons();
    if (id.indexOf('yes') === 0) resetNo();

    if (id === 'tata') {
      stopAt = Date.now() + 2500;
      burst(60);
      if (!raf) raf = requestAnimationFrame(tick);
    }

    syncVideos();
  }

  /* Navigation */
  $$('[data-go]').forEach(function (b) {
    b.addEventListener('click', function () {
      show(b.getAttribute('data-go'));
    });
  });

  document.addEventListener('pointerdown', syncVideos, { once: true });
  document.addEventListener('visibilitychange', function () {
    if (!document.hidden) syncVideos();
  });

  /* ---------- Floating Hearts ---------- */
  (function hearts() {
    var box = $('#bgHearts');
    var list = ['❤️', '💖', '🌸', '✨', '💗'];

    for (var i = 0; i < 16; i++) {
      var s = document.createElement('span');
      s.textContent = list[i % list.length];
      s.style.left = Math.random() * 100 + '%';
      s.style.fontSize = 14 + Math.random() * 20 + 'px';
      s.style.animationDuration = 9 + Math.random() * 10 + 's';
      s.style.animationDelay = -Math.random() * 15 + 's';
      box.appendChild(s);
    }
  })();

  /* ---------- Quiz ---------- */
  var QUESTIONS = [
    {
      q: "What's your favourite colour?",
      a: ['Blue', 'Red ❤️', 'Black', 'Pink'],
      c: 1
    },
    {
      q: 'Which treats do you love?',
      a: [
        'Only Pani Puri',
        'Only Burgers',
        'All of these + Ice Cream and Waffles 😋',
        'Only Chocolate'
      ],
      c: 2
    },
    {
      q: 'What nickname does your best friend call you?',
      a: ['Sunshine ☀️', 'Bauni 😂', 'Badmash Bachi 😈', 'Don No. 1 👑'],
      c: 0
    },
    {
      q: 'Which occasion is today?',
      a: [
        'Diwali 🪔',
        "Yash's Birthday 🎂",
        'My Birthday ❤️',
        'National Lazy Day 😂'
      ],
      c: 2
    },
    {
      q: 'Who made this website?',
      a: [
        'Your Maths Teacher 😂',
        'Your Best Friend Yash ❤️',
        'A Random Alien 👽',
        "The Neighbour's Cat 🐱"
      ],
      c: 1
    }
  ];

  var RIGHT = [
    'Correct! Sunshine knows herself! 🎉',
    'Yesss! Full marks for that one! 💖',
    'Brilliant! You are a genius! 🌟',
    'Ding ding ding! Absolutely right! 🥳',
    'Of course! Best friend energy! 😎'
  ];

  var WRONG = [
    'Hmm... are you sure? Try again! 😜',
    'Nope! Think again, Sunshine! 🤭',
    'Oops! Even drama queens slip! 😂',
    'Not quite! Give it another shot! 💪'
  ];

  var qi = 0;
  var wrongCount = 0;
  var reaction = $('#reaction');
  var rVid = $('#reactVideo');
  var rMsg = $('#reactMsg');
  var rBtn = $('#reactBtn');
  var rHandler = null;
  var meme = $('#reactMeme');

  function setMeme(t, e, b) {
    $('.mt', meme).textContent = t;
    $('.me', meme).textContent = e;
    $('.mb', meme).textContent = b;
  }

  var MEME_RIGHT = [
    ['SIMPLE QUESTION', '😎', 'SUNSHINE: EASY PEASY'],
    ['BIG BRAIN TIME', '🧠', 'BIRTHDAY QUEEN NEVER MISSES'],
    ['100% ACCURACY', '💯', 'SOMEONE CALL THE TOPPER'],
    ['ME: *EXISTS*', '👑', 'EVERYONE: SHE KNOWS ALL'],
    ['YASH IS PROUD', '🥹', 'BEST FRIEND UNLOCKED']
  ];

  var MEME_WRONG = [
    ['ME: I KNOW THIS', '🤡', 'ALSO ME: CLICKS WRONG'],
    ['BRAIN LOADING...', '⏳🤔', 'ERROR 404: ANSWER NOT FOUND'],
    ['SUNSHINE.EXE', '💥', 'HAS STOPPED WORKING'],
    ['MY BEST FRIEND:', '😂', 'BAUNI, TRY AGAIN']
  ];

  function startQuiz() {
    qi = 0;
    hideReaction();
    renderQ();
  }

  function renderQ() {
    var d = QUESTIONS[qi];
    var box = $('#qOptions');

    $('#qText').textContent = d.q;
    $('#qCount').textContent =
      'Question ' + (qi + 1) + ' of ' + QUESTIONS.length;

    $('#qBar').style.width =
      ((qi + 1) / QUESTIONS.length * 100) + '%';

    box.innerHTML = '';

    d.a.forEach(function (t, i) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'opt';
      b.textContent = t;

      b.addEventListener('click', function () {
        answer(i, b);
      });

      box.appendChild(b);
    });
  }

  function showReaction(src, msg, label, handler, mm) {
    setMeme(mm[0], mm[1], mm[2]);
    rVid.src = src;
    rVid.load();

    rMsg.textContent = msg;
    rBtn.textContent = label;

    if (rHandler) {
      rBtn.removeEventListener('click', rHandler);
    }

    rHandler = handler;
    rBtn.addEventListener('click', rHandler);

    reaction.hidden = false;
    syncVideos();
  }

  function hideReaction() {
    reaction.hidden = true;
    rVid.pause();
  }

  function answer(i, btn) {
    var d = QUESTIONS[qi];

    if (i === d.c) {
      btn.classList.add('right');
      var last = qi === QUESTIONS.length - 1;

      showReaction(
        '2.mp4',
        RIGHT[qi % RIGHT.length],
        last ? 'Continue 🎁' : 'Next Question ➡️',
        function () {
          hideReaction();
          if (last) show('yes1');
          else {
            qi++;
            renderQ();
          }
        },
        MEME_RIGHT[qi % MEME_RIGHT.length]
      );

    } else {
      btn.classList.add('wrong');

      showReaction(
        '3.mp4',
        WRONG[wrongCount++ % WRONG.length],
        'Try Again 🔄',
        function () {
          hideReaction();
          btn.classList.remove('wrong');
        },
        MEME_WRONG[(wrongCount - 1) % MEME_WRONG.length]
      );
    }
  }

  /* ---------- No Buttons ---------- */
  var NO = [
    'Nice try! The No button is broken today 😏',
    'Arre bhaag gaya! Pakad ke dikha 😂',
    'Wrong answer! Please try YES 😂',
    'Think of the cake! 🎂',
    'Almost! Thoda aur try kar 🏃‍♀️',
    'Okay okay... tu jeet gayi 🥲'
  ];

  var noBtns = $$('.no-btn');
  var noIdx = 0;
  var MAX_DODGE = 5;

  function resetNo() {
    noBtns.forEach(function (b) {
      b.dataset.d = '0';
      b.style.transform = '';
      b.textContent = 'No 🙃';
      b.classList.remove('dodging');

      $('.nomsg', b.closest('.card')).textContent = '';
    });
  }

  function dodge(b) {
    var n = +b.dataset.d || 0;
    if (n >= MAX_DODGE) return false;

    b.dataset.d = n + 1;

    var m = $('.nomsg', b.closest('.card'));
    m.textContent = NO[noIdx++ % NO.length];

    m.classList.remove('pop');
    void m.offsetWidth;
    m.classList.add('pop');

    b.classList.add('dodging');
    b.style.transition = 'none';
    b.style.transform = 'none';

    var r = b.getBoundingClientRect();
    var pad = 12;

    void b.offsetWidth;
    b.style.transition = '';

    var tx = pad - r.left +
      Math.random() * Math.max(0, innerWidth - r.width - 2 * pad);

    var ty = pad - r.top +
      Math.random() * Math.max(0, innerHeight - r.height - 2 * pad);

    b.style.transform =
      'translate(' + tx + 'px,' + ty + 'px) rotate(' +
      (Math.random() * 16 - 8) + 'deg)';

    if (n + 1 >= MAX_DODGE) {
      b.textContent = 'Okay, fine. YES 🥲';
    }

    return true;
  }

  noBtns.forEach(function (b) {
    b.dataset.d = '0';

    var go = function (e) {
      if ((+b.dataset.d) < MAX_DODGE) {
        e.preventDefault();
        dodge(b);
      }
    };

    b.addEventListener('pointerenter', function (e) {
      if (e.pointerType === 'mouse') go(e);
    });

    b.addEventListener('pointerdown', go);

    b.addEventListener('click', function (e) {
      if ((+b.dataset.d) < MAX_DODGE) {
        if (e.detail === 0) dodge(b);
        return;
      }

      var yes = $('.btn:not(.no-btn)', b.closest('.card'));
      show(yes.getAttribute('data-go'));
    });
  });

  /* ---------- Dark Room & Candles ---------- */
  function resetDark() {
    clearTimeout(darkTimer);

    $('#darkInner').style.display = '';
    $('#blackMsg').hidden = true;

    $$('#darkCandles .flame').forEach(function (f) {
      f.classList.remove('out');
    });

    $('#blowBtn').disabled = false;
  }

  $('#blowBtn').addEventListener('click', function () {
    this.disabled = true;

    $$('#darkCandles .flame').forEach(function (f) {
      f.classList.add('out');
    });

    setTimeout(function () {
      $('#darkInner').style.display = 'none';
      $('#blackMsg').hidden = false;

      playVideo($('.wait-vid'));

      darkTimer = setTimeout(function () {
        show('cake');
      }, 3000);
    }, 400);
  });

  /* ---------- Confetti ---------- */
  var cv = $('#confetti');
  var ctx = cv.getContext('2d');
  var bits = [];
  var raf = null;
  var stopAt = 0;

  function size() {
    cv.width = innerWidth;
    cv.height = innerHeight;
  }

  addEventListener('resize', size);
  size();

  var COLORS = [
    '#e11d48',
    '#7f0f26',
    '#ff8fab',
    '#ffb3c6',
    '#ffffff',
    '#f43f5e',
    '#ffd166'
  ];

  function burst(n) {
    for (var i = 0; i < n; i++) {
      bits.push({
        x: Math.random() * cv.width,
        y: -20 - Math.random() * cv.height * .4,
        w: 6 + Math.random() * 8,
        h: 8 + Math.random() * 10,
        vy: 2 + Math.random() * 3.5,
        vx: -1.5 + Math.random() * 3,
        r: Math.random() * 6,
        vr: -.2 + Math.random() * .4,
        c: COLORS[(Math.random() * COLORS.length) | 0],
        heart: Math.random() < .2
      });
    }
  }

  function tick() {
    ctx.clearRect(0, 0, cv.width, cv.height);

    if (Date.now() < stopAt && bits.length < 220) {
      burst(4);
    }

    bits = bits.filter(function (b) {
      return b.y < cv.height + 30;
    });

    bits.forEach(function (b) {
      b.x += b.vx + Math.sin(b.y / 40);
      b.y += b.vy;
      b.r += b.vr;

      ctx.save();
      ctx.translate(b.x, b.y);
      ctx.rotate(b.r);
      ctx.fillStyle = b.c;

      if (b.heart) {
        ctx.font = b.w * 2 + 'px serif';
        ctx.fillText('❤', -b.w, 0);
      } else {
        ctx.fillRect(-b.w / 2, -b.h / 2, b.w, b.h);
      }

      ctx.restore();
    });

    if (bits.length || Date.now() < stopAt) {
      raf = requestAnimationFrame(tick);
    } else {
      raf = null;
      ctx.clearRect(0, 0, cv.width, cv.height);
    }
  }

  function celebrate() {
    stopAt = Date.now() + 7000;
    burst(120);

    if (!raf) raf = requestAnimationFrame(tick);
  }

  /* ---------- Cake Cutting ---------- */
  var cakeEl = $('.cake');
  var sliceBox = $('#sliceBox');
  var cutDone = false;

  function resetCake() {
    cutDone = false;
    cakeEl.classList.remove('cut', 'cutting');
    sliceBox.hidden = true;
    $('#cutHint').hidden = false;
  }

  function cutCake() {
    if (cutDone) return;

    cutDone = true;
    cakeEl.classList.add('cutting');

    setTimeout(function () {
      cakeEl.classList.add('cut');
      sliceBox.hidden = false;
      $('#cutHint').hidden = true;
      miniBurst(60);
    }, 650);
  }

  var sx = 0;
  var sy = 0;
  var down = false;

  cakeEl.addEventListener('pointerdown', function (e) {
    down = true;
    sx = e.clientX;
    sy = e.clientY;
  });

  cakeEl.addEventListener('pointermove', function (e) {
    if (down && Math.hypot(e.clientX - sx, e.clientY - sy) > 50) {
      down = false;
      cutCake();
    }
  });

  addEventListener('pointerup', function () {
    down = false;
  });

  $('#cutBtn').addEventListener('click', cutCake);

  /* ---------- Balloons & Compliments ---------- */

  var COMPLIMENTS = [
    'My Drama Queen 👑',
    'My Bestest Favourite Friend 😋',
    'Funniest Person Ever 😂',
    'Sweetest Heart 🥰',
    'Meri Khane Ki Shaukeen 🧇',
    'My One and Only Sunshine ☀️'
  ];

  var BCOL = [
    '#e11d48',
    '#ff8fab',
    '#b3173b',
    '#ff5d85',
    '#f43f5e',
    '#ffb3c6'
  ];

  var popped = 0;

  function setupBalloons() {
    var f = $('#balloonField');
    f.innerHTML = '';
    popped = 0;

    $('#popNext').hidden = true;
    $('#popMsg').innerHTML = '&nbsp;';
    $('#popHint').hidden = false;

    COMPLIMENTS.forEach(function (t, i) {
      var b = document.createElement('button');

      b.type = 'button';
      b.className = 'balloon';
      b.setAttribute('aria-label', 'Balloon ' + (i + 1));

      b.style.setProperty('--bc', BCOL[i]);
      b.style.setProperty('--d', (i * .35) + 's');

      b.addEventListener('click', function () {
        if (b.classList.contains('popped')) return;

        b.classList.add('popped');
        b.disabled = true;
        popped++;

        var m = $('#popMsg');
        m.textContent = t;

        m.classList.remove('show');
        void m.offsetWidth;
        m.classList.add('show');

        miniBurst(30);

        if (popped === COMPLIMENTS.length) {
          $('#popHint').hidden = true;
          $('#popNext').hidden = false;
        }
      });

      f.appendChild(b);
    });
  }

  function miniBurst(n) {
    burst(n);
    stopAt = Math.max(stopAt, Date.now() + 500);

    if (!raf) requestAnimationFrame(tick);
  }

  $('#replay').addEventListener('click', function () {
    show('welcome');
  });

  show('welcome');

})();
