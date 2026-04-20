/* ============================================================
   ZUYD VERGELIJKER — Interactive JS
   ============================================================ */

(function () {
  'use strict';

  /* ---- THEME TOGGLE ---- */
  (function () {
    const html = document.documentElement;
    const btn = document.querySelector('[data-theme-toggle]');
    let current = matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    html.setAttribute('data-theme', current);

    function setIcon(theme) {
      if (!btn) return;
      btn.setAttribute('aria-label', 'Schakel naar ' + (theme === 'dark' ? 'licht' : 'donker') + ' thema');
      btn.innerHTML = theme === 'dark'
        ? '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="5"/><path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42"/></svg>'
        : '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>';
    }
    setIcon(current);

    if (btn) {
      btn.addEventListener('click', function () {
        current = current === 'dark' ? 'light' : 'dark';
        html.setAttribute('data-theme', current);
        setIcon(current);
      });
    }
  })();

  /* ---- FILTER ENGINE ---- */
  var activeFilters = {
    diploma: 'all',
    salaris: 'all',
    carriere: 'all',
    studievorm: 'all'
  };

  var cards = Array.from(document.querySelectorAll('.opleiding-card'));
  var countEl = document.getElementById('filter-count');
  var emptyEl = document.getElementById('empty-state');

  function applyFilters() {
    var visible = 0;
    cards.forEach(function (card) {
      var show = true;

      // Diploma filter
      if (activeFilters.diploma !== 'all') {
        var diplomas = (card.dataset.diploma || '').split(' ');
        if (!diplomas.includes(activeFilters.diploma)) show = false;
      }

      // Salaris filter
      if (activeFilters.salaris !== 'all') {
        var salaris = card.dataset.salaris || '';
        if (salaris !== activeFilters.salaris) show = false;
      }

      // Carriere filter
      if (activeFilters.carriere !== 'all') {
        var carrieres = (card.dataset.carriere || '').split(' ');
        if (!carrieres.includes(activeFilters.carriere)) show = false;
      }

      // Studievorm filter
      if (activeFilters.studievorm !== 'all') {
        var vormen = (card.dataset.studievorm || '').split(' ');
        if (!vormen.includes(activeFilters.studievorm)) show = false;
      }

      if (show) {
        card.classList.remove('filtered-out');
        card.removeAttribute('aria-hidden');
        visible++;
      } else {
        card.classList.add('filtered-out');
        card.setAttribute('aria-hidden', 'true');
      }
    });

    // Update count
    if (countEl) {
      if (visible === 0) {
        countEl.textContent = 'Geen opleidingen gevonden';
      } else if (visible === 1) {
        countEl.textContent = '1 opleiding wordt getoond';
      } else {
        countEl.textContent = visible + ' opleidingen worden getoond';
      }
    }

    // Empty state
    if (emptyEl) {
      emptyEl.hidden = visible > 0;
    }
  }

  // Chip click handlers
  document.querySelectorAll('.chip').forEach(function (chip) {
    chip.addEventListener('click', function () {
      var filterType = chip.dataset.filter;
      var value = chip.dataset.value;

      // Toggle active within group
      var group = chip.closest('.filter-chips');
      if (group) {
        group.querySelectorAll('.chip').forEach(function (c) {
          c.classList.remove('active');
          c.setAttribute('aria-pressed', 'false');
        });
      }
      chip.classList.add('active');
      chip.setAttribute('aria-pressed', 'true');

      activeFilters[filterType] = value;
      applyFilters();
    });
  });

  // Reset filters
  var resetBtn = document.getElementById('reset-filters');
  if (resetBtn) {
    resetBtn.addEventListener('click', function () {
      activeFilters = { diploma: 'all', salaris: 'all', carriere: 'all', studievorm: 'all' };
      document.querySelectorAll('.chip').forEach(function (chip) {
        if (chip.dataset.value === 'all') {
          chip.classList.add('active');
          chip.setAttribute('aria-pressed', 'true');
        } else {
          chip.classList.remove('active');
          chip.setAttribute('aria-pressed', 'false');
        }
      });
      applyFilters();
    });
  }

  /* ---- DETAIL PANELS ---- */
  function openDetail(id) {
    // Close all first
    document.querySelectorAll('.detail-panel').forEach(function (panel) {
      panel.hidden = true;
    });
    document.querySelectorAll('.card-btn').forEach(function (btn) {
      btn.setAttribute('aria-expanded', 'false');
      btn.textContent = '';
      btn.innerHTML = 'Bekijk details <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="9 18 15 12 9 6"/></svg>';
    });

    var panel = document.getElementById('detail-' + id);
    if (panel) {
      panel.hidden = false;
      // Scroll into view smoothly
      setTimeout(function () {
        panel.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 50);
    }

    // Update button state
    var btn = document.querySelector('[data-target="' + id + '"]');
    if (btn) {
      btn.setAttribute('aria-expanded', 'true');
      btn.innerHTML = 'Sluit details <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="15 18 9 12 15 6"/></svg>';
    }
  }

  function closeDetail(id) {
    var panel = document.getElementById('detail-' + id);
    if (panel) panel.hidden = true;
    var btn = document.querySelector('[data-target="' + id + '"]');
    if (btn) {
      btn.setAttribute('aria-expanded', 'false');
      btn.innerHTML = 'Bekijk details <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="9 18 15 12 9 6"/></svg>';
    }
  }

  // Card detail buttons
  document.querySelectorAll('.card-btn').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var target = btn.dataset.target;
      var expanded = btn.getAttribute('aria-expanded') === 'true';
      if (expanded) {
        closeDetail(target);
      } else {
        openDetail(target);
      }
    });
  });

  // Close buttons
  document.querySelectorAll('.detail-close').forEach(function (btn) {
    btn.addEventListener('click', function () {
      closeDetail(btn.dataset.close);
    });
  });

  // Close on Escape
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      document.querySelectorAll('.detail-panel').forEach(function (panel) {
        panel.hidden = true;
      });
      document.querySelectorAll('.card-btn').forEach(function (btn) {
        btn.setAttribute('aria-expanded', 'false');
        btn.innerHTML = 'Bekijk details <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="9 18 15 12 9 6"/></svg>';
      });
    }
  });

  /* ---- SALARY BAR ANIMATION on scroll ---- */
  if ('IntersectionObserver' in window) {
    var bars = document.querySelectorAll('.salary-bar');
    var barObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('animated');
          barObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.5 });
    bars.forEach(function (bar) {
      bar.style.setProperty('--pct-start', '0%');
      barObserver.observe(bar);
    });
  }

  /* ---- INIT ---- */
  applyFilters();

})();

