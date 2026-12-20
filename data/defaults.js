const SVG = {
  wa: '<svg viewBox="0 0 24 24"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>',
  heart: '<svg viewBox="0 0 24 24"><path d="M20.84 4.61a5.5 5.5 0 00-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 00-7.78 7.78L12 21.23l8.84-8.84a5.5 5.5 0 000-7.78z"/></svg>',
  star: '<svg viewBox="0 0 24 24"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>',
  shield: '<svg viewBox="0 0 24 24"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>',
  award: '<svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="7"/><polyline points="8.21 13.89 7 23 12 20 17 23 15.79 13.88"/></svg>',
  users: '<svg viewBox="0 0 24 24"><path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 00-3-3.87"/><path d="M16 3.13a4 4 0 010 7.75"/></svg>',
  building: '<svg viewBox="0 0 24 24"><rect x="4" y="2" width="16" height="20" rx="2"/><line x1="9" y1="6" x2="9" y2="6.01"/><line x1="15" y1="6" x2="15" y2="6.01"/><line x1="9" y1="14" x2="9" y2="14.01"/><line x1="15" y1="14" x2="15" y2="14.01"/><line x1="9" y1="2" x2="9" y2="22"/><line x1="15" y1="2" x2="15" y2="22"/></svg>',
  home: '<svg viewBox="0 0 24 24"><path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>',
  layers: '<svg viewBox="0 0 24 24"><polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/></svg>',
  tree: '<svg viewBox="0 0 24 24"><path d="M12 22V8"/><path d="M5 12H2a10 10 0 0010 10"/><path d="M22 12h-3a10 10 0 01-10 10"/><path d="M7 8a5 5 0 018-4 5 5 0 018 4"/></svg>',
  grid: '<svg viewBox="0 0 24 24"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/></svg>',
  cube: '<svg viewBox="0 0 24 24"><path d="M21 16V8a2 2 0 00-1-1.73l-7-4a2 2 0 00-2 0l-7 4A2 2 0 002 8v8a2 2 0 001 1.73l7 4a2 2 0 002 0l7-4A2 2 0 0022 16z"/><polyline points="3.27 6.96 12 12.01 20.73 6.96"/><line x1="12" y1="22.08" x2="12" y2="12"/></svg>',
  mail: '<svg viewBox="0 0 24 24"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>',
  ig: '<svg viewBox="0 0 24 24"><rect x="2" y="2" width="20" height="20" rx="5"/><path d="M16 11.37A4 4 0 1112.63 8 4 4 0 0116 11.37z"/><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"/></svg>',
  fb: '<svg viewBox="0 0 24 24"><path d="M18 2h-3a5 5 0 00-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 011-1h3z"/></svg>',
  tik: '<svg viewBox="0 0 24 24"><path d="M9 12a4 4 0 108 0 4 4 0 00-8 0z"/><path d="M23 2v8a5 5 0 01-5 5"/><path d="M16 2v12a7 7 0 01-7 7"/></svg>',
  check: '<svg viewBox="0 0 24 24"><polyline points="20 6 9 17 4 12"/></svg>',
  pen: '<svg viewBox="0 0 24 24"><path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 013 3L7 19l-4 1 1-4L16.5 3.5z"/></svg>',
  clock: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>',
  eye: '<svg viewBox="0 0 24 24"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>',
  msg: '<svg viewBox="0 0 24 24"><path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z"/></svg>',
  phone: '<svg viewBox="0 0 24 24"><path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07 19.5 19.5 0 01-6-6 19.79 19.79 0 01-3.07-8.67A2 2 0 014.11 2h3a2 2 0 012 1.72c.127.96.361 1.903.7 2.81a2 2 0 01-.45 2.11L8.09 9.91a16 16 0 006 6l1.27-1.27a2 2 0 012.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0122 16.92z"/></svg>',
  map: '<svg viewBox="0 0 24 24"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z"/><circle cx="12" cy="10" r="3"/></svg>',
  gear: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 010 2.83 2 2 0 01-2.83 0l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-4 0v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83-2.83l.06-.06A1.65 1.65 0 004.68 15a1.65 1.65 0 00-1.51-1H3a2 2 0 010-4h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 012.83-2.83l.06.06A1.65 1.65 0 009 4.68a1.65 1.65 0 001-1.51V3a2 2 0 014 0v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 2.83l-.06.06A1.65 1.65 0 0019.4 9a1.65 1.65 0 001.51 1H21a2 2 0 010 4h-.09a1.65 1.65 0 00-1.51 1z"/></svg>',
  file: '<svg viewBox="0 0 24 24"><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>',
  inbox: '<svg viewBox="0 0 24 24"><polyline points="22 12 16 12 14 15 10 15 8 12 2 12"/><path d="M5.45 5.11L2 12v6a2 2 0 002 2h16a2 2 0 002-2v-6l-3.45-6.89A2 2 0 0016.76 4H7.24a2 2 0 00-1.79 1.11z"/></svg>',
  upload: '<svg viewBox="0 0 24 24"><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>',
  logout: '<svg viewBox="0 0 24 24"><path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>',
  plus: '<svg viewBox="0 0 24 24"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>'
};

