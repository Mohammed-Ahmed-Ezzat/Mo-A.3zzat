document.addEventListener('DOMContentLoaded', () => {
    const inits = [
        initThemeToggle,
        initLoader,
        initThreeJS,
        initCustomCursor,
        initNavbar,
        initTypedJS,
        initAOS,
        initGSAPAnimations,
        initCounters,
        initSkillBars,
        initPortfolioFilter,
        initMagneticButtons,
        initTiltCards,
        initGLightbox,
        initBackToTop,
        initScrollProgress
    ];

    inits.forEach(fn => {
        try { fn(); } catch (err) { console.error(`[Portfolio] فشل ${fn.name}:`, err); }
    });

    const modal = document.getElementById('cloudinaryModal');
    if (modal) {
        document.querySelectorAll('.video-link').forEach(link => {
            link.addEventListener('click', function() {
                history.pushState({ modalOpen: true }, '');
            });
        });

        window.addEventListener('popstate', function(event) {
            if (modal.classList.contains('active')) {
                modal.classList.remove('active');
                document.getElementById('cloudinaryIframe').src = '';
                document.body.style.overflow = '';
            }
        });
    }
});


function initThemeToggle() {
    const toggleBtn = document.getElementById('themeToggle');
    const html = document.documentElement;
    const icon = toggleBtn?.querySelector('i');
    const savedTheme = localStorage.getItem('theme');
    const systemDark = window.matchMedia('(prefers-color-scheme: dark)').matches;

    if (savedTheme) {
        html.setAttribute('data-theme', savedTheme);
        updateIcon(savedTheme, icon);
    } else if (!systemDark) {
        html.setAttribute('data-theme', 'light');
        updateIcon('light', icon);
    }

    toggleBtn?.addEventListener('click', () => {
        const current = html.getAttribute('data-theme');
        const next = current === 'light' ? 'dark' : 'light';
        html.setAttribute('data-theme', next);
        localStorage.setItem('theme', next);
        updateIcon(next, icon);
    });

    function updateIcon(theme, i) {
        if (!i) return;
        i.className = theme === 'light' ? 'fas fa-sun' : 'fas fa-moon';
    }
}

function initLoader() {
    const loader = document.getElementById('loader');
    const progress = document.querySelector('.loader-progress');
    const percentage = document.querySelector('.loader-percentage');
    if (!loader) return;

    let p = 0;
    const duration = 600, startTime = Date.now();

    function update() {
        const elapsed = Date.now() - startTime;
        p = Math.min((elapsed / duration) * 100, 100);
        progress.style.width = `${p}%`;
        percentage.textContent = `${Math.floor(p)}%`;
        if (p < 100) requestAnimationFrame(update);
        else setTimeout(() => loader.classList.add('hidden'), 150);
    }
    requestAnimationFrame(update);
    setTimeout(() => loader.classList.add('hidden'), 3000);
}

function initThreeJS() {
    const canvas = document.getElementById('bg-canvas');
    if (!canvas || window.innerWidth < 768) { if (canvas) canvas.style.display = 'none'; return; }
    if (typeof THREE === 'undefined') return;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: true, powerPreference: 'high-performance' });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

    const geo = new THREE.BufferGeometry();
    const count = 500;
    const pos = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const c1 = new THREE.Color(0x00d4ff), c2 = new THREE.Color(0xff0099);
    for (let i = 0; i < count * 3; i += 3) {
        pos[i] = (Math.random() - 0.5) * 10;
        pos[i+1] = (Math.random() - 0.5) * 10;
        pos[i+2] = (Math.random() - 0.5) * 10;
        const mc = c1.clone().lerp(c2, Math.random());
        colors[i] = mc.r; colors[i+1] = mc.g; colors[i+2] = mc.b;
    }
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    const mat = new THREE.PointsMaterial({ size: 0.02, vertexColors: true, transparent: true, opacity: 0.6, blending: THREE.AdditiveBlending });
    const mesh = new THREE.Points(geo, mat);
    scene.add(mesh);

    for (let i = 0; i < 3; i++) {
        const g = new THREE.IcosahedronGeometry(0.2, 0);
        const m = new THREE.MeshBasicMaterial({ color: i % 2 === 0 ? 0x00d4ff : 0xff0099, wireframe: true, transparent: true, opacity: 0.2 });
        const s = new THREE.Mesh(g, m);
        s.position.set((Math.random()-0.5)*6, (Math.random()-0.5)*6, (Math.random()-0.5)*6);
        s.userData = { rs: Math.random() * 0.01 };
        scene.add(s);
    }
    camera.position.z = 5;
    let mx = 0, my = 0;
    document.addEventListener('mousemove', e => { mx = (e.clientX/window.innerWidth)*2-1; my = -(e.clientY/window.innerHeight)*2+1; }, { passive: true });

    const clock = new THREE.Clock();
    let fc = 0;
    function animate() {
        requestAnimationFrame(animate);
        fc++;
        if (fc % 2 === 0) {
            const et = clock.getElapsedTime();
            camera.position.x += (mx*0.3 - camera.position.x)*0.02;
            camera.position.y += (my*0.3 - camera.position.y)*0.02;
            camera.lookAt(scene.position);
            mesh.rotation.x = et*0.02; mesh.rotation.y = et*0.04;
            scene.children.forEach(c => { if (c instanceof THREE.Mesh) { c.rotation.x += c.userData.rs||0; c.rotation.y += c.userData.rs||0; } });
        }
        renderer.render(scene, camera);
    }
    animate();
    let rt;
    window.addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => { camera.aspect = window.innerWidth/window.innerHeight; camera.updateProjectionMatrix(); renderer.setSize(window.innerWidth, window.innerHeight); }, 100); }, { passive: true });
}

