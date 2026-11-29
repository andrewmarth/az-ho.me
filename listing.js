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
    const icon = d => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + d + '"/></svg>';

    if (branded) {
        const font = document.createElement('link');
        font.rel = 'stylesheet';
        font.href = 'https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,400..800&family=Familjen+Grotesk:wght@400..700&display=swap';
        document.head.append(font);
    }
    const callButtons = '<a class="l-btn" href="tel:' + AGENT.phone + '">Call</a><a class="l-btn is-ghost" href="sms:' + AGENT.phone + '">Text</a>';
    // The top bar shows the home's address once it's loaded (render). Branded: andrewmarth.com's olive footer.
    document.body.innerHTML = '<header class="l-header" id="header" hidden></header>'
        + '<main class="l-main" id="main"><p class="l-status-note" role="status">Loading the home…</p></main>'
        + (branded ? '<footer class="l-footer"><p><strong>Cell:</strong> <a href="tel:' + AGENT.phone + '">' + AGENT.shown + '</a> &nbsp;|&nbsp; <strong>AZ License:</strong> ' + AGENT.license + '</p>'
            + '<p class="l-disclosure">Andrew Marth is an agent affiliated with Compass, a licensed real estate broker and abides by Equal Housing Opportunity laws. '
            + 'All material presented herein is intended for informational purposes only.</p></footer>' : '');
    const main = document.getElementById('main');

    api({ action: 'listing', slug }).then(json => {
        if (!json.ok) throw new Error(json.error);
        render(json.listing);
    }).catch(err => {
        console.error(err);
        main.innerHTML = '<p class="l-status-note">' + (err.message === 'not_found' ? 'This home isn’t available.' : 'The home couldn’t be loaded. Refresh the page to try again.') + '</p>';
    });

    function render(l) {
        const address = l.street + ', ' + [l.city, 'AZ ' + l.zip].filter(Boolean).join(', ');
        document.title = address;
        const stat = (value, label) => (value === '' || value == null ? '' : '<div><dt>' + label + '</dt><dd>' + esc(value) + '</dd></div>');
        const fact = (label, value) => (value ? '<div><dt>' + label + '</dt><dd>' + esc(value) + '</dd></div>' : '');
        const sqft = num(l.sqft) === null ? '' : num(l.sqft).toLocaleString('en-US');
        // The top bar: the street address, with the city, state and zip smaller on their own line
        const header = document.getElementById('header');
        header.innerHTML = '<div class="l-header-inner"><h1 class="l-head-address"><span class="l-street">' + esc(l.street) + '</span>'
            + '<span class="l-place">' + esc([l.city, 'AZ ' + l.zip].filter(Boolean).join(', ')) + '</span></h1></div>';
        header.hidden = false;
        // The brokerage (the law requires it on both pages, visible without scrolling): above the photos
        main.innerHTML = '<p class="l-broker">Listed by Compass</p>'
            + '<section class="l-gallery" aria-label="Photos"><div class="l-photo" id="photo"></div>'
            + '<div class="l-strip" id="strip"><button type="button" class="l-strip-nav" id="strip-prev" aria-label="Scroll thumbnails left">' + icon('m15 18-6-6 6-6') + '</button>'
            + '<div class="l-thumbs" id="thumbs"></div>'
            + '<button type="button" class="l-strip-nav" id="strip-next" aria-label="Scroll thumbnails right">' + icon('m9 18 6-6-6-6') + '</button></div></section>'
            + '<section class="l-summary"><div>'
            + (STATUS[l.status] ? '<span class="l-badge">' + STATUS[l.status] + '</span>' : '')
            + '<p class="l-price">' + (money(l.price) || 'Price coming soon') + '</p></div>'
            + '<dl class="l-stats">' + stat(l.beds, 'beds') + stat(l.baths, 'baths') + stat(sqft, 'sq ft') + '</dl></section>'
            // The Listing Description: a blank line starts a new paragraph
            + (l.description ? '<section class="l-card l-about"><h2>About This Home</h2>'
                + l.description.split(/\n{2,}/).map(p => '<p>' + esc(p).replace(/\n/g, '<br>') + '</p>').join('') + '</section>' : '')
            + '<section class="l-card"><h2>Home Facts</h2><dl class="l-facts">'
            + fact('Property Type', l.propertyType) + fact('Year Built', l.yearBuilt) + fact('Square Feet', sqft && sqft + ' sq ft')
            + fact('Yearly Taxes', money(l.yearlyTaxes))
            + l.hoa.map(h => fact(h.name + ' Dues', money(h.dues) + (INTERVALS[h.interval] || ' ' + h.interval))).join('')
            + fact('Sewer', l.sewer) + '</dl></section>'
            // Branded: the listing agent. Andrew's photo in andrewmarth.com's spinning olive "cookie", then "Listed By" and his
            // logo (linking to the site), and Call / Text
            + (branded ? '<section class="l-card l-agent"><h2 class="sr-only">Listing Agent</h2>'
                + '<div class="l-agent-photo"><img class="l-cookie" src="https://andrewmarth.com/images/9_sided_cookie.svg" alt="">'
                + '<img class="l-pfp" src="https://andrewmarth.com/images/az_pfp_graded.webp" alt="' + AGENT.name + '" width="800" height="800" loading="lazy"></div>'
                + '<div class="l-agent-body"><a class="l-brand" href="https://andrewmarth.com"><span class="l-listed-by">Listed By</span>'
                + '<img src="https://andrewmarth.com/images/andrew_marth_logo.webp" alt="Andrew Marth Real Estate Agent" width="640" height="150"></a>'
                + '<p>Questions or a showing? Call or text ' + AGENT.shown + '.</p><div class="l-buttons">' + callButtons + '</div></div></section>' : '');
        gallery(l.photos);
    }

    // The photos: one large, with arrows and thumbnails (each fetched from the API as a data URL, once)
    function gallery(photos) {
        const box = document.getElementById('photo');
        const thumbs = document.getElementById('thumbs');
        if (!photos.length) { box.innerHTML = '<div class="l-photo-empty">Photos coming soon</div>'; return; }
        const cache = {};
        const src = (id, width) => (cache[id + '|' + width] = cache[id + '|' + width] || api({ action: 'listingImage', slug, id, width })
            .then(j => { if (!j.ok) throw new Error(j.error); return 'data:' + j.type + ';base64,' + j.data; }));
        let index = 0;
        box.innerHTML = '<img id="photo-img" alt="">' + (photos.length > 1
            ? '<button type="button" class="l-nav l-prev" aria-label="Previous photo">' + icon('m15 18-6-6 6-6') + '</button>'
            + '<button type="button" class="l-nav l-next" aria-label="Next photo">' + icon('m9 18 6-6-6-6') + '</button>' : '')
            + '<span class="l-count" id="photo-count"></span>';
        const img = document.getElementById('photo-img');
        const show = i => {
            index = (i + photos.length) % photos.length;
            const p = photos[index];
            img.alt = p.name;
            document.getElementById('photo-count').textContent = (index + 1) + ' / ' + photos.length;
            thumbs.querySelectorAll('.l-thumb').forEach((t, n) => t.setAttribute('aria-current', String(n === index)));
            keepInView(thumbs.children[index]);
            src(p.id, 1600).then(url => { if (photos[index] === p) img.src = url; }).catch(console.error);
            if (photos.length > 1) src(photos[(index + 1) % photos.length].id, 1600).catch(() => {});
        };
        box.querySelector('.l-prev')?.addEventListener('click', () => show(index - 1));
        box.querySelector('.l-next')?.addEventListener('click', () => show(index + 1));
        let touchX = null;
        box.addEventListener('touchstart', e => { touchX = e.touches[0].clientX; }, { passive: true });
        box.addEventListener('touchend', e => {
            const dx = e.changedTouches[0].clientX - touchX;
            if (touchX !== null && Math.abs(dx) > 40) show(index + (dx < 0 ? 1 : -1));
            touchX = null;
        });
        if (photos.length > 1) {
            thumbs.innerHTML = photos.map((p, n) => '<button type="button" class="l-thumb" aria-label="' + esc(p.name) + '"><img alt=""></button>').join('');
            thumbs.querySelectorAll('.l-thumb').forEach((t, n) => t.addEventListener('click', () => show(n)));
        }
        // The thumbnail strip: arrows instead of a scroll bar, shown only when the thumbnails don't all fit, each click moving
        // one thumbnail (and each dimmed at its end). Swiping still scrolls it.
        const motion = () => (matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth');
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
        // Thumbnails after the first photo, one at a time
        (async () => {
            for (const [n, t] of [...thumbs.querySelectorAll('.l-thumb img')].entries()) {
                try { t.src = await src(photos[n].id, 300); } catch (err) { console.error(err); }
            }
        })();
    }
})();