const SRV_BG = [
  'https://images.unsplash.com/photo-1487958449943-2429e8be8625?w=600&q=80',
  'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?w=600&q=80',
  'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=600&q=80',
  'https://images.unsplash.com/photo-1585320806297-9794b3e4eeae?w=600&q=80',
  'https://images.unsplash.com/photo-1503387762-592deb58ef4e?w=600&q=80',
  'https://images.unsplash.com/photo-1631679706909-1844bbd07221?w=600&q=80'
];

const SRV_TO_DEVIS = [
  'Étude architecturale',
  'Design intérieur',
  'Design extérieur & Façades',
  'Landscape',
  'Plans 2D',
  'Modélisation 3D & Rendu'
];

const DEVIS_OPTIONS = {
  roles: ['مالك العقار', 'مستثمر', 'مقاول', 'مهندس معماري', 'مكتب دراسات', 'شركة', 'ممثل عن المالك', 'أخرى'],
  projectTypes: [
    'Villa / Maison individuelle', 'Appartement', 'Immeuble', 'Résidence',
    'Local commercial', 'Bureau', 'Restaurant / Café', 'Projet immobilier', 'Autre'
  ],
  statuses: [
    'أرض فارغة', 'مشروع في مرحلة الدراسة', 'مبنى موجود',
    'أشغال قيد الإنجاز', 'مبنى مكتمل', 'مشروع يحتاج إلى تجديد أو تعديل'
  ],
  services: [
    'Étude architecturale', 'Conception architecturale', 'Plans 2D',
    "Plans d'exécution", 'Design intérieur', 'Design extérieur & Façades',
    'Landscape', 'Rénovation & Réaménagement', 'Modélisation 3D & Rendu',
    'Métré & Quantitatif', 'Conseil architectural', 'Accompagnement de projet',
    'Collaboration / Sous-traitance', 'Pack complet', 'لا أعرف، أحتاج إلى توجيه'
  ],
  scopes: ['خدمة واحدة', 'عدة خدمات', 'Pack complet', 'أحتاج إلى استشارة لتحديد الخدمات'],
  hasDocs: ['نعم', 'لا', 'بعضها متوفر'],
  startWhen: ['في أقرب وقت', 'خلال الأسابيع القادمة', 'لاحقاً', 'لم أحدد بعد'],
  hasDeadline: ['نعم', 'لا', 'حسب الاتفاق'],
  commPrefs: ['WhatsApp', 'Téléphone', 'E-mail'],
  sources: ['Facebook', 'Instagram', 'Google', 'Pinterest', 'توصية', 'أخرى']
};

const DEVIS_STEPS = [
  { id: 1, ar: 'معلومات العميل', fr: 'Informations client', short: 'العميل' },
  { id: 2, ar: 'تعريف المشروع', fr: 'Identification du projet', short: 'المشروع' },
  { id: 3, ar: 'طبيعة الطلب', fr: 'Nature de la demande', short: 'الطلب' },
  { id: 4, ar: 'الوثائق المتوفرة', fr: 'Documents disponibles', short: 'الوثائق' },
  { id: 5, ar: 'الآجال', fr: 'Délais', short: 'الآجال' },
  { id: 6, ar: 'التواصل', fr: 'Communication', short: 'التواصل' }
];

