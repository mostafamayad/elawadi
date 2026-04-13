let siteContent = null;

document.addEventListener('DOMContentLoaded', async function() {
    if (typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') {
        gsap.registerPlugin(ScrollTrigger);
    }

    initLoader();
    initCustomCursor();
    
    // Load content FIRST, then initialize animations
    await loadDynamicContent();
    
    initScrollAnimations();
    initHeader();
    initHeroAnimations();
    initHeroSlider();
    initPortfolioFilter();
    initBeforeAfterSlider();
    initMobileMenu();
    initLanguageSwitcher();
});

async function loadDynamicContent() {
    try {
        const res = await fetch('/api/content', { cache: 'no-store' });
        if (!res.ok) return;
        const data = await res.json();
        console.log("Dynamic content loaded successfully:", data);
        
        // Site Branding
        if (data.branding) {
            document.querySelectorAll('.logo-text').forEach(el => el.textContent = data.branding.siteName);
            document.title = `${data.branding.siteName} | ${data.branding.tagline || ''}`;
        }

        // Hero Section (Home)
        if (data.hero) {
            const hTitle = document.querySelector('.hero-title');
            const hSub = document.querySelector('.hero-subtitle');
            const hImg = document.querySelector('.hero-main-img');
            if (hTitle && data.hero.title) hTitle.innerHTML = data.hero.title.replace(/\n/g, '<br>');
            if (hSub && data.hero.subtitle) hSub.textContent = data.hero.subtitle;
            if (hImg && data.hero.slides && data.hero.slides[0]) hImg.src = data.hero.slides[0];
        }

        // About Section
        if (data.about) {
            const abText = document.querySelector('.about-text p[data-content="about-text"]');
            const abImg = document.querySelector('.about-image img');
            if (abText) abText.textContent = data.about.text || data.about.shortText;
            if (abImg && data.about.image) abImg.src = data.about.image;
            
            // Stats
            const expEl = document.querySelector('.stat-number[data-stat="experience"]');
            const projEl = document.querySelector('.stat-number[data-stat="projects"]');
            if (expEl && data.about.stats) expEl.textContent = data.about.stats.experience;
            if (projEl && data.about.stats) projEl.textContent = data.about.stats.projects;
        }

        // Services (Home)
        if (data.services && data.services.length > 0) {
            const servicesGrid = document.querySelector('.why-us-grid');
            if (servicesGrid && (window.location.pathname.includes('index.html') || window.location.pathname === '/')) {
                servicesGrid.innerHTML = data.services.slice(0, 3).map(srv => `
                    <div class="why-us-item">
                        <div class="why-icon">
                            <img src="${srv.icon.startsWith('fa') ? 'https://img.icons8.com/ios/100/C7A252/architecture.png' : srv.icon}" alt="${srv.title}">
                        </div>
                        <h3>${srv.title}</h3>
                        <p>${srv.description}</p>
                    </div>
                `).join('');
            }
        }

        // Portfolio (Home Mini)
        if (data.portfolio && data.portfolio.length > 0) {
            const miniGrid = document.querySelector('.projects-mini-grid');
            if (miniGrid && (window.location.pathname.includes('index.html') || window.location.pathname === '/')) {
                miniGrid.innerHTML = data.portfolio.slice(0, 3).map(proj => `
                    <div class="project-mini-card">
                        <img src="${proj.image}" alt="${proj.title}">
                    </div>
                `).join('');
            }
        }

        // Contact Info
        if (data.contact) {
            document.querySelectorAll('.contact-list-minimal li, .contact-info li').forEach(li => {
                const icon = li.querySelector('i');
                if (icon) {
                    if (icon.classList.contains('fa-phone') || icon.classList.contains('fa-phone-alt')) {
                        const textNode = Array.from(li.childNodes).find(n => n.nodeType === 3);
                        if (textNode) textNode.textContent = ` ${data.contact.phone}`;
                    } else if (icon.classList.contains('fa-envelope')) {
                        const textNode = Array.from(li.childNodes).find(n => n.nodeType === 3);
                        if (textNode) textNode.textContent = ` ${data.contact.email}`;
                    } else if (icon.classList.contains('fa-map-marker-alt')) {
                        const textNode = Array.from(li.childNodes).find(n => n.nodeType === 3);
                        if (textNode) textNode.textContent = ` ${data.contact.address}`;
                    }
                }
            });
            const waLink = document.querySelector('.whatsapp-float');
            if (waLink) waLink.href = data.contact.whatsapp;
        }

        // Social Links
        if (data.social) {
            const socialLinks = document.querySelector('.social-icons-minimal');
            if (socialLinks) {
                const links = socialLinks.querySelectorAll('a');
                if (links[0]) links[0].href = data.social.instagram;
                if (links[1]) links[1].href = data.social.twitter;
                if (links[2]) links[2].href = data.social.facebook;
            }
        }

        // Services Page Full List
        const servicesPageList = document.querySelector('.services-grid-full');
        if (servicesPageList && data.services) {
            servicesPageList.innerHTML = data.services.map((srv, i) => `
                <div class="service-row ${i % 2 !== 0 ? 'reverse' : ''}">
                    <div class="service-row-image">
                        <img src="${srv.image}" alt="${srv.title}">
                    </div>
                    <div class="service-row-content">
                        <h3>${srv.title}</h3>
                        <p>${srv.description}</p>
                    </div>
                </div>
            `).join('');
        }

        // Portfolio Page Full List
        const portfolioPageList = document.querySelector('.portfolio-grid-full');
        if (portfolioPageList && data.portfolio) {
            portfolioPageList.innerHTML = data.portfolio.map(proj => `
                <div class="portfolio-item" data-category="${proj.category}">
                    <img src="${proj.image}" alt="${proj.title}">
                    <div class="portfolio-overlay">
                        <h3>${proj.title}</h3>
                        <span>${proj.category}</span>
                    </div>
                </div>
            `).join('');
        }

        // Blog Page Full List
        const blogPageList = document.querySelector('.blog-grid');
        if (blogPageList && data.blog) {
            blogPageList.innerHTML = data.blog.map(post => `
                <article class="blog-card">
                    <div class="blog-image">
                        <img src="${post.image}" alt="${post.title}">
                        <span class="blog-date">${post.date}</span>
                    </div>
                    <div class="blog-content">
                        <h3>${post.title}</h3>
                        <p>${post.description}</p>
                        <a href="#" class="read-more">اقرأ المزيد <i class="fas fa-arrow-left"></i></a>
                    </div>
                </article>
            `).join('');
        }

    } catch (e) {
        console.error("Error loading dynamic content:", e);
    }
}

