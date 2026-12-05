/* ==========================================================================
   CleanSphere Service Details Dynamic Renderer (Page 5)
   Reads ?service= query parameter and updates all sections dynamically
   ========================================================================== */

(() => {
  'use strict';

  document.addEventListener('DOMContentLoaded', () => {
    const root = document.querySelector('[data-service-details-page]');
    const data = window.CleanSphereData?.services;
    if (!root || !data) return;

    const params = new URLSearchParams(window.location.search);
    const requested = params.get('service');
    let currentKey = requested && data[requested] ? requested : 'office-cleaning';

    const checkIcon = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><path d="M20 6L9 17l-5-5"/></svg>`;
    const arrowIcon = `<svg class="icon-arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>`;

    const render = (key, updateUrl = false) => {
      const s = data[key] || data['office-cleaning'];
      currentKey = s.slug;

      if (updateUrl) {
        const nextUrl = `${window.location.pathname}?service=${encodeURIComponent(s.slug)}`;
        window.history.replaceState({}, '', nextUrl);
      }

      document.title = `${s.title} | CleanSphere Commercial Cleaning`;

      // Switcher tabs
      document.querySelectorAll('[data-service-tab]').forEach((btn) => {
        const active = btn.getAttribute('data-service-tab') === s.slug;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-pressed', String(active));
      });

      // Section 1: Hero
      const heroCat = document.getElementById('sd-category');
      const heroTitle = document.getElementById('sd-title');
      const heroDesc = document.getElementById('sd-summary');
      const heroImg = document.getElementById('sd-image');
      const heroFrame = document.getElementById('sd-image-frame');
      const heroCta = document.getElementById('sd-request-cta');
      const finalQuote = document.getElementById('sd-final-quote');

      if (heroCat) heroCat.textContent = s.category;
      if (heroTitle) heroTitle.textContent = s.title;
      if (heroDesc) heroDesc.textContent = s.heroSummary;
      if (heroImg) {
        heroImg.src = s.image;
        heroImg.alt = s.imageAlt;
      }
      if (heroFrame) {
        heroFrame.setAttribute('data-lightbox-caption', `${s.title} — ${s.category}`);
      }
      const quoteHref = `contact.html?enquiry=quote&service=${encodeURIComponent(s.slug)}#enquiry-form`;
      if (heroCta) heroCta.href = quoteHref;
      if (finalQuote) finalQuote.href = quoteHref;

      // Section 2: Overview
      const ovTitle = document.getElementById('sd-overview-title');
      const ovCopy = document.getElementById('sd-overview-copy');
      const ovApps = document.getElementById('sd-applications');

      if (ovTitle) ovTitle.textContent = s.overviewTitle;
      if (ovCopy) {
        ovCopy.innerHTML = s.overviewParagraphs.map((p) => `<p>${p}</p>`).join('');
      }
      if (ovApps) {
        ovApps.innerHTML = s.applications
          .map((item) => `<li>${checkIcon}<span>${item}</span></li>`)
          .join('');
      }

      // Section 3: Scope of Work
      const scopeDaily = document.getElementById('sd-scope-daily');
      const scopePeriodic = document.getElementById('sd-scope-periodic');
      const scopePlanning = document.getElementById('sd-scope-planning');

      if (scopeDaily) {
        scopeDaily.innerHTML = s.scope.daily.map((item) => `<li>${checkIcon}<span>${item}</span></li>`).join('');
      }
      if (scopePeriodic) {
        scopePeriodic.innerHTML = s.scope.periodic.map((item) => `<li>${checkIcon}<span>${item}</span></li>`).join('');
      }
      if (scopePlanning) {
        scopePlanning.innerHTML = s.scope.planning.map((item) => `<li>${checkIcon}<span>${item}</span></li>`).join('');
      }

      // Section 5: Suitable Facilities & Related Services
      const facilitiesWrap = document.getElementById('sd-facilities');
      const relatedWrap = document.getElementById('sd-related');

      if (facilitiesWrap) {
        facilitiesWrap.innerHTML = s.suitableFacilities
          .map(
            (fac) => `
              <a class="industry-tile" href="${fac.href}">
                <h3>${fac.name}</h3>
                <p>Explore sector requirements and property cleaning planning.</p>
                <span class="text-link">View Sector ${arrowIcon}</span>
              </a>
            `
          )
          .join('');
      }

      if (relatedWrap) {
        relatedWrap.innerHTML = s.related
          .map((relSlug, idx) => {
            const rel = data[relSlug];
            if (!rel) return '';
            return `
              <article class="service-card">
                <div class="service-card__media">
                  <img src="${rel.image}" alt="${rel.imageAlt}" loading="lazy">
                </div>
                <div class="service-card__body">
                  <span class="service-card__num">0${idx + 1} · RELATED SERVICE</span>
                  <h3 class="service-card__title">${rel.title}</h3>
                  <p class="service-card__desc">${rel.heroSummary}</p>
                  <div class="service-card__footer">
                    <a class="text-link" href="service-details.html?service=${rel.slug}">
                      View Service Details ${arrowIcon}
                    </a>
                  </div>
                </div>
              </article>
            `;
          })
          .join('');
      }
    };

    document.querySelectorAll('[data-service-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const slug = btn.getAttribute('data-service-tab');
        if (slug) render(slug, true);
      });
    });

    render(currentKey, false);
  });
})();