function initCustomCursor() {
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    const cursor = document.querySelector('.cursor'), follower = document.querySelector('.cursor-follower');
    if (!cursor || !follower) return;
    let cx=0, cy=0, fx=0, fy=0;
    document.addEventListener('mousemove', e => { cx=e.clientX; cy=e.clientY; cursor.style.left=`${cx}px`; cursor.style.top=`${cy}px`; }, { passive: true });
    function anim() { fx += (cx-fx)*0.1; fy += (cy-fy)*0.1; follower.style.left=`${fx}px`; follower.style.top=`${fy}px`; requestAnimationFrame(anim); }
    anim();
    document.querySelectorAll('a, button, .magnetic, .portfolio-card, .filter-btn').forEach(el => {
        el.addEventListener('mouseenter', () => { cursor.classList.add('hover'); follower.classList.add('hover'); });
        el.addEventListener('mouseleave', () => { cursor.classList.remove('hover'); follower.classList.remove('hover'); });
    });
}

function initNavbar() {
    const navbar = document.querySelector('.navbar');
    if (!navbar) return;
    let ticking = false;
    window.addEventListener('scroll', () => {
        if (!ticking) {
            requestAnimationFrame(() => {
                navbar.classList.toggle('scrolled', window.pageYOffset > 50);
                ticking = false;
            });
            ticking = true;
        }
    }, { passive: true });

    document.querySelectorAll('a[href^="#"]').forEach(a => {
        a.addEventListener('click', function(e) {
            const href = this.getAttribute('href');
            if (href === '#') return;
            e.preventDefault();
            const target = document.querySelector(href);
            if (target) {
                window.scrollTo({ top: target.getBoundingClientRect().top + window.pageYOffset - 70, behavior: 'smooth' });
                const collapse = document.querySelector('.navbar-collapse');
                if (collapse?.classList.contains('show')) new bootstrap.Collapse(collapse).hide();
            }
        });
    });
}

function initTypedJS() {
    if (typeof Typed === 'undefined') return;
    new Typed('#typed-text', {
        strings: ['Professional Video Editor', '4+ Years Experience', 'Cinematic Motion Designer', 'Content Creator'],
        typeSpeed: 50, backSpeed: 25, backDelay: 2000, loop: true, cursorChar: ''
    });
}

function initAOS() { if (typeof AOS !== 'undefined') AOS.init({ duration: 500, easing: 'ease-out', once: true, offset: 30, delay: 30 }); }