/* ============================================================
   KEUZEHULP — 15-vragen quiz engine
   Scores: fm=Facility Mgmt, bk=Bedrijfskunde, ce=Commerciële Economie
           fm_ad=FM Associate Degree, fm_dt=FM Deeltijd, bk_dt=BK Deeltijd
   ============================================================ */

(function () {
  'use strict';

  /* ----------------------------------------------------------
     1. VRAGENBANK  (15 vragen, 4 opties elk)
     Elke optie heeft een scores-object met de 6 tracks.
     Waarden: 0-3 (0=geen match, 3=sterke match)
  ---------------------------------------------------------- */
  var QUESTIONS = [
    {
      id: 1,
      category: 'Interesse',
      text: 'Wat spreekt jou het meeste aan als toekomstige baan?',
      options: [
        { label: 'A', text: 'Gebouwen, omgevingen en diensten organiseren voor mensen en bedrijven', scores: { fm:3, bk:0, ce:0, fm_ad:3, fm_dt:3 } },
        { label: 'B', text: 'Bedrijven adviseren over strategie, processen en organisatieverandering', scores: { fm:0, bk:3, ce:0, fm_ad:0, bk_dt:3 } },
        { label: 'C', text: 'Producten verkopen, marketing campagnes bedenken en klanten overtuigen', scores: { fm:0, bk:0, ce:3, fm_ad:0 } },
        { label: 'D', text: 'Ik weet het nog niet — ik wil een brede opleiding met veel keuze', scores: { fm:1, bk:2, ce:1, fm_ad:0, bk_dt:1 } }
      ]
    },
    {
      id: 2,
      category: 'Werkstijl',
      text: 'Hoe werk jij het liefst?',
      options: [
        { label: 'A', text: 'Hands-on, dingen regelen en snel schakelen tussen taken', scores: { fm:3, bk:1, ce:1, fm_ad:3, fm_dt:2 } },
        { label: 'B', text: 'Analyseren, adviseren en strategisch nadenken', scores: { fm:0, bk:3, ce:1, bk_dt:3 } },
        { label: 'C', text: 'Mensen overtuigen, presenteren en commerciële kansen zien', scores: { fm:0, bk:0, ce:3 } },
        { label: 'D', text: 'Projecten leiden met een duidelijk begin, midden en eind', scores: { fm:1, bk:2, ce:1, fm_ad:1, bk_dt:2 } }
      ]
    },
    {
      id: 3,
      category: 'Omgeving',
      text: 'In welke omgeving zie jij jezelf het liefst werken?',
      options: [
        { label: 'A', text: 'Ziekenhuizen, stadions, hotels, gemeenten of evenementenlocaties', scores: { fm:3, bk:0, ce:0, fm_ad:3, fm_dt:3 } },
        { label: 'B', text: 'Adviesbureaus, multinationals of in een managementfunctie', scores: { fm:0, bk:3, ce:0, bk_dt:3 } },
        { label: 'C', text: 'Marketingbureaus, start-ups of een eigen onderneming', scores: { fm:0, bk:0, ce:3 } },
        { label: 'D', text: 'Divers — ik wil meerdere sectoren verkennen', scores: { fm:1, bk:1, ce:1, fm_ad:1 } }
      ]
    },
    {
      id: 4,
      category: 'Studievorm',
      text: 'Wat is jouw huidige situatie?',
      options: [
        { label: 'A', text: 'Ik ga voltijd studeren — fulltime student', scores: { fm:3, bk:3, ce:3, fm_ad:2 } },
        { label: 'B', text: 'Ik werk al en wil naast mijn baan studeren (deeltijd)', scores: { fm_dt:3, bk_dt:3, fm_ad:1 } },
        { label: 'C', text: 'Ik wil snel klaar zijn — 2 jaar en dan werken of doorstromen', scores: { fm_ad:3, fm:1, bk:0, ce:0 } },
        { label: 'D', text: 'Ik wil later misschien door naar de universiteit (master)', scores: { ce:3, bk:2, fm:0, fm_ad:0 } }
      ]
    },
    {
      id: 5,
      category: 'Vakken',
      text: 'Welke vakken vond jij op school het interessantst?',
      options: [
        { label: 'A', text: 'Techniek, bouwkunde, of alles met ruimtes en infrastructuur', scores: { fm:3, bk:0, ce:0, fm_ad:3, fm_dt:3 } },
        { label: 'B', text: 'Economie en bedrijfskunde — hoe bedrijven werken en groeien', scores: { fm:0, bk:3, ce:1, bk_dt:2 } },
        { label: 'C', text: 'Marketing, communicatie, reclame en consumentengedrag', scores: { fm:0, bk:0, ce:3 } },
        { label: 'D', text: 'Wiskunde en data — cijfers, analyses en onderzoek', scores: { fm:0, bk:2, ce:2 } }
      ]
    },
    {
      id: 6,
      category: 'Praktijk',
      text: 'Wat voor opdrachten spreekt jou het meest aan tijdens de studie?',
      options: [
        { label: 'A', text: 'Een event organiseren voor 1.000 bezoekers bij een echte opdrachtgever', scores: { fm:3, bk:0, ce:0, fm_ad:3 } },
        { label: 'B', text: 'Een adviesrapport schrijven over hoe een bedrijf beter kan presteren', scores: { fm:0, bk:3, ce:0, bk_dt:3 } },
        { label: 'C', text: 'Een eigen bedrijfje starten en een product écht verkopen', scores: { fm:0, bk:1, ce:3 } },
        { label: 'D', text: 'Een klantonderzoek uitvoeren en data vertalen naar een plan', scores: { fm:1, bk:2, ce:2 } }
      ]
    },
    {
      id: 7,
      category: 'Carrière',
      text: 'Wat is jouw belangrijkste carrièredoel?',
      options: [
        { label: 'A', text: 'Facilitair manager, gebouwbeheerder of servicemanager worden', scores: { fm:3, bk:0, ce:0, fm_ad:3, fm_dt:3 } },
        { label: 'B', text: 'Organisatieadviseur, projectmanager of lijnmanager worden', scores: { fm:0, bk:3, ce:0, bk_dt:3 } },
        { label: 'C', text: 'Marketeer, ondernemer of accountmanager worden', scores: { fm:0, bk:0, ce:3 } },
        { label: 'D', text: 'Ik wil zo breed mogelijk opgeleid zijn voor meerdere richtingen', scores: { fm:1, bk:2, ce:1 } }
      ]
    },
    {
      id: 8,
      category: 'Studievorm',
      text: 'Hoe lang wil jij studeren?',
      options: [
        { label: 'A', text: '2 jaar — snel klaar, daarna werken of verder studeren', scores: { fm_ad:3, fm:0, bk:0, ce:0 } },
        { label: 'B', text: '3 jaar — ik heb vwo en wil het snelle traject', scores: { fm:2, bk:1, ce:2 } },
        { label: 'C', text: '4 jaar voltijd — ik wil de volledige bachelor ervaring', scores: { fm:2, bk:3, ce:3, fm_ad:0 } },
        { label: 'D', text: 'Maakt mij niet uit — ik combineer het met werk', scores: { fm_dt:3, bk_dt:3, fm_ad:1 } }
      ]
    },
    {
      id: 9,
      category: 'Salaris & sector',
      text: 'Welke salarisdoorgroei past het best bij jou?',
      options: [
        { label: 'A', text: 'Snel een vast contract en stabiel salaris in de publieke sector', scores: { fm:3, bk:1, ce:0, fm_ad:2, fm_dt:3 } },
        { label: 'B', text: 'Doorgroeien naar management met hoog salaris op lange termijn', scores: { fm:1, bk:3, ce:1, bk_dt:2 } },
        { label: 'C', text: 'Variabel — commissions, bonussen en ondernemen', scores: { fm:0, bk:0, ce:3 } },
        { label: 'D', text: 'Maakt me niet veel uit, inhoud is belangrijker dan salaris', scores: { fm:1, bk:1, ce:1 } }
      ]
    },
    {
      id: 10,
      category: 'Internationaal',
      text: 'Hoe kijk jij naar internationaal werken of studeren?',
      options: [
        { label: 'A', text: 'Ik wil zeker een internationale stage of minor in het buitenland', scores: { fm:2, bk:2, ce:3 } },
        { label: 'B', text: 'Liever in Nederland maar internationale context is prima', scores: { fm:3, bk:2, ce:1, fm_dt:2 } },
        { label: 'C', text: 'Ik wil dicht bij huis studeren, geen buitenland nodig', scores: { fm:2, bk:1, ce:0, fm_ad:3, fm_dt:3, bk_dt:3 } },
        { label: 'D', text: 'Ik wil na mijn bachelor doorstromen naar een internationale master', scores: { ce:3, bk:2, fm:0, fm_ad:0 } }
      ]
    },
    {
      id: 11,
      category: 'Mensen vs. cijfers',
      text: 'Wat vind jij leuker: werken met mensen of werken met data en cijfers?',
      options: [
        { label: 'A', text: 'Vooral met mensen — samenwerken, coördineren en servicegericht', scores: { fm:3, bk:1, ce:2, fm_ad:3, fm_dt:3 } },
        { label: 'B', text: 'Combinatie — mensen aansturen én data gebruiken voor besluiten', scores: { fm:1, bk:3, ce:1, bk_dt:3 } },
        { label: 'C', text: 'Klantgedrag en marktonderzoek — data om commerciële kansen te vinden', scores: { fm:0, bk:1, ce:3 } },
        { label: 'D', text: 'Alles door elkaar — ik ga graag van taak naar taak', scores: { fm:2, bk:1, ce:1, fm_ad:2 } }
      ]
    },
    {
      id: 12,
      category: 'Vastgoed & gebouwen',
      text: 'Hoe interessant vind jij vastgoed, gebouwbeheer of circulaire economie?',
      options: [
        { label: 'A', text: 'Heel interessant — ik wil werken met gebouwen en leefomgevingen', scores: { fm:3, bk:0, ce:0, fm_ad:3, fm_dt:3 } },
        { label: 'B', text: 'Enigszins interessant als onderdeel van een bredere managementrol', scores: { fm:2, bk:1, ce:0, fm_dt:2 } },
        { label: 'C', text: 'Niet mijn ding — ik hou meer van commercie en marketing', scores: { fm:0, bk:1, ce:3 } },
        { label: 'D', text: 'Neutraal — zolang het een goede baan oplevert', scores: { fm:1, bk:2, ce:1 } }
      ]
    },
    {
      id: 13,
      category: 'Ondernemerschap',
      text: 'Hoe kijk jij naar ondernemerschap en een eigen bedrijf starten?',
      options: [
        { label: 'A', text: 'Dát is mijn droom — ik wil later ondernemer zijn', scores: { fm:0, bk:1, ce:3 } },
        { label: 'B', text: 'Misschien later — maar eerst werken bij een bedrijf', scores: { fm:1, bk:2, ce:2 } },
        { label: 'C', text: 'Niet echt — ik wil zekerheid en een vaste baan', scores: { fm:3, bk:2, ce:0, fm_ad:3, fm_dt:3, bk_dt:2 } },
        { label: 'D', text: 'Intrapreneurship — innoveren binnen een organisatie', scores: { fm:1, bk:3, ce:1 } }
      ]
    },
    {
      id: 14,
      category: 'Vooropleiding & tempo',
      text: 'Wat is jouw huidige of verwachte diploma?',
      options: [
        { label: 'A', text: 'Havo — ik start de reguliere 4-jarige bachelor', scores: { fm:2, bk:2, ce:2, fm_ad:1 } },
        { label: 'B', text: 'Vwo — ik wil de opleiding in 3 jaar doen', scores: { fm:2, bk:1, ce:2 } },
        { label: 'C', text: 'Mbo niveau 4 — ik wil doorstromen naar het hbo', scores: { fm:2, bk:2, ce:1, fm_ad:3, fm_dt:2, bk_dt:2 } },
        { label: 'D', text: '21+ of werkervaring — ik wil via een toelatingstest beginnen', scores: { fm_dt:3, bk_dt:3, fm_ad:2, fm:1, bk:1, ce:1 } }
      ]
    },
    {
      id: 15,
      category: 'Toekomstvisie',
      text: 'Wat beschrijft jouw ideale werksituatie over 10 jaar het beste?',
      options: [
        { label: 'A', text: 'Facilitair directeur of manager bij een groot bedrijf of instelling', scores: { fm:3, bk:1, ce:0, fm_dt:3, fm_ad:2 } },
        { label: 'B', text: 'Zelfstandig organisatieadviseur of partner bij een consultancyfirma', scores: { fm:0, bk:3, ce:0, bk_dt:2 } },
        { label: 'C', text: 'Commercieel directeur, marketing manager of mijn eigen onderneming', scores: { fm:0, bk:0, ce:3 } },
        { label: 'D', text: 'Ik wil flexibel zijn — meerdere richtingen open houden', scores: { fm:1, bk:2, ce:1, fm_ad:1 } }
      ]
    }
  ];

  /* ----------------------------------------------------------
     2. STATE
  ---------------------------------------------------------- */
  var currentQ   = 0;
  var answers    = new Array(QUESTIONS.length).fill(null); // index = selectedOption index

  /* ----------------------------------------------------------
     3. DOM REFS
  ---------------------------------------------------------- */
  var introEl    = document.getElementById('quiz-intro');
  var panelEl    = document.getElementById('quiz-panel');
  var resultsEl  = document.getElementById('quiz-results');
  var startBtn   = document.getElementById('quiz-start-btn');
  var prevBtn    = document.getElementById('quiz-prev-btn');
  var nextBtn    = document.getElementById('quiz-next-btn');
  var restartBtn = document.getElementById('quiz-restart-btn');
  var progressFill  = document.getElementById('quiz-progress-fill');
  var progressLabel = document.getElementById('quiz-progress-label');
  var qWrap      = document.getElementById('quiz-question-wrap');

  if (!startBtn) return; // quiz not on page

  /* ----------------------------------------------------------
     4. HELPERS
  ---------------------------------------------------------- */
  function show(el)  { if (el) el.hidden = false; }
  function hide(el)  { if (el) el.hidden = true; }

  function updateProgress() {
    var pct = Math.round(((currentQ + 1) / QUESTIONS.length) * 100);
    if (progressFill)  progressFill.style.width = pct + '%';
    if (progressLabel) progressLabel.textContent = 'Vraag ' + (currentQ + 1) + ' van ' + QUESTIONS.length;
  }


  function renderQuestion(index) {
    var q = QUESTIONS[index];
    var selected = answers[index];

    var html = '<div class="quiz-question-card">' +
      
        '<span class="quiz-q-number">Vraag ' + q.id + ' van 15</span>' +
        
      
      '<p class="quiz-q-text">' + q.text + '</p>' +
      '<div class="quiz-options" role="group" aria-label="Keuze opties">';

    q.options.forEach(function (opt, i) {
      var isSelected = selected === i;
      html += '<button class="quiz-option' + (isSelected ? ' selected' : '') + '" ' +
        'data-qi="' + index + '" data-oi="' + i + '" ' +
        'aria-pressed="' + isSelected + '" ' +
        'type="button">' +
        '<span class="option-radio"></span>' +
        '<span class="option-text"><span class="option-label">' + opt.label + '.</span>' + opt.text + '</span>' +
        '</button>';
    });

    html += '</div></div>';

    qWrap.innerHTML = html;

    // Bind option clicks
    qWrap.querySelectorAll('.quiz-option').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var qi = parseInt(btn.dataset.qi);
        var oi = parseInt(btn.dataset.oi);
        answers[qi] = oi;

        // Update UI
        qWrap.querySelectorAll('.quiz-option').forEach(function (b) {
          var isThis = parseInt(b.dataset.oi) === oi;
          b.classList.toggle('selected', isThis);
          b.setAttribute('aria-pressed', isThis ? 'true' : 'false');
          b.querySelector('.option-radio').style.background   = isThis ? 'var(--color-primary)' : '';
          b.querySelector('.option-radio').style.borderColor = isThis ? 'var(--color-primary)' : '';
        });

        // Enable next/finish button
        nextBtn.disabled = false;

        // Auto-advance after short delay if not last
        if (currentQ < QUESTIONS.length - 1) {
          setTimeout(function () {
            if (answers[currentQ] !== null) {
              goNext();
            }
          }, 380);
        }
      });
    });

    updateProgress();
    prevBtn.disabled = (index === 0);
    nextBtn.disabled = (answers[index] === null);

    // Last question: change button text
    if (index === QUESTIONS.length - 1) {
      nextBtn.innerHTML = 'Bekijk resultaat <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="9 18 15 12 9 6"/></svg>';
    } else {
      nextBtn.innerHTML = 'Volgende <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="9 18 15 12 9 6"/></svg>';
    }
  }

  function goNext() {
    if (currentQ < QUESTIONS.length - 1) {
      currentQ++;
      renderQuestion(currentQ);
    } else {
      showResults();
    }
  }

  /* ----------------------------------------------------------
     5. SCORING
  ---------------------------------------------------------- */
  var TRACKS = [
    { id: 'fm',    label: 'Facility Management (Voltijd)',      badge: 'FM', cls: 'fm',  url: 'https://www.zuyd.nl/opleidingen/facility-management' },
    { id: 'fm_ad', label: 'Facility Management (Associate Degree)', badge: 'FM Ad', cls: 'ad', url: 'https://www.zuyd.nl/opleidingen/facility-management-ad' },
    { id: 'fm_dt', label: 'Facility Management (Deeltijd)',     badge: 'FM Dt', cls: 'dt', url: 'https://www.zuyd.nl/professional/opleidingen/facility-management-ad-deeltijd' },
    { id: 'bk',    label: 'Bedrijfskunde (Voltijd)',             badge: 'BK', cls: 'bk',  url: 'https://www.zuyd.nl/opleidingen/business-studies/business-management' },
    { id: 'bk_dt', label: 'Bedrijfskunde (Deeltijd)',           badge: 'BK Dt', cls: 'dt', url: 'https://www.zuyd.nl/opleidingen/business-studies/business-management' },
    { id: 'ce',    label: 'Commerciële Economie (Voltijd)',      badge: 'CE', cls: 'ce',  url: 'https://www.zuyd.nl/opleidingen/commerciele-economie' }
  ];

  function calcScores() {
    // Max possible score per track = sum of max option score across all questions
    var totals = {};
    var maxPossible = {};
    TRACKS.forEach(function (t) { totals[t.id] = 0; maxPossible[t.id] = 0; });

    QUESTIONS.forEach(function (q, qi) {
      // Max option score for this question per track
      TRACKS.forEach(function (t) {
        var maxForQ = 0;
        q.options.forEach(function (opt) {
          var s = (opt.scores[t.id] || 0);
          if (s > maxForQ) maxForQ = s;
        });
        maxPossible[t.id] += maxForQ;
      });

      // Actual selected score
      if (answers[qi] !== null) {
        var selectedOpt = q.options[answers[qi]];
        TRACKS.forEach(function (t) {
          totals[t.id] += (selectedOpt.scores[t.id] || 0);
        });
      }
    });

    // Convert to percentages
    var result = TRACKS.map(function (t) {
      var pct = maxPossible[t.id] > 0
        ? Math.round((totals[t.id] / maxPossible[t.id]) * 100)
        : 0;
      return { id: t.id, label: t.label, badge: t.badge, cls: t.cls, url: t.url, pct: pct, raw: totals[t.id] };
    });

    // Sort descending
    result.sort(function (a, b) { return b.pct - a.pct; });
    return result;
  }

  /* Dimension scores: what the user cares about */
  var DIMENSIONS = [
    { key: 'service',     label: 'Service & Operaties', icon: '🏢', qs: [0, 2, 10],  trackMap: { fm:3, bk:0, ce:0 } },
    { key: 'strategie',   label: 'Strategie & Advies',  icon: '📊', qs: [1, 5, 6],   trackMap: { fm:0, bk:3, ce:1 } },
    { key: 'commercie',   label: 'Marketing & Sales',   icon: '📣', qs: [4, 8, 12],  trackMap: { fm:0, bk:0, ce:3 } },
    { key: 'people',      label: 'Mensen & Teams',      icon: '🤝', qs: [10, 7, 14], trackMap: { fm:2, bk:2, ce:1 } },
    { key: 'ondernemerschap', label: 'Ondernemerschap', icon: '🚀', qs: [12, 5, 14], trackMap: { fm:0, bk:1, ce:3 } },
    { key: 'flexibiliteit',   label: 'Flexibel / Deeltijd', icon: '⏱️', qs: [3, 7, 13], trackMap: { fm_dt:3, bk_dt:3, fm_ad:2 } }
  ];

  function calcDimensions() {
    return DIMENSIONS.map(function (dim) {
      var total = 0;
      var max = dim.qs.length * 3; // max 3 per question if chosen perfectly
      dim.qs.forEach(function (qi) {
        if (qi < QUESTIONS.length && answers[qi] !== null) {
          var opt = QUESTIONS[qi].options[answers[qi]];
          // Use highest track score in this option as dimension signal
          var highest = 0;
          Object.values(opt.scores).forEach(function (v) { if (v > highest) highest = v; });
          total += highest;
        }
      });
      return {
        label: dim.label,
        icon: dim.icon,
        pct: max > 0 ? Math.round((total / max) * 100) : 0
      };
    });
  }

  /* ----------------------------------------------------------
     6. RESULTS RENDER
  ---------------------------------------------------------- */
  var OPLEIDING_META = {
    fm:    { name: 'Facility Management', vorm: 'Voltijd Bachelor · 4 jaar (vwo: 3) · Heerlen', badgeCls: 'badge-fm' },
    fm_ad: { name: 'Facility Management', vorm: 'Associate Degree · 2 jaar · Heerlen', badgeCls: 'badge-fm' },
    fm_dt: { name: 'Facility Management', vorm: 'Deeltijd · naast je werk · Heerlen', badgeCls: 'badge-fm' },
    bk:    { name: 'Bedrijfskunde', vorm: 'Voltijd Bachelor · 4 jaar · Sittard', badgeCls: 'badge-bk' },
    bk_dt: { name: 'Bedrijfskunde', vorm: 'Deeltijd Bachelor · naast je werk · Sittard', badgeCls: 'badge-bk' },
    ce:    { name: 'Commerciële Economie', vorm: 'Voltijd Bachelor · 4 jaar (vwo: 3) · Sittard', badgeCls: 'badge-ce' }
  };

  var BADGE_SHORT = { fm:'FM', fm_ad:'FM', fm_dt:'FM', bk:'BK', bk_dt:'BK', ce:'CE' };

  function showResults() {
    hide(panelEl);
    show(resultsEl);

    var scores = calcScores();
    var dims   = calcDimensions();
    var winner = scores[0];
    var meta   = OPLEIDING_META[winner.id] || {};

    /* Summary text */
    var summaryEl = document.getElementById('results-summary');
    if (summaryEl) {
      summaryEl.textContent = 'Op basis van jouw antwoorden past ' + meta.name +
        ' (' + (winner.pct) + '% match) het beste bij jou.';
    }

    /* Winner card */
    var winnerEl = document.getElementById('results-winner');
    if (winnerEl) {
      winnerEl.innerHTML =
        '<div class="winner-badge-wrap">' +
          '<div class="card-badge ' + meta.badgeCls + '" style="width:56px;height:56px;font-size:1rem;">' +
            BADGE_SHORT[winner.id] +
          
        
        '<div class="winner-info">' +
          '<div class="winner-label">Beste match</div>' +
          '<div class="winner-name">' + meta.name + 
          '<div class="winner-vorm">' + meta.vorm + 
        
        '<div class="winner-score-wrap">' +
          '<div class="winner-pct">' + winner.pct + '%</div>' +
          '<div class="winner-pct-label">match</div>' +
        '</div>';
    }

    /* Score bars */
    var barsEl = document.getElementById('results-bars');
    if (barsEl) {
      var barsHTML = '<h4 class="results-bars-title">Volledige match per opleiding &amp; studievorm</h4>';
      scores.forEach(function (s, i) {
        var fillCls = 'score-fill-' + s.cls;
        var isWinner = i === 0;
        var trackMeta = OPLEIDING_META[s.id] || {};
        barsHTML +=
          '<div class="score-row' + (isWinner ? ' winner-row' : '') + '">' +
            '<div class="score-label">' +
              '<div class="card-badge ' + (trackMeta.badgeCls || '') + '" style="width:28px;height:28px;font-size:0.6rem;flex-shrink:0;">' +
                BADGE_SHORT[s.id] +
              
              '<span style="overflow:hidden;text-overflow:ellipsis;">' + s.label + '</span>' +
            
            '<div class="score-track"><div class="score-fill ' + fillCls + '" style="width:0" data-pct="' + s.pct + '"></div></div>' +
            '<div class="score-pct">' + s.pct + '%</div>' +
          '</div>';
      });
      barsEl.innerHTML = barsHTML;

      // Animate bars
      setTimeout(function () {
        barsEl.querySelectorAll('.score-fill').forEach(function (bar) {
          bar.style.width = bar.dataset.pct + '%';
        });
      }, 80);
    }

    /* Dimension breakdown */
    var dimGrid = document.getElementById('dimension-grid');
    if (dimGrid) {
      var dimHTML = '';
      dims.sort(function (a, b) { return b.pct - a.pct; });
      dims.forEach(function (d) {
        dimHTML +=
          '<div class="dim-card">' +
            '<div class="dim-icon">' + d.icon + 
            '<div class="dim-label">' + d.label + 
            '<div class="dim-bar-wrap"><div class="dim-bar" style="width:0" data-pct="' + d.pct + '"></div></div>' +
            '<div class="dim-score">' + d.pct + '%</div>' +
          '</div>';
      });
      dimGrid.innerHTML = dimHTML;

      setTimeout(function () {
        dimGrid.querySelectorAll('.dim-bar').forEach(function (bar) {
          bar.style.width = bar.dataset.pct + '%';
        });
      }, 200);
    }

    // Scroll to results
    resultsEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  /* ----------------------------------------------------------
     7. EVENT LISTENERS
  ---------------------------------------------------------- */
  startBtn.addEventListener('click', function () {
    hide(introEl);
    show(panelEl);
    currentQ = 0;
    answers  = new Array(QUESTIONS.length).fill(null);
    renderQuestion(0);
    panelEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });

  prevBtn.addEventListener('click', function () {
    if (currentQ > 0) {
      currentQ--;
      renderQuestion(currentQ);
    }
  });

  nextBtn.addEventListener('click', function () {
    goNext();
  });

  if (restartBtn) {
    restartBtn.addEventListener('click', function () {
      hide(resultsEl);
      show(introEl);
      currentQ = 0;
      answers  = new Array(QUESTIONS.length).fill(null);
      introEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  }

  /* Build initial dots placeholder */
  if (dotsEl) {
    QUESTIONS.forEach(function (_, i) {
      var d = document.createElement('div');
      d.className = 'quiz-dot' + (i === 0 ? ' current' : '');
      dotsEl.appendChild(d);
    });
  }

})();
