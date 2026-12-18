// Everything I Felt — shared page interactions
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

// 1. Navigation eyes: gently follow the pointer.
const eyes = document.querySelectorAll('.little-eyes > span');
const eyeMotion = Array.from(eyes, eye => ({
    eye,
    x: 0,
    y: 0,
    targetX: 0,
    targetY: 0
}));

let eyeFrame = null;
let lastFrameTime = 0;

function animateEyes(time) {
    const elapsed = lastFrameTime ? Math.min(time - lastFrameTime, 50) : 16;
    const easing = 1 - Math.exp(-elapsed / 95);
    let moving = false;

    lastFrameTime = time;

    eyeMotion.forEach(state => {
        if (reducedMotion.matches) {
            state.x = state.y = state.targetX = state.targetY = 0;
        } else {
            state.x += (state.targetX - state.x) * easing;
            state.y += (state.targetY - state.y) * easing;
        }

        if (Math.abs(state.targetX - state.x) < .015) state.x = state.targetX;
        if (Math.abs(state.targetY - state.y) < .015) state.y = state.targetY;

        state.eye.style.setProperty('--look-x', state.x.toFixed(3) + 'px');
        state.eye.style.setProperty('--look-y', state.y.toFixed(3) + 'px');

        if (state.x !== state.targetX || state.y !== state.targetY) {
            moving = true;
        }
    });

    if (moving) {
        eyeFrame = requestAnimationFrame(animateEyes);
    } else {
        eyeFrame = null;
        lastFrameTime = 0;
    }
}

function startEyeMotion() {
    if (eyeFrame === null && eyeMotion.length) {
        eyeFrame = requestAnimationFrame(animateEyes);
    }
}

function centreEyes() {
    eyeMotion.forEach(state => {
        state.targetX = 0;
        state.targetY = 0;
    });
    startEyeMotion();
}

window.addEventListener('pointermove', event => {
    if (reducedMotion.matches || event.pointerType === 'touch') return;

    eyeMotion.forEach(state => {
        const box = state.eye.getBoundingClientRect();
        const dx = event.clientX - box.left - box.width / 2;
        const dy = event.clientY - box.top - box.height / 2;
        const distance = Math.max(Math.hypot(dx, dy), 1);

        // The same pointer direction calculation as the original eye design.
        state.targetX = dx / distance * box.width * .17;
        state.targetY = dy / distance * box.height * .19;
    });

    startEyeMotion();
}, { passive: true });

document.documentElement.addEventListener('pointerleave', centreEyes);
window.addEventListener('blur', centreEyes);
reducedMotion.addEventListener('change', centreEyes);

// 2. Album listening room: update the preview for the chosen track.
const tracks = [
    ['Unspoken', 'A reflection on the words we hold back and the love that remains after silence.'],
    ['Through My Eyes', 'Finding beauty in ordinary moments through someone else’s perspective.'],
    ['Almost Forever', 'The bittersweet memory of a love that came close to lasting forever.'],
    ['Softly, I Break', 'A quiet portrait of vulnerability and the pain of falling apart.'],
    ['Things We Never Said', 'An exploration of unfinished conversations and feelings left unspoken.'],
    ['Beautiful Strangers', 'The strange intimacy of people who once meant everything and now feel distant.'],
    ['Somewhere Between Us', 'Living in the uncertain space between connection and letting go.'],
    ['Everything I Felt', 'A final reflection on love, loss and accepting everything we have felt.']
];

const trackButtons = document.querySelectorAll('.track-select');

trackButtons.forEach(button => {
    button.addEventListener('click', () => {
        const index = Number(button.dataset.index);
        const [title, description] = tracks[index];

        trackButtons.forEach(item => {
            item.setAttribute('aria-pressed', String(item === button));
        });

        document.querySelector('#track-number').textContent =
            'Track ' + String(index + 1).padStart(2, '0') + ' / 08';

        document.querySelector('#track-title').textContent = title;
        document.querySelector('#track-description').textContent = description;
    });
});

// 3. Lyrics: show one full-width lyric card at a time.
const lyricCards = document.querySelectorAll('.lyric-card');

lyricCards.forEach(card => {
    card.addEventListener('toggle', () => {
        if (!card.open) return;

        lyricCards.forEach(other => {
            if (other !== card) other.open = false;
        });
    });
});

// 4. Shop: select a product and simulate checkout.
const orderForm = document.querySelector('#order-form');

if (orderForm) {
    const productSelect = document.querySelector('#product');
    const orderStatus = document.querySelector('#order-status');

    document.querySelectorAll('[data-product]').forEach(button => {
        button.addEventListener('click', () => {
            productSelect.value = button.dataset.product;
            document.querySelector('#order').scrollIntoView({
                behavior: reducedMotion.matches ? 'auto' : 'smooth'
            });
            productSelect.focus({ preventScroll: true });
        });
    });

    orderForm.addEventListener('submit', event => {
        event.preventDefault();
        orderStatus.textContent =
            'Your mock order has been recorded for this preview. No payment was taken.';
    });
}
