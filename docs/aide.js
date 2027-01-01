// À côté de la page : reçoit un paquet d'images et le prépare, pour que le site ne s'arrête jamais.
onmessage = async e => {
  let l = []; try { l = (await (await fetch(e.data.u)).json()).map(x => { if (Uint8Array.fromBase64) return new Blob([Uint8Array.fromBase64(x)], { type: 'image/webp' }); const s = atob(x), b = new Uint8Array(s.length); for (let k = 0; k < s.length; k++) b[k] = s.charCodeAt(k); return new Blob([b], { type: 'image/webp' }); }); } catch { }
  postMessage({ n: e.data.n, l });
};