function initLanguageSwitcher() {
    const langBtn = document.querySelector('.lang-chip');
    if (!langBtn) return;

    langBtn.addEventListener('click', function() {
        const currentLang = document.documentElement.getAttribute('lang');
        const newLang = currentLang === 'ar' ? 'en' : 'ar';
        const newDir = newLang === 'ar' ? 'rtl' : 'ltr';

        document.documentElement.setAttribute('lang', newLang);
        document.documentElement.setAttribute('dir', newDir);
        
        langBtn.textContent = newLang === 'ar' ? 'EN' : 'AR';

        // Add visual feedback
        gsap.fromTo('body', { opacity: 0.8 }, { opacity: 1, duration: 0.3 });
    });
}

function initLoader() {
    const loader = document.getElementById('loader');
    if (!loader) return;

    const loaderProgress = loader.querySelector('.loader-progress');
    const loaderLogo = loader.querySelector('.loader-logo');

    gsap.fromTo(loaderLogo,
        { scale: 0.5, opacity: 0 },
        { scale: 1, opacity: 1, duration: 0.6, ease: 'back.out(1.7)' }
    );

    gsap.fromTo(loaderProgress,
        { width: '0%' },
        { width: '100%', duration: 2, ease: 'power2.inOut', delay: 0.3 }
    );

    gsap.to(loader, {
        opacity: 0,
        duration: 0.5,
        delay: 2.3,
        onComplete: function() {
            loader.classList.add('hidden');
            document.body.classList.remove('loading');
        }
    });
}

function initCustomCursor() {
    const cursor = document.getElementById('cursor');
    const follower = document.getElementById('cursorFollower');

    if (!cursor || !follower) return;

    if (window.innerWidth < 768) {
        cursor.style.display = 'none';
        follower.style.display = 'none';
        return;
    }

    let mouseX = 0, mouseY = 0;
    let cursorX = 0, cursorY = 0;
    let followerX = 0, followerY = 0;

    document.addEventListener('mousemove', function(e) {
        mouseX = e.clientX;
        mouseY = e.clientY;
    });

    function animateCursor() {
        cursorX += (mouseX - cursorX) * 0.2;
        cursorY += (mouseY - cursorY) * 0.2;
        followerX += (mouseX - followerX) * 0.1;
        followerY += (mouseY - followerY) * 0.1;

        cursor.style.left = cursorX + 'px';
        cursor.style.top = cursorY + 'px';

        follower.style.left = followerX + 'px';
        follower.style.top = followerY + 'px';

        requestAnimationFrame(animateCursor);
    }

    animateCursor();

    const hoverElements = document.querySelectorAll('a, button, .portfolio-item, .service-card, [data-hover]');

    hoverElements.forEach(function(el) {
        el.addEventListener('mouseenter', function() {
            cursor.classList.add('hover');
        });

        el.addEventListener('mouseleave', function() {
            cursor.classList.remove('hover');
        });
    });
}

