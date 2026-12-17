'use strict';
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
let lang = 'ca';
$$('.belt p').forEach(p => p.textContent = 'VIVIR SIN DOLOR '.repeat(24)); // painted on the lanes; CSS moves it half its length

/* ---------- The half hour: drag it through the day and the message follows ---------- */
const hour = $('#hour'), hhmm = m => `${Math.floor(m / 60) % 24}:${String(m % 60).padStart(2, '0')}`;
function message() {
  const m = +hour.value, t = hhmm(m), ca = lang === 'ca', one = Math.floor(m / 60) === 1;
  $('#slot').style.left = m / 14.4 + '%'; $('#time').textContent = t;
  hour.setAttribute('aria-valuetext', `${t} – ${hhmm(m + 30)}`);
  const text = ca ? `Hola! Vinc de la web. M’interessa el programa Vivir sin dolor i em va bé entrenar cap a ${one ? 'la' : 'les'} ${t}. Podem parlar?`
    : `¡Hola! Vengo de la web. Me interesa el programa Vivir sin dolor y me va bien entrenar hacia ${one ? 'la' : 'las'} ${t}. ¿Podemos hablar?`;
  $('#msg').textContent = text; $('#wa').href = 'https://wa.me/34605032640?text=' + encodeURIComponent(text);
}
hour.addEventListener('input', message);

/* ---------- Language: the choice travels in the link between the two pages ---------- */
$$('[data-es]').forEach(e => e.dataset.ca = e.textContent);
function setLang(l) {
  lang = document.documentElement.lang = l;
  $$('[data-es]').forEach(e => e.textContent = e.dataset[l]);
  $$('[data-lang]').forEach(b => b.setAttribute('aria-pressed', b.dataset.lang === l));
  $$('a[href^="./"]').forEach(a => a.setAttribute('href', './' + (l === 'es' ? '?es' : '') + a.hash));
  hour.ariaLabel = l === 'ca' ? 'Hora d’entrenar' : 'Hora de entrenar';
  message();
}
$$('[data-lang]').forEach(b => b.addEventListener('click', () => setLang(b.dataset.lang)));
setLang(location.search === '?es' ? 'es' : 'ca');
