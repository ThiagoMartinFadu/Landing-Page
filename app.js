document.addEventListener('DOMContentLoaded', () => {

    // ══════════════════════════════════════════
    // 1. SCROLL REVEAL — Intersection Observer
    // ══════════════════════════════════════════
    const revealEls = document.querySelectorAll('.reveal');
    const revealObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                revealObserver.unobserve(entry.target);
            }
        });
    }, { threshold: 0.12 });

    revealEls.forEach(el => revealObserver.observe(el));

    // ══════════════════════════════════════════
    // 2. HEADER — scroll state
    // ══════════════════════════════════════════
    const header = document.getElementById('site-header');
    window.addEventListener('scroll', () => {
        header.classList.toggle('scrolled', window.scrollY > 60);
    }, { passive: true });

    // ══════════════════════════════════════════
    // 3. MANUAL CAROUSEL
    // ══════════════════════════════════════════
    const slides = document.querySelectorAll('.carousel-slide');
    const dots   = document.querySelectorAll('.carousel-dot');
    let current  = 0;
    let autoPlayTimer = null;

    function goTo(index) {
        // Update aria-selected on dots
        dots[current].setAttribute('aria-selected', 'false');
        slides[current].classList.remove('active');
        dots[current].classList.remove('active');
        current = (index + slides.length) % slides.length;
        slides[current].classList.add('active');
        dots[current].classList.add('active');
        dots[current].setAttribute('aria-selected', 'true');
    }

    function startAutoPlay() {
        stopAutoPlay();
        autoPlayTimer = setInterval(() => { goTo(current + 1); }, 6000);
    }

    function stopAutoPlay() {
        if (autoPlayTimer) { clearInterval(autoPlayTimer); autoPlayTimer = null; }
    }

    dots.forEach(dot => {
        dot.addEventListener('click', () => {
            goTo(parseInt(dot.dataset.index));
            startAutoPlay(); // Reset timer on manual interaction
        });
        // Keyboard support for dots
        dot.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                goTo(parseInt(dot.dataset.index));
                startAutoPlay();
            }
        });
    });

    // Arrow buttons
    const prevBtn = document.getElementById('carousel-prev');
    const nextBtn = document.getElementById('carousel-next');
    if (prevBtn) {
        prevBtn.addEventListener('click', () => { goTo(current - 1); startAutoPlay(); });
    }
    if (nextBtn) {
        nextBtn.addEventListener('click', () => { goTo(current + 1); startAutoPlay(); });
    }

    // Keyboard arrow key navigation
    const carouselSection = document.getElementById('escenarios');
    if (carouselSection) {
        carouselSection.addEventListener('keydown', (e) => {
            if (e.key === 'ArrowRight') { goTo(current + 1); startAutoPlay(); }
            if (e.key === 'ArrowLeft')  { goTo(current - 1); startAutoPlay(); }
        });

        // Pause auto-play on hover / focus within carousel
        carouselSection.addEventListener('mouseenter', stopAutoPlay);
        carouselSection.addEventListener('mouseleave', startAutoPlay);
        carouselSection.addEventListener('focusin',    stopAutoPlay);
        carouselSection.addEventListener('focusout',   startAutoPlay);

        // Touch swipe
        let touchStartX = 0;
        let touchEndX = 0;
        carouselSection.addEventListener('touchstart', (e) => {
            touchStartX = e.changedTouches[0].clientX;
        }, { passive: true });
        carouselSection.addEventListener('touchend', (e) => {
            touchEndX = e.changedTouches[0].clientX;
            const swipeThreshold = 50;
            if (touchEndX < touchStartX - swipeThreshold) { goTo(current + 1); startAutoPlay(); }
            else if (touchEndX > touchStartX + swipeThreshold) { goTo(current - 1); startAutoPlay(); }
        }, { passive: true });
    }

    if (slides.length > 0) {
        goTo(0);
        startAutoPlay();
    }

    // ══════════════════════════════════════════
    // 4. FAQ ACCORDION
    // ══════════════════════════════════════════
    const faqItems = document.querySelectorAll('.faq-item');

    faqItems.forEach(item => {
        const q = item.querySelector('.faq-q');
        const a = item.querySelector('.faq-a');

        function toggleFAQ() {
            const isOpen = item.classList.contains('active');

            // Close all
            faqItems.forEach(i => {
                i.classList.remove('active');
                const ans = i.querySelector('.faq-a');
                const btn = i.querySelector('.faq-q');
                if (ans) ans.style.maxHeight = null;
                if (btn) btn.setAttribute('aria-expanded', 'false');
            });

            // Open clicked if it was closed
            if (!isOpen) {
                item.classList.add('active');
                a.style.maxHeight = a.scrollHeight + 'px';
                q.setAttribute('aria-expanded', 'true');
            }
        }

        if (q) {
            q.addEventListener('click', toggleFAQ);
            // No need for keydown — it's now a <button> element
        }
    });

    // ══════════════════════════════════════════
    // 5. INTERACTIVE RADIAL GLOW (SPOTLIGHT)
    // ══════════════════════════════════════════
    const interactiveCards = document.querySelectorAll('.compromiso-item, .module-row, .accesorio-card, .faq-item');
    interactiveCards.forEach(card => {
        let rafId = null;
        card.addEventListener('mousemove', (e) => {
            if (rafId) return;
            rafId = requestAnimationFrame(() => {
                const rect = card.getBoundingClientRect();
                card.style.setProperty('--mouse-x', `${e.clientX - rect.left}px`);
                card.style.setProperty('--mouse-y', `${e.clientY - rect.top}px`);
                rafId = null;
            });
        });
    });

    // ══════════════════════════════════════════
    // 6. INTERACTIVE DIAGRAM LABELS (BUTTONS)
    // ══════════════════════════════════════════
    const labels = document.querySelectorAll('.interactive-label');
    const mobileTitle = document.querySelector('.desc-card-title');
    const mobileText = document.querySelector('.desc-card-text');

    function activateLabel(label) {
        const isActive = label.classList.contains('active');

        // Close all
        labels.forEach(l => {
            if (l !== label) {
                l.classList.remove('active');
                l.setAttribute('aria-expanded', 'false');
            }
        });

        // Toggle active state
        const nextState = !isActive;
        label.classList.toggle('active', nextState);
        label.setAttribute('aria-expanded', nextState ? 'true' : 'false');

        // Update mobile card
        if (mobileTitle && mobileText) {
            if (nextState) {
                const titleText = label.querySelector('.part-num').textContent;
                const descText = label.querySelector('.part-desc').textContent.trim();
                mobileTitle.textContent = titleText;
                mobileText.textContent = descText;
            } else {
                mobileTitle.textContent = 'Seleccioná un componente';
                mobileText.textContent = 'Tocá los números para ver la información de cada pieza.';
            }
        }
    }

    labels.forEach(label => {
        label.addEventListener('click', (e) => {
            if (e.target.closest('.part-btn-wrap') || e.target.closest('.part-num')) {
                activateLabel(label);
            }
        });
        // Keyboard support for anatomy diagram labels
        label.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                activateLabel(label);
            }
        });
    });

    // Close on click outside
    document.addEventListener('click', (e) => {
        if (!e.target.closest('.interactive-label')) {
            labels.forEach(l => {
                l.classList.remove('active');
                l.setAttribute('aria-expanded', 'false');
            });
            if (mobileTitle && mobileText) {
                mobileTitle.textContent = 'Seleccioná un componente';
                mobileText.textContent = 'Tocá los números para ver la información de cada pieza.';
            }
        }
        // Also close mobile nav if open
        if (header && header.classList.contains('nav-open') && !e.target.closest('#site-header')) {
            header.classList.remove('nav-open');
            const navToggle = document.querySelector('.mobile-nav-toggle');
            if (navToggle) {
                navToggle.setAttribute('aria-expanded', 'false');
                navToggle.setAttribute('aria-label', 'Abrir menú');
                const icon = navToggle.querySelector('i') || navToggle.querySelector('svg');
                if (icon) {
                    icon.setAttribute('data-lucide', 'menu');
                    if (window.lucide) window.lucide.createIcons();
                }
            }
        }
    });

    // ══════════════════════════════════════════
    // 7. CARD FLIP — Wacaco Ecosystem Cards
    // ══════════════════════════════════════════
    const accesorioCards = document.querySelectorAll('.accesorio-card');
    accesorioCards.forEach(card => {
        card.addEventListener('click', () => {
            card.classList.toggle('flipped');
        });
        // Keyboard support
        card.setAttribute('tabindex', '0');
        card.setAttribute('role', 'button');
        card.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                card.classList.toggle('flipped');
            }
        });
    });

    // ══════════════════════════════════════════
    // 8. MOBILE MENU INTERACTION
    // ══════════════════════════════════════════
    const navToggle = document.querySelector('.mobile-nav-toggle');
    const siteHeader = document.getElementById('site-header');
    
    if (navToggle && siteHeader) {
        navToggle.addEventListener('click', (e) => {
            e.stopPropagation();
            const isOpen = siteHeader.classList.contains('nav-open');
            siteHeader.classList.toggle('nav-open', !isOpen);
            navToggle.setAttribute('aria-expanded', !isOpen);
            navToggle.setAttribute('aria-label', isOpen ? 'Abrir menú' : 'Cerrar menú');
            
            // Change Lucide icon
            const icon = navToggle.querySelector('i') || navToggle.querySelector('svg');
            if (icon) {
                icon.setAttribute('data-lucide', isOpen ? 'menu' : 'x');
                if (window.lucide) window.lucide.createIcons();
            }
        });

        // Close menu on nav link click
        const navLinks = siteHeader.querySelectorAll('nav a');
        navLinks.forEach(link => {
            link.addEventListener('click', () => {
                siteHeader.classList.remove('nav-open');
                navToggle.setAttribute('aria-expanded', 'false');
                navToggle.setAttribute('aria-label', 'Abrir menú');
                const icon = navToggle.querySelector('i') || navToggle.querySelector('svg');
                if (icon) {
                    icon.setAttribute('data-lucide', 'menu');
                    if (window.lucide) window.lucide.createIcons();
                }
            });
        });
    }

    // ══════════════════════════════════════════
    // 9. SCROLL-DRIVEN STAGGERED ASSEMBLY & REVEAL
    // ══════════════════════════════════════════
    const diagramCenter = document.querySelector('.diagram-interactive-center');
    const layers = {
        1: document.querySelector('.anatomia-interactive-img.layer-1'),
        2: document.querySelector('.anatomia-interactive-img.layer-2'),
        3: document.querySelector('.anatomia-interactive-img.layer-3'),
        4: document.querySelector('.anatomia-interactive-img.layer-4')
    };
    const indicators = {
        1: document.querySelector('.interactive-label.item-taza'),
        2: document.querySelector('.interactive-label.item-boton'),
        3: document.querySelector('.interactive-label.item-filtro'),
        4: document.querySelector('.interactive-label.item-tanque')
    };

    if (diagramCenter && layers[1] && layers[2] && layers[3] && layers[4]) {
        let isRunning = false;
        
        function updateAssembly() {
            const rect = diagramCenter.getBoundingClientRect();
            const isMobile = window.innerWidth < 1024;
            const viewportHeight = window.innerHeight;
            
            let progress = 0;
            const startScroll = isMobile ? (viewportHeight - 80) : (viewportHeight - 150);
            const endScroll = isMobile ? -180 : -350;
            
            if (rect.top > startScroll) {
                progress = 0;
            } else if (rect.top < endScroll) {
                progress = 1;
            } else {
                progress = (startScroll - rect.top) / (startScroll - endScroll);
            }
            
            // Define active stagger ranges of progress for each layer's image slide-in (appear one by one)
            const imageRanges = {
                1: { start: 0.0,  end: 0.18 },
                2: { start: 0.25, end: 0.43 },
                3: { start: 0.50, end: 0.68 },
                4: { start: 0.75, end: 0.93 }
            };

            // Define active ranges for buttons (fade-in only starts after image slide-in completes)
            const buttonRanges = {
                1: { start: 0.18, end: 0.25 },
                2: { start: 0.43, end: 0.50 },
                3: { start: 0.68, end: 0.75 },
                4: { start: 0.93, end: 1.0 }
            };
            
            // Exploded start translates (Y axis) - Vertical mechanical assembly along the main axis
            const startTranslateY = {
                1: isMobile ? -25 : -40,   // Taza moves down
                2: isMobile ? -15 : -20,   // Cuerpo moves down slightly
                3: isMobile ? 15 : 20,     // Filtro moves up slightly
                4: isMobile ? 25 : 40      // Tanque moves up
            };
            
            for (let i = 1; i <= 4; i++) {
                // 1. Calculate image slide-in progress
                let localImgProgress = 0;
                const imgRange = imageRanges[i];
                if (progress < imgRange.start) {
                    localImgProgress = 0;
                } else if (progress > imgRange.end) {
                    localImgProgress = 1;
                } else {
                    localImgProgress = (progress - imgRange.start) / (imgRange.end - imgRange.start);
                }
                const easeImg = localImgProgress * localImgProgress * (3 - 2 * localImgProgress);
                
                // 2. Calculate button fade-in progress
                let localBtnProgress = 0;
                const btnRange = buttonRanges[i];
                if (progress < btnRange.start) {
                    localBtnProgress = 0;
                } else if (progress > btnRange.end) {
                    localBtnProgress = 1;
                } else {
                    localBtnProgress = (progress - btnRange.start) / (btnRange.end - btnRange.start);
                }
                const easeBtn = localBtnProgress * localBtnProgress * (3 - 2 * localBtnProgress);
                
                // Apply to image layer (vertical mechanical assembly)
                const startY = startTranslateY[i];
                const y = startY + easeImg * (0 - startY);
                if (layers[i]) {
                    layers[i].style.opacity = easeImg;
                    layers[i].style.transform = `translateZ(0) translateY(${y}px)`;
                }
                
                // Apply to interactive label (opacity + elegant horizontal glide-in)
                if (indicators[i]) {
                    indicators[i].style.opacity = easeBtn;
                    
                    // Left-side indicators (1 and 3) slide from left (-20px) to 0
                    // Right-side indicators (2 and 4) slide from right (20px) to 0
                    const isLeftSide = (i === 1 || i === 3);
                    const startX = isLeftSide ? -20 : 20;
                    const x = startX + easeBtn * (0 - startX);
                    indicators[i].style.transform = `translateZ(0) translateX(${x}px)`;
                    
                    indicators[i].style.pointerEvents = easeBtn > 0.5 ? 'auto' : 'none';
                    // Sync aria-hidden for screen readers
                    indicators[i].setAttribute('aria-hidden', easeBtn > 0.5 ? 'false' : 'true');

                    // Automatically activate label and show text on scroll
                    const wasActive = indicators[i].classList.contains('active');
                    if (easeBtn > 0.5) {
                        indicators[i].classList.add('active');
                        indicators[i].setAttribute('aria-expanded', 'true');
                        
                        // Update mobile card only when this indicator JUST became active
                        // (so the card shows the most recently triggered component, not always the last one)
                        if (!wasActive && mobileTitle && mobileText && isMobile) {
                            const titleText = indicators[i].querySelector('.part-num').textContent;
                            const descText = indicators[i].querySelector('.part-desc').textContent.trim();
                            mobileTitle.textContent = titleText;
                            mobileText.textContent = descText;
                        }
                    } else {
                        indicators[i].classList.remove('active');
                        indicators[i].setAttribute('aria-expanded', 'false');
                    }
                }
            }
            
            isRunning = false;
        }

        window.addEventListener('scroll', () => {
            if (!isRunning) {
                isRunning = true;
                requestAnimationFrame(updateAssembly);
            }
        }, { passive: true });
        
        // Run once on load
        updateAssembly();
        
        // Debounced resize handler
        let resizeTimer = null;
        window.addEventListener('resize', () => {
            if (resizeTimer) clearTimeout(resizeTimer);
            resizeTimer = setTimeout(updateAssembly, 100);
        }, { passive: true });
    }

});
