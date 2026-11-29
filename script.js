/* ============================================================
   Lepza — site interactions & motion
   ============================================================ */
(function () {
    'use strict';

    /* --- always start a reload from the top, then replay the opening fade --- */
    const root = document.documentElement;
    function goToTop() {
        root.style.scrollBehavior = 'auto';
        window.scrollTo(0, 0);
        if (location.hash && history.replaceState) history.replaceState(null, '', location.pathname + location.search);
        const curtain = document.querySelector('.load-curtain');
        if (curtain) {
            curtain.style.animation = 'none';
            void curtain.offsetWidth;
            curtain.style.animation = '';
        }
        requestAnimationFrame(() => { root.style.scrollBehavior = ''; });
    }
    goToTop();
    window.addEventListener('pageshow', (event) => {
        if (event.persisted) goToTop();
    });

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    /* --- animated visualizer bars --- */
    function buildBars(container, count) {
        if (!container) return [];
        const bars = [];
        const frag = document.createDocumentFragment();
        for (let i = 0; i < count; i++) {
            const bar = document.createElement('i');
            frag.appendChild(bar);
            bars.push(bar);
        }
        container.appendChild(frag);
        return bars;
    }

    const musicBars = buildBars(document.getElementById('musicViz'), 34);

    function animateBars(bars, time, seed) {
        for (let i = 0; i < bars.length; i++) {
            const x = i / bars.length;
            const wave =
                Math.sin(time * 1.7 + x * 8.0 + seed) * 0.30 +
                Math.sin(time * 2.9 - x * 13.0 + seed * 1.7) * 0.22 +
                Math.sin(time * 0.7 + x * 3.0) * 0.20;
            const envelope = 0.45 + 0.55 * Math.sin(x * Math.PI);
            let value = (0.48 + wave) * envelope;
            value = Math.max(0.06, Math.min(1, value));
            bars[i].style.height = (value * 100).toFixed(1) + '%';
        }
    }

    if (!reducedMotion && musicBars.length) {
        let last = 0;
        function frame(now) {
            if (now - last > 70) {
                last = now;
                animateBars(musicBars, now / 1000, 2.1);
            }
            requestAnimationFrame(frame);
        }
        requestAnimationFrame(frame);
    }

    /* --- keep the ASCII banner exactly inside its card --- */
    const asciiBlocks = Array.from(document.querySelectorAll('.ascii-banner'));

    function fitAscii() {
        asciiBlocks.forEach((pre) => {
            const wrap = pre.parentElement;
            if (!wrap) return;
            pre.style.fontSize = '';
            const available = wrap.clientWidth;
            if (!available) return;
            const natural = pre.scrollWidth;
            if (!natural || natural <= available) return;
            const base = parseFloat(window.getComputedStyle(pre).fontSize) || 9;
            pre.style.fontSize = (base * (available / natural) * 0.98).toFixed(3) + 'px';
        });
    }

    if (asciiBlocks.length) {
        fitAscii();
        let asciiFrame = 0;
        window.addEventListener('resize', () => {
            cancelAnimationFrame(asciiFrame);
            asciiFrame = requestAnimationFrame(fitAscii);
        });
        if (document.fonts && document.fonts.ready) {
            document.fonts.ready.then(fitAscii).catch(() => {});
        }
    }

    /* --- loading progress (hero + download reference stay in sync) --- */
    const loadFills = Array.from(document.querySelectorAll('.lm-fill'));
    const loadPcts = Array.from(document.querySelectorAll('.lm-pct'));

    if (!reducedMotion && loadFills.length) {
        const cycle = 6500;
        function loadingFrame(now) {
            const t = (now % cycle) / cycle;
            const eased = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
            const pct = Math.round(6 + eased * 94);
            loadFills.forEach((fill) => { fill.style.width = pct + '%'; });
            loadPcts.forEach((label) => { label.textContent = pct + '%'; });
            requestAnimationFrame(loadingFrame);
        }
        requestAnimationFrame(loadingFrame);
    }

    /* --- interactive menu mocks (mirrors the in-app tabs) --- */
    document.querySelectorAll('.menu-mock').forEach((mmMock) => {
        if (!reducedMotion && window.matchMedia('(pointer: fine)').matches) {
            mmMock.addEventListener('mousemove', (event) => {
                const rect = mmMock.getBoundingClientRect();
                const px = (event.clientX - rect.left) / rect.width - 0.5;
                const py = (event.clientY - rect.top) / rect.height - 0.5;
                mmMock.style.transform =
                    'perspective(1200px) rotateX(' + (-py * 5).toFixed(2) + 'deg) rotateY(' + (px * 6).toFixed(2) + 'deg)';
            });
            mmMock.addEventListener('mouseleave', () => {
                mmMock.style.transform = '';
            });
        }

        /* --- clickable combo boxes inside the menu mock --- */
        const mmComboOptions = [
            ['Camera', 'ViewAngles', 'AtPlayer'],
            ['Head', 'Chest', 'Stomach', 'Arms', 'Legs'],
            ['Head', 'Closest', 'Crosshair', 'Distance'],
            ['Linear', 'Smooth', 'Silent', 'Jitter'],
            ['Normal Box', 'Corner Box', 'Solid Box', 'None'],
            ['Solid', 'Outline', 'Off'],
            ['Default', 'Small', 'Bold', 'Outline'],
            ['Bass Bars', 'Waveform', 'Spectrum', 'Off']
        ];
        let openCombo = null;

        function closeCombo() {
            if (!openCombo) return;
            const menu = openCombo.querySelector('.mm-combo-menu');
            if (menu) menu.remove();
            openCombo.classList.remove('is-open');
            openCombo.setAttribute('aria-expanded', 'false');
            openCombo = null;
        }

        function toggleCombo(combo) {
            if (openCombo === combo) {
                closeCombo();
                return;
            }
            closeCombo();
            const label = combo.querySelector('span');
            const current = label ? label.textContent.trim() : '';
            const options = combo._mmOptions || [];
            const menu = document.createElement('div');
            menu.className = 'mm-combo-menu';
            menu.setAttribute('role', 'listbox');
            options.forEach((value) => {
                const opt = document.createElement('div');
                const selected = value === current;
                opt.className = 'mm-combo-opt' + (selected ? ' is-selected' : '');
                opt.setAttribute('role', 'option');
                opt.setAttribute('aria-selected', String(selected));
                opt.textContent = value;
                opt.addEventListener('click', (event) => {
                    event.stopPropagation();
                    if (label) label.textContent = value;
                    closeCombo();
                });
                menu.appendChild(opt);
            });
            combo.appendChild(menu);
            combo.classList.add('is-open');
            combo.setAttribute('aria-expanded', 'true');
            openCombo = combo;
        }

        Array.from(mmMock.querySelectorAll('.mm-combo')).forEach((combo, index) => {
            combo._mmOptions = mmComboOptions[index % mmComboOptions.length];
            combo.setAttribute('role', 'button');
            combo.setAttribute('tabindex', '0');
            combo.setAttribute('aria-haspopup', 'listbox');
            combo.setAttribute('aria-expanded', 'false');
            combo.addEventListener('click', (event) => {
                event.stopPropagation();
                toggleCombo(combo);
            });
            combo.addEventListener('keydown', (event) => {
                if (event.key === 'Enter' || event.key === ' ') {
                    event.preventDefault();
                    toggleCombo(combo);
                } else if (event.key === 'Escape') {
                    closeCombo();
                }
            });
        });

        document.addEventListener('click', (event) => {
            if (openCombo && !openCombo.contains(event.target)) closeCombo();
        });

        const mmNavs = Array.from(mmMock.querySelectorAll('.mm-nav'));
        const mmTabbar = mmMock.querySelector('.mm-tabbar');
        if (!mmNavs.length || !mmTabbar) return;
        const mmStates = Array.from(mmMock.querySelectorAll('.mm-state'));
        const mmGroups = [
            { label: 'Combat', subs: ['Aimbot', 'Triggerbot', 'Hitbox'] },
            { label: 'Visuals', subs: ['ESP', 'Colours', 'Teams'] },
            { label: 'Misc', subs: ['Local', 'Movement'] },
            { label: 'Configs', subs: ['Manage'] }
        ];

        let mmGroup = 0;
        let mmSub = 0;
        let mmButtons = [];
        let mmPill = null;

        function mmPlacePill(snap) {
            if (!mmPill || !mmButtons[mmSub]) return;
            const button = mmButtons[mmSub];
            if (snap) mmPill.style.transition = 'none';
            mmPill.style.left = button.offsetLeft + 'px';
            mmPill.style.width = button.offsetWidth + 'px';
            if (snap) {
                void mmPill.offsetWidth;
                mmPill.style.transition = '';
            }
        }

        function mmRenderTabs() {
            mmTabbar.textContent = '';
            mmPill = document.createElement('span');
            mmPill.className = 'mm-pill';
            mmTabbar.appendChild(mmPill);

            mmButtons = mmGroups[mmGroup].subs.map((label, index) => {
                const button = document.createElement('button');
                button.type = 'button';
                button.className = 'mm-tab';
                button.textContent = label;
                button.setAttribute('role', 'tab');
                button.addEventListener('click', () => mmSelect(mmGroup, index));
                mmTabbar.appendChild(button);
                return button;
            });

            mmPlacePill(true);
        }

        function mmSelect(group, sub) {
            closeCombo();
            mmGroup = group;
            mmSub = sub;

            mmNavs.forEach((nav, index) => {
                const active = index === group;
                nav.classList.toggle('is-active', active);
                nav.setAttribute('aria-pressed', String(active));
            });

            if (mmTabbar.dataset.group !== String(group)) {
                mmTabbar.dataset.group = String(group);
                mmRenderTabs();
            }

            mmButtons.forEach((button, index) => {
                const active = index === sub;
                button.classList.toggle('is-active', active);
                button.setAttribute('aria-selected', String(active));
                button.tabIndex = active ? 0 : -1;
            });

            mmStates.forEach((state) => {
                const active =
                    state.dataset.group === String(group) &&
                    state.dataset.sub === String(sub);
                state.classList.toggle('is-active', active);
            });

            mmPlacePill(false);
        }

        mmNavs.forEach((nav, index) => {
            nav.setAttribute('aria-pressed', String(index === 0));
            nav.addEventListener('click', () => {
                if (index === mmGroup) return;
                mmSelect(index, 0);
            });
        });

        mmTabbar.addEventListener('keydown', (event) => {
            if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;
            event.preventDefault();
            const count = mmGroups[mmGroup].subs.length;
            const next = event.key === 'ArrowRight'
                ? (mmSub + 1) % count
                : (mmSub - 1 + count) % count;
            mmSelect(mmGroup, next);
            mmButtons[next].focus();
        });

        if ('ResizeObserver' in window) {
            new ResizeObserver(() => mmPlacePill(true)).observe(mmMock);
        } else {
            window.addEventListener('resize', () => mmPlacePill(true));
        }

        mmSelect(0, 0);
    });

    /* --- scroll fade: opacity grows as sections move up the viewport --- */
    const revealItems = Array.from(document.querySelectorAll('.reveal'));
    if (reducedMotion) {
        revealItems.forEach((el) => el.classList.add('visible'));
    } else if (revealItems.length) {
        revealItems.forEach((el) => el.classList.add('scroll-fade'));

        let revealFrame = 0;
        function updateReveal() {
            const vh = window.innerHeight;
            revealItems.forEach((el) => {
                if (el.dataset.revealDone === '1') return;
                const rect = el.getBoundingClientRect();
                const start = vh * 1.0;
                const end = vh * 0.35;
                const p = Math.max(0, Math.min(1, (start - rect.top) / (start - end)));
                const eased = p * p * (3 - 2 * p);
                const inv = 1 - eased;
                el.style.opacity = (0.04 + 0.96 * eased).toFixed(3);
                el.style.transform = 'translateY(' + (inv * 34).toFixed(1) + 'px)';
                el.style.filter = 'blur(' + (inv * 6).toFixed(1) + 'px)';
                if (p >= 1) {
                    el.dataset.revealDone = '1';
                    el.classList.remove('scroll-fade');
                    el.classList.add('visible');
                    el.style.opacity = '';
                    el.style.transform = '';
                    el.style.filter = '';
                }
            });
        }
        function requestReveal() {
            if (revealFrame) return;
            revealFrame = requestAnimationFrame(() => {
                revealFrame = 0;
                updateReveal();
            });
        }
        window.addEventListener('scroll', requestReveal, { passive: true });
        window.addEventListener('resize', requestReveal);
        updateReveal();
    }

    /* --- animated anchor scrolling + progress + target focus --- */
    const progress = document.querySelector('.scroll-progress');
    function updateProgress() {
        if (!progress) return;
        const max = document.documentElement.scrollHeight - window.innerHeight;
        const ratio = max > 0 ? Math.max(0, Math.min(1, window.scrollY / max)) : 0;
        progress.style.transform = 'scaleX(' + ratio.toFixed(4) + ')';
    }
    updateProgress();
    window.addEventListener('scroll', updateProgress, { passive: true });
    window.addEventListener('resize', updateProgress);

    let anchorFrame = 0;
    document.querySelectorAll('a[href^="#"]').forEach((link) => {
        link.addEventListener('click', (event) => {
            if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
            const hash = link.getAttribute('href');
            if (!hash || hash === '#') return;
            const target = document.querySelector(hash);
            if (!target) return;
            event.preventDefault();

            const header = document.querySelector('.site-header');
            const offset = hash === '#top' ? 0 : (header ? header.offsetHeight + 16 : 92);
            const max = document.documentElement.scrollHeight - window.innerHeight;
            const start = window.scrollY;
            const end = hash === '#top'
                ? 0
                : Math.max(0, Math.min(max, target.getBoundingClientRect().top + start - offset));

            const previousBehavior = root.style.scrollBehavior;
            root.style.scrollBehavior = 'auto';
            if (anchorFrame) cancelAnimationFrame(anchorFrame);

            const duration = 780;
            const started = performance.now();
            function step(now) {
                const t = Math.max(0, Math.min(1, (now - started) / duration));
                const eased = t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
                window.scrollTo(0, start + (end - start) * eased);
                if (t < 1) {
                    anchorFrame = requestAnimationFrame(step);
                    return;
                }
                anchorFrame = 0;
                root.style.scrollBehavior = '';
            }
            anchorFrame = requestAnimationFrame(step);
        });
    });

    /* --- mobile menu --- */
    const toggle = document.getElementById('menuToggle');
    const nav = document.getElementById('nav');
    if (toggle && nav) {
        toggle.addEventListener('click', () => {
            const open = nav.classList.toggle('open');
            toggle.setAttribute('aria-expanded', String(open));
            toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
        });
        nav.querySelectorAll('a').forEach((link) => {
            link.addEventListener('click', () => {
                nav.classList.remove('open');
                toggle.setAttribute('aria-expanded', 'false');
            });
        });
    }

    /* --- scroll spy --- */
    const links = Array.from(document.querySelectorAll('.nav-link'));
    const sections = links
        .map((link) => document.querySelector(link.getAttribute('href')))
        .filter(Boolean);
    if ('IntersectionObserver' in window && sections.length) {
        const spy = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                if (!entry.isIntersecting) return;
                links.forEach((link) => {
                    link.classList.toggle('active', link.getAttribute('href') === '#' + entry.target.id);
                });
            });
        }, { rootMargin: '-30% 0px -60% 0px' });
        sections.forEach((section) => spy.observe(section));
    }

    /* --- FAQ accordion --- */
    document.querySelectorAll('.faq-item button').forEach((button) => {
        button.addEventListener('click', () => {
            const panel = button.nextElementSibling;
            const isOpen = button.getAttribute('aria-expanded') === 'true';

            document.querySelectorAll('.faq-item button').forEach((other) => {
                other.setAttribute('aria-expanded', 'false');
                other.nextElementSibling.style.maxHeight = '0px';
            });

            if (!isOpen) {
                button.setAttribute('aria-expanded', 'true');
                panel.style.maxHeight = panel.scrollHeight + 20 + 'px';
            }
        });
    });

    /* --- footer year --- */
    const year = document.getElementById('year');
    if (year) year.textContent = String(new Date().getFullYear());
})();
