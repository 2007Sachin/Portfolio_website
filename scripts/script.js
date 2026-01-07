// ================== ASTRALAB-STYLE ANIMATIONS ==================

// Initialize Lucide Icons
document.addEventListener('DOMContentLoaded', () => {
    lucide.createIcons();
    initNavbar();
    initMobileMenu();
    initScrollAnimations();
    initCounterAnimations();
    initSmoothScroll();
});

// -------------------- Navbar Scroll Effect --------------------
function initNavbar() {
    const navbar = document.getElementById('navbar');
    let lastScroll = 0;

    window.addEventListener('scroll', () => {
        const currentScroll = window.pageYOffset;

        // Add/remove scrolled class
        if (currentScroll > 50) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }

        lastScroll = currentScroll;
    });
}

// -------------------- Mobile Menu --------------------
function initMobileMenu() {
    const navToggle = document.getElementById('nav-toggle');
    const navMenu = document.getElementById('nav-menu');
    const navLinks = document.querySelectorAll('.nav-link');

    navToggle.addEventListener('click', () => {
        navMenu.classList.toggle('active');
        navToggle.classList.toggle('active');
        document.body.style.overflow = navMenu.classList.contains('active') ? 'hidden' : '';
    });

    navLinks.forEach(link => {
        link.addEventListener('click', () => {
            navMenu.classList.remove('active');
            navToggle.classList.remove('active');
            document.body.style.overflow = '';
        });
    });
}

// -------------------- Scroll Animations --------------------
function initScrollAnimations() {
    const observerOptions = {
        root: null,
        rootMargin: '0px 0px -100px 0px',
        threshold: 0.1
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');

                // Unobserve after animation
                if (!entry.target.classList.contains('keep-observing')) {
                    observer.unobserve(entry.target);
                }
            }
        });
    }, observerOptions);

    // Observe all animated elements
    const animatedElements = document.querySelectorAll(
        '.fade-in, .fade-in-left, .fade-in-right, .scale-in'
    );

    animatedElements.forEach(el => {
        observer.observe(el);
    });
}

// -------------------- Counter Animations --------------------
function initCounterAnimations() {
    const counters = document.querySelectorAll('.stat-value');

    const observerOptions = {
        threshold: 0.5
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                animateCounter(entry.target);
                observer.unobserve(entry.target);
            }
        });
    }, observerOptions);

    counters.forEach(counter => {
        observer.observe(counter);
    });
}

function animateCounter(element) {
    const text = element.textContent;
    const hasPercent = text.includes('%');
    const hasPlus = text.includes('+');
    const target = parseInt(text.replace(/[^0-9]/g, ''));

    if (isNaN(target)) return;

    let current = 0;
    const increment = target / 60;
    const duration = 1500;
    const stepTime = duration / 60;

    const timer = setInterval(() => {
        current += increment;
        if (current >= target) {
            current = target;
            clearInterval(timer);
        }

        let displayValue = Math.round(current);
        if (hasPlus) displayValue = displayValue + '+';
        if (hasPercent) displayValue = displayValue + '%';

        element.textContent = displayValue;
    }, stepTime);
}

// -------------------- Smooth Scroll --------------------
function initSmoothScroll() {
    const links = document.querySelectorAll('a[href^="#"]');

    links.forEach(link => {
        link.addEventListener('click', (e) => {
            const href = link.getAttribute('href');

            if (href === '#') return;

            e.preventDefault();

            const target = document.querySelector(href);

            if (target) {
                const navHeight = document.getElementById('navbar').offsetHeight;
                const targetPosition = target.getBoundingClientRect().top + window.pageYOffset - navHeight - 20;

                window.scrollTo({
                    top: targetPosition,
                    behavior: 'smooth'
                });
            }
        });
    });
}

// -------------------- Parallax Effect (Optional) --------------------
function initParallax() {
    const hero = document.querySelector('.hero-bg');

    if (hero) {
        window.addEventListener('scroll', () => {
            const scrolled = window.pageYOffset;
            hero.style.transform = `translateY(${scrolled * 0.3}px)`;
        });
    }
}

// -------------------- Throttle Utility --------------------
function throttle(func, limit) {
    let inThrottle;
    return function (...args) {
        if (!inThrottle) {
            func.apply(this, args);
            inThrottle = true;
            setTimeout(() => inThrottle = false, limit);
        }
    };
}

// -------------------- Magnetic Button Effect (Optimized) --------------------
function initMagneticButtons() {
    const buttons = document.querySelectorAll('.btn-primary');

    buttons.forEach(btn => {
        const handleMove = throttle((e) => {
            const rect = btn.getBoundingClientRect();
            const x = e.clientX - rect.left - rect.width / 2;
            const y = e.clientY - rect.top - rect.height / 2;
            btn.style.transform = `translate(${x * 0.1}px, ${y * 0.1}px)`;
        }, 16); // ~60fps

        btn.addEventListener('mousemove', handleMove, { passive: true });
        btn.addEventListener('mouseleave', () => {
            btn.style.transform = 'translate(0, 0)';
        });
    });
}

