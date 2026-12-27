// reveal on scroll for the section mockups
(() => { const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .15 });
  document.querySelectorAll('.rv').forEach((el, i) => { el.style.transitionDelay = (el.dataset.d || 0) + 's'; io.observe(el); });
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) document.querySelectorAll('.rv').forEach(e => e.classList.add('in')); })();
