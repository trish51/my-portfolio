/* ============================================================
   COMING-SOON.JS
   Reads ?section=Name&tag=CODE from the URL and fills in the
   page so one file can serve as the placeholder for every
   not-yet-built section. If a card links here without those
   params, it falls back to sensible defaults.

   Example link: coming-soon.html?section=Web%20Dev&tag=01
   ============================================================ */

const params = new URLSearchParams(window.location.search);
const section = params.get('section') || 'This Section';
const tag = params.get('tag') || '00';

document.getElementById('cs-title').textContent = section;
document.getElementById('cs-tag').textContent = 'MOD-' + tag;
document.title = `craftedbyv — ${section} (coming soon)`;

document.querySelectorAll('.js-email').forEach((el) => {
  const user = el.dataset.user, domain = el.dataset.domain, subject = el.dataset.subject;
  if (user && domain) {
    el.href = `mailto:${user}@${domain}` + (subject ? `?subject=${encodeURIComponent(subject)}` : '');
  }
});