// -------------------- Card Tilt Effect (Optimized) --------------------
function initTiltEffect() {
    // Only enable on devices with fine pointer (not touch)
    if (window.matchMedia('(pointer: fine)').matches === false) return;

    const cards = document.querySelectorAll('.project-card, .skill-category.glowing, .case-study-card');

    cards.forEach(card => {
        const handleMove = throttle((e) => {
            const rect = card.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            const centerX = rect.width / 2;
            const centerY = rect.height / 2;

            // Reduced intensity for smoother feel
            const rotateX = (y - centerY) / 40;
            const rotateY = (centerX - x) / 40;

            card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-4px)`;
        }, 32); // ~30fps for tilt

        card.addEventListener('mousemove', handleMove, { passive: true });
        card.addEventListener('mouseleave', () => {
            card.style.transform = '';
        });
    });
}

// -------------------- Typing Effect --------------------
function typeWriter(element, text, speed = 50) {
    let i = 0;
    element.textContent = '';

    function type() {
        if (i < text.length) {
            element.textContent += text.charAt(i);
            i++;
            setTimeout(type, speed);
        }
    }

    type();
}

// -------------------- Active Nav Link Highlight --------------------
function initActiveNavHighlight() {
    const sections = document.querySelectorAll('section[id]');
    const navLinks = document.querySelectorAll('.nav-link');

    window.addEventListener('scroll', () => {
        let current = '';

        sections.forEach(section => {
            const sectionTop = section.offsetTop;
            const sectionHeight = section.clientHeight;

            if (window.pageYOffset >= sectionTop - 200) {
                current = section.getAttribute('id');
            }
        });

        navLinks.forEach(link => {
            link.classList.remove('active');
            if (link.getAttribute('href') === `#${current}`) {
                link.classList.add('active');
            }
        });
    });
}

// Initialize additional effects after DOM is fully loaded
window.addEventListener('load', () => {
    // Enhanced effects enabled (Framer-style aesthetic)
    initParallax();
    initMagneticButtons();
    initTiltEffect(); // Enabled: 3D perspective tilt on cards
    initCustomCursor(); // Enabled: Premium dot + ring cursor
    initActiveNavHighlight();
    initHeroTextReveal();
    initGlowingCards(); // New: Animated glow on featured cards
});

// -------------------- Hero Text Reveal (Apple-style) --------------------
function initHeroTextReveal() {
    const heroTitle = document.querySelector('.hero-title');
    const heroDescription = document.querySelector('.hero-description');
    const heroBadge = document.querySelector('.hero-badge');
    const heroCta = document.querySelector('.hero-cta');

    // Add reveal classes with staggered timing
    setTimeout(() => {
        if (heroBadge) heroBadge.classList.add('revealed');
    }, 200);

    setTimeout(() => {
        if (heroTitle) heroTitle.classList.add('revealed');
    }, 400);

    setTimeout(() => {
        if (heroDescription) heroDescription.classList.add('revealed');
    }, 700);

    setTimeout(() => {
        if (heroCta) heroCta.classList.add('revealed');
    }, 900);
}

// -------------------- Preloader (Optional) --------------------
function hidePreloader() {
    const preloader = document.getElementById('preloader');
    if (preloader) {
        preloader.style.opacity = '0';
        setTimeout(() => {
            preloader.style.display = 'none';
        }, 500);
    }
}

// -------------------- Cursor Effect (Optimized with RAF) --------------------
function initCustomCursor() {
    // Skip on touch devices
    if (window.matchMedia('(pointer: coarse)').matches) return;

    const cursor = document.createElement('div');
    cursor.className = 'custom-cursor';
    document.body.appendChild(cursor);

    const cursorDot = document.createElement('div');
    cursorDot.className = 'cursor-dot';
    document.body.appendChild(cursorDot);

    let mouseX = 0, mouseY = 0;
    let cursorX = 0, cursorY = 0;
    let dotX = 0, dotY = 0;
    let rafId = null;

    // Use RAF for smooth cursor animation
    function animateCursor() {
        // Smooth follow for outer ring
        cursorX += (mouseX - cursorX) * 0.15;
        cursorY += (mouseY - cursorY) * 0.15;
        cursor.style.left = cursorX + 'px';
        cursor.style.top = cursorY + 'px';

        // Faster follow for dot
        dotX += (mouseX - dotX) * 0.3;
        dotY += (mouseY - dotY) * 0.3;
        cursorDot.style.left = dotX + 'px';
        cursorDot.style.top = dotY + 'px';

        rafId = requestAnimationFrame(animateCursor);
    }

    document.addEventListener('mousemove', (e) => {
        mouseX = e.clientX;
        mouseY = e.clientY;
    }, { passive: true });

    // Start animation loop
    animateCursor();

    // Add hover effect for interactive elements
    const hoverElements = document.querySelectorAll('a, button, .project-card, .currently-card');

    hoverElements.forEach(el => {
        el.addEventListener('mouseenter', () => cursor.classList.add('hover'), { passive: true });
        el.addEventListener('mouseleave', () => cursor.classList.remove('hover'), { passive: true });
    });

    // Cleanup on page hide
    document.addEventListener('visibilitychange', () => {
        if (document.hidden && rafId) {
            cancelAnimationFrame(rafId);
        } else {
            animateCursor();
        }
    });
}

// -------------------- Glowing Cards Effect --------------------
function initGlowingCards() {
    // Simplified: No mouse tracking for better performance
    // The glow effect is now purely CSS-based (hover state)
    return;
}

// -------------------- Text Scramble Effect --------------------
function scrambleText(element, finalText, duration = 1000) {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    const steps = 20;
    const stepDuration = duration / steps;
    let step = 0;

    const interval = setInterval(() => {
        let scrambled = '';
        for (let i = 0; i < finalText.length; i++) {
            if (i < (step / steps) * finalText.length) {
                scrambled += finalText[i];
            } else {
                scrambled += chars[Math.floor(Math.random() * chars.length)];
            }
        }
        element.textContent = scrambled;
        step++;

        if (step > steps) {
            clearInterval(interval);
            element.textContent = finalText;
        }
    }, stepDuration);
}
