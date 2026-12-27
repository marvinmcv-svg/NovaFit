// inline the QR codes so they take the current text color
(() => { document.querySelectorAll('.qr[data-qr]').forEach(async el => { const r = await fetch('qr/' + el.dataset.qr + '.svg'); el.innerHTML = await r.text(); el.setAttribute('role', 'img'); el.setAttribute('aria-label', el.dataset.label || 'Código QR'); }); })();
