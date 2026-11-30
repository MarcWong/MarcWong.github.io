document.addEventListener('DOMContentLoaded', function() {

    // Fullscreen viewer with prev/next for a set of clickable images.
    // Each trigger is either the <img> itself or an element wrapping one.
    var initLightbox = function(lightbox, triggers) {

        if (!lightbox || triggers.length === 0) return;

        var lightboxImage = lightbox.querySelector('.lightbox-image');
        var lightboxCaption = lightbox.querySelector('.lightbox-caption');
        var photos = triggers.map(function(t) {
            return t.tagName === 'IMG' ? t : t.querySelector('img');
        });
        var currentIndex = 0;

        var showPhoto = function(index) {
            currentIndex = (index + photos.length) % photos.length;
            var photo = photos[currentIndex];
            lightboxImage.src = photo.src;
            lightboxImage.alt = photo.alt;
            lightboxCaption.textContent = photo.alt;
            lightbox.classList.add('is-open');
            lightbox.setAttribute('aria-hidden', 'false');
        };

        var closeLightbox = function() {
            lightbox.classList.remove('is-open');
            lightbox.setAttribute('aria-hidden', 'true');
            lightboxImage.src = '';
        };

        triggers.forEach(function(trigger, index) {
            trigger.addEventListener('click', function() {
                showPhoto(index);
            });
            if (trigger.tagName === 'IMG') {
                trigger.addEventListener('keydown', function(e) {
                    if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        showPhoto(index);
                    }
                });
            }
        });

        var prev = lightbox.querySelector('.lightbox-prev');
        var next = lightbox.querySelector('.lightbox-next');
        if (photos.length < 2) {
            prev.style.display = 'none';
            next.style.display = 'none';
        }
        prev.addEventListener('click', function() {
            showPhoto(currentIndex - 1);
        });
        next.addEventListener('click', function() {
            showPhoto(currentIndex + 1);
        });
        lightbox.querySelector('.lightbox-close').addEventListener('click', closeLightbox);

        lightbox.addEventListener('click', function(e) {
            if (e.target === lightbox) {
                closeLightbox();
            }
        });

        document.addEventListener('keydown', function(e) {
            if (!lightbox.classList.contains('is-open')) return;
            if (e.key === 'Escape') closeLightbox();
            if (e.key === 'ArrowLeft') showPhoto(currentIndex - 1);
            if (e.key === 'ArrowRight') showPhoto(currentIndex + 1);
        });

    };

    var toArray = function(nodes) {
        return Array.prototype.slice.call(nodes);
    };

    initLightbox(document.getElementById('memories-lightbox'),
                 toArray(document.querySelectorAll('.memory-card img')));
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

    var copyText = function(text) {
        if (navigator.clipboard && window.isSecureContext) {
            return navigator.clipboard.writeText(text).catch(function() {
                return copyWithTextarea(text);
            });
        }
        return copyWithTextarea(text);
    };

    var copyWithTextarea = function(text) {
        return new Promise(function(resolve, reject) {
            var area = document.createElement('textarea');
            area.value = text;
            area.setAttribute('readonly', '');
            area.style.position = 'fixed';
            area.style.opacity = '0';
            document.body.appendChild(area);
            area.select();
            var ok = document.execCommand('copy');
            document.body.removeChild(area);
            ok ? resolve() : reject();
        });
    };

    toArray(document.querySelectorAll('.publication-bib-toggle')).forEach(function(toggle) {
        var panel = document.getElementById(toggle.getAttribute('aria-controls'));
        if (!panel) return;
        var code = panel.querySelector('code');
        var copy = panel.querySelector('.publication-bib-copy');
        var copyLabel = copy.querySelector('span');
        var bibtex = code.textContent;
        var resetTimer;

        highlightBib(code);

        toggle.addEventListener('click', function() {
            var open = toggle.getAttribute('aria-expanded') === 'true';
            toggle.setAttribute('aria-expanded', open ? 'false' : 'true');
            panel.hidden = open;
        });

        copy.addEventListener('click', function() {
            copyText(bibtex).then(function() {
                copy.classList.add('is-done');
                copyLabel.textContent = copy.getAttribute('data-done');
                clearTimeout(resetTimer);
                resetTimer = setTimeout(function() {
                    copy.classList.remove('is-done');
                    copyLabel.textContent = copy.getAttribute('data-label');
                }, 1800);
            });
        });
    });

});