// az-ho.me listing template. Every listing page is a stub made by the portal's Create Listing Pages button:
//   <html data-slug="123main5" data-brand="branded|unbranded" data-seller-page="4274">
// data-seller-page is the Seller Net page (PAGE ID) the listing belongs to, for buyers' offers later. This file loads the
// home's details live from the portal API (the seller page's Global Settings and Listing Settings) and its photos.
// Branded pages show Andrew as the listing agent; unbranded pages never mention him.
(() => {
    const API = 'https://portal-api-673039696492.us-west1.run.app';
    const AGENT = { name: 'Andrew Marth', phone: '4806521330', shown: '480.652.1330', license: 'SA711359000' };
    const STATUS = { Prelisting: 'Coming Soon', Listed: 'For Sale', 'Under Contract': 'Under Contract' };
    const INTERVALS = { Monthly: '/mo', Quarterly: '/quarter', 'Bi-Annually': ' twice a year', Annually: '/yr' };

    const root = document.documentElement;
    const slug = root.dataset.slug;
    const branded = root.dataset.brand === 'branded';
    const api = body => fetch(API, { method: 'POST', headers: { 'Content-Type': 'text/plain' }, body: JSON.stringify(body) }).then(r => r.json());
    const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
    const num = v => (v === '' || v == null || isNaN(Number(v)) ? null : Number(v));
    const money = v => (num(v) === null ? '' : '$' + Math.round(num(v)).toLocaleString('en-US'));
    const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
    const motion = () => (reduceMotion.matches ? 'auto' : 'smooth');

    // Icons: Lucide-style strokes, hidden from screen readers (every control that uses one also has a text name)
    const ICONS = {
        prev: 'm15 18-6-6 6-6', next: 'm9 18 6-6-6-6', close: 'M18 6 6 18M6 6l12 12',
        expand: 'M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7',
        share: 'M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8M16 6l-4-4-4 4M12 2v13',
        camera: 'M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3zM12 17a4 4 0 1 0 0-8 4 4 0 0 0 0 8z',
        home: 'M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z',
        calendar: 'M8 2v4M16 2v4M3 10h18M5 4h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z',
        area: 'M3 3h18v18H3zM3 9h3M3 15h3M9 3v3M15 3v3',
        taxes: 'M5 2v20l2.5-1.5L10 22l2-1.5 2 1.5 2.5-1.5L19 22V2l-2.5 1.5L14 2l-2 1.5L10 2 7.5 3.5zM9 8h6M9 12h6M9 16h4',
        hoa: 'M4 22V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v18M16 10h2a2 2 0 0 1 2 2v10M2 22h20M8 6h4M8 10h4M8 14h4',
        sewer: 'M12 2.7s6 6.3 6 11.3a6 6 0 0 1-12 0c0-5 6-11.3 6-11.3z',
    };
    const icon = (name, width = 2) => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="' + width
        + '" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + ICONS[name] + '"/></svg>';

    // Branded fonts: pages made since they moved into the page's <head> already have them; older pages get them here
    if (branded && !document.querySelector('link[href*="fonts.googleapis.com/css2"]')) {
        const font = document.createElement('link');
        font.rel = 'stylesheet';
        font.href = 'https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,400..800&family=Familjen+Grotesk:wght@400..700&display=swap';
        document.head.append(font);
    }
    const callButtons = '<a class="l-btn" href="tel:' + AGENT.phone + '">Call</a><a class="l-btn is-ghost" href="sms:' + AGENT.phone + '">Text</a>';
    // While the home loads: a skeleton in the shape of the page (the address bar, the photo, the price), so nothing jumps
    // when it arrives. Branded: andrewmarth.com's olive footer; unbranded: a plain disclaimer.
    document.body.innerHTML = '<header class="l-header" id="header"><div class="l-header-inner" aria-hidden="true"><span class="sk sk-street"></span><span class="sk sk-place"></span></div></header>'
        + '<main class="l-main" id="main"><p class="sr-only" role="status">Loading the home…</p><div class="l-skeleton" aria-hidden="true">'
        + '<span class="sk sk-broker"></span><span class="sk sk-photo"></span><span class="sk sk-price"></span><span class="sk sk-line"></span></div></main>'
        + (branded ? '<footer class="l-footer"><p><strong>Cell:</strong> <a href="tel:' + AGENT.phone + '">' + AGENT.shown + '</a> &nbsp;|&nbsp; <strong>AZ License:</strong> ' + AGENT.license + '</p>'
            + '<p class="l-disclosure">Andrew Marth is an agent affiliated with Compass, a licensed real estate broker and abides by Equal Housing Opportunity laws. '
            + 'All material presented herein is intended for informational purposes only.</p></footer>'
            : '<footer class="l-footer"><p class="l-disclosure">All information is deemed reliable but not guaranteed and should be independently verified.</p></footer>');
    const main = document.getElementById('main');
    const header = document.getElementById('header');

    api({ action: 'listing', slug }).then(json => {
        if (!json.ok) throw new Error(json.error);
        render(json.listing);
    }).catch(err => {
        console.error(err);
        header.hidden = true;
        main.innerHTML = '<div class="l-status-note"><span class="l-status-icon">' + icon('home', 1.75) + '</span><p>'
            + (err.message === 'not_found' ? 'This home isn’t available.' : 'The home couldn’t be loaded. Refresh the page to try again.') + '</p></div>';
    });

    function render(l) {
        const place = [l.city, 'AZ ' + l.zip].filter(Boolean).join(', ');
        const address = l.street + ', ' + place;
        document.title = address;
        const sqft = num(l.sqft) === null ? '' : num(l.sqft).toLocaleString('en-US');
        const perSqft = num(l.price) && num(l.sqft) ? money(num(l.price) / num(l.sqft)) + ' / sq ft' : '';
        const stat = (value, label) => (value === '' || value == null ? '' : '<div><dt>' + label + '</dt><dd>' + esc(value) + '</dd></div>');
        const fact = (name, label, value) => (value ? '<div class="l-fact"><span class="l-fact-icon">' + icon(name, 1.75) + '</span>'
            + '<div><dt>' + label + '</dt><dd>' + esc(value) + '</dd></div></div>' : '');
        // Branded: a small rust label over each heading, as on andrewmarth.com (unbranded pages hide it)
        const heading = (eyebrow, title, id) => '<p class="l-eyebrow" aria-hidden="true">' + eyebrow + '</p><h2' + (id ? ' id="' + id + '"' : '') + '>' + title + '</h2>';

        // The top bar: the street address, with the city, state and zip smaller on their own line
        header.innerHTML = '<div class="l-header-inner"><h1 class="l-head-address"><span class="l-street">' + esc(l.street) + '</span>'
            + '<span class="l-place">' + esc(place) + '</span></h1></div>';

        // The brokerage (the law requires it on both pages, visible without scrolling): above the photos
        main.innerHTML = '<p class="l-broker">Listed by Compass</p>'
            + '<section class="l-gallery" aria-label="Photos"><div class="l-photo" id="photo"></div>'
            + '<div class="l-strip" id="strip"><button type="button" class="l-strip-nav" id="strip-prev" aria-label="Scroll thumbnails left">' + icon('prev', 2.5) + '</button>'
            + '<div class="l-thumbs" id="thumbs"></div>'
            + '<button type="button" class="l-strip-nav" id="strip-next" aria-label="Scroll thumbnails right">' + icon('next', 2.5) + '</button></div></section>'
            // The price, its status and $ / sq ft, Share, and beds / baths / sq ft
            + '<section class="l-summary" aria-label="Price and size"><div class="l-price-block">'
            + (STATUS[l.status] ? '<span class="l-badge">' + STATUS[l.status] + '</span>' : '')
            + (money(l.price) ? '<p class="l-price">' + money(l.price) + '</p>' : '<p class="l-price is-soon">Price coming soon</p>')
            + (perSqft ? '<p class="l-per-sqft">' + perSqft + '</p>' : '') + '</div>'
            + '<button type="button" class="l-share" id="share">' + icon('share') + '<span id="share-label">Share</span></button>'
            + '<dl class="l-stats">' + stat(l.beds, 'Beds') + stat(l.baths, 'Baths') + stat(sqft, 'Sq Ft') + '</dl></section>'
            // The Listing Description: a blank line starts a new paragraph; a long one opens with Read more
            + (l.description ? '<section class="l-card l-about" aria-labelledby="about-title">' + heading('Overview', 'About This Home', 'about-title')
                + '<div class="l-about-text" id="about-text">' + l.description.split(/\n{2,}/).map(p => '<p>' + esc(p).replace(/\n/g, '<br>') + '</p>').join('') + '</div>'
                + '<button type="button" class="l-more" id="about-more" aria-expanded="false" aria-controls="about-text" hidden>Read more</button></section>' : '')
            + '<section class="l-card" aria-labelledby="facts-title">' + heading('Details', 'Home Facts', 'facts-title') + '<dl class="l-facts">'
            + fact('home', 'Property Type', l.propertyType) + fact('calendar', 'Year Built', l.yearBuilt) + fact('area', 'Square Feet', sqft && sqft + ' sq ft')
            + fact('taxes', 'Yearly Taxes', money(l.yearlyTaxes))
            + l.hoa.map(h => fact('hoa', h.name + ' Dues', money(h.dues) + (INTERVALS[h.interval] || ' ' + h.interval))).join('')
            + fact('sewer', 'Sewer', l.sewer) + '</dl></section>'
            // Branded: the listing agent. Andrew's photo in andrewmarth.com's spinning olive "cookie", then "Listed By" and his
            // logo (linking to the site), and Call / Text
            + (branded ? '<section class="l-card l-agent" aria-labelledby="agent-title"><h2 class="sr-only" id="agent-title">Listing Agent</h2>'
                + '<div class="l-agent-photo"><img class="l-cookie" src="https://andrewmarth.com/images/9_sided_cookie.svg" alt="">'
                + '<img class="l-pfp" src="https://andrewmarth.com/images/az_pfp_graded.webp" alt="' + AGENT.name + '" width="800" height="800" loading="lazy"></div>'
                + '<div class="l-agent-body"><a class="l-brand" href="https://andrewmarth.com"><span class="l-listed-by">Listed By</span>'
                + '<img src="https://andrewmarth.com/images/andrew_marth_logo.webp" alt="Andrew Marth Real Estate Agent" width="640" height="150"></a>'
                + '<p>Questions or a showing? Call or text ' + AGENT.shown + '.</p><div class="l-buttons">' + callButtons + '</div></div></section>' : '');
        gallery(l.photos);
        readMore();
        share(address);
    }

    // A long description shows its first lines with Read more (it opens in place)
    function readMore() {
        const text = document.getElementById('about-text');
        const more = document.getElementById('about-more');
        if (!text) return;
        text.classList.add('is-clamped');
        if (text.scrollHeight <= text.clientHeight + 4) { text.classList.remove('is-clamped'); return; }
        more.hidden = false;
        more.addEventListener('click', () => {
            const open = more.getAttribute('aria-expanded') !== 'true';
            more.setAttribute('aria-expanded', String(open));
            more.textContent = open ? 'Show less' : 'Read more';
            text.classList.toggle('is-clamped', !open);
        });
    }

    // Share: the phone's share sheet where there is one, otherwise the link is copied
    function share(address) {
        const btn = document.getElementById('share');
        const label = document.getElementById('share-label');
        let reset;
        btn.addEventListener('click', async () => {
            if (navigator.share) {
                try { await navigator.share({ title: address, url: location.href }); } catch (err) { /* closed without sharing */ }
                return;
            }
            let copied = true;
            try { await navigator.clipboard.writeText(location.href); } catch (err) { copied = false; }
            label.textContent = copied ? 'Link copied' : 'Copy the page’s address to share';
            label.setAttribute('role', 'status');
            clearTimeout(reset);
            reset = setTimeout(() => { label.textContent = 'Share'; label.removeAttribute('role'); }, 2500);
        });
    }

    // The photos: one large (it opens a full-screen viewer), with arrows, swiping and the left / right arrow keys, and a
    // strip of thumbnails. Each image comes from the API as a data URL, once.
    function gallery(photos) {
        const box = document.getElementById('photo');
        const thumbs = document.getElementById('thumbs');
        if (!photos.length) {
            box.innerHTML = '<div class="l-photo-empty">' + icon('camera', 1.75) + '<span>Photos coming soon</span></div>';
            return;
        }
        const cache = {};
        const src = (id, width) => (cache[id + '|' + width] = cache[id + '|' + width] || api({ action: 'listingImage', slug, id, width })
            .then(j => { if (!j.ok) throw new Error(j.error); return 'data:' + j.type + ';base64,' + j.data; })
            .catch(err => { delete cache[id + '|' + width]; throw err; }));
        let index = 0;
        const label = (n, p) => 'Photo ' + (n + 1) + ' of ' + photos.length + (p.name ? ': ' + p.name : '');
        box.innerHTML = '<button type="button" class="l-photo-open" id="photo-open"><img id="photo-img" alt=""></button>'
            + '<span class="l-expand" aria-hidden="true">' + icon('expand') + '</span>'
            + (photos.length > 1 ? '<button type="button" class="l-nav l-prev" aria-label="Previous photo">' + icon('prev', 2.5) + '</button>'
                + '<button type="button" class="l-nav l-next" aria-label="Next photo">' + icon('next', 2.5) + '</button>' : '')
            + '<span class="l-count">' + icon('camera') + '<span id="photo-count"></span></span>';
        const img = document.getElementById('photo-img');
        const open = document.getElementById('photo-open');
        function show(i) {
            index = (i + photos.length) % photos.length;
            const p = photos[index];
            img.alt = label(index, p);
            open.setAttribute('aria-label', 'Open ' + label(index, p) + ' full screen');
            document.getElementById('photo-count').textContent = (index + 1) + ' / ' + photos.length;
            thumbs.querySelectorAll('.l-thumb').forEach((t, n) => t.setAttribute('aria-current', String(n === index)));
            keepInView(thumbs.children[index]);
            src(p.id, 1600).then(url => {
                if (photos[index] !== p || img.src === url) return;
                img.src = url;
                // A short crossfade, so changing photos doesn't flash
                if (!reduceMotion.matches && img.animate) img.animate([{ opacity: 0.35 }, { opacity: 1 }], { duration: 220, easing: 'ease-out' });
            }).catch(console.error);
            if (photos.length > 1) src(photos[(index + 1) % photos.length].id, 1600).catch(() => {});
        }
        box.querySelector('.l-prev')?.addEventListener('click', () => show(index - 1));
        box.querySelector('.l-next')?.addEventListener('click', () => show(index + 1));
        open.addEventListener('click', () => viewer(photos, index, src, label, show));
        box.closest('.l-gallery').addEventListener('keydown', e => {
            if (photos.length < 2 || e.altKey || e.ctrlKey || e.metaKey || !['ArrowLeft', 'ArrowRight'].includes(e.key)) return;
            e.preventDefault();
            show(index + (e.key === 'ArrowRight' ? 1 : -1));
        });
        swipe(box, dir => show(index + dir));
        if (photos.length > 1) {
            thumbs.innerHTML = photos.map((p, n) => '<button type="button" class="l-thumb" aria-label="' + esc(label(n, p)) + '"><img alt=""></button>').join('');
            thumbs.querySelectorAll('.l-thumb').forEach((t, n) => t.addEventListener('click', () => show(n)));
        }
        // The thumbnail strip: arrows instead of a scroll bar, shown only when the thumbnails don't all fit, each click moving
        // one thumbnail (and each dimmed at its end). Swiping still scrolls it.
        const stripPrev = document.getElementById('strip-prev');
        const stripNext = document.getElementById('strip-next');
        const step = () => (thumbs.children.length > 1 ? thumbs.children[1].offsetLeft - thumbs.children[0].offsetLeft : thumbs.clientWidth);
        function arrows() {
            const max = thumbs.scrollWidth - thumbs.clientWidth;
            document.getElementById('strip').classList.toggle('is-scrollable', max > 1);
            stripPrev.disabled = thumbs.scrollLeft <= 1;
            stripNext.disabled = thumbs.scrollLeft >= max - 1;
        }
        // The current photo's thumbnail stays in view (without scrolling the page)
        function keepInView(t) {
            if (t && (t.offsetLeft < thumbs.scrollLeft || t.offsetLeft + t.offsetWidth > thumbs.scrollLeft + thumbs.clientWidth)) {
                thumbs.scrollTo({ left: t.offsetLeft - (thumbs.clientWidth - t.offsetWidth) / 2, behavior: motion() });
            }
        }
        stripPrev.addEventListener('click', () => thumbs.scrollBy({ left: -step(), behavior: motion() }));
        stripNext.addEventListener('click', () => thumbs.scrollBy({ left: step(), behavior: motion() }));
        thumbs.addEventListener('scroll', arrows, { passive: true });
        new ResizeObserver(arrows).observe(thumbs);
        show(0);
        // The thumbnails, four at a time, in order (each fades in as it arrives)
        const pending = [...thumbs.querySelectorAll('.l-thumb img')].map((t, n) => [t, n]);
        const worker = async () => {
            while (pending.length) {
                const [t, n] = pending.shift();
                try { t.src = await src(photos[n].id, 300); t.classList.add('is-loaded'); } catch (err) { console.error(err); }
            }
        };
        for (let w = 0; w < 4; w++) worker();
    }

    // A horizontal swipe on el (more than 40px) calls go(+1) for the next photo or go(-1) for the previous
    function swipe(el, go) {
        let x = null;
        el.addEventListener('touchstart', e => { x = e.touches[0].clientX; }, { passive: true });
        el.addEventListener('touchend', e => {
            const dx = e.changedTouches[0].clientX - x;
            if (x !== null && Math.abs(dx) > 40) go(dx < 0 ? 1 : -1);
            x = null;
        });
    }

    // The full-screen viewer (a modal <dialog>: it keeps focus inside, and Escape closes it): the photo as large as the
    // screen allows, its name and number, arrows, swiping and the arrow keys. Closing it leaves the gallery on the same photo.
    function viewer(photos, start, src, label, showInGallery) {
        const dlg = document.createElement('dialog');
        dlg.className = 'l-viewer';
        dlg.setAttribute('aria-label', 'Photos');
        dlg.innerHTML = '<div class="l-viewer-top"><span class="l-viewer-count" id="v-count"></span>'
            + '<button type="button" class="l-viewer-close" aria-label="Close photos">' + icon('close', 2.25) + '</button></div>'
            + '<div class="l-viewer-stage"><img id="v-img" alt="">'
            + (photos.length > 1 ? '<button type="button" class="l-nav l-prev" aria-label="Previous photo">' + icon('prev', 2.5) + '</button>'
                + '<button type="button" class="l-nav l-next" aria-label="Next photo">' + icon('next', 2.5) + '</button>' : '')
            + '</div><p class="l-viewer-caption" id="v-cap"></p>';
        document.body.append(dlg);
        const vImg = dlg.querySelector('#v-img');
        let i = start;
        const go = n => {
            i = (n + photos.length) % photos.length;
            const p = photos[i];
            vImg.alt = label(i, p);
            dlg.querySelector('#v-count').textContent = (i + 1) + ' / ' + photos.length;
            dlg.querySelector('#v-cap').textContent = p.name || '';
            src(p.id, 1600).then(url => {
                if (photos[i] !== p) return;
                vImg.src = url;
                if (!reduceMotion.matches && vImg.animate) vImg.animate([{ opacity: 0.35 }, { opacity: 1 }], { duration: 220, easing: 'ease-out' });
            }).catch(console.error);
            if (photos.length > 1) src(photos[(i + 1) % photos.length].id, 1600).catch(() => {});
        };
        dlg.querySelector('.l-prev')?.addEventListener('click', () => go(i - 1));
        dlg.querySelector('.l-next')?.addEventListener('click', () => go(i + 1));
        dlg.querySelector('.l-viewer-close').addEventListener('click', () => dlg.close());
        dlg.addEventListener('keydown', e => {
            if (photos.length < 2 || !['ArrowLeft', 'ArrowRight'].includes(e.key)) return;
            e.preventDefault();
            go(i + (e.key === 'ArrowRight' ? 1 : -1));
        });
        // A click on the dark area around the photo closes it too
        dlg.addEventListener('click', e => { if (e.target === dlg || e.target.classList.contains('l-viewer-stage')) dlg.close(); });
        swipe(dlg.querySelector('.l-viewer-stage'), dir => go(i + dir));
        dlg.addEventListener('close', () => {
            root.classList.remove('l-locked');
            showInGallery(i);
            dlg.remove();
            document.getElementById('photo-open').focus({ preventScroll: true });
        });
        go(i);
        root.classList.add('l-locked');
        dlg.showModal();
        dlg.querySelector('.l-viewer-close').focus();
    }
})();
