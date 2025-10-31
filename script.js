// script.js - ringan: menambahkan perilaku sederhana (contoh: smooth scroll jika internal link)
document.addEventListener('DOMContentLoaded', function() {
  // Configurable selectors supaya mudah disesuaikan dengan kode Anda
  const config = {
    titleSelector: '.site-title, h1.entry-title, header .title', // fallback selectors
    navCardSelector: '.nav-card',
    chipClass: 'title-chip',
    topicSpanClass: 'title-topic'
  };

  // Smooth scroll for same-page anchors (hash links)
  document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', function(e){
      const href = this.getAttribute('href');
      if (!href || href === '#') return; // ignore empty hashes
      const target = document.querySelector(href);
      if (target) {
        e.preventDefault();
        target.scrollIntoView({behavior: 'smooth'});
        history.replaceState(null, '', href); // optional: update hash without jump
      }
    });
  });

  // Add a small dynamic chip to pertemuan headers
  try {
    const title = document.querySelector(config.titleSelector);
    if (title && /Pertemuan/i.test(title.textContent || '')) {
      // find number like "Pertemuan-01", "Pertemuan 1", etc.
      const match = (title.textContent || '').match(/Pertemuan[- ]?0?(\d{1,2})/i);
      if (match) {
        const num = parseInt(match[1], 10);
        const total = Math.max(document.querySelectorAll(config.navCardSelector).length, 8);

        // create chip
        const chip = document.createElement('span');
        chip.className = config.chipClass;
        chip.innerHTML = `<span class="chip-main">Pertemuan ${String(num).padStart(2,'0')}</span><small class="chip-sub">${num} / ${total}</small>`;

        // Insert chip before the title if possible, else prepend inside
        if (title.parentNode) title.parentNode.insertBefore(chip, title);
        else title.insertAdjacentElement('afterbegin', chip);

        // Shorten the visible heading to only the topic, but preserve inner HTML/children when possible
        // Create or reuse a span for the topic text
        let topicSpan = title.querySelector(`.${config.topicSpanClass}`);
        const originalText = title.textContent || '';
        const shortened = originalText.replace(/Pertemuan[- ]?0?\d+\s*[-—–]\s*/i, '').trim();

        if (topicSpan) {
          topicSpan.textContent = shortened;
        } else {
          // If title contains other elements, try to keep them by replacing only text nodes
          // Otherwise just set innerText to shortened
          const hasElementChildren = Array.from(title.childNodes).some(n => n.nodeType === Node.ELEMENT_NODE);
          if (hasElementChildren) {
            // remove existing text nodes that contain the prefix, then insert a span
            const span = document.createElement('span');
            span.className = config.topicSpanClass;
            span.textContent = shortened;
            // Clear text-only child nodes
            Array.from(title.childNodes).forEach(node => {
              if (node.nodeType === Node.TEXT_NODE && /\S/.test(node.textContent)) node.remove();
            });
            title.insertBefore(span, title.firstChild);
          } else {
            // simple case: no child elements, safe to replace text
            title.textContent = shortened;
            // re-add topic span for future reference
            topicSpan = document.createElement('span');
            topicSpan.className = config.topicSpanClass;
            topicSpan.textContent = shortened;
            // ensure markup remains consistent
            title.innerHTML = '';
            title.appendChild(topicSpan);
          }
        }
      }
    }
  } catch (e) {
    console.warn('header chip init failed', e);
  }
});
