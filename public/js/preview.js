document.addEventListener('DOMContentLoaded', () => {
    const certificateModal = document.getElementById('certificate-modal');
    const certificateModalImage = document.getElementById('certificate-modal-image');

    if (certificateModal && certificateModal.parentNode !== document.body) {
        document.body.appendChild(certificateModal);
    }

    document.querySelectorAll('.certificate-link').forEach((link) => {
        link.addEventListener('click', (event) => {
            event.preventDefault();

            const imageSrc = link.dataset.img || link.getAttribute('href');
            const imgElement = link.querySelector('img');

            if (imageSrc && certificateModalImage) {
                certificateModalImage.src = imageSrc;
                certificateModalImage.alt = imgElement ? imgElement.alt : 'Preview sertifikat';

                certificateModal.classList.add('is-open');
                certificateModal.setAttribute('aria-hidden', 'false');
                document.body.style.overflow = 'hidden';
            }
        });
    });

    const closeCertificateModal = () => {
        if (certificateModal) {
            certificateModal.classList.remove('is-open');
            certificateModal.setAttribute('aria-hidden', 'true');
            if (certificateModalImage) certificateModalImage.src = '';
            document.body.style.overflow = '';
        }
    };

    const closeBtn = document.querySelector('.certificate-modal-close');
    if (closeBtn) closeBtn.addEventListener('click', closeCertificateModal);

    if (certificateModal) {
        certificateModal.addEventListener('click', (event) => {
            if (event.target === certificateModal) closeCertificateModal();
        });
    }

    document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape' && certificateModal?.classList.contains('is-open')) {
            closeCertificateModal();
        }
    });

    const menuToggle = document.getElementById('menu-toggle');
    const navbar = document.getElementById('navbar');

    if (menuToggle && navbar) {
        menuToggle.addEventListener('click', () => {
            const isOpen = navbar.classList.toggle('is-open');
            menuToggle.setAttribute('aria-expanded', String(isOpen));
        });

        navbar.querySelectorAll('a').forEach((link) => {
            link.addEventListener('click', () => {
                navbar.classList.remove('is-open');
                menuToggle.setAttribute('aria-expanded', 'false');
            });
        });
    }

    const navLinks = document.querySelectorAll('.navbar a[href^="#"]');
    const sections = [...navLinks]
        .map((link) => document.querySelector(link.getAttribute('href')))
        .filter(Boolean);

    if (sections.length) {
        const highlightNav = () => {
            const scrollPos = window.scrollY + 120;
            let currentId = sections[0].id;

            sections.forEach((section) => {
                if (section.offsetTop <= scrollPos) currentId = section.id;
            });

            navLinks.forEach((link) => {
                link.classList.toggle('active', link.getAttribute('href') === '#' + currentId);
            });
        };

        window.addEventListener('scroll', highlightNav, { passive: true });
        highlightNav();
    }

    const revealElements = document.querySelectorAll('.reveal');
    if (revealElements.length && 'IntersectionObserver' in window) {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('is-visible');
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.15 });

        revealElements.forEach((el) => observer.observe(el));
    } else {
        revealElements.forEach((el) => el.classList.add('is-visible'));
    }

    // Cinematic flowing aurora curtains -> scroll-driven shooting stars
    const canvas = document.createElement('canvas');
    canvas.className = 'aurora-canvas';
    canvas.setAttribute('aria-hidden', 'true');
    document.body.prepend(canvas);

    const ctx = canvas.getContext('2d');
    if (ctx) {
        // Offscreen buffer upscales softly so aurora curtains feel silky like film
        const buf = document.createElement('canvas');
        const bctx = buf.getContext('2d');
        const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

        let W = 0;
        let H = 0;
        let targetP = 0;
        let currentP = 0;
        let rafId = null;

        const resize = () => {
            const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
            W = window.innerWidth;
            H = window.innerHeight;
            canvas.width = Math.round(W * dpr);
            canvas.height = Math.round(H * dpr);
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            buf.width = 180;
            buf.height = 100;
        };

        const readScroll = () => {
            const max = document.documentElement.scrollHeight - window.innerHeight;
            return max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
        };

        // Subtle twinkling midnight starfield
        const bgStars = Array.from({ length: 65 }, (_, i) => ({
            x: ((i * 73.13 + 17) % 100) / 100,
            y: ((i * 41.71 + 9) % 88) / 100,
            r: 0.55 + (i % 4) * 0.32,
            phase: i * 1.37,
            speed: 0.7 + (i % 5) * 0.25,
        }));

        // 3 overlapping undulating aurora curtains (velvety low-key electric blue so foreground text stays crisp)
        const curtains = [
            {
                baseY: 0.86, height: 0.56, speed: 0.28, phase: 0.0,
                f1: 1.8, f2: 3.6, f3: 5.9, amp: 0.09, rayFreq: 10, raySpeed: 0.75,
                rim: [12, 118, 245], mid: [6, 78, 200], top: [12, 36, 130], alpha: 0.28,
            },
            {
                baseY: 0.90, height: 0.46, speed: 0.42, phase: 2.1,
                f1: 2.5, f2: 4.9, f3: 7.8, amp: 0.08, rayFreq: 15, raySpeed: 1.1,
                rim: [34, 172, 255], mid: [10, 114, 238], top: [16, 54, 175], alpha: 0.30,
            },
            {
                baseY: 0.94, height: 0.34, speed: 0.58, phase: 4.3,
                f1: 3.2, f2: 6.1, f3: 9.4, amp: 0.065, rayFreq: 20, raySpeed: 1.45,
                rim: [78, 208, 255], mid: [16, 136, 248], top: [10, 68, 190], alpha: 0.22,
            },
        ];

        // Scroll-driven shooting stars emerging as the aurora dissolves
        const meteors = [
            { start: 0.05, end: 0.52, x: 0.92, y: 0.08, len: 220, dist: 0.88 },
            { start: 0.13, end: 0.62, x: 0.66, y: 0.04, len: 170, dist: 0.76 },
            { start: 0.21, end: 0.74, x: 0.98, y: 0.24, len: 260, dist: 0.96 },
            { start: 0.31, end: 0.84, x: 0.78, y: 0.14, len: 195, dist: 0.84 },
            { start: 0.41, end: 0.92, x: 0.95, y: 0.38, len: 240, dist: 0.90 },
            { start: 0.51, end: 0.98, x: 0.58, y: 0.10, len: 175, dist: 0.74 },
            { start: 0.60, end: 1.00, x: 0.86, y: 0.28, len: 250, dist: 0.88 },
            { start: 0.70, end: 1.00, x: 0.72, y: 0.20, len: 205, dist: 0.80 },
        ];

        const drawAuroraBuffer = (t, p) => {
            const bw = buf.width;
            const bh = buf.height;
            const auroraOpacity = Math.max(0.06, 1 - p * 1.42);
            bctx.clearRect(0, 0, bw, bh);
            bctx.globalCompositeOperation = 'source-over';

            // Soft deep electric-blue horizon mist at bottom
            const hGrad = bctx.createRadialGradient(bw * 0.5, bh * 1.12, 0, bw * 0.5, bh * 1.05, bw * 0.64);
            hGrad.addColorStop(0, `rgba(10, 118, 240, ${(0.34 * auroraOpacity).toFixed(3)})`);
            hGrad.addColorStop(0.55, `rgba(0, 56, 165, ${(0.15 * auroraOpacity).toFixed(3)})`);
            hGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
            bctx.fillStyle = hGrad;
            bctx.fillRect(0, 0, bw, bh);

            const steps = bw;
            const colW = 1.4;
            const scrollLift = p * bh * 0.34;

            curtains.forEach((c) => {
                const tt = t * c.speed + c.phase;
                for (let i = 0; i <= steps; i++) {
                    const nx = i / steps;
                    const x = nx * bw;

                    const edgeFade = Math.sin(nx * Math.PI);
                    const wave =
                        Math.sin(nx * Math.PI * c.f1 + tt) * 0.52 +
                        Math.sin(nx * Math.PI * c.f2 - tt * 1.2 + 1.3) * 0.30 +
                        Math.cos(nx * Math.PI * c.f3 + tt * 0.75) * 0.18;

                    const ray =
                        0.50 +
                        0.30 * Math.sin(nx * c.rayFreq - t * c.raySpeed + c.phase) +
                        0.20 * Math.sin(nx * (c.rayFreq * 1.6) + t * (c.raySpeed * 1.25));

                    const bottomY = (c.baseY + wave * c.amp) * bh - scrollLift;
                    const colH = c.height * bh * (0.72 + ray * 0.45) * (1 - p * 0.35);
                    const topY = bottomY - colH;
                    const a = c.alpha * auroraOpacity * (0.25 + 0.75 * edgeFade) * (0.60 + 0.40 * ray);

                    if (a < 0.008) continue;

                    const grad = bctx.createLinearGradient(x, bottomY, x, topY);
                    grad.addColorStop(0.00, `rgba(${c.rim[0]}, ${c.rim[1]}, ${c.rim[2]}, 0)`);
                    grad.addColorStop(0.14, `rgba(${c.rim[0]}, ${c.rim[1]}, ${c.rim[2]}, ${(a * 0.85).toFixed(3)})`);
                    grad.addColorStop(0.38, `rgba(${c.mid[0]}, ${c.mid[1]}, ${c.mid[2]}, ${(a * 0.55).toFixed(3)})`);
                    grad.addColorStop(0.72, `rgba(${c.top[0]}, ${c.top[1]}, ${c.top[2]}, ${(a * 0.20).toFixed(3)})`);
                    grad.addColorStop(1.00, `rgba(${c.top[0]}, ${c.top[1]}, ${c.top[2]}, 0)`);

                    bctx.fillStyle = grad;
                    bctx.fillRect(x, topY, colW, colH + 2);
                }
            });
        };

        const drawFrame = (now) => {
            const t = now * 0.001;
            currentP += (targetP - currentP) * 0.085;
            if (Math.abs(targetP - currentP) < 0.0004) currentP = targetP;

            ctx.clearRect(0, 0, W, H);

            // 1. Subtle twinkling stars
            bgStars.forEach((s) => {
                const twinkle = 0.22 + 0.48 * (0.5 + 0.5 * Math.sin(t * s.speed + s.phase));
                ctx.fillStyle = `rgba(220, 238, 255, ${twinkle.toFixed(3)})`;
                ctx.beginPath();
                ctx.arc(s.x * W, s.y * H, s.r, 0, Math.PI * 2);
                ctx.fill();
            });

            // 2. Flowing cinematic aurora curtains (velvety blur, zero vertical striping)
            drawAuroraBuffer(t, currentP);
            ctx.save();
            ctx.globalCompositeOperation = 'screen';
            ctx.imageSmoothingEnabled = true;
            ctx.imageSmoothingQuality = 'high';
            ctx.filter = 'blur(22px)';
            ctx.translate(W * 0.5, H * 0.5);
            ctx.rotate((-currentP * 22 * Math.PI) / 180);
            ctx.drawImage(buf, -W * 0.6, -H * 0.56, W * 1.2, H * 1.14);
            ctx.restore();

            // 3. Scroll-driven electric-blue shooting stars
            const angle = (35 * Math.PI) / 180;
            const dx = -Math.cos(angle);
            const dy = Math.sin(angle);

            ctx.save();
            ctx.globalCompositeOperation = 'lighter';
            meteors.forEach((m) => {
                const local = Math.min(1, Math.max(0, (currentP - m.start) / (m.end - m.start)));
                if (local <= 0 || local >= 1) return;

                const alpha = Math.sin(local * Math.PI);
                const travel = local * m.dist * Math.max(W, H);
                const headX = m.x * W + dx * travel;
                const headY = m.y * H + dy * travel;
                const tailLen = m.len * (0.55 + alpha * 0.65);
                const tailX = headX - dx * tailLen;
                const tailY = headY - dy * tailLen;

                // Soft electric blue outer glow trail
                const glowGrad = ctx.createLinearGradient(headX, headY, tailX, tailY);
                glowGrad.addColorStop(0, `rgba(90, 215, 255, ${(0.45 * alpha).toFixed(3)})`);
                glowGrad.addColorStop(0.35, `rgba(13, 142, 255, ${(0.24 * alpha).toFixed(3)})`);
                glowGrad.addColorStop(1, 'rgba(13, 142, 255, 0)');
                ctx.strokeStyle = glowGrad;
                ctx.lineWidth = 6;
                ctx.lineCap = 'round';
                ctx.beginPath();
                ctx.moveTo(headX, headY);
                ctx.lineTo(tailX, tailY);
                ctx.stroke();

                // Crisp bright core trail
                const coreGrad = ctx.createLinearGradient(headX, headY, tailX, tailY);
                coreGrad.addColorStop(0, `rgba(255, 255, 255, ${(0.95 * alpha).toFixed(3)})`);
                coreGrad.addColorStop(0.2, `rgba(125, 224, 255, ${(0.78 * alpha).toFixed(3)})`);
                coreGrad.addColorStop(0.55, `rgba(13, 142, 255, ${(0.35 * alpha).toFixed(3)})`);
                coreGrad.addColorStop(1, 'rgba(13, 142, 255, 0)');
                ctx.strokeStyle = coreGrad;
                ctx.lineWidth = 1.8;
                ctx.beginPath();
                ctx.moveTo(headX, headY);
                ctx.lineTo(tailX, tailY);
                ctx.stroke();

                // Radiant meteor head
                const headGlow = ctx.createRadialGradient(headX, headY, 0, headX, headY, 18);
                headGlow.addColorStop(0, `rgba(255, 255, 255, ${alpha.toFixed(3)})`);
                headGlow.addColorStop(0.25, `rgba(125, 225, 255, ${(0.7 * alpha).toFixed(3)})`);
                headGlow.addColorStop(0.6, `rgba(13, 142, 255, ${(0.25 * alpha).toFixed(3)})`);
                headGlow.addColorStop(1, 'rgba(13, 142, 255, 0)');
                ctx.fillStyle = headGlow;
                ctx.beginPath();
                ctx.arc(headX, headY, 18, 0, Math.PI * 2);
                ctx.fill();
            });
            ctx.restore();

            if (!reducedMotion && !document.hidden) {
                rafId = requestAnimationFrame(drawFrame);
            }
        };

        const start = () => {
            if (rafId !== null) cancelAnimationFrame(rafId);
            rafId = requestAnimationFrame(drawFrame);
        };

        resize();
        targetP = currentP = readScroll();
        start();

        window.addEventListener('scroll', () => { targetP = readScroll(); }, { passive: true });
        window.addEventListener('resize', () => {
            resize();
            targetP = readScroll();
            if (reducedMotion) drawFrame(0);
        }, { passive: true });
        document.addEventListener('visibilitychange', () => {
            if (!document.hidden && !reducedMotion) start();
        });
    }
});
