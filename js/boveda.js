/* Datos: almacén local por entradas {v, t} y sincronización cifrada con un repositorio PRIVADO de GitHub.
 * A GitHub solo llega el fichero cifrado (AES-256-GCM, clave PBKDF2-SHA256 de 600.000 iteraciones). */
(function (root) {
  'use strict';
  const K = 'ihealthpanel/datos', KN = 'ihealthpanel/nube', ITER = 600000, FICHERO = 'ihealthpanel.vault.json';
  const te = new TextEncoder(), td = new TextDecoder();
  const b64 = (buf) => { const u = new Uint8Array(buf); let s = ''; for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode.apply(null, u.subarray(i, i + 0x8000)); return btoa(s); };
  const unb64 = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));

  /* ---- almacén ---- */
  const limpio = (o) => {
    const out = {};
    if (o && typeof o === 'object') for (const [k, e] of Object.entries(o)) if (/^[a-z]+(\/\d{4}-\d{2}-\d{2}(\/[a-z0-9]+)?|\/[a-z0-9]+)?$/.test(k) && e && typeof e.t === 'number' && 'v' in e) out[k] = { v: e.v, t: e.t };
    return out;
  };
  let datos = {};
  try { datos = limpio(JSON.parse(localStorage.getItem(K))); } catch (e) { /* vacío */ }
  let alCambiar = () => {};
  const guardar = () => localStorage.setItem(K, JSON.stringify(datos));
  const Datos = {
    get: (k) => (datos[k] ? datos[k].v : null),
    set(k, v) { datos[k] = { v, t: Math.max(Date.now(), datos[k] ? datos[k].t + 1 : 0) }; guardar(); alCambiar(); },
    /** Entradas con fecha: lista('peso') → [[fecha, valor]] ordenada. */
    lista: (pre) => Object.keys(datos).filter((k) => k.startsWith(pre + '/') && datos[k].v !== null).sort().map((k) => [k.slice(pre.length + 1), datos[k].v]),
    todo: () => datos,
    /** Fusión por entrada: gana la más reciente. Devuelve true si aquí cambió algo. */
    fusionar(otros) {
      let c = false;
      for (const [k, e] of Object.entries(limpio(otros))) if (!datos[k] || e.t > datos[k].t) { datos[k] = e; c = true; }
      if (c) guardar();
      return c;
    },
    borrar() { datos = {}; localStorage.removeItem(K); },
    escuchar(f) { alCambiar = f; },
  };

  /* ---- cifrado ---- */
  async function derivar(clave, sal, iter) {
    const base = await crypto.subtle.importKey('raw', te.encode(clave), 'PBKDF2', false, ['deriveKey']);
    return crypto.subtle.deriveKey({ name: 'PBKDF2', salt: sal, iterations: iter, hash: 'SHA-256' }, base, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
  }
  const nuevaSesion = async (clave) => { const sal = crypto.getRandomValues(new Uint8Array(16)); return { key: await derivar(clave, sal, ITER), sal: b64(sal), iter: ITER }; };
  const abrirSesion = async (f, clave) => ({ key: await derivar(clave, unb64(f.salt), f.iter), sal: f.salt, iter: f.iter });
  async function cifrar(s, obj) {
    const iv = crypto.getRandomValues(new Uint8Array(12));
    return { app: 'ihealthpanel', v: 1, iter: s.iter, salt: s.sal, iv: b64(iv), ct: b64(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, s.key, te.encode(JSON.stringify(obj)))) };
  }
  async function descifrar(s, f) {
    try { return JSON.parse(td.decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: unb64(f.iv) }, s.key, unb64(f.ct)))); }
    catch (e) { throw new Error('La contraseña no es correcta.'); }
  }

  /* ---- la clave (no extraíble) se recuerda en IndexedDB; la contraseña no se guarda ---- */
  const idb = (modo, f) => new Promise((si, no) => {
    const r = indexedDB.open('ihealthpanel', 1);
    r.onupgradeneeded = () => r.result.createObjectStore('s');
    r.onerror = () => no(r.error);
    r.onsuccess = () => { const tx = r.result.transaction('s', modo), q = f(tx.objectStore('s')); tx.oncomplete = () => { r.result.close(); si(q.result); }; tx.onerror = () => no(tx.error); };
  });

  /* ---- GitHub ---- */
  const url = (c) => `https://api.github.com/repos/${encodeURIComponent(c.owner)}/${encodeURIComponent(c.repo)}`;
  async function gh(c, ruta, op) {
    let r;
    try { r = await fetch(url(c) + ruta, Object.assign({ cache: 'no-store', headers: { Authorization: `Bearer ${c.token}`, Accept: 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28' } }, op)); }
    catch (e) { throw new Error('Sin conexión con GitHub. Se guardará online cuando vuelva.'); }
    if (r.ok) return r.json();
    const e = new Error(({ 401: 'La llave de GitHub no vale o ha caducado.', 403: 'La llave no tiene permiso «Contents: Read and write».', 404: 'No encuentro ese repositorio, o la llave no tiene acceso.' })[r.status] || `GitHub ha respondido con el error ${r.status}.`);
    e.status = r.status; throw e;
  }
  async function leer(c) {
    try { const j = await gh(c, `/contents/${FICHERO}`); return { sha: j.sha, f: JSON.parse(td.decode(unb64(j.content.replace(/\n/g, '')))) }; }
    catch (e) { if (e.status === 404) return null; throw e; }
  }

  let ses = null, cfg = null, enCurso = null, temporizador = null;
  const Nube = {
    estado: 'off', error: '', alSincronizar: () => {},
    get cfg() { return cfg; },
    async iniciar() {
      const f = localStorage.getItem(KN); if (!f) return;
      try { ses = await idb('readonly', (s) => s.get('sesion')); if (!ses) throw 0; cfg = await descifrar(ses, JSON.parse(f)); this.estado = 'ok'; }
      catch (e) { ses = null; cfg = null; this.estado = 'cerrada'; }
    },
    async recordar() {
      await idb('readwrite', (s) => s.put(ses, 'sesion'));
      localStorage.setItem(KN, JSON.stringify(await cifrar(ses, cfg)));
      this.estado = 'ok';
    },
    async conectar(c, clave) {
      const repo = await gh(c, '');
      if (!repo.private) throw new Error('Ese repositorio es público. Tus datos de salud tienen que ir en uno privado.');
      const remoto = await leer(c);
      const s = remoto ? await abrirSesion(remoto.f, clave) : await nuevaSesion(clave);
      if (remoto) await descifrar(s, remoto.f);
      ses = s; cfg = c; await this.recordar(); await this.sincronizar(); if (this.estado === 'error') throw new Error(this.error);
    },
    /** Otro dispositivo: acceso.json + contraseña. */
    async entrar(acceso, clave) {
      let s = await abrirSesion(acceso, clave);
      const c = await descifrar(s, acceso), remoto = await leer(c);
      if (remoto && remoto.f.salt !== s.sal) { s = await abrirSesion(remoto.f, clave); await descifrar(s, remoto.f); }
      ses = s; cfg = c; await this.recordar(); await this.sincronizar(); if (this.estado === 'error') throw new Error(this.error);
    },
    acceso: () => cifrar(ses, cfg),
    async desconectar() { clearTimeout(temporizador); ses = null; cfg = null; this.estado = 'off'; localStorage.removeItem(KN); await idb('readwrite', (s) => s.delete('sesion')); },
    programar() { if (!cfg) return; clearTimeout(temporizador); temporizador = setTimeout(() => this.sincronizar(), 2500); },
    sincronizar() {
      if (!cfg) return Promise.resolve();
      if (enCurso) { this.programar(); return enCurso; }
      enCurso = this._sync().finally(() => { enCurso = null; });
      return enCurso;
    },
    async _sync() {
      let cambio = false;
      try {
        for (let intento = 0; ; intento++) {
          const r = await leer(cfg), suyo = r ? limpio(await descifrar(ses, r.f)) : {};
          cambio = Datos.fusionar(suyo) || cambio;
          const mio = Datos.todo();
          if (r && Object.keys(mio).every((k) => suyo[k] && suyo[k].t === mio[k].t)) break;
          const cuerpo = { message: 'Datos actualizados', content: b64(te.encode(JSON.stringify(await cifrar(ses, mio)))) };
          if (r) cuerpo.sha = r.sha;
          try { await gh(cfg, `/contents/${FICHERO}`, { method: 'PUT', body: JSON.stringify(cuerpo) }); break; }
          catch (e) { if ((e.status !== 409 && e.status !== 422) || intento > 2) throw e; } // otro dispositivo guardó a la vez: releer y fusionar
        }
        this.estado = 'ok'; this.error = '';
      } catch (e) { this.estado = 'error'; this.error = e.message; }
      this.alSincronizar(cambio);
    },
  };
  root.Boveda = { Datos, Nube, limpio, _: { nuevaSesion, abrirSesion, cifrar, descifrar } };
})(window);
