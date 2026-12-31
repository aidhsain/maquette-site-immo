/*
  Plans et vue 3D des biens. Le même descriptif, en mètres, dessine le plan et la maquette 3D.

  plan: {
    l: 10.4, p: 7.5,                       largeur (côté rue) et profondeur du bien
    etages: 6, niveau: 3,                  nombre d'étages de l'immeuble et étage du bien (0 = rez-de-chaussée)
    pieces: [["Salon", x, y, largeur, profondeur], …]   x depuis la gauche, y depuis la rue
    balcon: [x, largeur, profondeur],      facultatif, côté rue
    ouvertures: [["porte" | "entree" | "fenetre" | "vitrine" | "passage", "h" | "v", ligne, début, longueur], …]
  }                                        h : sur un mur parallèle à la rue, à y = ligne. v : sur un mur perpendiculaire, à x = ligne.
*/
const Plans = (() => {
  const SOLS = { salon: '#f3d9a4', chambre: '#cfe3dc', cuisine: '#f6e7cd', sdb: '#bfdbe6', autre: '#e6ebe9', vente: '#f3d9a4' };
  const genre = n => /salon|séjour/i.test(n) ? 'salon' : /chambre/i.test(n) ? 'chambre' : /cuisine/i.test(n) ? 'cuisine' : /bains|douche|sanitaire|wc/i.test(n) ? 'sdb' : /vente/i.test(n) ? 'vente' : 'autre';
  const m2 = n => String(Math.round(n * 10) / 10).replace('.', ',') + ' m²';

  // Meubles indicatifs : [x, y, largeur, profondeur, hauteur, couleur], placés selon le type de pièce.
  function meubles(p) {
    const l = [];
    for (const [nom, x, y, w, h] of p.pieces) {
      const haut = y < .1, bas = y + h > p.p - .1; // côté rue, côté cour
      switch (genre(nom)) {
        case 'salon': l.push([x + .15, y + .5, .85, Math.min(2.3, h - 1.2), .42, '#0f5a4e'], [x + 1.35, y + 1.05, .6, 1.1, .32, '#a8713f'], [x + w - 1.75, y + .7, .9, 1.5, .72, '#a8713f'], [x + w - 2.15, y + .95, .3, .4, .45, '#12302c'], [x + w - 2.15, y + 1.55, .3, .4, .45, '#12302c'], [x + w - .75, y + .95, .3, .4, .45, '#12302c'], [x + w - .75, y + 1.55, .3, .4, .45, '#12302c']); break;
        case 'chambre': l.push([x + .15, y + .9, 2, 1.6, .5, '#ffffff'], [x + .15, y + .9, .45, 1.6, .62, '#c8102e'], [x + .15, y + .4, .4, .4, .45, '#a8713f'], [x + w - .7, y + h - 1.75, .6, 1.2, 1.45, '#a8713f']); break;
        case 'cuisine': l.push([x + .12, bas ? y + h - .72 : y + .12, w - .24, .6, .9, '#ffffff'], [x + .5, bas ? y + h - .6 : y + .24, .55, .4, .92, '#12302c'], [x + w - .75, bas ? y + h - .72 : y + .12, .62, .62, 1.45, '#9fb3ae']); break;
        case 'sdb': if (w >= 2.2) l.push([x + .12, bas ? y + h - .87 : y + .12, Math.min(1.7, w - .9), .75, .5, '#ffffff'], [x + w - .62, y + .75, .5, .7, .8, '#ffffff']); else l.push([x + w / 2 - .2, bas ? y + h - .75 : y + .12, .4, .62, .42, '#ffffff'], [x + .12, y + .75, .35, .45, .8, '#ffffff']); break;
        case 'vente': l.push([x + w - 2.4, y + h - 1.35, 1.7, .6, 1, '#0f5a4e'], [x + .15, y + 1.1, .45, h - 2.2, 1.4, '#a8713f'], [x + 2, y + 1.5, 1.5, .8, .8, '#ffffff'], [x + 4.4, y + 1.5, 1.2, .8, .8, '#ffffff']); break;
        default: if (/réserve|rangement/i.test(nom)) l.push([x + .12, bas ? y + h - .6 : y + .12, w - .24, .48, 1.45, '#a8713f']);
      }
      void haut;
    }
    return l;
  }

  // Murs : tous les bords de pièces, fusionnés par ligne, puis coupés par les ouvertures.
  function murs(p) {
    const lignes = {};
    const ajouter = (s, ligne, a, b) => { const k = s + ligne.toFixed(2); (lignes[k] ||= { s, ligne, t: [] }).t.push([a, b]); };
    for (const [, x, y, w, h] of p.pieces) { ajouter('h', y, x, x + w); ajouter('h', y + h, x, x + w); ajouter('v', x, y, y + h); ajouter('v', x + w, y, y + h); }
    const res = [];
    for (const { s, ligne, t } of Object.values(lignes)) {
      t.sort((a, b) => a[0] - b[0]);
      const f = [];
      for (const [a, b] of t) { const d = f[f.length - 1]; if (d && a <= d[1] + .02) d[1] = Math.max(d[1], b); else f.push([a, b]); }
      const ext = ligne < .02 || Math.abs(ligne - (s === 'h' ? p.p : p.l)) < .02;
      const trous = p.ouvertures.filter(o => o[1] === s && Math.abs(o[2] - ligne) < .02).sort((a, b) => a[3] - b[3]);
      for (const [a, b] of f) {
        let c = a;
        for (const o of trous.filter(o => o[3] >= a - .02 && o[3] < b)) { if (o[3] > c + .01) res.push({ s, ligne, a: c, b: o[3], ext }); res.push({ s, ligne, a: o[3], b: o[3] + o[4], ext, type: o[0] }); c = o[3] + o[4]; }
        if (b > c + .01) res.push({ s, ligne, a: c, b, ext });
      }
    }
    return res;
  }

  function dessiner(p, titre) {
    const E = 60, M = 62, bal = p.balcon ? p.balcon[2] : 0, W = p.l * E + 2 * M, H = (p.p + bal) * E + 2 * M, X = x => (M + x * E).toFixed(1), Y = y => (M + (p.p - y) * E).toFixed(1); // la rue est en bas
    const rect = (x, y, w, h, a) => `<rect x="${X(x)}" y="${Y(y + h)}" width="${(w * E).toFixed(1)}" height="${(h * E).toFixed(1)}" ${a}/>`;
    const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
    let s = '';
    if (p.balcon) s += rect(p.balcon[0], -bal, p.balcon[1], bal, 'fill="#fff" stroke="#12302c" stroke-width="2" stroke-dasharray="7 5"');
    for (const [n, x, y, w, h] of p.pieces) s += rect(x, y, w, h, `fill="${SOLS[genre(n)]}"`);
    for (const [x, y, w, h] of meubles(p)) s += rect(x, y, w, h, 'fill="#fff" fill-opacity=".6" stroke="#12302c" stroke-opacity=".45" stroke-width="1.4" rx="3"');
    for (const m of murs(p)) {
      const e = m.ext ? .2 : .1, h = m.s === 'h', r = (ep, a) => h ? rect(m.a, m.ligne - ep / 2, m.b - m.a, ep, a) : rect(m.ligne - ep / 2, m.a, ep, m.b - m.a, a), l = m.b - m.a;
      if (!m.type) s += (h ? rect(m.a - e / 2, m.ligne - e / 2, l + e, e, 'fill="#12302c"') : rect(m.ligne - e / 2, m.a - e / 2, e, l + e, 'fill="#12302c"'));
      else if (m.type === 'fenetre' || m.type === 'vitrine') s += r(e, 'fill="#fff" stroke="#0f7fa8" stroke-width="2.5"') + r(.01, 'fill="#0f7fa8"');
      else {
        s += r(e + .03, `fill="${m.type === 'entree' ? '#f5b52e' : '#fff'}"`);
        if (m.type === 'porte' || m.type === 'entree') { // battant et arc
          const sens = m.ligne > (h ? p.p : p.l) / 2 ? -1 : 1, R = (l * E).toFixed(1);
          const [px, py, ox, oy, fx, fy] = h ? [m.a, m.ligne, m.a, m.ligne + sens * l, m.b, m.ligne] : [m.ligne, m.a, m.ligne + sens * l, m.a, m.ligne, m.b];
          s += `<path d="M${X(px)} ${Y(py)}L${X(ox)} ${Y(oy)}A${R} ${R} 0 0 ${h ? (sens > 0 ? 1 : 0) : (sens > 0 ? 0 : 1)} ${X(fx)} ${Y(fy)}" fill="none" stroke="#12302c" stroke-width="1.6"/>`;
        }
      }
    }
    for (const [n, x, y, w, h] of p.pieces) {
      const cx = X(x + w * (w > 4 * h ? .37 : .5)), cy = Number(Y(y + h / 2)), t = Math.min(21, w * E / (n.length * .6)), g = Math.max(12, t);
      s += `<g text-anchor="middle" fill="#12302c" stroke="${SOLS[genre(n)]}" stroke-width="5" paint-order="stroke" stroke-linejoin="round"><text x="${cx}" y="${cy + 1}" font-size="${g.toFixed(1)}" font-weight="600">${esc(n)}</text><text x="${cx}" y="${cy + g + 4}" font-size="${Math.min(17, g)}">${m2(w * h)}</text></g>`;
    }
    if (p.balcon) s += `<text x="${X(p.balcon[0] + p.balcon[1] / 2)}" y="${Number(Y(-bal / 2)) + 5}" text-anchor="middle" font-size="16" fill="#12302c">Balcon</text>`;
    const cote = n => String(n).replace('.', ',') + ' m';
    s += `<g stroke="#4a635f" stroke-width="1.5" fill="none"><path d="M${X(0)} 30H${X(p.l)}M${X(0)} 23v14M${X(p.l)} 23v14M30 ${Y(p.p)}V${Y(0)}M23 ${Y(p.p)}h14M23 ${Y(0)}h14"/></g><g fill="#4a635f" font-size="17" text-anchor="middle"><text x="${X(p.l / 2)}" y="21">${cote(p.l)}</text><text transform="translate(21 ${Y(p.p / 2)}) rotate(-90)">${cote(p.p)}</text><text x="${X(p.l / 2)}" y="${H - 20}" font-weight="600">Côté rue</text></g>`;
    return `<svg viewBox="0 0 ${W} ${H.toFixed(0)}" role="img" aria-label="${esc('Plan : ' + titre + '. ' + p.pieces.map(q => q[0] + ' ' + m2(q[3] * q[4])).join(', '))}" font-family="'Albert Sans',Arial,sans-serif">${s}</svg>`;
  }

  // ---------- Vue 3D (three.js, chargé seulement quand on l'ouvre) ----------
  let chargement;
  const charger = () => chargement ||= new Promise((ok, non) => { const s = document.createElement('script'); s.src = 'three.min.js'; s.onload = () => ok(window.THREE); s.onerror = () => { chargement = null; non(new Error('three.js')); }; document.head.append(s); });

  async function vue3D(zone, p, mode) {
    const T = await charger();
    const rendu = new T.WebGLRenderer({ antialias: true });
    rendu.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); rendu.shadowMap.enabled = true; rendu.shadowMap.type = T.PCFSoftShadowMap;
    zone.replaceChildren(rendu.domElement);
    const scene = new T.Scene(); scene.background = new T.Color('#f5b52e');
    scene.add(new T.HemisphereLight('#ffffff', '#b98a3a', .62));
    const soleil = new T.DirectionalLight('#fff3dc', .5); soleil.castShadow = true; soleil.shadow.mapSize.set(2048, 2048);
    const objets = new T.Group(); scene.add(objets);
    const mats = {}, mat = (c, o) => mats[c + (o || '')] ||= new T.MeshLambertMaterial({ color: c, transparent: !!o, opacity: o || 1 });
    // Boîte posée à la hauteur z : x vers la droite, y vers le fond (la rue est devant).
    const boite = (x, y, z, w, h, d, c, o) => { const b = new T.Mesh(new T.BoxGeometry(w, d, h), mat(c, o)); b.position.set(x + w / 2 - p.l / 2, z + d / 2, p.p / 2 - y - h / 2); b.castShadow = !o; b.receiveShadow = true; objets.add(b); return b; };
    let cible, dist, haut;
    if (mode === 'immeuble') {
      const E = 3.1, n = p.etages, L = p.l * 2 + 1, P = p.p + 3, x0 = -(L - p.l) / 2, y0 = 0;
      boite(x0 - 9, -9, -.2, L + 18, P + 16, .2, '#1c3f3a'); boite(x0 - 1.5, -2.6, 0, L + 3, P + 4, .15, '#cfd8d5');
      for (let i = 0; i <= n; i++) {
        const z = .15 + i * E, ici = i === p.niveau;
        boite(x0, y0, z, L, P, E - .3, i === 0 ? '#33564f' : '#fbfaf6'); boite(x0 - .25, y0 - .25, z + E - .3, L + .5, P + .5, .3, '#dfe5e2');
        const travees = Math.round(L / 2.6), pas = L / travees;
        for (let k = 0; k < travees; k++) {
          const cx = x0 + pas * (k + .5), mien = ici && cx > 0 && cx < p.l + .01;
          if (i === 0) boite(cx - pas * .42, y0 - .06, z + .25, pas * .84, .1, 2.1, mien ? '#c8102e' : '#8fc3d3');
          else { boite(cx - .65, y0 - .06, z + .75, 1.3, .1, 1.55, mien ? '#c8102e' : '#2f6f86'); if (k % 2 === 0) { boite(cx - 1, y0 - 1, z, 2, 1, .12, '#dfe5e2'); boite(cx - 1, y0 - 1, z + .12, 2, .06, .75, mien ? '#c8102e' : '#12302c', mien ? 0 : .55); } }
        }
        for (const cote of [x0 - .04, x0 + L - .06]) for (let k = 0; k < Math.floor(P / 3); k++) if (i) boite(cote, y0 + 1.2 + k * 3, z + .75, .1, 1.2, 1.55, '#2f6f86');
        if (ici) { boite(-.12, y0 - .1, z - .02, p.l + .24, .22, .2, '#c8102e'); boite(-.12, y0 - .1, z + E - .5, p.l + .24, .22, .2, '#c8102e'); boite(-.12, y0 - .1, z, .2, .22, E - .3, '#c8102e'); boite(p.l - .08, y0 - .1, z, .2, .22, E - .3, '#c8102e'); }
      }
      const zt = .15 + (n + 1) * E; boite(x0 + L * .3, y0 + P * .35, zt, L * .35, P * .4, 2.2, '#fbfaf6');
      for (const x of [x0 - 3, x0 + L + 2.4]) { boite(x, -1.6, 0, .35, .35, 4.2, '#8a5a35'); for (let k = 0; k < 7; k++) { const f = new T.Mesh(new T.BoxGeometry(2.4, .08, .4), mat('#2e7d4f')); f.position.set(x + .17 - p.l / 2, 4.25, p.p / 2 + 1.42); f.rotation.set(0, k * Math.PI / 3.5, .32); f.castShadow = true; objets.add(f); } }
      haut = zt; cible = new T.Vector3(0, zt * .43, -2); dist = Math.max(L * 1.35, zt * 1.9) + 9;
    } else {
      const H = 1.5; // murs coupés pour voir l'intérieur
      boite(-.6, -(p.balcon ? p.balcon[2] : 0) - .5, -.35, p.l + 1.2, p.p + 1.1 + (p.balcon ? p.balcon[2] : 0), .2, '#1c3f3a'); boite(-.1, -.1, -.15, p.l + .2, p.p + .2, .13, '#dfe5e2');
      for (const [n, x, y, w, h] of p.pieces) boite(x, y, -.02, w, h, .03, SOLS[genre(n)]);
      if (p.balcon) { const [x, w, d] = p.balcon; boite(x, -d, -.15, w, d, .13, '#ffffff'); boite(x, -d, 0, w, .05, .95, '#12302c', .5); boite(x, -d, 0, .05, d, .95, '#12302c', .5); boite(x + w - .05, -d, 0, .05, d, .95, '#12302c', .5); }
      for (const m of murs(p)) {
        const e = m.ext ? .2 : .1, mur = (z, d, c, o, ep = e) => m.s === 'h' ? boite(m.a - (m.type ? 0 : e / 2), m.ligne - ep / 2, z, m.b - m.a + (m.type ? 0 : e), ep, d, c, o) : boite(m.ligne - ep / 2, m.a - (m.type ? 0 : e / 2), z, ep, m.b - m.a + (m.type ? 0 : e), d, c, o);
        if (!m.type) mur(0, H, m.ext ? '#fbfaf6' : '#ffffff');
        else if (m.type === 'fenetre') { mur(0, .8, '#fbfaf6'); mur(.8, H - .8, '#5fb0cc', .55, .06); }
        else if (m.type === 'vitrine') { mur(0, .15, '#33564f'); mur(.15, H - .15, '#5fb0cc', .4, .06); }
        else if (m.type === 'entree') mur(-.01, .04, '#c8102e');
      }
      for (const [x, y, w, h, d, c] of meubles(p)) boite(x, y, .01, w, h, d, c);
      haut = H; cible = new T.Vector3(0, 0, p.balcon ? .4 : 0); dist = Math.max(p.l, p.p * 1.25) * 1.6;
    }
    const R = dist * 1.2; soleil.position.set(-R * .5, R * .9, R * .55); soleil.target.position.copy(cible); scene.add(soleil.target);
    Object.assign(soleil.shadow.camera, { left: -R * .6, right: R * .6, top: R * .6, bottom: -R * .6, near: .1, far: R * 3 }); soleil.shadow.bias = -.0006; soleil.shadow.normalBias = .03; scene.add(soleil);

    // Noms des pièces, posés au-dessus de la maquette.
    const noms = mode === 'immeuble' ? [] : p.pieces.filter(q => q[3] * q[4] > 4).map(([n, x, y, w, h]) => { const e = document.createElement('span'); e.className = 'nom3d'; e.textContent = n; zone.append(e); return { e, v: new T.Vector3(x + w / 2 - p.l / 2, .9, p.p / 2 - y - h / 2) }; });
    const cam = new T.PerspectiveCamera(36, 1, .1, 500), depart = mode === 'immeuble' ? [.62, 1.2] : [.42, .82];
    let [tour, pente] = depart, zoom = 1, demande = 0;
    const peindre = () => {
      demande = 0; const w = zone.clientWidth, h = zone.clientHeight; if (!w || !h) return;
      rendu.setSize(w, h, false); cam.aspect = w / h;
      const d = dist * zoom * Math.max(1, 1.25 / cam.aspect);
      cam.position.set(cible.x + d * Math.sin(pente) * Math.sin(tour), cible.y + d * Math.cos(pente), cible.z + d * Math.sin(pente) * Math.cos(tour));
      cam.lookAt(cible); cam.updateProjectionMatrix(); cam.updateMatrixWorld(); rendu.render(scene, cam);
      for (const { e, v } of noms) { const q = v.clone().project(cam); e.style.transform = `translate(-50%,-50%) translate(${((q.x + 1) / 2 * w).toFixed(1)}px,${((1 - q.y) / 2 * h).toFixed(1)}px)`; }
    };
    const redessiner = () => { demande ||= requestAnimationFrame(peindre); };
    const bouger = (a, b, z = 1) => { tour += a; pente = Math.min(1.45, Math.max(.05, pente + b)); zoom = Math.min(1.8, Math.max(.45, zoom * z)); redessiner(); };
    const c = rendu.domElement; let doigt = null;
    c.addEventListener('pointerdown', e => { doigt = [e.clientX, e.clientY]; c.setPointerCapture(e.pointerId); });
    c.addEventListener('pointermove', e => { if (!doigt) return; bouger((doigt[0] - e.clientX) * .008, (doigt[1] - e.clientY) * (e.pointerType === 'touch' ? 0 : .006)); doigt = [e.clientX, e.clientY]; });
    for (const n of ['pointerup', 'pointercancel']) c.addEventListener(n, () => { doigt = null; });
    const taille = new ResizeObserver(redessiner); taille.observe(zone); redessiner();
    return {
      bouger, dessus: () => { tour = 0; pente = .05; zoom = 1; redessiner(); }, debut: () => { [tour, pente] = depart; zoom = 1; redessiner(); },
      fermer: () => { taille.disconnect(); cancelAnimationFrame(demande); objets.children.forEach(o => o.geometry.dispose()); Object.values(mats).forEach(m => m.dispose()); rendu.dispose(); rendu.forceContextLoss(); zone.replaceChildren(); }
    };
  }
  return { dessiner, vue3D, murs, m2 };
})();