function initGSAPAnimations() {
    if (typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') return;
    gsap.registerPlugin(ScrollTrigger);

    gsap.utils.toArray('.section-title').forEach(t => {
        gsap.from(t, { scrollTrigger: { trigger: t, start: 'top 85%', once: true }, duration: 0.5, y: 30, opacity: 0, ease: 'power2.out' });
    });

    const serviceCards = document.querySelectorAll('.service-card');
    if (serviceCards.length > 0) {
        gsap.set(serviceCards, { opacity: 0, y: 35 });
        ScrollTrigger.batch(serviceCards, {
            onEnter: batch => gsap.to(batch, { duration: 0.5, y: 0, opacity: 1, stagger: 0.06, ease: 'power2.out' }),
            start: 'top 85%', once: true
        });
    }

    ScrollTrigger.create({
        trigger: '.stats-row', start: 'top 85%', once: true,
        onEnter: () => gsap.from('.stat-card', { duration: 0.4, y: 25, opacity: 0, stagger: 0.08, ease: 'power2.out' })
    });

    window.addEventListener('load', () => ScrollTrigger.refresh());
}

function initCounters() {
    const counters = document.querySelectorAll('.stat-number');
    const observer = new IntersectionObserver(entries => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                animateCounter(entry.target, parseInt(entry.target.getAttribute('data-count')));
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.5 });
    counters.forEach(c => observer.observe(c));
}

function animateCounter(el, target) {
    const duration = 1200, start = performance.now();
    function update(t) {
        const progress = Math.min((t-start)/duration, 1);
        el.textContent = Math.floor((1-Math.pow(1-progress,3))*target);
        if (progress < 1) requestAnimationFrame(update); else el.textContent = target;
    }
    requestAnimationFrame(update);
}

function initSkillBars() {
    const bars = document.querySelectorAll('.skill-progress');
    const observer = new IntersectionObserver(entries => {
        entries.forEach(entry => {
            if (entry.isIntersecting) { entry.target.style.width = `${entry.target.getAttribute('data-progress')}%`; observer.unobserve(entry.target); }
        });
    }, { threshold: 0.5 });
    bars.forEach(b => observer.observe(b));
}

function initPortfolioFilter() {
    const btns = document.querySelectorAll('.filter-btn');
    const items = document.querySelectorAll('.portfolio-item');
    const transitionDuration = 220;

    btns.forEach(btn => {
        btn.addEventListener('click', () => {
            btns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');

            const filter = btn.getAttribute('data-filter');

            items.forEach(item => {
                const cat = item.getAttribute('data-category');
                const shouldShow = filter === 'all' || cat === filter;

                if (shouldShow) {
                    item.style.display = 'block';
                    item.classList.remove('is-hidden');
                    item.style.visibility = 'visible';
                    item.style.pointerEvents = 'auto';
                    item.style.opacity = '0';
                    item.style.transform = 'scale(0.96)';

                    requestAnimationFrame(() => {
                        item.style.opacity = '1';
                        item.style.transform = 'scale(1)';
                    });
                } else {
                    item.classList.add('is-hidden');
                    item.style.opacity = '0';
                    item.style.transform = 'scale(0.96)';
                    item.style.visibility = 'hidden';
                    item.style.pointerEvents = 'none';
                    setTimeout(() => {
                        item.style.display = 'none';
                    }, transitionDuration);
                }
            });
        });
    });
}

function initMagneticButtons() {
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches || typeof gsap === 'undefined') return;
    document.querySelectorAll('.magnetic').forEach(el => {
        el.addEventListener('mousemove', e => {
            const r = el.getBoundingClientRect();
            gsap.to(el, { duration: 0.2, x: (e.clientX-r.left-r.width/2)*0.2, y: (e.clientY-r.top-r.height/2)*0.2, ease: 'power2.out' });
        });
        el.addEventListener('mouseleave', () => gsap.to(el, { duration: 0.2, x: 0, y: 0, ease: 'power2.out' }));
    });
}

