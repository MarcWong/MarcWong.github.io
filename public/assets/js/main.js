document.addEventListener('DOMContentLoaded', function() {

    // Fullscreen viewer with prev/next for a set of clickable images, built on a
    // modal <dialog>: the browser supplies Esc, focus containment and focus return,
    // and closedby="any" closes it on a click on the backdrop.
    var initLightbox = function(lightbox, triggers) {

        if (!lightbox || triggers.length === 0) return;

        var lightboxImage = lightbox.querySelector('.lightbox-image');
        var lightboxCaption = lightbox.querySelector('.lightbox-caption');
        var photos = triggers.map(function(t) { return t.querySelector('img'); });
        var currentIndex = 0;

        var showPhoto = function(index) {
            currentIndex = (index + photos.length) % photos.length;
            var photo = photos[currentIndex];
            lightboxImage.src = photo.currentSrc || photo.src;
            lightboxImage.alt = photo.alt;
            lightboxCaption.textContent = photo.alt;
            if (!lightbox.open) lightbox.showModal();
        };

        triggers.forEach(function(trigger, index) {
            trigger.addEventListener('click', function() { showPhoto(index); });
        });

        var prev = lightbox.querySelector('.lightbox-prev');
        var next = lightbox.querySelector('.lightbox-next');
        if (photos.length < 2) {
            prev.hidden = true;
            next.hidden = true;
        }
        prev.addEventListener('click', function() { showPhoto(currentIndex - 1); });
        next.addEventListener('click', function() { showPhoto(currentIndex + 1); });

        lightbox.addEventListener('keydown', function(e) {
            if (e.key === 'ArrowLeft') showPhoto(currentIndex - 1);
            if (e.key === 'ArrowRight') showPhoto(currentIndex + 1);
        });
        lightbox.addEventListener('close', function() {
            lightboxImage.removeAttribute('src');
        });

        // Close button: command="close" where Invoker Commands exist, a click handler elsewhere.
        if (!('commandForElement' in HTMLButtonElement.prototype)) {
            lightbox.querySelector('.lightbox-close').addEventListener('click', function() {
                lightbox.close();
            });
        }

        // Light dismiss where closedby is unsupported (Safari): close on a click that lands
        // on the backdrop, i.e. on the dialog itself and outside its box.
        if (!('closedBy' in HTMLDialogElement.prototype)) {
            lightbox.addEventListener('click', function(e) {
                if (e.target !== lightbox) return;
                var r = lightbox.getBoundingClientRect();
                var inside = r.top <= e.clientY && e.clientY <= r.bottom &&
                             r.left <= e.clientX && e.clientX <= r.right;
                if (!inside) lightbox.close();
            });
        }

    };

    var toArray = function(nodes) {
        return Array.prototype.slice.call(nodes);
    };

    initLightbox(document.getElementById('memories-lightbox'),
                 toArray(document.querySelectorAll('.memory-trigger')));
    initLightbox(document.getElementById('publications-lightbox'),
                 toArray(document.querySelectorAll('.publication-teaser')));

    // Publications: BibTeX drop-down with syntax colouring and copy button.
    var escapeHtml = function(text) {
        return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    };

    var highlightBib = function(code) {
        var raw = code.textContent;
        code.innerHTML = escapeHtml(raw)
            .replace(/^(@\w+)\{([^,]+),/, '<span class="bib-type">$1</span>{<span class="bib-key">$2</span>,')
            .replace(/^(\s+)([\w-]+)(\s*=\s*)(.+?)(,?)$/gm, '$1<span class="bib-field">$2</span>$3<span class="bib-value">$4</span>$5');
    };

    toArray(document.querySelectorAll('.publication-bib-toggle')).forEach(function(toggle) {
        var panel = document.getElementById(toggle.getAttribute('aria-controls'));
        if (!panel) return;
        var code = panel.querySelector('code');
        var copy = panel.querySelector('.publication-bib-copy');
        var status = panel.querySelector('.publication-bib-status');
        var bibtex = code.textContent;
        var resetTimer;

        highlightBib(code);

        toggle.addEventListener('click', function() {
            var open = toggle.getAttribute('aria-expanded') === 'true';
            toggle.setAttribute('aria-expanded', open ? 'false' : 'true');
            panel.hidden = open;
        });

        // The status bubble is both the visible feedback and the live region.
        var report = function(ok) {
            clearTimeout(resetTimer);
            copy.removeAttribute('data-copied');
            copy.removeAttribute('data-failed');
            status.textContent = '';
            copy.setAttribute(ok ? 'data-copied' : 'data-failed', '');
            requestAnimationFrame(function() {
                status.textContent = copy.getAttribute(ok ? 'data-done' : 'data-failed-text');
            });
            resetTimer = setTimeout(function() {
                copy.removeAttribute('data-copied');
                copy.removeAttribute('data-failed');
                status.textContent = '';
            }, 1800);
        };

        copy.addEventListener('click', function() {
            // A missing navigator.clipboard (insecure context) rejects here too.
            Promise.resolve().then(function() {
                return navigator.clipboard.writeText(bibtex);
            }).then(
                function() { report(true); },
                function() { report(false); }
            );
        });
    });

});