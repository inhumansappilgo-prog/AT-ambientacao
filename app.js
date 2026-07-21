(() => {
  'use strict';

  const $ = (selector, scope = document) => scope.querySelector(selector);
  const $$ = (selector, scope = document) => [...scope.querySelectorAll(selector)];
  const data = window.AXIAL_AMBIENCE || { caravans: [], hotspots: [] };
  const body = document.body;
  const menuButton = $('#mobileMenuToggle');
  const scrim = $('#railScrim');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function releaseBoot() {
    if (typeof window.__AXIAL_RELEASE_BOOT__ === 'function') {
      window.__AXIAL_RELEASE_BOOT__();
      return;
    }
    $('#bootScreen')?.classList.add('is-hidden');
  }

  function setMenu(open) {
    body.classList.toggle('menu-open', open);
    menuButton?.setAttribute('aria-expanded', String(open));
  }

  menuButton?.addEventListener('click', () => setMenu(!body.classList.contains('menu-open')));
  scrim?.addEventListener('click', () => setMenu(false));
  $$('.site-nav a').forEach(link => link.addEventListener('click', () => setMenu(false)));
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') setMenu(false);
  });

  // Scroll reveal
  const revealObserver = 'IntersectionObserver' in window
    ? new IntersectionObserver(entries => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            revealObserver.unobserve(entry.target);
          }
        });
      }, { threshold: .1, rootMargin: '0px 0px -4% 0px' })
    : null;

  $$('.reveal').forEach((element, index) => {
    element.style.transitionDelay = `${Math.min(index * 28, 190)}ms`;
    if (revealObserver) revealObserver.observe(element);
    else element.classList.add('is-visible');
  });

  // Chapter navigation / scrollspy
  const chapterLinks = $$('.chapter-nav a');
  const chapters = $$('[data-chapter]');
  const chapterMap = new Map(chapterLinks.map(link => [link.getAttribute('href').slice(1), link]));

  if ('IntersectionObserver' in window) {
    const chapterObserver = new IntersectionObserver(entries => {
      const visible = entries
        .filter(entry => entry.isIntersecting)
        .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
      if (!visible) return;
      chapterLinks.forEach(link => link.classList.remove('active'));
      chapterMap.get(visible.target.id)?.classList.add('active');
    }, { threshold: [0.22, .45], rootMargin: '-18% 0px -56% 0px' });
    chapters.forEach(chapter => chapterObserver.observe(chapter));
  }

  document.addEventListener('click', event => {
    const local = event.target.closest('a[href^="#"]');
    if (!local) return;
    const target = document.querySelector(local.getAttribute('href'));
    if (!target) return;
    event.preventDefault();
    target.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' });
  });

  // Laws
  $$('.law-card').forEach(card => {
    const button = $('button', card);
    const toggle = () => {
      const revealed = card.classList.toggle('revealed');
      $('span', button).textContent = revealed ? 'Retornar ao texto oficial' : 'Revelar significado real';
    };
    button?.addEventListener('click', event => {
      event.stopPropagation();
      toggle();
    });
    card.addEventListener('dblclick', toggle);
    card.addEventListener('keydown', event => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        toggle();
      }
    });
  });

  // Caravan console
  const caravanCode = $('#caravanCode');
  const caravanName = $('#caravanName');
  const caravanStatus = $('#caravanStatus');
  const caravanIdeal = $('#caravanIdeal');
  const caravanText = $('#caravanText');

  $$('.caravan-node').forEach(button => {
    button.addEventListener('click', () => {
      const index = Number(button.dataset.caravan);
      const item = data.caravans[index];
      if (!item) return;

      $$('.caravan-node').forEach(node => {
        node.classList.remove('active');
        node.setAttribute('aria-pressed', 'false');
      });
      button.classList.add('active');
      button.setAttribute('aria-pressed', 'true');

      const record = $('#caravanRecord');
      record?.animate(
        [{ opacity: .3, transform: 'translateX(14px)' }, { opacity: 1, transform: 'none' }],
        { duration: reducedMotion ? 1 : 420, easing: 'cubic-bezier(.2,.75,.2,1)' }
      );

      caravanCode.textContent = `${item.code} // REGISTRO ATIVO`;
      caravanName.textContent = item.name;
      caravanStatus.textContent = item.status;
      if (caravanIdeal) caravanIdeal.textContent = item.ideal || 'IDEAL NÃO DECLARADO';
      caravanText.textContent = item.text;
    });
  });

  // Base hotspots
  const baseCode = $('#baseCode');
  const baseTitle = $('#baseTitle');
  const baseText = $('#baseText');

  $$('.base-hotspot').forEach(button => {
    button.addEventListener('click', () => {
      const index = Number(button.dataset.hotspot);
      const item = data.hotspots[index];
      if (!item) return;

      $$('.base-hotspot').forEach(node => {
        node.classList.remove('active');
        node.setAttribute('aria-pressed', 'false');
      });
      button.classList.add('active');
      button.setAttribute('aria-pressed', 'true');

      const record = $('#baseRecord');
      record?.animate(
        [{ opacity: .35, transform: 'translateY(12px)' }, { opacity: 1, transform: 'none' }],
        { duration: reducedMotion ? 1 : 420, easing: 'cubic-bezier(.2,.75,.2,1)' }
      );

      baseCode.textContent = `${item.code} // SETOR INTERNO`;
      baseTitle.textContent = item.title;
      baseText.textContent = item.text;
    });
  });

  // Subtle image tilt
  if (!reducedMotion && window.matchMedia('(pointer: fine)').matches) {
    $$('.analog-image').forEach(image => {
      image.addEventListener('pointermove', event => {
        const rect = image.getBoundingClientRect();
        const x = (event.clientX - rect.left) / rect.width - .5;
        const y = (event.clientY - rect.top) / rect.height - .5;
        image.style.transform =
          `perspective(1200px) rotateY(${x * 2.5}deg) rotateX(${y * -2.5}deg)`;
      });
      image.addEventListener('pointerleave', () => image.style.transform = '');
    });
  }

  window.setTimeout(releaseBoot, 1450);
})();