const menuIcon = document.getElementById('menu-icon');
const navbar = document.querySelector('.navbar');

menuIcon.addEventListener('click', () => {
    menuIcon.classList.toggle('bx-x');
    navbar.classList.toggle('active');
});

const contactToggle = document.getElementById('contact-toggle');
const contactMenu = document.getElementById('contact-menu');

contactToggle.addEventListener('click', (e) => {
    e.stopPropagation();
    contactMenu.classList.toggle('open');
});

const readMoreBtn = document.getElementById('read-more-btn');
const moreText = document.querySelector('.more-text');

readMoreBtn.addEventListener('click', (e) => {
    e.preventDefault();
    const isOpen = moreText.classList.toggle('show');
    readMoreBtn.textContent = isOpen ? 'Read Less' : 'Read More';
});

const words = ['Video Editor', 'AI Video Producer'];
const typingEl = document.querySelector('.typing');
let wordIndex = 0;
let charIndex = 0;
let deleting = false;

function type() {
    const current = words[wordIndex];
    let delay = deleting ? 50 : 100;

    charIndex += deleting ? -1 : 1;
    typingEl.textContent = current.slice(0, charIndex);

    if (!deleting && charIndex === current.length) {
        deleting = true;
        delay = 1500;
    } else if (deleting && charIndex === 0) {
        deleting = false;
        wordIndex = (wordIndex + 1) % words.length;
        delay = 400;
    }

    setTimeout(type, delay);
}

type();

const lightbox = document.createElement('div');
lightbox.className = 'lightbox';
lightbox.innerHTML = `
    <button type="button" class="lightbox-close" aria-label="Close">&times;</button>
    <div class="lightbox-content"></div>
`;
document.body.appendChild(lightbox);

const lightboxContent = lightbox.querySelector('.lightbox-content');
const closeBtn = lightbox.querySelector('.lightbox-close');
let previewVideo = null;

function openLightbox(media) {
    const isVideo = media.tagName === 'VIDEO';
    const el = document.createElement(isVideo ? 'video' : 'img');

    lightboxContent.innerHTML = '';

    if (isVideo) {
        el.src = media.currentSrc || media.src;
        el.controls = true;
        el.playsInline = true;
        el.muted = false;
        el.currentTime = media.currentTime || 0;
        previewVideo = media;
        media.pause();
    } else {
        el.src = media.src;
        el.alt = media.alt;
    }

    lightboxContent.appendChild(el);

    if (isVideo) {
        el.play().catch(() => {});
    }

    lightbox.classList.add('show');
    document.body.style.overflow = 'hidden';
}

function closeLightbox() {
    lightbox.classList.remove('show');
    document.body.style.overflow = '';

    const video = lightboxContent.querySelector('video');

    if (video) {
        video.pause();
        video.removeAttribute('src');
        video.load();
    }

    if (previewVideo) {
        previewVideo.play().catch(() => {});
        previewVideo = null;
    }

    setTimeout(() => {
        if (!lightbox.classList.contains('show')) {
            lightboxContent.innerHTML = '';
        }
    }, 400);
}

document.querySelectorAll('.project-card .btn, .project-card img, .project-card video').forEach((el) => {
    el.addEventListener('click', (e) => {
        e.preventDefault();
        openLightbox(el.closest('.project-card').querySelector('video, img'));
    });
});

closeBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    closeLightbox();
});

lightbox.addEventListener('click', (e) => {
    if (!e.target.closest('video, .lightbox-close')) {
        closeLightbox();
    }
});

document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
        closeLightbox();
    }
});

const contactForm = document.getElementById('contact-form');
const sendBtn = document.getElementById('send-btn');
const formStatus = document.getElementById('form-status');

contactForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    sendBtn.disabled = true;
    formStatus.textContent = 'Sending...';

    try {
        const res = await fetch('https://api.web3forms.com/submit', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Accept': 'application/json'
            },
            body: JSON.stringify(Object.fromEntries(new FormData(contactForm)))
        });
        const data = await res.json();

        if (data.success) {
            formStatus.textContent = 'Message sent! Thank you.';
            contactForm.reset();
        } else {
            formStatus.textContent = `Error: ${data.message || 'Something went wrong.'}`;
        }
    } catch {
        formStatus.textContent = 'Network error. Please try again.';
    }

    sendBtn.disabled = false;
});

const REPLAY = true;

const revealGroups = [
    ['.home-content', 'reveal-left'],
    ['.home-img', 'reveal-right'],
    ['.about-img', 'reveal-left'],
    ['.about-content', 'reveal-right'],
    ['.services .heading', 'reveal-up'],
    ['.service-box', 'reveal-zoom'],
    ['.projects .heading', 'reveal-up'],
    ['.project-card', 'reveal-zoom'],
    ['.contact .heading', 'reveal-up'],
    ['.contact form', 'reveal-up'],
    ['.footer', 'reveal-up']
];

const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(({ target, isIntersecting }) => {
        if (isIntersecting) {
            target.classList.add('show');
        } else if (REPLAY) {
            target.classList.remove('show');
        }
    });
}, { threshold: 0.15 });

revealGroups.forEach(([selector, effect]) => {
    document.querySelectorAll(selector).forEach((el, i) => {
        el.classList.add('reveal', effect);
        el.style.transitionDelay = `${i * 0.15}s`;
        revealObserver.observe(el);
    });
});