function defaults() {
  return {
    company: 'THE W ARCHITECTURE & DESIGN',
    slogan: 'Concevoir • Imaginer • Sublimer',
    logoUrl: 'https://i.imgur.com/RcU4nUC.jpeg',
    whatsapp: '213771600802',
    hero: {
      title: 'THE W Architecture & Design',
      subtitle: 'Architecture • Interior Design • Landscape • 3D Visualization',
      cta1: 'Voir nos projets',
      cta2: 'Demander un devis',
      bg: 'https://images.unsplash.com/photo-1487958449943-2429e8be8625?w=1920&q=80'
    },
    about: {
      text: "THE W Architecture & Design est un studio d'architecture et de design d'intérieur spécialisé dans la conception d'espaces uniques, fonctionnels et intemporels. Nous transformons chaque vision en réalité, en alliant esthétique raffinée et fonctionnalité optimale pour créer des environnements qui inspirent et transcendent le quotidien.",
      mission: "Concevoir des espaces élégants, fonctionnels et intemporels qui répondent aux besoins, au style de vie et aux aspirations de chaque client.",
      vision: "Devenir un studio reconnu pour son approche minimaliste, son exigence de qualité et sa capacité à transformer chaque idée en un projet unique."
    },
    services: [
      { icon: 'building', title: 'Architecture', ar: 'هندسة معمارية', desc: 'Conception architecturale complète pour vos projets résidentiels et commerciaux.', items: ['Consultation architecturale', 'Analyse de projet', 'Diagnostic avant travaux', 'Optimisation des plans', 'Redistribution des espaces', 'Accompagnement de projet'] },
      { icon: 'home', title: 'Design Intérieur', ar: 'تصميم داخلي', desc: "Création d'intérieurs raffinés et fonctionnels qui reflètent votre personnalité.", items: ['Salon & séjour', 'Chambres & suites', 'Bureaux & espaces de travail', 'Cuisines', 'Salles de bain', 'Espaces commerciaux'] },
      { icon: 'layers', title: 'Design Extérieur', ar: 'تصميم خارجي', desc: "Conception de façades et aménagements extérieurs d'esthétique contemporaine.", items: ['Conception de façades 2D & 3D', 'Aménagement extérieur', 'Revêtements & matériaux', 'Éclairage extérieur', 'Terrasses & pergolas', 'Espaces de réception'] },
      { icon: 'tree', title: 'Conception Jardins & Paysage', ar: 'تصميم حدائق ومناظر طبيعية', desc: 'Aménagement paysager créatif transformant vos espaces extérieurs.', items: ['Conception de jardins', 'Aménagement paysager', "Systèmes d'irrigation", 'Éclairage paysager', 'Mobilier extérieur', 'Espaces verts'] },
      { icon: 'grid', title: 'Plans Techniques', ar: 'خطط تقنية', desc: 'Plans techniques détaillés pour une exécution parfaite de votre projet.', items: ['Plans 2D & coupes', "Plans d'aménagement & mobilier", 'Plans cuisine & électricité', 'Plans éclairage & faux plafond', 'Plans plomberie', 'Plans de façade'] },
      { icon: 'cube', title: 'Rendus 3D Photoréalistes', ar: 'التصور ثلاثي الأبعاد', desc: 'Visualisations 3D haute qualité donnant vie à vos projets.', items: ['Modélisation 3D', 'Perspectives intérieures & extérieures', 'Rendus photoréalistes', 'Façades 3D', 'Animations 3D & visites virtuelles', 'Cuisine & salle de bain 3D'] }
    ],
    whyUs: [
      { icon: 'pen', title: 'Design sur mesure', desc: 'Chaque projet est unique et personnalisé selon vos besoins' },
      { icon: 'grid', title: 'Plans techniques détaillés', desc: 'Des plans précis pour une exécution parfaite' },
      { icon: 'users', title: 'Accompagnement personnalisé', desc: 'Un suivi dédié de A à Z tout au long du projet' },
      { icon: 'clock', title: 'Respect des délais', desc: 'Engagement sur les délais convenus' },
      { icon: 'award', title: 'Qualité professionnelle', desc: 'Un souci du détail et une finition irréprochable' },
      { icon: 'cube', title: 'Expertise Architecture & 3D', desc: "Maîtrise complète de l'architecture et de la 3D" }
    ],
    process: [
      { title: 'Consultation', desc: 'Premier échange pour comprendre vos besoins' },
      { title: 'Analyse', desc: 'Étude approfondie du projet et du site' },
      { title: 'Concept', desc: 'Élaboration du concept créatif' },
      { title: 'Plans techniques', desc: 'Réalisation des plans détaillés' },
      { title: 'Modélisation 3D', desc: 'Visualisation photoréaliste' },
      { title: 'Validation', desc: 'Révision et approbation finale' },
      { title: 'Réalisation', desc: 'Suivi et accompagnement' }
    ],
    testimonials: [
      { name: 'Amira B.', role: 'Propriétaire', text: 'THE W a transformé notre maison en un espace de rêve. Leur attention aux détails et créativité sont remarquables !', stars: 5 },
      { name: 'Karim M.', role: 'Entrepreneur', text: 'Un studio professionnel qui a su comprendre nos besoins et livrer un projet exceptionnel.', stars: 5 },
      { name: 'Sofia L.', role: 'Architecte partenaire', text: "Collaborer avec THE W est un plaisir. Leur approche minimaliste et leur exigence de qualité font d'eux un partenaire de confiance.", stars: 5 }
    ],
    faq: [
      { q: 'Combien coûte un projet ?', a: 'Le coût dépend de la taille et de la complexité. Remplissez notre formulaire de demande pour recevoir une estimation personnalisée.' },
      { q: 'Quel est le délai pour un projet ?', a: "Un projet de design intérieur prend généralement 2 à 4 semaines, un projet architectural complet 4 à 8 semaines selon l'envergure." },
      { q: 'Travaillez-vous à distance ?', a: 'Oui, nous travaillons entièrement en ligne et accompagnons nos clients partout dans le monde.' },
      { q: 'Comment se déroule un projet ?', a: 'Consultation → Analyse → Concept → Plans techniques → Modélisation 3D → Validation → Réalisation.' }
    ],
    values: [
      { icon: 'heart', title: 'Passion', desc: 'Concevoir avec passion' },
      { icon: 'star', title: 'Créativité', desc: 'Des idées innovantes' },
      { icon: 'shield', title: 'Authenticité', desc: 'Reflet de votre identité' },
      { icon: 'award', title: 'Excellence', desc: 'Qualité irréprochable' },
      { icon: 'users', title: 'Confiance', desc: 'Écoute et transparence' }
    ],
    keywords: ['Luxury', 'Minimal', 'Architecture', 'Modern', 'Refined', 'Timeless'],
    logos: {
      principal: { url: 'https://i.imgur.com/RcU4nUC.jpeg', title: 'LOGO PRINCIPAL' },
      secondary: { url: 'https://i.imgur.com/IPa3KXB.jpeg', title: 'LOGO SECONDAIRE' },
      icons: { urls: ['https://i.imgur.com/JGQtQnS.jpeg', 'https://i.imgur.com/a1RS2fi.jpeg', 'https://i.imgur.com/qwudApv.jpeg', 'https://i.imgur.com/aLSp0PE.jpeg'], title: 'ICÔNE' },
      mono: { urls: ['https://i.imgur.com/QmDxTy2.jpeg', 'https://i.imgur.com/KQHDzyF.jpeg'], title: 'MONOGRAMME' }
    },
    palette: [
      { fr: 'Charbon', ar: 'أسود فحمي', hex: '#1C1C1C' },
      { fr: 'Taupe', ar: 'رمادي داكن', hex: '#B2A38E' },
      { fr: 'Beige Doux', ar: 'بيج ناعم', hex: '#EAE3DA' },
      { fr: 'Gris Clair', ar: 'رمادي فاتح', hex: '#D7D7D7' },
      { fr: 'Blanc Chaud', ar: 'أبيض دافئ', hex: '#FBF6F2' }
    ],
    packs: [
      { emoji: '🍽️', title: 'Pack Cuisine', devisKey: 'Design intérieur', items: ['Design cuisine', 'Plan cuisine', 'Modélisation 3D', 'Visualisations réalistes'] },
      { emoji: '🛋️', title: 'Pack Aménagement Intérieur', devisKey: 'Design intérieur', items: ['Analyse & optimisation', "Plan d'aménagement & mobilier", "Plan d'éclairage & faux plafond", 'Modélisation 3D'] },
      { emoji: '🏛️', title: 'Pack Façade', devisKey: 'Design extérieur & Façades', items: ['Étude & design façade', 'Façade 3D', 'Visualisations réalistes'] },
      { emoji: '🌳', title: 'Pack Jardin & Extérieur', devisKey: 'Landscape', items: ['Aménagement extérieur', 'Conception paysagère', 'Terrasse & jardin', 'Modélisation 3D'] },
      { emoji: '🔨', title: 'Pack Rénovation', devisKey: 'Rénovation & Réaménagement', items: ['Analyse & diagnostic', 'Redistribution des espaces', 'Nouveau concept', 'Plans techniques', 'Modélisation 3D'] },
      { emoji: '👑', title: 'Pack Projet Complet', devisKey: 'Pack complet', items: ['Consultation & analyse', 'Plans techniques complets', 'Design intérieur & extérieur', 'Façade & aménagement', 'Modélisation 3D', 'Accompagnement du projet'] }
    ],
    contact: {
      email: 'thew.archdesign@gmail.com',
      instagram: '@thew_archi_design',
      facebook: 'thew_archi_design',
      tiktok: '@thew_archi_design',
      phone: '+213 771 600 802',
      location: 'Nous travaillons à distance et accompagnons nos clients partout dans le monde selon leurs besoins.'
    },
    footer: {
      tagline: 'Architecture • Interior Design • Landscape • 3D Visualization',
      copyright: '© 2026 THE W Architecture & Design. All Rights Reserved.'
    }
  };
}

