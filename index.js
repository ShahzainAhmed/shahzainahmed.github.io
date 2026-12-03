// Portfolio interactions (plain JS, no dependencies).
(function () {
    'use strict';

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const icon = (name) => `<svg class="ic" aria-hidden="true"><use href="#i-${name}"/></svg>`;
    const esc = (value) => String(value).replace(/[&<>"']/g, (c) => (
        { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]
    ));

    /* ---------- Projects (from projects_data.js) ---------- */
    function projectCard(project) {
        const title = esc(project.title);
        return `
            <article class="project-card" data-reveal>
                <div class="project-media">
                    <img src="${esc(project.image)}" alt="${title}" width="800" height="600" loading="lazy" decoding="async">
                </div>
                <div class="project-body">
                    <h4>${title}</h4>
                    <p>${esc(project.description)}</p>
                    <div class="project-links">
                        <a class="btn btn-dark btn-sm" href="${esc(project.github)}" target="_blank" rel="noopener"
                            aria-label="Source Code for ${title}">${icon('github')}Source Code</a>
                        <a class="btn btn-secondary btn-sm" href="${esc(project.demo)}" target="_blank" rel="noopener"
                            aria-label="Preview ${title} on LinkedIn">${icon('linkedin')}Preview</a>
                    </div>
                </div>
            </article>`;
    }

    const featuredContainer = document.getElementById('featured-projects-container');
    const projectContainer = document.getElementById('projects-container');
    if (typeof projects !== 'undefined' && featuredContainer && projectContainer) {
        const latestProjects = [...projects].reverse();
        featuredContainer.innerHTML = latestProjects.slice(0, 3).map(projectCard).join('');
        projectContainer.innerHTML = latestProjects.slice(3).map(projectCard).join('');
    }

    /* ---------- Certifications (from badges_data.js) ---------- */
    const badgeContainer = document.getElementById('badgeContainer');
    if (typeof badges !== 'undefined' && badgeContainer) {
        badgeContainer.innerHTML = badges.map((badge) => {
            const alt = esc(badge.alt || badge.title.replace(/\n/g, ' '));
            // Entries with `card` render a plain text card (no image) in place of a badge image
            const visual = badge.card
                ? `<span class="cert-card tilt">
                        <strong>${esc(badge.card.heading)}</strong>
                        <span>${esc(badge.card.detail)}</span>
                        <small>${esc(badge.card.note)}</small>
                    </span>`
                : `<img src="${esc(badge.image)}" width="100" height="100" alt="${alt}"${badge.link ? ' class="tilt"' : ''} loading="lazy" decoding="async">`;
            const content = `${visual}<span class="badge-title">${esc(badge.title).replace(/\n/g, '<br>')}</span>`;
            // Entries without a public verification page render without a link
            return `<li>${badge.link
                ? `<a class="badge" href="${esc(badge.link)}" target="_blank" rel="noopener noreferrer">${content}</a>`
                : `<div class="badge">${content}</div>`}</li>`;
        }).join('');
    }

    /* ---------- Rotating role line ---------- */
    const typedEl = document.getElementById('typed');
    if (typedEl && !reduceMotion.matches) {
        const words = ['Full Stack Mobile Engineer', 'Flutter Developer', 'FastAPI & AI Integrations'];
        let word = 0;
        let length = words[0].length;
        let deleting = true;
        const tick = () => {
            const current = words[word];
            length += deleting ? -1 : 1;
            typedEl.textContent = current.slice(0, length);
            if (!deleting && length === current.length) {
                deleting = true;
                setTimeout(tick, 1800);
            } else if (deleting && length === 0) {
                deleting = false;
                word = (word + 1) % words.length;
                setTimeout(tick, 350);
            } else {
                setTimeout(tick, deleting ? 35 : 60);
            }
        };
        setTimeout(tick, 2200);
    }

    /* ---------- Mobile menu ---------- */
    const toggle = document.querySelector('.menu-toggle');
    const mobileNav = document.getElementById('mobile-nav');
    if (toggle && mobileNav) {
        const setMenu = (open) => {
            toggle.setAttribute('aria-expanded', String(open));
            toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
            mobileNav.hidden = !open;
        };
        toggle.addEventListener('click', () => setMenu(toggle.getAttribute('aria-expanded') !== 'true'));
        mobileNav.addEventListener('click', (event) => {
            if (event.target.closest('a')) setMenu(false);
        });
        document.addEventListener('keydown', (event) => {
            if (event.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
                setMenu(false);
                toggle.focus();
            }
        });
        window.matchMedia('(min-width: 1181px)').addEventListener('change', (event) => {
            if (event.matches) setMenu(false);
        });
    }

    /* ---------- Current section in the nav ---------- */
    const navLinks = document.querySelectorAll('.nav-links a, .mobile-nav a');
    if ('IntersectionObserver' in window) {
        const sectionObserver = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                if (!entry.isIntersecting) return;
                const hash = `#${entry.target.id}`;
                navLinks.forEach((link) => {
                    if (link.getAttribute('href') === hash) link.setAttribute('aria-current', 'true');
                    else link.removeAttribute('aria-current');
                });
            });
        }, { rootMargin: '-45% 0px -50% 0px' });
        document.querySelectorAll('main section[id]').forEach((section) => sectionObserver.observe(section));
    }

    /* ---------- Scroll-in reveal ---------- */
    const revealEls = document.querySelectorAll('[data-reveal]');
    // Once revealed, drop the hook so each card's own hover transitions apply
    const settle = (el) => {
        el.removeAttribute('data-reveal');
        el.classList.remove('is-visible');
        el.style.transitionDelay = '';
    };
    if (!('IntersectionObserver' in window) || reduceMotion.matches) {
        revealEls.forEach(settle);
    } else {
        // visible: share of the element on screen before it starts; stagger and maxDelay in ms
        const DEFAULT = { visible: 0.15, stagger: 120, maxDelay: 900 };
        const EXPERIENCE = { visible: 0.2, stagger: 150, maxDelay: 1050 };
        const timing = (el) => (el.closest('#experience') ? EXPERIENCE : DEFAULT);
        // Items that appear together in a section start one after another
        const nextStart = new Map();
        const reveal = (el) => {
            const section = el.closest('section');
            const { stagger, maxDelay } = timing(el);
            const now = performance.now();
            const start = Math.min(Math.max(now, nextStart.get(section) || 0), now + maxDelay);
            nextStart.set(section, start + stagger);
            el.style.transitionDelay = `${Math.round(start - now)}ms`;
            el.addEventListener('transitionend', (event) => {
                if (event.target === el && event.propertyName === 'opacity') settle(el);
            });
            el.classList.add('is-visible');
        };
        const revealObserver = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                const el = entry.target;
                if (entry.intersectionRatio < timing(el).visible - 0.01 || el.classList.contains('is-visible')) return;
                // Cards in a swipe strip appear together, so none are blank when swiped to
                const strip = el.parentElement;
                const group = strip.id === 'projects-container' && strip.scrollWidth > strip.clientWidth + 1
                    ? strip.querySelectorAll('[data-reveal]:not(.is-visible)') : [el];
                group.forEach((item) => {
                    revealObserver.unobserve(item);
                    reveal(item);
                });
            });
        }, { threshold: [DEFAULT.visible, EXPERIENCE.visible] });
        // Anything the visitor can already see stays put, so it doesn't blink out and back in
        const painted = performance.getEntriesByType('paint').length > 0;
        revealEls.forEach((el) => {
            const box = el.getBoundingClientRect();
            if (painted && box.top < window.innerHeight && box.bottom > 0) settle(el);
            else revealObserver.observe(el);
        });
        document.documentElement.classList.add('js');
    }

    /* ---------- Keyboard access for swipeable screenshot strips ---------- */
    const strips = document.querySelectorAll('.shots');
    const syncStrips = () => strips.forEach((strip) => {
        if (strip.scrollWidth > strip.clientWidth + 1) strip.setAttribute('tabindex', '0');
        else strip.removeAttribute('tabindex');
    });
    syncStrips();
    window.addEventListener('resize', syncStrips, { passive: true });

    /* ---------- Back to top ---------- */
    const toTop = document.querySelector('.to-top');
    if (toTop) {
        let ticking = false;
        const update = () => {
            toTop.classList.toggle('is-shown', window.scrollY > 700);
            ticking = false;
        };
        window.addEventListener('scroll', () => {
            if (!ticking) {
                ticking = true;
                window.requestAnimationFrame(update);
            }
        }, { passive: true });
        update();
    }
})();
