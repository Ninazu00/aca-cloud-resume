const setVisitorCount = (count) => {
  const el = document.getElementById('visitor-count');
  if (!el || count === undefined || count === null) return;
  const numeric = Number(count);
  el.textContent = Number.isFinite(numeric) ? numeric.toLocaleString() : String(count);
};

const recordAndGetVisitorCount = async () => {
  try {
    const response = await fetch('/api/visit', { method: 'POST' });

    // If rate limited, fallback to just getting the count without recording a new visit
    if (response.status === 429) {
      const fallback = await fetch('/api/visits');
      if (!fallback.ok) return;
      const data = await fallback.json();
      setVisitorCount(data?.count);
      return;
    }

    if (!response.ok) return;
    const data = await response.json();
    setVisitorCount(data?.count);
  } catch (error) {
    console.log('Error calling visit API: ' + error);
  }
};

recordAndGetVisitorCount();

// Scroll reveal
const reveals = document.querySelectorAll('.reveal');
const observer = new IntersectionObserver((entries) => {
  entries.forEach(e => {
    if (e.isIntersecting) e.target.classList.add('visible');
  });
}, { threshold: 0.12 });
reveals.forEach(el => observer.observe(el));

// Active nav link
const sections = Array.from(document.querySelectorAll('section[id]'));
const navLinks = Array.from(document.querySelectorAll('.nav-links a'));

const updateActiveNav = () => {
  let current = '';
  const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 24;

  if (atBottom && sections.length > 0) {
    current = sections[sections.length - 1].id;
  } else {
    sections.forEach(s => {
      if (window.scrollY >= s.offsetTop - 120) current = s.id;
    });
  }

  navLinks.forEach(a => {
    const isActive = a.getAttribute('href') === '#' + current;
    a.classList.toggle('active', isActive);
  });
};

window.addEventListener('scroll', updateActiveNav, { passive: true });
updateActiveNav();
