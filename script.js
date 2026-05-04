// AI-First v5 — interactive

document.addEventListener('DOMContentLoaded', () => {

  /* === Nav: burger (mobile) + dropdown click (touch) === */
  const navEl = document.querySelector('.nav');
  const burger = navEl?.querySelector('.nav-burger');
  if (burger && navEl) {
    burger.addEventListener('click', (e) => {
      e.stopPropagation();
      navEl.classList.toggle('is-open');
    });
    document.addEventListener('click', (e) => {
      if (!navEl.contains(e.target)) navEl.classList.remove('is-open');
    });
  }
  document.querySelectorAll('.nav-dd').forEach(dd => {
    const trig = dd.querySelector('.nav-dd-trigger');
    if (!trig) return;
    trig.addEventListener('click', (e) => {
      // на мобильных — раскрытие тапом, на десктопе hover уже работает
      if (window.matchMedia('(max-width: 860px)').matches || trig.matches(':focus')) {
        e.preventDefault();
        e.stopPropagation();
        dd.classList.toggle('is-open');
      }
    });
    document.addEventListener('click', (e) => {
      if (!dd.contains(e.target)) dd.classList.remove('is-open');
    });
  });

  /* === YouTube lite-facade === */
  const isFileProtocol = window.location.protocol === 'file:';
  const localFileNote = document.getElementById('video-note-localfile');
  if (isFileProtocol && localFileNote) localFileNote.classList.add('is-shown');

  document.querySelectorAll('.lite-yt').forEach(btn => {
    const ytId = btn.dataset.ytId;
    if (!ytId) return;
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      // На file:// iframe выдаст ошибку 153 → открываем в новой вкладке
      if (isFileProtocol) {
        window.open('https://www.youtube.com/watch?v=' + ytId, '_blank', 'noopener');
        return;
      }
      // На http(s) — заменяем фасад на iframe с autoplay
      const iframe = document.createElement('iframe');
      iframe.src = `https://www.youtube-nocookie.com/embed/${ytId}?autoplay=1&rel=0`;
      iframe.title = btn.getAttribute('aria-label') || 'YouTube video';
      iframe.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';
      iframe.referrerPolicy = 'strict-origin-when-cross-origin';
      iframe.setAttribute('allowfullscreen', '');
      btn.replaceWith(iframe);
    });
  });

  /* === Scroll progress bar === */
  const progressEl = document.querySelector('.scroll-progress > div');
  if (progressEl) {
    const updateProgress = () => {
      const total = document.documentElement.scrollHeight - window.innerHeight;
      const ratio = total > 0 ? (window.scrollY / total) : 0;
      progressEl.style.width = (Math.min(Math.max(ratio, 0), 1) * 100) + '%';
    };
    updateProgress();
    window.addEventListener('scroll', updateProgress, { passive: true });
    window.addEventListener('resize', updateProgress);
  }

  /* === Reveal on scroll === */
  if ('IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          revealObserver.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -10% 0px' });
    document.querySelectorAll('.reveal').forEach(el => revealObserver.observe(el));
  }

  /* === Active TOC item on scroll === */
  const tocLinks = document.querySelectorAll('.toc-list a[href^="#"]');
  if (tocLinks.length) {
    const map = {};
    tocLinks.forEach(a => {
      const id = a.getAttribute('href').slice(1);
      const target = document.getElementById(id);
      if (target) map[id] = a;
    });
    if (Object.keys(map).length && 'IntersectionObserver' in window) {
      const tocObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            tocLinks.forEach(a => a.classList.remove('is-active'));
            const a = map[entry.target.id];
            if (a) a.classList.add('is-active');
          }
        });
      }, { rootMargin: '-25% 0px -65% 0px' });
      Object.keys(map).forEach(id => {
        const t = document.getElementById(id);
        if (t) tocObserver.observe(t);
      });
    }
  }

  /* === Search filter for big cards === */
  const searchBar = document.querySelector('.search-bar');
  const searchInput = searchBar?.querySelector('input');
  const searchClear = searchBar?.querySelector('.search-clear');
  if (searchInput) {
    const cards = document.querySelectorAll('[data-search]');
    const empty = document.querySelector('.search-empty');
    const filterCards = () => {
      const q = searchInput.value.toLowerCase().trim();
      let visible = 0;
      cards.forEach(c => {
        const text = (c.dataset.search || '').toLowerCase();
        const show = !q || text.includes(q);
        c.style.display = show ? '' : 'none';
        if (show) visible++;
      });
      searchBar.classList.toggle('has-query', q.length > 0);
      if (empty) empty.style.display = (visible === 0 && q) ? 'block' : 'none';
    };
    searchInput.addEventListener('input', filterCards);
    searchClear?.addEventListener('click', () => {
      searchInput.value = ''; filterCards(); searchInput.focus();
    });
  }

  /* === Copy-to-clipboard на promp-блоках === */
  document.querySelectorAll('.prompt-copy').forEach(btn => {
    btn.addEventListener('click', async () => {
      const wrap = btn.closest('.prompt-wrap');
      const promptEl = wrap?.querySelector('.prompt');
      if (!promptEl) return;
      const text = promptEl.innerText;
      try {
        await navigator.clipboard.writeText(text);
        const orig = btn.innerText;
        btn.classList.add('copied');
        btn.innerText = '✓ скопировано';
        setTimeout(() => {
          btn.classList.remove('copied');
          btn.innerText = orig;
        }, 1500);
      } catch (e) {
        btn.innerText = 'не получилось';
      }
    });
  });

  /* === Promp builder === */
  const builder = document.querySelector('.builder');
  if (builder) {
    const inputs = builder.querySelectorAll('[data-block]');
    const out = builder.querySelector('.builder-out');
    const copyBtn = builder.querySelector('.builder-btn.copy');
    const resetBtn = builder.querySelector('.builder-btn.reset');

    const labels = {
      who:  '[КТО Я]',
      task: '[ЗАДАЧА]',
      not:  '[НЕ НУЖНО]',
      format: '[ФОРМАТ]',
      context: '[КОНТЕКСТ]'
    };
    const placeholders = {
      who:  '{кратко: роль, ниша, география}',
      task: '{что нужно — одной фразой}',
      not:  '{что не нужно делать, чего избегать}',
      format: '{Excel / Markdown / список / письмо}',
      context: '{все важные детали ситуации}'
    };

    const render = () => {
      const lines = [];
      inputs.forEach(inp => {
        const block = inp.dataset.block;
        const value = inp.value.trim();
        const label = labels[block] || `[${block.toUpperCase()}]`;
        if (value) {
          lines.push(`<span class="h">${label}</span>\n${escapeHtml(value)}`);
        } else {
          lines.push(`<span class="h">${label}</span>\n<span class="ph">${placeholders[block] || '...'}</span>`);
        }
      });
      out.innerHTML = lines.join('\n\n');
    };

    inputs.forEach(inp => inp.addEventListener('input', render));

    if (copyBtn) {
      copyBtn.addEventListener('click', async () => {
        const text = out.innerText;
        try {
          await navigator.clipboard.writeText(text);
          copyBtn.classList.add('copied');
          setTimeout(() => copyBtn.classList.remove('copied'), 1500);
        } catch (e) {}
      });
    }
    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        inputs.forEach(inp => inp.value = '');
        render();
      });
    }
    render();
  }

  /* === FAB к содержанию (smooth scroll) === */
  const fab = document.querySelector('.toc-fab');
  if (fab) {
    fab.addEventListener('click', (e) => {
      e.preventDefault();
      const toc = document.querySelector('.toc');
      if (toc) toc.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  }

  /* === Image fallback (если src не загружается) === */
  document.querySelectorAll('.figure img').forEach(img => {
    const setFallback = () => {
      const fig = img.closest('.figure');
      if (fig) fig.classList.add('no-image');
    };
    if (img.complete) {
      if (img.naturalWidth === 0) setFallback();
    } else {
      img.addEventListener('error', setFallback);
      img.addEventListener('load', () => {
        if (img.naturalWidth === 0) setFallback();
      });
    }
  });

  /* === Финальный тест с оценкой === */
  document.querySelectorAll('.final-test').forEach(test => {
    const submitBtn = test.querySelector('.ft-submit');
    const resetBtn = test.querySelector('.ft-reset');
    const resultEl = test.querySelector('.ft-result');
    if (!submitBtn) return;

    submitBtn.addEventListener('click', () => {
      const questions = test.querySelectorAll('.ft-question');
      let score = 0, total = 0;

      questions.forEach(q => {
        total++;
        const correctValue = q.dataset.correct;
        const inputs = q.querySelectorAll('input[type="radio"]');
        const chosen = q.querySelector('input:checked');

        // Mark options
        inputs.forEach(inp => {
          const label = inp.closest('label');
          if (label) {
            label.classList.remove('is-chosen', 'is-correct');
            if (inp.value === correctValue) label.classList.add('is-correct');
            if (inp === chosen) label.classList.add('is-chosen');
          }
        });

        if (chosen && chosen.value === correctValue) {
          score++;
          q.classList.remove('is-wrong');
          q.classList.add('is-correct');
        } else {
          q.classList.remove('is-correct');
          q.classList.add('is-wrong');
        }
      });

      // Show result
      const percent = total ? (score / total) : 0;
      let grade, message;
      if (percent >= 0.9) {
        grade = { cls: 'excellent', label: 'Отлично' };
        message = '<b>Усвоил всё.</b> Можно сразу идти применять на следующих задачах.';
      } else if (percent >= 0.7) {
        grade = { cls: 'good', label: 'Хорошо' };
        message = '<b>Базу понял.</b> Перечитай разделы, где ошибся — и можно в работу.';
      } else if (percent >= 0.5) {
        grade = { cls: 'average', label: 'Средне' };
        message = '<b>Половину поймал.</b> Стоит вернуться к статье и перечитать те шаги, где ошибся — это базовые штуки.';
      } else {
        grade = { cls: 'weak', label: 'Слабо' };
        message = '<b>Перечитай статью внимательно.</b> Это не страшно — материал плотный. Просто иди по содержанию ещё раз.';
      }

      if (resultEl) {
        resultEl.innerHTML = `
          <div class="ft-score-row">
            <span class="ft-score">${score}</span>
            <span class="ft-score-total">/ ${total}</span>
            <span class="ft-grade ${grade.cls}">${grade.label}</span>
          </div>
          <p class="ft-message">${message}</p>
        `;
      }

      test.classList.add('is-graded');

      // Smooth scroll to result
      setTimeout(() => {
        resultEl?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }, 100);
    });

    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        test.classList.remove('is-graded');
        test.querySelectorAll('.ft-question').forEach(q => {
          q.classList.remove('is-correct', 'is-wrong');
          q.querySelectorAll('label').forEach(l => l.classList.remove('is-chosen', 'is-correct'));
          q.querySelectorAll('input[type="radio"]').forEach(i => i.checked = false);
        });
        test.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    }
  });
});

function escapeHtml(s) {
  return s.replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
}