function esc(s) {
  return String(s ?? '').replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/'/g, '&#39;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function safeUrl(u) {
  const s = String(u || '').trim();
  if (/^(https?:\/\/|data:image\/|mailto:|tel:|#)/i.test(s)) return s;
  return '';
}

function cleanDigits(p) {
  return String(p || '').replace(/[^\d]/g, '');
}

function formatClientWA(phone) {
  let d = cleanDigits(phone);
  if (d.startsWith('00')) d = d.slice(2);
  if (d.length === 10 && /^0[567]/.test(d)) d = '213' + d.slice(1);
  return d;
}

function formatBytes(b) {
  if (b < 1024) return b + ' B';
  if (b < 1048576) return (b / 1024).toFixed(1) + ' KB';
  return (b / 1048576).toFixed(1) + ' MB';
}

function isLatinOption(str) {
  return /^[A-Za-z0-9\s\/&'"éèêàçîôûÉÈÊÀÇÎÔÛ-]+$/.test(str);
}

function toast(msg) {
  const t = document.getElementById('toast');
  if (!t) return;
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(window._toastTimer);
  window._toastTimer = setTimeout(() => t.classList.remove('show'), 2600);
}

function copyText(txt, msg = 'تم النسخ') {
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(txt).then(() => toast(msg)).catch(() => fallbackCopy(txt, msg));
  } else {
    fallbackCopy(txt, msg);
  }
}

function fallbackCopy(txt, msg) {
  const ta = document.createElement('textarea');
  ta.value = txt;
  document.body.appendChild(ta);
  ta.select();
  try { document.execCommand('copy'); toast(msg); } catch (e) { toast('تعذر النسخ تلقائياً'); }
  ta.remove();
}

function load() {
  const def = defaults();
  try {
    const raw = localStorage.getItem('tw_data');
    if (!raw) return def;
    const p = JSON.parse(raw);
    return {
      ...def, ...p,
      hero: { ...def.hero, ...(p.hero || {}) },
      about: { ...def.about, ...(p.about || {}) },
      contact: { ...def.contact, ...(p.contact || {}) },
      footer: { ...def.footer, ...(p.footer || {}) },
      logos: {
        principal: { ...def.logos.principal, ...(p.logos?.principal || {}) },
        secondary: { ...def.logos.secondary, ...(p.logos?.secondary || {}) },
        icons: { ...def.logos.icons, ...(p.logos?.icons || {}) },
        mono: { ...def.logos.mono, ...(p.logos?.mono || {}) }
      }
    };
  } catch (e) {
    return def;
  }
}

function save(d) { localStorage.setItem('tw_data', JSON.stringify(d)); }
function rst() { localStorage.removeItem('tw_data'); D = defaults(); renderAll(); toast('Réinitialisé avec succès'); }

function loadRequests() {
  try { return JSON.parse(localStorage.getItem('tw_requests') || '[]'); } catch (e) { return []; }
}

function saveRequests(list) {
  localStorage.setItem('tw_requests', JSON.stringify(list));
}

let D = load();

function getWAUrl(customText) {
  const num = cleanDigits(D.whatsapp || '213771600802');
  const txt = customText || "Bonjour THE W Architecture & Design, je souhaite avoir plus d'informations sur vos services.";
  return `https://wa.me/${num}?text=${encodeURIComponent(txt)}`;
}

function openWA(customText) {
  window.open(getWAUrl(customText), '_blank', 'noopener,noreferrer');
}
