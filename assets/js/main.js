/* ==========================================================================
   GLOBAL INITIALIZATION: NAV TOGGLE, SCROLL REVEAL & MODAL HELPERS
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  if (window.RKCE_UI) {
    window.RKCE_UI.renderHeader();
    window.RKCE_UI.renderFooter();
  }

  const mobileMenuBtn = document.getElementById('mobileMenuBtn');
  const mobileDrawer = document.getElementById('mobileDrawer');

  if (mobileMenuBtn && mobileDrawer) {
    mobileMenuBtn.addEventListener('click', () => {
      const isOpen = mobileDrawer.classList.toggle('is-open');
      mobileMenuBtn.setAttribute('aria-expanded', String(isOpen));
    });
  }

  // Subtle scroll-reveal animations
  const revealNodes = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && revealNodes.length) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1 }
    );
    revealNodes.forEach((node) => observer.observe(node));
  } else {
    revealNodes.forEach((node) => node.classList.add('is-visible'));
  }

  // Close open modals on Escape or backdrop click
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      document
        .querySelectorAll('.modal-backdrop.is-open')
        .forEach((modal) => modal.classList.remove('is-open'));
    }
  });
});
