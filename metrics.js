(() => {
  'use strict';
  const id = 'G-S1SP1HHJ3M';
  const key = 'tn_metrics_v1';
  const br = document.documentElement.lang === 'pt-BR';
  const zh = document.documentElement.lang.startsWith('zh');
  const panel = document.querySelector('#metrics');
  const settings = document.querySelector('#preferences');
  const download = document.querySelector('.download');
  const params = new URLSearchParams(location.search);
  const sources = ['youtube', 'pinterest', 'reddit'];
  let ref = '';
  try { ref = new URL(document.referrer).hostname; } catch {}
  const known = sources.find(s => ref === s + '.com' || ref.endsWith('.' + s + '.com'));
  const tag = params.get('utm_source');
  const source = sources.includes(tag) ? tag : known;
  const campaign = params.get('utm_campaign');
  const landing = new URL(br ? '/pt-br.html' : zh ? '/zh.html' : '/', location.origin);
  if (source) {
    landing.searchParams.set('utm_source', source);
    landing.searchParams.set('utm_medium', 'social');
    landing.searchParams.set('utm_campaign', ['study','poolside','kitchen','profile'].includes(campaign) ? campaign : 'organic');
  }
  if (source) document.querySelectorAll('header a[lang]').forEach(link => {
    link.search = landing.search;
  });
  let allowed = false;
  let choice = null;
  try { choice = localStorage.getItem(key); } catch {}
  function gtag() { window.dataLayer.push(arguments); }
  function enable() {
    if (allowed) return;
    allowed = true;
    window.dataLayer = window.dataLayer || [];
    gtag('consent', 'default', {
      analytics_storage:'granted', ad_storage:'denied',
      ad_user_data:'denied', ad_personalization:'denied'
    });
    gtag('js', new Date());
    gtag('config', id, {
      page_location: landing.href, page_referrer: known ? 'https://' + known + '.com/' : '',
      allow_google_signals:false, allow_ad_personalization_signals:false,
      cookie_domain:location.hostname, cookie_expires: 60 * 60 * 24 * 90
    });
    const script = document.createElement('script');
    script.async = true;
    script.referrerPolicy = 'no-referrer';
    script.src = 'https://www.googletagmanager.com/gtag/js?id=' + id;
    document.head.append(script);
  }
  function choose(value) {
    try { localStorage.setItem(key, value); } catch {}
    panel.hidden = true;
    settings.focus({preventScroll:true});
    if (value === 'yes') return enable();
    if (!allowed) return;
    window['ga-disable-' + id] = true;
    allowed = false;
    for (const name of ['_ga', '_ga_' + id.slice(2)]) {
      document.cookie = name + '=; Max-Age=0; Path=/; Domain=' + location.hostname;
    }
    location.reload();
  }
  settings.hidden = false;
  settings.onclick = () => { panel.hidden = false; panel.querySelector('button').focus(); };
  panel.querySelectorAll('button').forEach(b => b.onclick = () => choose(b.value));
  if (choice === 'yes') enable();
  else if (choice !== 'no' && !navigator.globalPrivacyControl && navigator.doNotTrack !== '1') panel.hidden = false;
  window.addEventListener('storage', e => {
    if (allowed && (e.key === key || e.key === null) && e.newValue !== 'yes') choose('no');
  });
  function record(e) {
    if (!allowed || e.defaultPrevented) return;
    const data = {send_to:id, site_language:br ? 'pt-BR' : zh ? 'zh' : 'en', channel:source || 'unknown'};
    if (e.button === 0 && !e.ctrlKey && !e.metaKey && !e.altKey && !e.shiftKey) {
      let sent = false;
      const go = () => { if (!sent) { sent = true; location.assign(download.href); } };
      setTimeout(go, 600);
      data.event_callback = go;
      e.preventDefault();
    }
    gtag('event', 'app_store_click', data);
  }
  download.addEventListener('click', record);
  download.addEventListener('auxclick', e => { if (e.button === 1) record(e); });
})();
