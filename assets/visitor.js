/* Independent public page-visit counter. Never records invite clicks. */
(() => {
  'use strict';
  if (location.protocol !== 'https:' || location.hostname !== 'discord.universalgaming.us') return;
  const label = document.getElementById('visitor-total');
  const container = label.closest('.visitor-counter');
  const base = 'https://abacus.jasoncameron.dev';
  const namespace = 'discord.universalgaming.us-visits-v1';
  const key = 'page-views';
  const endpoint = verb => base + '/' + verb + '/' + encodeURIComponent(namespace) + '/' + encodeURIComponent(key);
  async function request(verb) {
    const response = await fetch(endpoint(verb), {
      method:'GET', mode:'cors', credentials:'omit', referrerPolicy:'no-referrer',
      cache:'no-store', keepalive:verb==='hit',
      ...(verb==='get'?{signal:AbortSignal.timeout(8000)}:{})
    });
    const data = await response.json();
    if (verb==='get' && response.status===404 && data.error==='Key not found') return 0;
    if (!response.ok || !Number.isSafeInteger(data.value) || data.value<0) throw Error('Visitor counter unavailable');
    return data.value;
  }
  function show(n) {
    label.textContent=n.toLocaleString();
    container.dataset.status='ready';
    container.title='Total page visits since January 1, 2027 (not unique visitors)';
  }
  // Exactly one write per page load. Never retry a write that might have succeeded.
  request('hit').then(show).catch(async () => {
    try {
      show(await request('get'));
      container.title='Last recorded total; this page visit could not be confirmed';
    } catch (_) {
      label.textContent='—';
      container.dataset.status='unavailable';
      container.title='Visitor counter temporarily unavailable';
    }
  });
})();