function initHeader() {
    const header = document.querySelector('.header');
    if (!header) return;

    ScrollTrigger.create({
        start: 'top -100',
        onUpdate: function(self) {
            if (self.direction === 1 && self.progress > 0) {
                header.classList.add('scrolled');
            } else if (self.progress === 0) {
                header.classList.remove('scrolled');
            }
        }
    });
}

function initHeroAnimations() {
    const heroTitle = document.querySelector('.hero-title');
    const heroSubtitle = document.querySelector('.hero-subtitle');
    const whyUsItems = document.querySelectorAll('.why-us-item');
    const pageHeaderTitle = document.querySelector('.page-header h1');
    const pageHeaderSubtitle = document.querySelector('.page-header p');

    if (heroTitle) {
        gsap.fromTo(heroTitle,
            { opacity: 0, y: 30 },
            { opacity: 1, y: 0, duration: 1, ease: 'power3.out' }
        );
    }

    if (heroSubtitle) {
        gsap.fromTo(heroSubtitle,
            { opacity: 0, y: 30 },
            { opacity: 1, y: 0, duration: 1, ease: 'power3.out', delay: 0.2 }
        );
    }

    if (whyUsItems.length > 0) {
        gsap.fromTo(whyUsItems,
            { opacity: 0, y: 30 },
            { opacity: 1, y: 0, duration: 0.8, stagger: 0.1, ease: 'power3.out', delay: 0.4 }
        );
    }

    if (pageHeaderTitle) {
        gsap.fromTo(pageHeaderTitle,
            { opacity: 0, y: 30 },
            { opacity: 1, y: 0, duration: 1, ease: 'power3.out' }
        );
    }

    if (pageHeaderSubtitle) {
        gsap.fromTo(pageHeaderSubtitle,
            { opacity: 0, y: 30 },
            { opacity: 1, y: 0, duration: 1, ease: 'power3.out', delay: 0.2 }
        );
    }
}

function initHeroSlider() {
    // Basic slider if multiple images are added later
}

function initScrollAnimations() {
    // Project Cards
    gsap.utils.toArray('.project-mini-card').forEach((card, i) => {
        gsap.fromTo(card,
            { opacity: 0, scale: 0.9 },
            {
                opacity: 1,
                scale: 1,
                duration: 0.6,
                delay: i * 0.1,
                scrollTrigger: {
                    trigger: card,
                    start: 'top 90%'
                }
            }
        );
    });

    // Home Contact
    gsap.fromTo('.contact-grid-new',
        { opacity: 0, y: 50 },
        {
            opacity: 1,
            y: 0,
            duration: 1,
            scrollTrigger: {
                trigger: '.contact-section-new',
                start: 'top 80%'
            }
        }
    );

    // Subpage: Services Rows
    gsap.utils.toArray('.service-row').forEach((row, i) => {
        gsap.fromTo(row,
            { opacity: 0, y: 50 },
            {
                opacity: 1,
                y: 0,
                duration: 0.8,
                scrollTrigger: {
                    trigger: row,
                    start: 'top 85%'
                }
            }
        );
    });

    // Subpage: About Section
    if (document.querySelector('.about-image-wrapper')) {
        gsap.fromTo('.about-image-wrapper',
            { opacity: 0, x: -50 },
            {
                opacity: 1,
                x: 0,
                duration: 1,
                scrollTrigger: {
                    trigger: '.about-image-wrapper',
                    start: 'top 80%'
                }
            }
        );
    }

    if (document.querySelector('.about-text')) {
        gsap.fromTo('.about-text',
            { opacity: 0, x: 50 },
            {
                opacity: 1,
                x: 0,
                duration: 1,
                scrollTrigger: {
                    trigger: '.about-text',
                    start: 'top 80%'
                }
            }
        );
    }

    // Subpage: Contact Info & Form
    if (document.querySelector('.contact-info-wrapper')) {
        gsap.fromTo('.contact-info-wrapper',
            { opacity: 0, x: -50 },
            {
                opacity: 1,
                x: 0,
                duration: 1,
                scrollTrigger: {
                    trigger: '.contact-info-wrapper',
                    start: 'top 80%'
                }
            }
        );
    }

    if (document.querySelector('.contact-form-wrapper')) {
        gsap.fromTo('.contact-form-wrapper',
            { opacity: 0, x: 50 },
            {
                opacity: 1,
                x: 0,
                duration: 1,
                scrollTrigger: {
                    trigger: '.contact-form-wrapper',
                    start: 'top 80%'
                }
            }
        );
    }
}

