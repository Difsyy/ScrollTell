// Enhanced scroller with smooth animations and accessibility

document.addEventListener('DOMContentLoaded', () => {
    const steps = document.querySelectorAll('.step');
    const hero = document.querySelector('.hero');
    
    // Enhanced observer options for better performance
    const observerOptions = {
        root: null,
        rootMargin: '-10% 0px -10% 0px', // Trigger when section is more centered
        threshold: [0.1, 0.3, 0.5, 0.7, 0.9] // Multiple thresholds for smoother transitions
    };

    // Track which sections have been viewed for analytics/accessibility
    const viewedSections = new Set();

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            const step = entry.target;
            const stepId = step.id;
            
            // Calculate visibility ratio
            const visibilityRatio = entry.intersectionRatio;
            
            if (entry.isIntersecting && visibilityRatio > 0.3) {
                // Mark as active when significantly visible
                step.classList.add('active');
                step.classList.add('visible');
                
                // Track viewed sections for accessibility
                if (!viewedSections.has(stepId)) {
                    viewedSections.add(stepId);
                    // Announce to screen readers (optional, can be toggled)
                    const heading = step.querySelector('h2');
                    if (heading && !step.hasAttribute('data-announced')) {
                        step.setAttribute('data-announced', 'true');
                        // Uncomment to enable screen reader announcements:
                        // announceToScreenReader(`Now viewing: ${heading.textContent}`);
                    }
                }
                
                // Add smooth fade-in animation
                requestAnimationFrame(() => {
                    step.style.opacity = '1';
                    step.style.transform = 'translateY(0)';
                });
                
            } else if (!entry.isIntersecting && visibilityRatio < 0.1) {
                // Fade out when leaving viewport
                step.classList.remove('active');
            }
        });
    }, observerOptions);

    // Observe all steps
    steps.forEach((step, index) => {
        // Set initial state for animation
        step.style.opacity = '0';
        step.style.transform = 'translateY(30px)';
        step.style.transition = 'opacity 0.6s cubic-bezier(0.4, 0, 0.2, 1), transform 0.6s cubic-bezier(0.4, 0, 0.2, 1)';
        
        observer.observe(step);
    });

    // Smooth scroll behavior enhancement
    let isScrolling = false;
    let scrollTimeout;

    window.addEventListener('scroll', () => {
        if (!isScrolling) {
            isScrolling = true;
        }
        
        clearTimeout(scrollTimeout);
        scrollTimeout = setTimeout(() => {
            isScrolling = false;
        }, 150);

        // Parallax effect for hero (subtle)
        if (hero) {
            const scrolled = window.pageYOffset;
            const heroContent = hero.querySelector('.hero-content');
            if (heroContent && scrolled < window.innerHeight) {
                const parallaxValue = scrolled * 0.5;
                heroContent.style.transform = `translateY(${parallaxValue}px)`;
                heroContent.style.opacity = 1 - (scrolled / window.innerHeight) * 0.5;
            }
        }
    }, { passive: true });

    // Keyboard navigation enhancement
    document.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowDown' || e.key === 'PageDown') {
            const currentStep = Array.from(steps).find(step => {
                const rect = step.getBoundingClientRect();
                return rect.top > 0 && rect.top < window.innerHeight / 2;
            });
            
            if (currentStep) {
                const nextStep = currentStep.nextElementSibling;
                if (nextStep && nextStep.classList.contains('step')) {
                    e.preventDefault();
                    nextStep.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }
            }
        } else if (e.key === 'ArrowUp' || e.key === 'PageUp') {
            const currentStep = Array.from(steps).find(step => {
                const rect = step.getBoundingClientRect();
                return rect.top > 0 && rect.top < window.innerHeight / 2;
            });
            
            if (currentStep) {
                const prevStep = currentStep.previousElementSibling;
                if (prevStep && prevStep.classList.contains('step')) {
                    e.preventDefault();
                    prevStep.scrollIntoView({ behavior: 'smooth', block: 'start' });
                } else if (prevStep === null || !prevStep.classList.contains('step')) {
                    // Scroll to hero
                    e.preventDefault();
                    hero?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }
            }
        }
    });

    // Reduce motion for users who prefer it
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    
    if (prefersReducedMotion.matches) {
        // Disable animations for users who prefer reduced motion
        steps.forEach(step => {
            step.style.transition = 'none';
            step.style.opacity = '1';
            step.style.transform = 'none';
        });
        
        // Disable parallax
        window.removeEventListener('scroll', () => {});
    }

    // Lazy load charts when they come into view (performance optimization)
    const chartObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const chartContainer = entry.target;
                // Charts are already loaded, but we can trigger re-render if needed
                if (chartContainer.classList.contains('chart-container')) {
                    // Add a subtle animation class
                    chartContainer.classList.add('chart-visible');
                }
            }
        });
    }, {
        root: null,
        rootMargin: '50px',
        threshold: 0.1
    });

    // Observe all chart containers
    document.querySelectorAll('.chart-container').forEach(chart => {
        chartObserver.observe(chart);
    });

    // Progress indicator (optional - can be enabled)
    function createProgressIndicator() {
        const progressBar = document.createElement('div');
        progressBar.setAttribute('role', 'progressbar');
        progressBar.setAttribute('aria-label', 'Reading progress');
        progressBar.setAttribute('aria-valuemin', '0');
        progressBar.setAttribute('aria-valuemax', '100');
        progressBar.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            height: 3px;
            background: linear-gradient(90deg, #667eea, #764ba2, #f093fb);
            z-index: 9999;
            transform-origin: left;
            transition: transform 0.1s ease-out;
        `;
        document.body.appendChild(progressBar);

        window.addEventListener('scroll', () => {
            const windowHeight = document.documentElement.scrollHeight - window.innerHeight;
            const scrolled = window.pageYOffset;
            const progress = (scrolled / windowHeight) * 100;
            progressBar.style.transform = `scaleX(${progress / 100})`;
            progressBar.setAttribute('aria-valuenow', Math.round(progress));
        }, { passive: true });
    }

    // Uncomment to enable progress indicator:
    // createProgressIndicator();

    // Screen reader announcement helper (optional)
    function announceToScreenReader(message) {
        const announcement = document.createElement('div');
        announcement.setAttribute('role', 'status');
        announcement.setAttribute('aria-live', 'polite');
        announcement.setAttribute('aria-atomic', 'true');
        announcement.className = 'sr-only';
        announcement.style.cssText = `
            position: absolute;
            left: -10000px;
            width: 1px;
            height: 1px;
            overflow: hidden;
        `;
        announcement.textContent = message;
        document.body.appendChild(announcement);
        
        setTimeout(() => {
            document.body.removeChild(announcement);
        }, 1000);
    }

    // Expose for global access if needed
    window.scrollAnnouncer = announceToScreenReader;
});

// Add smooth scroll polyfill for older browsers
if (!('scrollBehavior' in document.documentElement.style)) {
    const script = document.createElement('script');
    script.src = 'https://cdn.jsdelivr.net/gh/cferdinandi/smooth-scroll@15/dist/smooth-scroll.polyfills.min.js';
    document.head.appendChild(script);
}
