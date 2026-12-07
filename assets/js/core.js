/**
 * Core Portfolio Logic
 * Handles smooth scrolling, custom cursor, and global state.
 */

document.addEventListener('DOMContentLoaded', () => {
    initNavigation();
    initLenis();
    initCustomCursor();
});

function initLenis() {
    const lenis = new Lenis({
        duration: 1.2,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        orientation: 'vertical',
        gestureOrientation: 'vertical',
        smoothWheel: true,
        wheelMultiplier: 1,
        smoothTouch: false,
        touchMultiplier: 2,
        infinite: false,
    });

    // Wire Lenis into GSAP's ticker so ScrollTrigger and smooth scroll stay in sync
    gsap.ticker.add((time) => {
        lenis.raf(time * 1000); // GSAP time is in seconds, Lenis expects milliseconds
    });

    gsap.ticker.lagSmoothing(0); // Prevent GSAP from catching up after tab switch/blur
}

function initCustomCursor() {
    const cursor = document.getElementById('custom-cursor');

    window.addEventListener('mousemove', (e) => {
        gsap.to(cursor, {
            x: e.clientX,
            y: e.clientY,
            duration: 0.3,
            ease: 'power3.out'
        });
    });

    // Guard: don't let cursor hover effects fire during the hero entrance animation.
    // Hero timeline takes ~1.8s total — wait 2s before enabling hover expansion
    // so GSAP's clearProps has already fired on the buttons.
    let heroReady = false;
    setTimeout(() => { heroReady = true; }, 2000);

    // Expand cursor on hoverable elements
    const hoverables = document.querySelectorAll('a, button, .glass, .magnetic-btn');
    hoverables.forEach(el => {
        el.addEventListener('mouseenter', () => {
            if (!heroReady) return;
            gsap.to(cursor, {
                width: 40,
                height: 40,
                backgroundColor: 'rgba(0, 229, 255, 0.2)',
                borderColor: 'transparent',
                duration: 0.3,
                ease: 'power2.out'
            });
        });
        el.addEventListener('mouseleave', () => {
            if (!heroReady) return;
            gsap.to(cursor, {
                width: 20,
                height: 20,
                backgroundColor: 'transparent',
                borderColor: '#00E5FF',
                duration: 0.3,
                ease: 'power2.out'
            });
        });
    });
}

function initNavigation() {
    const nav = document.getElementById('main-nav');

    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            nav.classList.add('py-4', 'bg-deep-black/80', 'backdrop-blur-md', 'border-b', 'border-white/10');
            nav.classList.remove('py-6');
        } else {
            nav.classList.remove('py-4', 'bg-deep-black/80', 'backdrop-blur-md', 'border-b', 'border-white/10');
            nav.classList.add('py-6');
        }
    });

    // Mobile menu trigger
    const menuBtn = document.getElementById('mobile-menu-btn');
    const menu = document.getElementById('mobile-menu');
    const setMenuOpen = (isOpen) => {
        menu.classList.toggle('is-open', isOpen);
        menu.setAttribute('aria-hidden', String(!isOpen));
        menu.inert = !isOpen;
        menuBtn.setAttribute('aria-expanded', String(isOpen));
        menuBtn.setAttribute('aria-label', isOpen ? 'Close navigation menu' : 'Open navigation menu');
    };

    menuBtn.addEventListener('click', () => {
        setMenuOpen(menuBtn.getAttribute('aria-expanded') !== 'true');
    });

    menu.querySelectorAll('a').forEach(link => {
        link.addEventListener('click', () => setMenuOpen(false));
    });

    document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape') setMenuOpen(false);
    });
}