function initPortfolioFilter() {
    const filterBtns = document.querySelectorAll('.filter-btn');
    const portfolioItems = document.querySelectorAll('.portfolio-item');

    if (filterBtns.length === 0) return;

    filterBtns.forEach(function(btn) {
        btn.addEventListener('click', function() {
            filterBtns.forEach(function(b) { b.classList.remove('active'); });
            this.classList.add('active');

            const filter = this.getAttribute('data-filter');

            portfolioItems.forEach(function(item) {
                const category = item.getAttribute('data-category');

                if (filter === 'all' || category === filter) {
                    item.style.display = 'block';
                    gsap.fromTo(item, 
                        { opacity: 0, scale: 0.8 },
                        { opacity: 1, scale: 1, duration: 0.5, ease: 'power2.out', clearProps: "all" }
                    );
                } else {
                    gsap.to(item, {
                        opacity: 0,
                        scale: 0.8,
                        duration: 0.4,
                        ease: 'power2.in',
                        onComplete: function() {
                            item.style.display = 'none';
                        }
                    });
                }
            });
        });
    });
}

function initBeforeAfterSlider() {
    const container = document.getElementById('beforeAfterSlider');
    if (!container) return;

    const afterImage = container.querySelector('.after-image');
    const sliderHandle = container.querySelector('.slider-handle');
    const afterImg = afterImage.querySelector('img');

    let isDragging = false;

    function updateSlider(x) {
        const rect = container.getBoundingClientRect();
        let position = (x - rect.left) / rect.width;
        position = Math.max(0, Math.min(1, position));

        const percentage = position * 100;

        afterImage.style.width = percentage + '%';
        sliderHandle.style.left = percentage + '%';
        afterImg.style.marginLeft = -(100 - percentage) + '%';
    }

    container.addEventListener('mousedown', function(e) {
        isDragging = true;
        updateSlider(e.clientX);
    });

    document.addEventListener('mousemove', function(e) {
        if (isDragging) {
            updateSlider(e.clientX);
        }
    });

    document.addEventListener('mouseup', function() {
        isDragging = false;
    });

    container.addEventListener('touchstart', function(e) {
        isDragging = true;
        updateSlider(e.touches[0].clientX);
    });

    container.addEventListener('touchmove', function(e) {
        if (isDragging) {
            updateSlider(e.touches[0].clientX);
        }
    });

    container.addEventListener('touchend', function() {
        isDragging = false;
    });

    gsap.fromTo(container,
        { opacity: 0, scale: 0.9, y: 50 },
        {
            opacity: 1,
            scale: 1,
            y: 0,
            duration: 1,
            ease: 'power3.out',
            scrollTrigger: {
                trigger: container,
                start: 'top 80%'
            }
        }
    );
}

function initMobileMenu() {
    const mobileMenuBtn = document.querySelector('.mobile-menu-btn');
    const navMenu = document.querySelector('.nav-menu');

    if (mobileMenuBtn && navMenu) {
        mobileMenuBtn.addEventListener('click', function() {
            navMenu.classList.toggle('active');
            this.classList.toggle('active');
        });

        document.querySelectorAll('.nav-menu a').forEach(function(link) {
            link.addEventListener('click', function() {
                navMenu.classList.remove('active');
                mobileMenuBtn.classList.remove('active');
            });
        });
    }
}

document.querySelectorAll('a[href^="#"]').forEach(function(anchor) {
    anchor.addEventListener('click', function(e) {
        e.preventDefault();
        const targetId = this.getAttribute('href');
        if (targetId === '#') return;
        const target = document.querySelector(targetId);
        if (!target) return;
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
});

window.addEventListener('load', function() {
    document.body.style.opacity = '1';
});

if (typeof ScrollTrigger !== 'undefined') {
    ScrollTrigger.refresh();
}
