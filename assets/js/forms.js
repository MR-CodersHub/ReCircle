/* ==========================================================================
   CleanSphere Forms, Enquiries, Accordions & Plan Fit Helper
   All form interactions strictly validate inputs and provide honest front-end demo feedback.
   ========================================================================== */

(() => {
  'use strict';

  const setFieldError = (input, message) => {
    const field = input.closest('.form-field');
    const errEl = field ? field.querySelector('.field-error') : null;
    if (message) {
      input.setAttribute('aria-invalid', 'true');
      if (errEl) errEl.textContent = message;
    } else {
      input.removeAttribute('aria-invalid');
      if (errEl) errEl.textContent = '';
    }
  };

  const isEmail = (val) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val.trim());

  const validateRequiredFields = (form) => {
    let valid = true;
    let firstInvalid = null;

    form.querySelectorAll('[data-validate]').forEach((input) => {
      const rules = (input.getAttribute('data-validate') || '').split('|');
      const val = (input.value || '').trim();
      let error = '';

      for (const rule of rules) {
        if (rule === 'required' && !val) {
          error = 'This field is required.';
          break;
        }
        if (rule === 'email' && val && !isEmail(val)) {
          error = 'Please enter a valid email address.';
          break;
        }
        if (rule === 'phone' && val && val.replace(/[^\d]/g, '').length < 7) {
          error = 'Please enter a valid phone number (at least 7 digits).';
          break;
        }
      }

      setFieldError(input, error);
      if (error) {
        valid = false;
        if (!firstInvalid) firstInvalid = input;
      }
    });

    if (firstInvalid) firstInvalid.focus();
    return valid;
  };

  document.addEventListener('DOMContentLoaded', () => {
    /* ---- Live Field Error Clearing ---- */
    document.querySelectorAll('[data-validate]').forEach((input) => {
      input.addEventListener('input', () => {
        if (input.getAttribute('aria-invalid') === 'true') {
          setFieldError(input, '');
        }
      });
    });

    /* ---- Contact Us: Enquiry Mode Switcher (Quote vs Site Visit) ---- */
    const selectorBtns = document.querySelectorAll('[data-enquiry-choice]');
    const quoteSection = document.getElementById('quote-section');
    const visitSection = document.getElementById('visit-section');

    const activateEnquiryMode = (mode, shouldScroll = false) => {
      if (!quoteSection || !visitSection) return;
      const isVisit = mode === 'visit';

      quoteSection.classList.toggle('is-collapsed', isVisit);
      visitSection.classList.toggle('is-collapsed', !isVisit);

      selectorBtns.forEach((btn) => {
        const active = btn.getAttribute('data-enquiry-choice') === (isVisit ? 'visit' : 'quote');
        btn.classList.toggle('is-selected', active);
        btn.setAttribute('aria-pressed', String(active));
      });

      if (shouldScroll) {
        const target = isVisit ? visitSection : quoteSection;
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    };

    if (selectorBtns.length && quoteSection && visitSection) {
      const params = new URLSearchParams(window.location.search);
      const initialMode = params.get('enquiry') === 'visit' ? 'visit' : 'quote';
      const preService = params.get('service');
      const prePackage = params.get('package');

      if (preService) {
        const serviceSelect = document.getElementById('q-service');
        if (serviceSelect) {
          const opt = Array.from(serviceSelect.options).find((o) => o.value === preService);
          if (opt) serviceSelect.value = preService;
        }
      }

      if (prePackage) {
        const reqInput = document.getElementById('q-requirements');
        if (reqInput && !reqInput.value) {
          reqInput.value = `Interested in ${prePackage} cleaning package scope.`;
        }
      }

      activateEnquiryMode(initialMode, false);

      selectorBtns.forEach((btn) => {
        btn.addEventListener('click', () => {
          const choice = btn.getAttribute('data-enquiry-choice') || 'quote';
          activateEnquiryMode(choice, true);
        });
      });

      document.querySelectorAll('[data-switch-enquiry]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const choice = btn.getAttribute('data-switch-enquiry') || 'quote';
          activateEnquiryMode(choice, true);
        });
      });
    }

    /* ---- Contact Forms Submission (Honest Front-End Validation & Demo Feedback) ---- */
    const quoteForm = document.getElementById('quotation-form');
    if (quoteForm) {
      quoteForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const feedback = document.getElementById('quote-feedback');
        if (!validateRequiredFields(quoteForm)) {
          if (feedback) {
            feedback.className = 'form-feedback form-feedback--error is-visible';
            feedback.textContent = 'Please complete all highlighted required quotation fields before submitting.';
          }
          window.CleanSphereUI?.showToast('Missing details', 'Please review the highlighted quotation fields.', 'error');
          return;
        }

        const company = document.getElementById('q-company')?.value.trim() || 'your organization';
        if (feedback) {
          feedback.className = 'form-feedback form-feedback--success is-visible';
          feedback.textContent = `Front-end validation complete for ${company}. Note: This static website demonstration is not connected to a live mail or CRM server—no quotation enquiry has been transmitted.`;
        }
        window.CleanSphereUI?.showToast(
          'Quotation preview validated',
          'Front-end demonstration only: connect a backend endpoint to transmit enquiries.'
        );
      });
    }

    const visitForm = document.getElementById('site-visit-form');
    if (visitForm) {
      visitForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const feedback = document.getElementById('visit-feedback');
        const checkedServices = visitForm.querySelectorAll('input[name="visit-services"]:checked').length;
        const servicesErr = document.getElementById('visit-services-error');

        const baseValid = validateRequiredFields(visitForm);
        let servicesValid = true;
        if (checkedServices === 0) {
          servicesValid = false;
          if (servicesErr) servicesErr.textContent = 'Please select at least one service area to assess.';
        } else if (servicesErr) {
          servicesErr.textContent = '';
        }

        if (!baseValid || !servicesValid) {
          if (feedback) {
            feedback.className = 'form-feedback form-feedback--error is-visible';
            feedback.textContent = 'Please complete all required site visit details and select at least one service to assess.';
          }
          window.CleanSphereUI?.showToast('Incomplete site visit request', 'Please review the highlighted fields.', 'error');
          return;
        }

        const dateVal = document.getElementById('v-date')?.value || 'your preferred date';
        if (feedback) {
          feedback.className = 'form-feedback form-feedback--success is-visible';
          feedback.textContent = `Front-end validation complete for ${dateVal}. Note: This demonstration interface does not transmit requests or automatically confirm site visit appointments without a connected backend.`;
        }
        window.CleanSphereUI?.showToast(
          'Site visit preview validated',
          'Front-end demonstration only: appointments require backend scheduling integration.'
        );
      });
    }

    /* ---- Accessible FAQ Accordions ---- */
    document.querySelectorAll('.accordion-item').forEach((item) => {
      const trigger = item.querySelector('.accordion-trigger');
      if (!trigger) return;
      trigger.addEventListener('click', () => {
        const isOpen = item.classList.contains('is-open');
        const parent = item.closest('.accordion');
        if (parent) {
          parent.querySelectorAll('.accordion-item.is-open').forEach((openItem) => {
            openItem.classList.remove('is-open');
            openItem.querySelector('.accordion-trigger')?.setAttribute('aria-expanded', 'false');
          });
        }
        if (!isOpen) {
          item.classList.add('is-open');
          trigger.setAttribute('aria-expanded', 'true');
        }
      });
    });

    /* ---- Pricing Page Interactive Scope Recommendation Helper ---- */
    const estimatorFacility = document.getElementById('est-facility');
    const estimatorFrequency = document.getElementById('est-frequency');
    const estimatorResult = document.getElementById('est-recommendation');
    const estimatorCta = document.getElementById('est-cta');

    if (estimatorFacility && estimatorFrequency && estimatorResult) {
      const updateRecommendation = () => {
        const fac = estimatorFacility.value;
        const freq = estimatorFrequency.value;
        let recName = 'Professional Cleaning Package';
        let recNote = 'Suitable for regular commercial upkeep, washrooms, floors, and customized office scheduling.';
        let pkgSlug = 'Professional';

        if (fac === 'industrial' || fac === 'multi-site' || freq === 'custom-multi') {
          recName = 'Comprehensive Facility Package';
          recNote = 'Recommended for larger or multi-zone premises requiring site assessment, deep cleans, or industrial coordination.';
          pkgSlug = 'Comprehensive';
        } else if (fac === 'small-office' && (freq === 'weekly' || freq === 'monthly')) {
          recName = 'Essential Cleaning Package';
          recNote = 'Designed for straightforward routine workspace upkeep and shared common areas.';
          pkgSlug = 'Essential';
        }

        estimatorResult.innerHTML = `<strong>Suggested Fit: ${recName}</strong> — ${recNote} Actual scope and quotation depend on site assessment.`;
        if (estimatorCta) {
          estimatorCta.href = `contact.html?enquiry=quote&package=${encodeURIComponent(pkgSlug)}#enquiry-form`;
        }
      };

      estimatorFacility.addEventListener('change', updateRecommendation);
      estimatorFrequency.addEventListener('change', updateRecommendation);
      updateRecommendation();
    }

    /* ---- Maintenance Countdown Timer ---- */
    const countdownEl = document.getElementById('maintenance-countdown');
    if (countdownEl) {
      const daysEl = countdownEl.querySelector('[data-timer-days]');
      const hoursEl = countdownEl.querySelector('[data-timer-hours]');
      const minsEl = countdownEl.querySelector('[data-timer-mins]');
      const secsEl = countdownEl.querySelector('[data-timer-secs]');
      const statusTextEl = document.getElementById('maintenance-timer-status');

      const STORAGE_TARGET = 'cleansphere-maint-target';
      const customTarget = countdownEl.getAttribute('data-target-date');
      let targetMs = customTarget ? Date.parse(customTarget) : NaN;

      if (Number.isNaN(targetMs) || targetMs <= Date.now()) {
        const saved = Number(localStorage.getItem(STORAGE_TARGET));
        if (saved && saved > Date.now() + 60000) {
          targetMs = saved;
        } else {
          // Configurable 3-day, 14-hour, 25-minute rolling demo maintenance window
          targetMs = Date.now() + ((3 * 24 + 14) * 3600 + 25 * 60) * 1000;
          localStorage.setItem(STORAGE_TARGET, String(targetMs));
        }
      }

      const pad = (n) => String(Math.max(0, n)).padStart(2, '0');

      const renderTick = () => {
        const diff = Math.max(0, targetMs - Date.now());
        const totalSecs = Math.floor(diff / 1000);
        const days = Math.floor(totalSecs / 86400);
        const hours = Math.floor((totalSecs % 86400) / 3600);
        const mins = Math.floor((totalSecs % 3600) / 60);
        const secs = totalSecs % 60;

        if (daysEl) daysEl.textContent = pad(days);
        if (hoursEl) hoursEl.textContent = pad(hours);
        if (minsEl) minsEl.textContent = pad(mins);
        if (secsEl) secsEl.textContent = pad(secs);

        if (diff === 0 && statusTextEl) {
          statusTextEl.textContent = 'Scheduled window completed — refresh to verify status.';
        }
      };

      renderTick();
      setInterval(renderTick, 1000);
    }

    /* ---- Coming Soon Notification Form ---- */
    const notifyForm = document.getElementById('maintenance-notify-form');
    if (notifyForm) {
      notifyForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const feedback = document.getElementById('notify-feedback');
        if (!validateRequiredFields(notifyForm)) {
          if (feedback) {
            feedback.className = 'form-feedback form-feedback--error is-visible';
            feedback.textContent = 'Please enter a valid email address.';
          }
          return;
        }
        if (feedback) {
          feedback.className = 'form-feedback form-feedback--success is-visible';
          feedback.textContent = 'Front-end demonstration only: Email validated locally. Notification subscriptions require a connected backend.';
        }
        window.CleanSphereUI?.showToast(
          'Notification preview validated',
          'Email format verified locally (demonstration mode).'
        );
        notifyForm.reset();
      });
    }
  });
})();
