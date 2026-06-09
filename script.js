/* ─────────────────────────────────────────────
   AI NEXUS — script.js
   Features:
     • Smooth scroll (native, polyfilled for old)
     • Sticky nav scroll shadow
     • Mobile menu toggle
     • Active nav highlight on scroll
     • Scroll-reveal for .reveal elements
     • Tabs (casos de uso)
     • Contact form validation
───────────────────────────────────────────── */

(function () {
  'use strict';

  /* ── UTILITIES ── */
  const qs  = (sel, ctx = document) => ctx.querySelector(sel);
  const qsa = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];

  /* ══════════════════════════════════════════
     1.  NAV — scroll shadow
  ══════════════════════════════════════════ */
  const navWrapper = qs('#nav');

  function updateNavScroll () {
    navWrapper.classList.toggle('scrolled', window.scrollY > 20);
  }
  window.addEventListener('scroll', updateNavScroll, { passive: true });
  updateNavScroll();

  /* ══════════════════════════════════════════
     2.  MOBILE MENU
  ══════════════════════════════════════════ */
  const toggle   = qs('#navToggle');
  const navLinks = qs('#navLinks');

  function openMenu () {
    navLinks.classList.add('open');
    toggle.classList.add('open');
    toggle.setAttribute('aria-expanded', 'true');
    toggle.setAttribute('aria-label', 'Fechar menu');
    document.body.style.overflow = 'hidden';
  }

  function closeMenu () {
    navLinks.classList.remove('open');
    toggle.classList.remove('open');
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-label', 'Abrir menu');
    document.body.style.overflow = '';
  }

  toggle.addEventListener('click', () => {
    navLinks.classList.contains('open') ? closeMenu() : openMenu();
  });

  /* Close when a link is clicked */
  qsa('.nav-link', navLinks).forEach(link => {
    link.addEventListener('click', closeMenu);
  });

  /* Close on Escape */
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && navLinks.classList.contains('open')) closeMenu();
  });

  /* Close when clicking outside */
  document.addEventListener('click', e => {
    if (
      navLinks.classList.contains('open') &&
      !navLinks.contains(e.target) &&
      !toggle.contains(e.target)
    ) closeMenu();
  });

  /* ══════════════════════════════════════════
     3.  ACTIVE NAV LINK ON SCROLL
  ══════════════════════════════════════════ */
  const sections  = qsa('section[id], .section[id]');
  const navAnchors = qsa('a.nav-link[href^="#"]');

  function getActiveSection () {
    const scrollY  = window.scrollY;
    const winH     = window.innerHeight;
    // Trigger when section top is within top 40 % of viewport
    let active = null;
    sections.forEach(sec => {
      const top = sec.getBoundingClientRect().top + scrollY - 20;
      if (scrollY >= top - winH * 0.4) active = sec.id;
    });
    return active;
  }

  function updateActiveLink () {
    const id = getActiveSection();
    navAnchors.forEach(a => {
      a.classList.toggle('active', a.getAttribute('href') === `#${id}`);
    });
  }

  window.addEventListener('scroll', updateActiveLink, { passive: true });
  updateActiveLink();

  /* ══════════════════════════════════════════
     4.  SCROLL REVEAL
  ══════════════════════════════════════════ */
  const revealEls = qsa('.reveal');

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            /* For benefit bars, also trigger fill */
            const card = entry.target.closest('.benefit-card');
            if (card) card.classList.add('visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );
    revealEls.forEach(el => observer.observe(el));
  } else {
    /* Fallback: show everything */
    revealEls.forEach(el => el.classList.add('visible'));
    qsa('.benefit-card').forEach(c => c.classList.add('visible'));
  }

  /* ══════════════════════════════════════════
     5.  TABS — Casos de Uso
  ══════════════════════════════════════════ */
  const tabBtns   = qsa('.tab-btn');
  const tabPanels = qsa('.tab-panel');

  tabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const target = btn.dataset.tab;

      /* Deactivate all */
      tabBtns.forEach(b => {
        b.classList.remove('active');
        b.setAttribute('aria-selected', 'false');
      });
      tabPanels.forEach(p => {
        p.classList.remove('active');
        p.hidden = true;
      });

      /* Activate selected */
      btn.classList.add('active');
      btn.setAttribute('aria-selected', 'true');
      const panel = qs(`#tab-${target}`);
      if (panel) {
        panel.classList.add('active');
        panel.hidden = false;
      }
    });

    /* Keyboard navigation (arrow keys) */
    btn.addEventListener('keydown', e => {
      const idx = tabBtns.indexOf(btn);
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        tabBtns[(idx + 1) % tabBtns.length].focus();
        tabBtns[(idx + 1) % tabBtns.length].click();
      }
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        tabBtns[(idx - 1 + tabBtns.length) % tabBtns.length].focus();
        tabBtns[(idx - 1 + tabBtns.length) % tabBtns.length].click();
      }
    });
  });

  /* ══════════════════════════════════════════
     6.  CONTACT FORM VALIDATION
  ══════════════════════════════════════════ */
  const form        = qs('#contactForm');
  const nameInput   = qs('#name');
  const emailInput  = qs('#email');
  const msgInput    = qs('#message');
  const nameError   = qs('#nameError');
  const emailError  = qs('#emailError');
  const msgError    = qs('#messageError');
  const successMsg  = qs('#formSuccess');
  const submitBtn   = form.querySelector('button[type="submit"]');

  const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  /* Helper: show / clear error */
  function setError(input, errEl, msg) {
    if (msg) {
      input.classList.add('error');
      errEl.textContent = msg;
    } else {
      input.classList.remove('error');
      errEl.textContent = '';
    }
  }

  /* Live validation on blur */
  nameInput.addEventListener('blur', () => validateName());
  emailInput.addEventListener('blur', () => validateEmail());
  msgInput.addEventListener('blur', () => validateMessage());

  /* Clear error on input */
  nameInput.addEventListener('input',  () => setError(nameInput,  nameError,  ''));
  emailInput.addEventListener('input', () => setError(emailInput, emailError, ''));
  msgInput.addEventListener('input',   () => setError(msgInput,   msgError,   ''));

  function validateName () {
    const v = nameInput.value.trim();
    if (!v) {
      setError(nameInput, nameError, 'Por favor, informe seu nome.'); return false;
    }
    if (v.length < 2) {
      setError(nameInput, nameError, 'Nome muito curto.'); return false;
    }
    setError(nameInput, nameError, '');
    return true;
  }

  function validateEmail () {
    const v = emailInput.value.trim();
    if (!v) {
      setError(emailInput, emailError, 'Por favor, informe seu e-mail.'); return false;
    }
    if (!EMAIL_RE.test(v)) {
      setError(emailInput, emailError, 'Insira um e-mail válido.'); return false;
    }
    setError(emailInput, emailError, '');
    return true;
  }

  function validateMessage () {
    const v = msgInput.value.trim();
    if (!v) {
      setError(msgInput, msgError, 'Por favor, escreva sua mensagem.'); return false;
    }
    if (v.length < 20) {
      setError(msgInput, msgError, 'Mensagem muito curta (mínimo 20 caracteres).'); return false;
    }
    setError(msgInput, msgError, '');
    return true;
  }

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    successMsg.textContent = '';

    const ok = [validateName(), validateEmail(), validateMessage()].every(Boolean);
    if (!ok) return;

    /* Simulate async submission */
    submitBtn.classList.add('loading');
    submitBtn.disabled = true;

    await new Promise(resolve => setTimeout(resolve, 1600));

    submitBtn.classList.remove('loading');
    submitBtn.disabled = false;
    form.reset();
    successMsg.textContent = '✓ Mensagem enviada! Nossa equipe entrará em contato em breve.';

    /* Clear success message after 6 s */
    setTimeout(() => { successMsg.textContent = ''; }, 6000);
  });

  /* ══════════════════════════════════════════
     7.  SMOOTH SCROLL POLYFILL (legacy Safari)
  ══════════════════════════════════════════ */
  qsa('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', (e) => {
      const id = anchor.getAttribute('href');
      if (id === '#') return;
      const target = qs(id);
      if (!target) return;
      e.preventDefault();
      const navH  = navWrapper.offsetHeight;
      const top   = target.getBoundingClientRect().top + window.scrollY - navH;
      window.scrollTo({ top, behavior: 'smooth' });
    });
  });

  /* ══════════════════════════════════════════
     8.  NEXUS NODE ANIMATION (optional pulse)
  ══════════════════════════════════════════ */
  const nodes = qsa('.nexus-node');
  if (nodes.length) {
    let current = 0;
    setInterval(() => {
      nodes.forEach((n, i) => {
        n.style.boxShadow = i === current
          ? '0 0 20px rgba(99,102,241,.8), 0 0 40px rgba(99,102,241,.3)'
          : '0 0 14px rgba(99,102,241,.3)';
        n.style.borderColor = i === current ? '#a855f7' : '#6366f1';
      });
      current = (current + 1) % nodes.length;
    }, 900);
  }

})();