function initTiltCards() {
    if (typeof VanillaTilt === 'undefined' || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    VanillaTilt.init(document.querySelectorAll('.tilt-card'), { max: 8, perspective: 600, speed: 200, glare: false, scale: 1.02 });
}

function initGLightbox() {
    const videoLinks = document.querySelectorAll('.portfolio-card .video-link');
    
    videoLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            e.stopPropagation();

            const videoUrl = this.getAttribute('href');
            if (!videoUrl) return;

            const modal = document.getElementById('cloudinaryModal');
            const iframe = document.getElementById('cloudinaryIframe');
            if (!modal || !iframe) return;

            iframe.style.opacity = '0';
            iframe.style.transition = 'opacity 0.5s ease';

            let loader = modal.querySelector('.video-loader-wrapper');
            if (!loader) {
                loader = document.createElement('div');
                loader.className = 'video-loader-wrapper';
                loader.innerHTML = `
                    <div class="loader-content-box">
                        <div class="loader-icon-box">
                            <i class="fas fa-play"></i>
                        </div>
                        <h4>Mahmoud Aboelhassan</h4>
                        <p>Professional Video Editor</p>
                        <div class="loader-spinner"></div>
                        <span>Loading video...</span>
                    </div>
                `;
                if (!document.getElementById('loader-styles')) {
                    const style = document.createElement('style');
                    style.id = 'loader-styles';
                    style.innerHTML = `
                        .video-loader-wrapper {
                            position: absolute; inset: 0; display: flex; align-items: center; justify-content: center;
                            background: #0a0a0f; z-index: 10; flex-direction: column; gap: 15px;
                            transition: opacity 0.5s ease, visibility 0.5s ease;
                        }
                        .video-loader-wrapper.hidden { opacity: 0; visibility: hidden; }
                        .loader-content-box { text-align: center; color: #fff; }
                        .loader-icon-box {
                            width: 80px; height: 80px; margin: 0 auto 15px;
                            background: linear-gradient(135deg, #00d4ff, #ff0099);
                            border-radius: 50%; display: flex; align-items: center; justify-content: center;
                            font-size: 30px; color: #fff; box-shadow: 0 0 40px rgba(0,212,255,0.4);
                            animation: pulse-loader 2s infinite;
                        }
                        .loader-content-box h4 { font-family: 'Poppins', sans-serif; font-size: 22px; font-weight: 700; margin: 0; }
                        .loader-content-box p { background: linear-gradient(135deg, #00d4ff, #ff0099); -webkit-background-clip: text; -webkit-text-fill-color: transparent; font-size: 13px; font-weight: 500; letter-spacing: 2px; margin: 5px 0 20px; }
                        .loader-spinner { width: 22px; height: 22px; border: 2px solid rgba(255,255,255,0.1); border-top: 2px solid #00d4ff; border-radius: 50%; margin: 0 auto 10px; animation: spin-loader 0.8s linear infinite; }
                        .loader-content-box span { font-size: 12px; color: rgba(255,255,255,0.5); }
                        @keyframes pulse-loader { 0%, 100% { box-shadow: 0 0 40px rgba(0,212,255,0.4); } 50% { box-shadow: 0 0 60px rgba(0,212,255,0.7); } }
                        @keyframes spin-loader { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }
                    `;
                    document.head.appendChild(style);
                }
                modal.querySelector('.cloudinary-modal-box').appendChild(loader);
            }

            loader.classList.remove('hidden');
            iframe.src = videoUrl;

            modal.classList.add('active');
            document.body.style.overflow = 'hidden';

            setTimeout(() => {
                loader.classList.add('hidden');
                iframe.style.opacity = '1';
            }, 1000);
        });
    });
}

function initBackToTop() {
    const btn = document.querySelector('.back-to-top');
    if (!btn) return;
    let ticking = false;
    window.addEventListener('scroll', () => {
        if (!ticking) {
            requestAnimationFrame(() => { btn.classList.toggle('visible', window.pageYOffset > 350); ticking = false; });
            ticking = true;
        }
    }, { passive: true });
    btn.addEventListener('click', e => { e.preventDefault(); window.scrollTo({ top: 0, behavior: 'smooth' }); });
}

function initScrollProgress() {
    const bar = document.createElement('div');
    bar.className = 'scroll-progress';
    document.body.appendChild(bar);
    let ticking = false;
    window.addEventListener('scroll', () => {
        if (!ticking) {
            requestAnimationFrame(() => {
                const pct = window.pageYOffset / (document.documentElement.scrollHeight - window.innerHeight) || 0;
                bar.style.transform = `scaleX(${pct})`;
                ticking = false;
            });
            ticking = true;
        }
    }, { passive: true });
}

// --- دوال إضافية للـ Modal ---

document.addEventListener('DOMContentLoaded', function() {
    const modal = document.getElementById('cloudinaryModal');
    const closeBtn = document.getElementById('closeModalBtn');
    const iframe = document.getElementById('cloudinaryIframe');

    if (modal && closeBtn && iframe) {
        function closeCloudinaryModal() {
            modal.classList.remove('active');
            iframe.src = '';
            document.body.style.overflow = '';
        }

        closeBtn.addEventListener('click', closeCloudinaryModal);

        modal.addEventListener('click', function(e) {
            if (e.target === this) {
                closeCloudinaryModal();
            }
        });

        document.addEventListener('keydown', function(e) {
            if (e.key === 'Escape') {
                closeCloudinaryModal();
            }
        });
    }
});