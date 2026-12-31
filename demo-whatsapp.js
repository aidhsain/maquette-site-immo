/*
  Simulation de WhatsApp pour la maquette. Chargée seulement quand CONFIG.whatsapp est vide.
  Rien n'est envoyé. Les réponses suivent celles du robot à boutons (robot-whatsapp.gs).
  Le client peut écrire en darija : vocabulaire et réponses viennent de darija.js, chargé avant ce fichier.
*/
const DemoWhatsApp = (() => {
  const el = (t, txt, c) => { const e = document.createElement(t); if (txt) e.textContent = txt; if (c) e.className = c; return e; };
  const style = el('style', `
.wapp{border:0;padding:0;background:none;max-width:none;max-height:none;margin:auto;width:min(410px,100vw);height:min(780px,94dvh);color:#111b21;font:15.5px/1.42 "Albert Sans",Arial,sans-serif}
.wapp::backdrop{background:rgb(9 30 27/.72)}
.wapp .tel{height:100%;display:grid;grid-template-rows:auto auto minmax(0,1fr) auto;background:#efe7dd;border-radius:26px;overflow:hidden}
.wapp .h{background:#0b5a4d;color:#fff;display:flex;align-items:center;gap:12px;padding:10px 8px 10px 14px}
.wapp .h i{flex:none;width:42px;height:42px;border-radius:50%;background:#f5b52e;color:#12302c;display:grid;place-items:center;font:800 18px "Anybody",Arial,sans-serif}
.wapp .h div{flex:1;min-width:0}.wapp .h b{display:block;font-size:17px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.wapp .h span{font-size:13px}
.wapp .h button{width:46px;height:46px;border:0;background:none;color:#fff;font-size:28px;line-height:1;cursor:pointer;border-radius:50%}
.wapp .simu{background:#fff3cf;padding:7px 14px;font-size:13px;text-align:center}.wapp .simu a{display:block;padding:9px 0 7px;color:#0b5a4d;font-weight:600;font-size:14.5px}
.wapp .fil{overflow-y:auto;padding:14px 12px;display:flex;flex-direction:column;gap:8px;overscroll-behavior:contain}
.wapp .m{max-width:86%;background:#fff;border-radius:4px 12px 12px;padding:8px 11px;white-space:pre-line;overflow-wrap:anywhere;align-self:flex-start}
.wapp .m,.wapp .ch button{unicode-bidi:plaintext}
.wapp .m.moi{align-self:flex-end;background:#d9fdd3;border-radius:12px 4px 12px 12px}
.wapp .ch{align-self:flex-start;width:86%;display:grid;gap:5px}.wapp .ch button{min-height:44px;padding:9px 12px;border:0;border-radius:10px;background:#fff;color:#04705f;font:600 15.5px/1.3 "Albert Sans",Arial,sans-serif;cursor:pointer}
.wapp .ch button:disabled{color:#5c6b70;background:#f6f3ee;cursor:default}.wapp .ch button.pris{background:#d9fdd3;color:#0b5a4d}
.wapp form{background:#f0f2f5;padding:9px;display:grid;grid-template-columns:minmax(0,1fr) auto;gap:8px;align-items:end;border-radius:0}
.wapp textarea{font:inherit;font-size:16px;resize:none;border:0;border-radius:22px;padding:11px 16px;min-height:46px;max-height:130px;background:#fff;color:inherit}
.wapp form button{min-height:46px;border:0;border-radius:23px;background:#0b7a63;color:#fff;font:600 15px "Albert Sans",Arial,sans-serif;padding:0 18px;cursor:pointer}
.wapp :focus-visible{outline:3px solid #c8102e;outline-offset:2px}
@media(max-width:480px){.wapp{width:100vw;height:100dvh}.wapp .tel{border-radius:0}}`);
  document.head.append(style);
  const JOURS = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'];
  // Le Maroc est à l'heure GMT toute l'année : l'heure de Casablanca est l'heure UTC.
  const deux = n => String(n).padStart(2, '0');
  const lisible = t => `${JOURS[t.getUTCDay()]} ${deux(t.getUTCDate())}/${deux(t.getUTCMonth() + 1)} à ${deux(t.getUTCHours())}:${deux(t.getUTCMinutes())}`;
  const HEURES = { 'Visite sur place': [10, 12, 15, 17], 'Visio': [11, 16, 19, 20], 'Appel': [10.5, 14, 18] };
  const pris = new Set();
  function creneaux(forme) {
    const l = [], d = new Date();
    for (let j = 1; j < 14 && l.length < 5; j++) for (const h of HEURES[forme]) {
      const t = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate() + j, Math.floor(h), h % 1 * 60));
      if (t.getUTCDay() !== 0 && t - d > 3 * 3600e3 && !pris.has(+t) && l.length < 5) l.push(t);
    }
    return l;
  }

  function ouvrir({ quartiers = [], agence, texte, bien, biens, client, numero, recherche, prix, nomBien, surRdv, voirAgent }) {
    const d = el('dialog', '', 'wapp'), tel = el('div', '', 'tel'), h = el('div', '', 'h'), t = el('div'), x = el('button', '×'), fil = el('div', '', 'fil'), f = el('form'), z = el('textarea'), ok = el('button', 'Envoyer');
    d.setAttribute('aria-label', 'Simulation de WhatsApp avec ' + agence); x.type = 'button'; x.setAttribute('aria-label', 'Fermer WhatsApp'); z.rows = 1; z.dir = 'auto'; z.setAttribute('aria-label', 'Votre message'); fil.setAttribute('aria-live', 'polite');
    t.append(el('b', agence), el('span', 'Assistant automatique')); h.append(el('i', agence[0]), t, x); f.append(z, ok); const simu = el('p', 'Simulation : rien n’est envoyé.', 'simu'), vrai = el('a', 'Essayer dans mon vrai WhatsApp (je choisis le contact)');
    const lier = () => { vrai.href = 'https://wa.me/?text=' + encodeURIComponent(z.value.trim() || texte); }; vrai.target = '_blank'; vrai.rel = 'noopener'; vrai.onclick = lier; lier(); // sans numéro : WhatsApp demande à qui envoyer
    simu.append(vrai); tel.append(h, simu, fil, f); d.append(tel); document.body.append(d);
    const grandir = () => { z.style.height = 'auto'; z.style.height = Math.min(130, z.scrollHeight) + 'px'; };
    let langue = 'francais', vus = [], voulu = {}, etape = 'debut', forme = '', fin = false, attente = Promise.resolve();
    const bas = () => { fil.scrollTop = fil.scrollHeight; };
    const L = (francais, cle, x) => Darija.texte(langue, francais, cle, x), mot = s => Darija.mot(langue, s);
    const moi = s => { fil.append(el('p', s, 'm moi')); bas(); };
    const robot = (s, choix) => { attente = attente.then(() => new Promise(r => setTimeout(r, matchMedia('(prefers-reduced-motion:reduce)').matches ? 0 : 550))).then(() => {
      if (fin) return; fil.append(el('p', s, 'm'));
      if (choix) { const c = el('div', '', 'ch'); for (const [nom, suite] of choix) { const b = el('button', mot(nom)); b.type = 'button'; b.onclick = () => { c.querySelectorAll('button').forEach(k => k.disabled = true); b.classList.add('pris'); moi(mot(nom)); suite(); }; c.append(b); } fil.append(c); }
      bas(); }); };
    const fermerChoix = () => fil.querySelectorAll('.ch button').forEach(b => b.disabled = true);
    const agent = () => { etape = 'fin'; robot(L('C’est noté, un agent de l’agence va vous écrire ou vous appeler, depuis un autre numéro. Écrivez « menu » si vous voulez reprendre avec moi.', 'agent')); };
    const proposer = avant => {
      etape = 'bien'; const l = vus = biens(voulu);
      robot(avant + (l.length ? L('Voici ce que je peux vous proposer :', 'biens') + '\n\n' + l.map(b => `${nomBien(b)}, ${b.quartier}\n${prix(b.prix)}. ${b.livraison}\n${b.atouts.join(', ')}`).join('\n\n') + '\n\n' + L('Lequel voulez-vous découvrir ?', 'lequel') : L('Je n’ai pas de bien adapté dans ce budget pour l’instant. Un agent peut chercher pour vous.', 'aucunBien')),
        [...l.map(b => [`${b.type} ${b.detail}`, () => { bien = b; demanderForme(''); }]), ['Parler à un agent', agent]]);
    };
    const demanderForme = avant => { etape = 'forme'; robot(`${avant}${nomBien(bien)}, ${bien.quartier}\n${prix(bien.prix)}. ${bien.livraison}\n${langue === 'francais' ? 'Atouts : ' : ''}${bien.atouts.join(', ')}\n\n${L('Comment voulez-vous découvrir ce bien ?', 'forme')}`, [...['Visite sur place', 'Visio', 'Appel'].map(n => [n, () => demanderCreneau(n)]), ['Parler à un agent', agent]]); };
    const demanderCreneau = n => { forme = n; etape = 'creneau'; robot(L('Quel moment vous convient ? Les heures sont celles de Casablanca.', 'creneau'), [...creneaux(n).map(c => [lisible(c), () => reserver(c)]), ['Parler à un agent', agent]]); };
    const reserver = c => {
      etape = 'fin'; pris.add(+c);
      robot(`${L(`C’est réservé : ${forme.toLowerCase()} le ${lisible(c)}, heure de Casablanca.`, 'reserve', `${mot(forme)} ${mot(lisible(c))}`)}\n${nomBien(bien)}, ${bien.quartier}.\n${forme === 'Visite sur place' ? L('Point de rendez-vous : à l’agence.', 'agence') : forme === 'Visio' ? L('Un agent vous enverra le lien sur WhatsApp, depuis un autre numéro.', 'suiteVisio') : L('Un agent vous appellera, depuis un autre numéro.', 'suiteAppel')}\n\n${L('À bientôt !', 'aBientot')}`, voirAgent && [['Voir ce rendez-vous côté agent', () => { d.close(); voirAgent(); }]]);
      attente.then(() => surRdv({ date: c.toISOString().slice(0, 16), forme, client, whatsapp: numero, bien: bien.ref, resume: recherche }));
    };
    const repondre = s => {
      const m = s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''); fermerChoix(); langue = Darija.langueDe(s, langue);
      if (/\bagent\b|parler a|quelqu/.test(m) || Darija.agent(s, etape)) return agent();
      // Ce que le client écrit prime sur le formulaire du site, sauf s'il parle déjà d'un bien précis.
      const dit = { type: Darija.typeDans(m), quartier: /importe/.test(m) || Darija.peuImporte(s) ? 'Peu importe' : Darija.doute(s) ? '' : Darija.trouverQuartier(s, quartiers), budget: Darija.montant(s) };
      const cherche = !bien && s !== texte && ['type', 'quartier', 'budget'].filter(k => dit[k]); if (cherche) for (const k of cherche) voulu[k] = dit[k];
      if (etape === 'debut' || /\bmenu\b/.test(m)) { const a = L(`Bonjour, je suis l’assistant automatique de ${agence}. Vos réponses sont enregistrées par l’agence pour traiter votre demande.`, 'bonjour', agence) + '\n\n'; return etape === 'debut' && bien ? demanderForme(a) : proposer(etape === 'debut' ? a : ''); }
      if (etape === 'fin') return robot(L('Un agent vous répondra. Écrivez « menu » pour reprendre avec moi.', 'attente'));
      const f = /visio|video/.test(m) ? 'Visio' : /appel|telephone/.test(m) ? 'Appel' : /visite|place/.test(m) ? 'Visite sur place' : Darija.doute(s) ? '' : Darija.forme(s);
      if (f && bien) return demanderCreneau(f);
      const choisi = etape === 'bien' && !Darija.doute(s) && vus[Darija.rang(s)]; if (choisi) { bien = choisi; return demanderForme(''); }
      if (etape === 'bien' && cherche && cherche.length) return proposer('');
      const avant = L('Je n’ai pas compris. Choisissez une réponse ci-dessous.', 'pasCompris') + '\n\n';
      return etape === 'bien' || !bien ? proposer(avant) : etape === 'creneau' ? demanderCreneau(forme) : demanderForme(avant);
    };
    f.onsubmit = e => { e.preventDefault(); const s = z.value.trim(); if (!s) return; moi(s); z.value = ''; grandir(); repondre(s); };
    z.oninput = grandir; z.onkeydown = e => { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); f.requestSubmit(); } };
    x.onclick = () => d.close(); d.onclick = e => { if (e.target === d) d.close(); }; d.onclose = () => { fin = true; d.remove(); };
    d.showModal(); z.value = texte; grandir(); ok.focus();
  }
  return { ouvrir };
})();
