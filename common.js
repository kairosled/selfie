// Kairos Selfie al Muro - configuración y acceso a Supabase (REST, sin librerías)
window.KSM = (function(){
  const SB_URL = 'https://slawlxvictkglusmmzux.supabase.co';
  const SB_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InNsYXdseHZpY3RrZ2x1c21tenV4Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTYwMDE0NzcsImV4cCI6MjExMTU3NzQ3N30.r9KnZjynxKQqcJQsMj-pGQUzkCeZlmdB2CldtA33-5Q';
  const DEF = {
    open: true, autoApprove: false,
    title: '¡SÚBETE A LA PANTALLA!', subtitle: 'Tómate una selfie y aparece en la pantalla gigante',
    eventLine: 'FIN DE AÑO 2026', company: 'TU EMPRESA', hashtag: '',
    primary: '#FDB72B', accent: '#FFFFFF', bg1: '#0b0716', bg2: '#22123a', text: '#FFFFFF',
    logo: '', logoOnFrame: true,
    guestTitle: '¡Hola! Súbete a la pantalla', guestText: 'Tómate una selfie y en segundos sale en la pantalla gigante.',
    askName: true, requireName: false, namePlaceholder: 'Tu nombre o el de tu grupo',
    btnPhoto: 'TOMAR SELFIE', btnGallery: 'Elegir de la galería', btnSend: '¡ENVIAR A LA PANTALLA!',
    thanks: '¡Listo! Mira la pantalla 👀', maxPerDevice: 10,
    frame: 'dorado', frameText: '', showName: true,
    layout: 'mosaico', cols: 8, featuredSec: 5, queueGapSec: 1, showQR: 'esquina', qrText: 'Escanea y súbete a la pantalla',
    bgMode: 'degradado', bgImage: '', particles: true, showCounter: true, showHeader: true,
    finalText: '2027', finalTitle: '¡FELIZ 2027!', idleQR: true
  };
  async function api(path, opts={}){
    const r = await fetch(SB_URL + path, {...opts, headers: {apikey: SB_KEY, Authorization: 'Bearer ' + SB_KEY, ...(opts.headers||{})}});
    const txt = await r.text(); let j=null; try{ j = txt ? JSON.parse(txt) : null }catch(e){}
    if(!r.ok) throw new Error((j && (j.message||j.error||j.hint)) || txt || r.status);
    return j;
  }
  const rpc = (fn, args) => api('/rest/v1/rpc/' + fn, {method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify(args)});
  async function getEvent(id){
    const r = await api('/rest/v1/events?id=eq.' + encodeURIComponent(id) + '&select=id,name,config,cmd');
    if(!r || !r.length) throw new Error('Evento no encontrado: ' + id);
    r[0].config = Object.assign({}, DEF, r[0].config || {}); return r[0];
  }
  const approved = (id, since) => api('/rest/v1/photos?event_id=eq.' + encodeURIComponent(id) + '&status=eq.approved' +
      (since ? '&approved_at=gt.' + encodeURIComponent(since) : '') + '&select=id,name,path,approved_at&order=approved_at.asc&limit=1000');
  const imgUrl = p => SB_URL + '/storage/v1/object/public/selfies/' + p;
  async function upload(eventId, blob, name, device){
    const path = eventId + '/' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2,8) + '.jpg';
    await api('/storage/v1/object/selfies/' + path, {method:'POST', headers:{'Content-Type':'image/jpeg','x-upsert':'false'}, body: blob});
    await api('/rest/v1/photos', {method:'POST', headers:{'Content-Type':'application/json', Prefer:'return=minimal'},
      body: JSON.stringify({event_id: eventId, name: (name||'').slice(0,40), path, device})});
    return path;
  }
  function param(k, d){ return new URLSearchParams(location.search).get(k) || d; }
  function guestUrl(id){ const u = new URL('index.html', location.href); u.search = '?e=' + encodeURIComponent(id); return u.href; }
  function qrSVG(text, px){ const q = qrcode(0,'M'); q.addData(text); q.make(); return q.createSvgTag({cellSize: Math.max(2, Math.floor(px / (q.getModuleCount()+8))), margin: 4, scalable: true}); }
  function esc(s){ return String(s??'').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }
  return {DEF, api, rpc, getEvent, approved, imgUrl, upload, param, guestUrl, qrSVG, esc, SB_URL};
})();
