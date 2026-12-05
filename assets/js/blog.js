/* ==========================================================================
   CleanSphere Blog Filtering & Dynamic Article Details (Pages 6 & 7)
   ========================================================================== */

(() => {
  'use strict';

  const arrowIcon = `<svg class="icon-arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>`;
  const checkIcon = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><path d="M20 6L9 17l-5-5"/></svg>`;

  document.addEventListener('DOMContentLoaded', () => {
    const data = window.CleanSphereData?.articles;
    if (!data) return;

    /* ---- Page 6: Blog Listing & Interactive Category Filter ---- */
    const blogListWrap = document.getElementById('blog-articles-grid');
    if (blogListWrap) {
      const pills = document.querySelectorAll('[data-blog-category]');
      const countEl = document.getElementById('blog-filter-status');
      const allArticles = Object.values(data);

      const renderArticles = (category) => {
        const filtered =
          category === 'All'
            ? allArticles
            : allArticles.filter((a) => a.category.toLowerCase() === category.toLowerCase());

        blogListWrap.innerHTML = filtered
          .map(
            (article, index) => `
            <article class="service-card">
              <div class="service-card__media">
                <img src="${article.image}" alt="${article.imageAlt}" loading="lazy">
              </div>
              <div class="service-card__body">
                <div class="blog-meta">
                  <span class="badge">${article.category}</span>
                  <span>${article.readingFocus}</span>
                </div>
                <h3 class="service-card__title">${article.title}</h3>
                <p class="service-card__desc">${article.summary}</p>
                <div class="service-card__footer">
                  <a class="text-link" href="blog-details.html?article=${encodeURIComponent(article.slug)}">
                    Read Article ${arrowIcon}
                  </a>
                  <span class="service-card__num" style="margin:0;">0${index + 1}</span>
                </div>
              </div>
            </article>
          `
          )
          .join('');

        if (countEl) {
          countEl.textContent =
            category === 'All'
              ? `Showing all ${filtered.length} facility insights`
              : `Showing ${filtered.length} article${filtered.length === 1 ? '' : 's'} in ${category}`;
        }

        pills.forEach((pill) => {
          const isMatch = pill.getAttribute('data-blog-category') === category;
          pill.classList.toggle('is-active', isMatch);
          pill.setAttribute('aria-pressed', String(isMatch));
        });
      };

      pills.forEach((pill) => {
        pill.addEventListener('click', () => {
          const cat = pill.getAttribute('data-blog-category') || 'All';
          renderArticles(cat);
          const targetSection = document.getElementById('latest-articles');
          if (targetSection && pill.closest('#blog-categories')) {
            targetSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }
        });
      });

      renderArticles('All');
    }

    /* ---- Page 7: Blog Details Dynamic Article View ---- */
    const articlePage = document.querySelector('[data-blog-details-page]');
    if (articlePage) {
      const params = new URLSearchParams(window.location.search);
      const slug = params.get('article');
      const article = slug && data[slug] ? data[slug] : data['regular-office-cleaning'];

      document.title = `${article.title} | CleanSphere Insights`;

      const catEl = document.getElementById('bd-category');
      const focusEl = document.getElementById('bd-focus');
      const titleEl = document.getElementById('bd-title');
      const imgEl = document.getElementById('bd-image');
      const imgFrame = document.getElementById('bd-image-frame');
      const introEl = document.getElementById('bd-intro');
      const bodyEl = document.getElementById('bd-content');
      const takeawaysEl = document.getElementById('bd-takeaways');
      const relatedEl = document.getElementById('bd-related');

      if (catEl) catEl.textContent = article.category;
      if (focusEl) focusEl.textContent = article.readingFocus;
      if (titleEl) titleEl.textContent = article.title;
      if (imgEl) {
        imgEl.src = article.image;
        imgEl.alt = article.imageAlt;
      }
      if (imgFrame) {
        imgFrame.setAttribute('data-lightbox-caption', article.title);
      }
      if (introEl) {
        introEl.textContent = article.intro;
      }
      if (bodyEl) {
        bodyEl.innerHTML = article.sections
          .map((sec) => {
            const paras = (sec.paragraphs || []).map((p) => `<p>${p}</p>`).join('');
            const bullets = sec.bullets
              ? `<ul>${sec.bullets.map((b) => `<li>${b}</li>`).join('')}</ul>`
              : '';
            return `<h2>${sec.heading}</h2>${paras}${bullets}`;
          })
          .join('');
      }
      if (takeawaysEl) {
        takeawaysEl.innerHTML = article.takeaways
          .map((item) => `<li>${checkIcon}<span>${item}</span></li>`)
          .join('');
      }
      if (relatedEl) {
        relatedEl.innerHTML = article.related
          .map((relSlug) => {
            const rel = data[relSlug];
            if (!rel) return '';
            return `
              <article class="service-card">
                <div class="service-card__media">
                  <img src="${rel.image}" alt="${rel.imageAlt}" loading="lazy">
                </div>
                <div class="service-card__body">
                  <div class="blog-meta">
                    <span class="badge">${rel.category}</span>
                    <span>${rel.readingFocus}</span>
                  </div>
                  <h3 class="service-card__title">${rel.title}</h3>
                  <p class="service-card__desc">${rel.summary}</p>
                  <div class="service-card__footer">
                    <a class="text-link" href="blog-details.html?article=${encodeURIComponent(rel.slug)}">
                      Read Article ${arrowIcon}
                    </a>
                  </div>
                </div>
              </article>
            `;
          })
          .join('');
      }

      /* Dynamic Social Share Links */
      const shareUrl = encodeURIComponent(window.location.href);
      const shareTitle = encodeURIComponent(`${article.title} | CleanSphere Insights`);
      const setHref = (id, url) => {
        const el = document.getElementById(id);
        if (el) el.setAttribute('href', url);
      };
      setHref('share-whatsapp', `https://wa.me/?text=${shareTitle}%20${shareUrl}`);
      setHref('share-linkedin', `https://www.linkedin.com/sharing/share-offsite/?url=${shareUrl}`);
      setHref('share-facebook', `https://www.facebook.com/sharer/sharer.php?u=${shareUrl}`);
      setHref('share-x', `https://x.com/intent/tweet?text=${shareTitle}&url=${shareUrl}`);
      setHref('share-email', `mailto:?subject=${shareTitle}&body=${encodeURIComponent(article.title + '\n\n')}${shareUrl}`);

      const copyBtn = document.getElementById('share-copy');
      if (copyBtn) {
        copyBtn.addEventListener('click', async () => {
          try {
            if (navigator.clipboard && window.isSecureContext) {
              await navigator.clipboard.writeText(window.location.href);
            } else {
              const temp = document.createElement('input');
              temp.value = window.location.href;
              document.body.appendChild(temp);
              temp.select();
              document.execCommand('copy');
              temp.remove();
            }
            window.CleanSphereUI?.showToast('Link copied', 'Article URL copied to your clipboard.');
          } catch {
            window.CleanSphereUI?.showToast('Copy unavailable', 'Use your browser address bar to copy this link.', 'error');
          }
        });
      }
    }
  });
})();
