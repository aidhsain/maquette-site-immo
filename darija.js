// Fichier fabriqué par vue-agent/fabriquer-darija-maquette.py à partir du robot. Ne pas modifier à la main.
const Darija = (() => {
const simple = s => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
// ---------- Darija (lettres latines avec chiffres, ou lettres arabes) ----------
// Pour ajouter un mot : le mettre dans la bonne ligne, séparé par |. En arabe, sans voyelles brèves, avec ا pour أ إ آ et ه pour ة.
const DARIJA = {
  appartement: 'bart?ma|bert?ma|brt?ma|partma|appartma|شقه|شقق|برطمه|بارطما|برطما|ستوديو',
  magasin: '7anout|hanout|7anot|hanot|ma7al|mahal|m7al|حانوت|محل|محلات|ماكازا',
  habiter: 'nsken|nskn|nskon|neskon|nsekn|nsaken|nskno|nsknou|soukna|sokna|sekna|skna|نسكن|نسكنو|سكن|سكني|سكنى',
  investir: 'nstatmer|nstatmar|nstathmer|nstatmr|istitmar|istithmar|estitmar|nkrih|nkriha|nekrih|nekriha|استثمار|نستثمر|نكريه|نكريها',
  ouvrir: 'n7el|n7ell|nhell|nfta7|nefta7|nftah|neftah|tijara|نحل|نفتح|تجاره',
  peuImporte: 'ay blassa|ay blasa|ayblassa|ay quartier|fin ma kan|finma kan|finma|kif ?kif|mamohimch|ma mohimch|machi mohim|machi mouhim|اي بلاصه|اي حي|اي مكان|فين ما كان|فينما كان|كيفكيف|كيف كيف|ماشي مهم',
  rien: 'walou|walo|la|lla|والو|لا',
  question: 'wach|wash|ch7al|chhal|bch7al|bchhal|chno|chnou|chnahowa|achno|fin|fayn|kifach|kifash|3lach|واش|شحال|بشحال|شنو|اشنو|فين|كيفاش|علاش',
  nesaitpas: 'ma3reftch|ma3rftch|ma 3reftch|ma 3rftch|mazal|ماعرفتش|ما عرفتش|مازال',
  negation: 'machi|mabghitch|ma bghitch|mabghitech|ma3ejbnich|ma3jbnich|bla|bila|sans|pas|ماشي|مابغيتش|ما بغيتش|بلا|بدون',
  agent: '(?:nhder|nhdr|nehder|nhadr|n7der|nahdar|nhdar|ntkellem|ntklm|ntkelem) m3a|mas2oul|mes2oul|mas2ol|نهضر مع|نهدر مع|نتكلم مع|مسوول|مسءول|موظف|مستشار|وكيل',
  rappel: '3iyt(?:o|ou)? ?liy?a|3ayt(?:o|ou)? ?liy?a|عيطو ليا|عيط ليا|عيطوليا|اتصلو بيا|اتصل بيا',
  surPlace: 'nji|njiw|nchoufha|nchoufo|nchoufou|zyara|ziyara|sur place|visite|visiter|نجي|نجيو|نشوفها|نشوفو|زياره',
  visio: 'video|vidio|visio|فيديو|فيزيو',
  appel: 'appel|appeler|telephone|tilifoun|tilifon|telifoun|mokalama|3ayt|3iyt|3ayto|3iyto|3aytou|3iytou|liya|تيليفون|تلفون|مكالمه|عيط|عيطو',
  premier: 'premier|premiere|1er|lwel|louwel|lawel|lowla|louwla|الاول|الاولى|لول|اللول',
  deuxieme: 'deuxieme|second|seconde|2eme|tani|tanya|taniya|الثاني|التاني|الثانيه|التانيه',
  troisieme: 'troisieme|3eme|talt|talta|talet|الثالث|التالت|الثالثه|التالته',
  criteres: {
    'Balcon': 'balkon|balkoun|balcoun|balkona|بالكون|بلكون|بالكونه|بلكونه', 'Garage': 'garaj|garag|karaj|كراج|كاراج|غراج|جراج', 'Ascenseur': 'sansour|sonsour|sanseur|assenseur|assansour|ascenceur|مصعد|سانسور|صانصور',
    'Terrasse': 'teras|terras|terrace|tiras|sta7|stah|طيراس|تيراس|سطح', 'Vitrine': 'vitrina|fitrina|vitrin|فيترينا|فيترين|واجهه', 'Parking': 'parkin|parkine|باركينغ|باركين|باركينك|موقف',
    'Mezzanine': 'mezanine|soupente|sedda|seda|سده|ميزانين', 'Réserve': 'depot|depo|makhzen|makhzan|ديبو|مخزن'
  },
  // Écriture arabe et variantes des quartiers de Casablanca, pour les relier au nom de l'onglet Biens.
  quartiers: {
    'Maarif': 'المعاريف|معاريف', 'Zenata': 'زناته', 'Gauthier': 'كوتيي|كوتييه|غوتيي|gotye|gotyi|gotier', 'Racine': 'راسين', 'Bourgogne': 'بوركون|بوركوني|borgon|bourgon', 'Anfa': 'انفا', 'Ain Diab': 'عين الذياب|عين دياب|عين الدياب', 'Ain Sebaa': 'عين السبع|3in sba3',
    'Sidi Maarouf': 'سيدي معروف', 'Bouskoura': 'بوسكوره', 'Dar Bouazza': 'دار بوعزه', 'Mohammedia': 'المحمديه', 'Hay Mohammadi': 'الحي المحمدي|حي المحمدي', 'Hay Hassani': 'الحي الحسني|حي الحسني', 'Californie': 'كاليفورنيا|كاليفورني', 'Oasis': 'الوازيس|وازيس|لوازيس|wazis',
    'Belvédère': 'بلفيدير|بلفدير', 'Derb Sultan': 'درب السلطان', 'Sidi Moumen': 'سيدي مومن', 'Sidi Bernoussi': 'سيدي البرنوصي|البرنوصي', 'Errahma': 'الرحمه', 'Centre-ville': 'المدينه|وسط المدينه|centre ville'
  }
};
// Même écriture pour toutes les variantes : sans accents ni voyelles brèves, chiffres arabes en chiffres latins.
function uni(s) {
  return simple(s).replace(/[\u0610-\u061a\u0640\u064b-\u065f\u0670]/g, '').replace(/[أإآٱ]/g, 'ا').replace(/ة/g, 'ه').replace(/ؤ/g, 'و').replace(/[ݣگڭ]/g, 'ك')
    .replace(/[٠-٩]/g, c => c.charCodeAt(0) - 0x660).replace(/٫/g, ',').replace(/٬/g, '').replace(/[’]/g, "'").replace(/\s+/g, ' ');
}
// Vrai si un des mots est dans le message, seul ou collé à un petit mot (« lgaraj », « b garaj », « بالكراج »).
function dit(texte, mots) {
  return new RegExp(`(?<![\\p{L}\\d])(?:[wfbd]?l|[وفبل]?ال|لل|[وفبل])?(?:${uni(mots)})(?![\\p{L}\\d])`, 'u').test(uni(texte));
}

// ---------- Textes envoyés au client : français, darija en lettres latines, darija en lettres arabes ----------
// {x} est remplacé par le nom, le montant ou la date. Les fiches et les emails de l'agence restent en français.
const TEXTES = {
  bonjour: ['Bonjour, je suis l’assistant automatique de {x}. Vos réponses sont enregistrées par l’agence pour traiter votre demande.', 'Salam, ana l’assistant automatique dyal {x}. L’agence kat7tafed b les réponses dyalkom bach t3alej talab dyalkom.', 'السلام عليكم، أنا المساعد الآلي ديال {x}. الوكالة كتحتفظ بالأجوبة ديالكم باش تعالج الطلب ديالكم.'],
  stop: ['C’est noté, je ne vous écrirai plus. Écrivez « menu » si vous voulez reprendre.', 'Safi, ma ghadich n3awed nkteb likom. Ila bghito trj3o, ktbo « menu ».', 'صافي، ما غاديش نعاود نكتب ليكم. إلا بغيتو ترجعو، كتبو « menu ».'],
  dejaPrevu: ['Votre rendez-vous est prévu : {x}. Pour le changer, parlez à un agent.', 'Rendez-vous dyalkom m7ded : {x}. Ila bghito tbedlouh, hdro m3a un agent.', 'الموعد ديالكم محدد : {x}. إلا بغيتو تبدلوه، هضرو مع مستشار.'],
  perdu: ['Je n’arrive pas à vous comprendre. Voulez-vous continuer avec une personne de l’agence ?', 'Sm7o liya, ma fhemtch. Bghito tkemlo m3a chi wa7d mn l’agence ?', 'سمحو ليا، ما فهمتش. بغيتو تكملو مع شي واحد من الوكالة ؟'],
  pasCompris: ['Je n’ai pas compris votre réponse.', 'Ma fhemtch l jawab dyalkom.', 'ما فهمتش الجواب ديالكم.'],
  budgetNote: ['Budget noté : {x}.', 'Sejjelt l budget : {x}.', 'سجلت الميزانية : {x}.'],
  pasInfo: ['Je n’ai pas cette information. Écrivez « agent » pour qu’une personne de l’agence vous réponde.', 'Ma 3ndich had l ma3louma. Ktbo « agent » bach yjawbkom chi wa7d mn l’agence.', 'ما عنديش هاد المعلومة. كتبو « agent » باش يجاوبكم شي واحد من الوكالة.'],
  automatique: ['(Réponse automatique, à confirmer avec un agent.)', '(Jawab automatique, t2ekdo mno m3a un agent.)', '(جواب آلي، تأكدو منو مع مستشار.)'],
  note: ['J’ai noté : {x}.', 'Sejjelt : {x}.', 'سجلت : {x}.'],
  type: ['Que cherchez-vous ?', 'Chno katqelbo 3lih ?', 'شنو كتقلبو عليه ؟'],
  projet: ['Quel est votre projet ?', 'Chno lmechrou3 dyalkom ?', 'شنو المشروع ديالكم ؟'],
  budget: ['Quel est votre budget maximum ? Choisissez dans la liste, ou écrivez un montant en dirhams ou en euros.', 'Ch7al l budget dyalkom, 7ed l a9sa ? Khtaro mn la liste, wla ktbo chi montant b dirham wla b l’euro.', 'شحال الميزانية القصوى ديالكم ؟ ختارو من اللائحة، ولا كتبو شي مبلغ بالدرهم ولا بالأورو.'],
  quartier: ['Dans quel quartier ? Vous pouvez aussi écrire un autre quartier.', 'F ina quartier ? T9dro tktbo quartier akhor.', 'فإينا حي ؟ تقدرو تكتبو حي آخر.'],
  criteres: ['Quels critères sont importants pour vous ?', 'Chno mohim 3ndkom ?', 'شنو مهم عندكم ؟'],
  criteresAide: ['Choisissez-en un dans la liste, ou écrivez plusieurs numéros, par exemple « 1 3 ».', 'Khtaro wa7d mn la liste, wla ktbo ktar mn numéro, b7al « 1 3 ».', 'ختارو واحد من اللائحة، ولا كتبو كثر من رقم، بحال « 1 3 ».'],
  aucunBien: ['Je n’ai pas de bien disponible qui corresponde à ce budget. Votre recherche est enregistrée. Un agent peut chercher d’autres possibilités pour vous.', 'Ma kayn 7ta 7aja daba f had l budget. Talab dyalkom msejjel. Un agent y9der y9elleb likom 3la 7ajat khrin.', 'ما كاين حتى حاجة دابا فهاد الميزانية. الطلب ديالكم مسجل. مستشار يقدر يقلب ليكم على حوايج أخرين.'],
  ailleurs: ['Je n’ai rien à {x} dans ce budget, mais voici ce qui s’en approche :', 'Ma kayn walou f {x} b had l budget, walakin ha chno 9rib lih :', 'ما كاين والو ف {x} بهاد الميزانية، ولكن ها شنو قريب ليه :'],
  biens: ['Voici ce que je peux vous proposer :', 'Ha chno n9der n9tare7 3likom :', 'ها شنو نقدر نقترح عليكم :'],
  lequel: ['Lequel voulez-vous découvrir ?', 'Ina wa7d bghito tchoufo ?', 'إينا واحد بغيتو تشوفو ؟'],
  forme: ['Très bon choix. Comment voulez-vous découvrir ce bien ?', 'Khtiyar mzyan. Kifach bghito tchoufouh ?', 'اختيار مزيان. كيفاش بغيتو تشوفوه ؟'],
  creneau: ['Choisissez un créneau. Les heures sont celles de Casablanca.', 'Khtaro lwe9t. Sswaye3 b tou9it Casablanca.', 'ختارو الوقت. السوايع بتوقيت الدار البيضاء.'],
  plusLibre: ['Ce créneau n’est plus libre.', 'Had lwe9t ma b9ach khawi.', 'هاد الوقت ما بقاش خاوي.'],
  reserve: ['C’est réservé : {x}.', 'Safi, rendez-vous t7jez : {x}.', 'صافي، الموعد تحجز : {x}.'],
  suiteVisite: ['Point de rendez-vous : {x}.', 'Blassat rendez-vous : {x}.', 'بلاصة الموعد : {x}.'],
  suiteVisio: ['Un agent vous enverra le lien sur WhatsApp, depuis un autre numéro.', 'Un agent ghadi ysifet likom le lien f WhatsApp, mn numéro akhor.', 'مستشار غادي يصيفط ليكم الرابط فواتساب، من نمرة أخرى.'],
  suiteAppel: ['Un agent vous appellera, depuis un autre numéro.', 'Un agent ghadi y3iyet likom, mn numéro akhor.', 'مستشار غادي يعيط ليكم، من نمرة أخرى.'],
  aBientot: ['À bientôt !', 'Lla y3awnkom !', 'الله يعاونكم !'],
  agent: ['C’est noté, un agent de l’agence va vous écrire ou vous appeler, depuis un autre numéro. De mon côté, je vous laisse tranquille. Écrivez « menu » si vous voulez reprendre avec moi.', 'Safi, un agent mn l’agence ghadi ykteb likom wla y3iyet likom, mn numéro akhor. Ila bghito trj3o m3aya, ktbo « menu ».', 'صافي، مستشار من الوكالة غادي يكتب ليكم ولا يعيط ليكم، من نمرة أخرى. إلا بغيتو ترجعو معايا، كتبو « menu ».']
};
// Boutons en lettres arabes (20 caractères au plus, 24 dans une liste). En lettres latines, ils restent en français, comme dans les messages courants.
const MOTS_ARABES = {
  'Appartement': 'شقة', 'Magasin': 'محل', 'Parler à un agent': 'هضر مع مستشار', 'Habiter': 'للسكن', 'Investir': 'للاستثمار', 'Ouvrir un commerce': 'نفتح تجارة', 'Autre recherche': 'بحث آخر', 'Recommencer': 'نعاودو من اللول',
  'Peu importe': 'ماشي مهم', 'Aucun en particulier': 'والو بالضبط', 'Balcon': 'بالكون', 'Garage': 'كراج', 'Ascenseur': 'مصعد', 'Terrasse': 'سطح', 'Vitrine': 'فيترينا', 'Parking': 'باركينغ', 'Mezzanine': 'سدة', 'Réserve': 'مخزن',
  'Visite sur place': 'زيارة فالبلاصة', 'Visio': 'فيديو', 'Appel': 'مكالمة', 'Un autre moment': 'وقت آخر', 'Un agent vous recontacte': 'مستشار يتصل بيكم', 'dirhams': 'درهم', 'Vos choix': 'الاختيارات',
  'Choisir un budget': 'ختار الميزانية', 'Choisir un quartier': 'ختار الحي', 'Choisir un critère': 'ختار', 'Choisir un bien': 'ختار', 'Voir les créneaux': 'شوف الأوقات'
};
const JOURS_CLIENT = { latin: ['', 'ltnin', 'tlat', 'larb3', 'lkhmis', 'jjem3a', 'ssebt', 'l7ed'], arabe: ['', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت', 'الأحد'] };

// Langue du client : lettres arabes, darija en lettres latines, ou français. Un message sans indice garde la langue précédente.
function langueDe(texte, avant) {
  const t = uni(texte), compte = l => (t.match(new RegExp(`(?<![\\p{L}\\d])(?:${l})(?![\\p{L}\\d])`, 'gu')) || []).length;
  if (/[\u0621-\u064a]/.test(t)) return 'arabe';
  const darija = compte('bghit|bghina|bach|wach|chi|kayn|kayna|dyal|dyali|nchri|nchouf|walou|3afak|labas|khoya|khti|mzyan|safi|chno|ch7al|bch7al|fin|kifach|bartma|7anout|garaj|m3a|3la|hada|hadi|ana|lwel|tani|mlyoun|melyoun|mlayen|ryal|[a-z]+[379][a-z]+|[379][a-z]{3,}') - compte('3eme|7eme|9eme');
  const francais = compte("bonjour|bonsoir|je|j'ai|cherche|voudrais|veux|pour|vous|est|une|un|le|la|les|des|dans|avec|oui|merci|quel|quelle|mon|ma");
  return darija > francais ? 'latin' : francais > darija ? 'francais' : avant || 'francais';
}
function dire(ctx, cle, x) { return TEXTES[cle][{ latin: 1, arabe: 2 }[ctx.c.langue] || 0].replace('{x}', () => x); }
function mot(ctx, libelle) {
  if (ctx.c.langue !== 'arabe') return libelle;
  return MOTS_ARABES[libelle] || String(libelle).replace(/^Jusqu’à /, 'حتى ').replace(/^Plus de /, 'كثر من ');
}
function resumeClient(ctx) {
  const d = ctx.d;
  if (!['latin', 'arabe'].includes(ctx.c.langue)) return resumeRobot(d);
  return [d.type, d.projet, d.quartier, d.budget && d.budget.texte].concat(d.criteres || []).filter(Boolean).map(x => mot(ctx, x)).join(ctx.c.langue === 'arabe' ? '، ' : ', ');
}
function dateClient(ctx, t, courte) {
  const jours = JOURS_CLIENT[ctx.c.langue];
  if (!jours) return courte ? dateCourte(t) : dateLongue(t);
  return `${jours[Utilities.formatDate(t, FUSEAU, 'u')]} ${Utilities.formatDate(t, FUSEAU, courte ? 'dd/MM HH:mm' : 'dd/MM/yyyy HH:mm')}`;
}
// Rendez-vous annoncé au client dans sa langue ; c.rdv, en français, reste pour l'agence.
function rdvClient(ctx) {
  const { c, d } = ctx;
  return JOURS_CLIENT[c.langue] && d.forme && d.creneau ? `${mot(ctx, d.forme)}${c.langue === 'arabe' ? '،' : ','} ${dateClient(ctx, new Date(d.creneau))}` : c.rdv;
}

function typeDans(mot) {
  const a = /appart|\bt[1-6]\b|studio|logement/.test(mot) || dit(mot, DARIJA.appartement), m = /magasin|commerce|boutique|\blocal\b/.test(mot) || dit(mot, DARIJA.magasin);
  return a === m ? '' : a ? 'Appartement' : 'Magasin';
}

// Charpente d'un nom de quartier, pour relier « Ma3arif », « Maârif » et « el maarif ».
function charpente(s) {
  return uni(s).replace(/ch/g, 'x').replace(/th/g, 't').replace(/7/g, 'h').replace(/[qk9]/g, 'k').replace(/c(?=[eiy])/g, 's').replace(/c/g, 'k').replace(/[^\p{L}]|[aeiouyw]/gu, '').replace(/(.)\1+/g, '$1');
}
// Quartier cité dans une phrase : celui de l'onglet Biens s'il existe, sinon un quartier connu de Casablanca. '' si aucun.
function trouverQuartier(texte, liste) {
  const mots = uni(texte).replace(/[^\p{L}\d' -]/gu, ' ').split(/[\s-]+/).filter(Boolean), noms = liste.concat(Object.keys(DARIJA.quartiers));
  const officiel = n => liste.find(x => simple(x) === simple(n) || (charpente(x).length > 2 && charpente(x) === charpente(n))) || n;
  for (let n = Math.min(4, mots.length); n > 0; n--) for (let i = 0; i + n <= mots.length; i++) {
    const bout = mots.slice(i, i + n).join(' '), os = charpente(bout);
    const nom = noms.find(x => uni(x) === bout || (/^[a-z\d]/.test(bout) && os.length > 2 && os === charpente(x)))
      || Object.keys(DARIJA.quartiers).find(x => new RegExp(`^[وفبل]?(?:${uni(DARIJA.quartiers[x])})$`).test(bout));
    if (nom) return officiel(nom);
  }
  return '';
}

// « 1,3 million », « 900k », « 1 300 000 dh », « 120 000 € », « mlyoun w nos », « 800 alf ».
// Au Maroc, on compte souvent en centimes ou en rials : « 120 mlyoun » = 120 millions de centimes = 1 200 000 dirhams, et 20 rials = 1 dirham.
function montantEcrit(mot) {
  const M = '(?:millions?|m[ei]?l+[iy]*[ou]+ne?|mlayen|mlayn|مليون|ملايين)', demi = 'nos|noss|ness|nss|demi|نص|نصف', quart = 'rb3|rba3|roub3|ربع', fin = '(?![\\p{L}\\d²])';
  const t = uni(mot).replace(/(?<!\d)(?:\+|00)\d{2,3}[\s.]?\d{9}(?!\d)|(?<!\d)0[5-7]\d{8}(?!\d)/g, ' ') // un numéro de téléphone n'est pas un budget
    .replace(/(\d)[\s.](?=\d{3}(\D|$))/g, '$1').replace(/مليونين/g, '2 مليون').replace(new RegExp(`(?:jouj|joj|zouj|deux|جوج) (?=${M})`, 'gu'), '2 ')
    .replace(new RegExp(`(?<!\\p{L})(?:${demi}) (?=${M})`, 'gu'), '0,5 ').replace(new RegExp(`(?<![\\d\\p{L}])(?<!\\d\\s)(?=${M}${fin})`, 'gu'), '1 ');
  const euro = /€|eur|اورو/.test(t), dirham = /(?:dh|dhs|mad|dirham|درهم)/.test(t), rial = /r[iy]+al|ريال/.test(t), centime = /centim|سنتيم/.test(t);
  const lus = new RegExp(`(\\d+(?:[.,]\\d+)?)(?:\\s*(?:(milliards?|mlyar|melyar|مليار)|(${M})|(m)|(mille|k|alf|alaf|الف|الاف))${fin}(?:\\s*(?:w|et|و)?\\s*(?:(${demi})|(${quart})|(\\d{3}|\\d{6})(?!\\d|\\s*m(?:2|²|etre|\\s|$)))(?!\\p{L}))?)?`, 'gu');
  const montants = [...t.matchAll(lus)].map(([, x, milliard, million, m, mille, d, q, reste]) => {
    const n = Number(x.replace(',', '.')), petit = n < 20;
    if (milliard) return n * (euro || dirham || rial || centime ? 1e9 : 1e7);
    if (million || (m && petit)) return (n + (d ? 0.5 : q ? 0.25 : 0)) * (petit || euro || dirham || rial || centime ? 1e6 : 1e4) + (reste && petit ? Number(reste) * (reste.length === 3 ? 1e3 : 1) : 0);
    return n * (mille ? 1e3 : 1);
  });
  const n = Math.round(Math.max(0, ...montants) / (euro || dirham ? 1 : rial ? 20 : centime ? 100 : 1)); // « entre 1 et 2 millions » : on garde le maximum
  return n >= 10000 && n < 1e12 ? { n, euro } : null;
}


Object.assign(TEXTES, {
  ici: ['', 'Safi, un agent ghadi yjawbkom hna, f had la conversation.', 'صافي، مستشار غادي يجاوبكم هنا، فهاد المحادثة.'],
  confirmerIci: ['', 'Un agent ghadi y2ekked likom rendez-vous hna.', 'مستشار غادي يأكد ليكم الموعد هنا.'],
  transmis: ['', 'Choukran, ghadi nwessel l message dyalkom l un agent. Ktbo « menu » ila bghito tqelbo 3la 7aja khra.', 'شكرا، غادي نوصل الرسالة ديالكم لمستشار. كتبو « menu » إلا بغيتو تقلبو على حاجة أخرى.'],
  dejaNote: ['', 'Rendez-vous dyalkom msejjel. Ktbo « menu » bach t3awdo tqelbo, wla « agent » bach thedro m3a chi wa7d.', 'الموعد ديالكم مسجل. كتبو « menu » باش تعاودو تقلبو، ولا « agent » باش تهضرو مع شي واحد.'],
  attente: ['', 'Un agent ghadi yjawbkom. Ktbo « menu » ila bghito trj3o m3aya.', 'مستشار غادي يجاوبكم. كتبو « menu » إلا بغيتو ترجعو معايا.'],
  reprise: ['', 'L’assistant automatique rje3 l la conversation.', 'المساعد الآلي رجع للمحادثة.'],
  agence: ['', 'Blassat rendez-vous : f l’agence.', 'بلاصة الموعد : فالوكالة.']
});
const parle = l => l === 'latin' || l === 'arabe', ctx = l => ({ c: { langue: l } });
MOTS_ARABES['Voir ce rendez-vous côté agent'] = 'شوف هاد الموعد عند الوكالة';
const JOURS_FR = ['', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi', 'dimanche'];
return {
  langueDe, typeDans, trouverQuartier,
  montant: s => montantEcrit(simple(s)),
  // Le texte français de la maquette, ou celui du robot en darija.
  texte: (langue, francais, cle, x = '') => parle(langue) ? dire(ctx(langue), cle, x) : francais,
  // Bouton ou date dans la langue du client.
  mot: (langue, s) => {
    const d = parle(langue) && s.match(/^([a-z]+) (\d\d\/\d\d) à (\d\d:\d\d)$/);
    return d ? `${JOURS_CLIENT[langue][JOURS_FR.indexOf(d[1])]} ${d[2]} ${d[3]}` : mot(ctx(langue), s);
  },
  agent: (s, etape) => dit(s, DARIJA.agent) || (etape !== 'forme' && dit(s, DARIJA.rappel)),
  peuImporte: s => dit(s, DARIJA.peuImporte),
  rien: s => new RegExp(`^(?:${DARIJA.rien})$`).test(uni(s)),
  doute: s => /[?؟]/.test(s) || [DARIJA.question, DARIJA.nesaitpas, DARIJA.negation].some(l => dit(s, l)),
  criteres: (s, liste) => liste.filter(c => { const l = uni(c) + (DARIJA.criteres[c] ? '|' + DARIJA.criteres[c] : ''), m = uni(s);
    return (dit(m, l) || m.includes(uni(c))) && !new RegExp(`(?<![\\p{L}\\d])(?:${uni(DARIJA.negation)}) (?:de |d'|l)?(?:${uni(l)})`, 'u').test(m); }),
  rang: s => { const l = [DARIJA.premier, DARIJA.deuxieme, DARIJA.troisieme].map(x => dit(s, x)); return l.filter(Boolean).length === 1 ? l.indexOf(true) : -1; },
  forme: s => { const l = [['Visio', DARIJA.visio], ['Visite sur place', DARIJA.surPlace], ['Appel', DARIJA.appel]].filter(x => dit(s, x[1])); return l.length === 1 ? l[0][0] : ''; }
};
})();
