/* =====================================================================
   THE W ARCHITECTURE & DESIGN — GRILLE TARIFAIRE OFFICIELLE (DA)
   B2C (Clients Particuliers) & B2B (Professionnels)
   ===================================================================== */

const INVOICE_SIGNATURE = {
  name: 'Romaissa Boudour',
  role: 'Architecte | Consultante en Architecture & Design',
  brand: 'architecture et design | Le W'
};

const PRICING_UNITS = {
  m2: { short: 'm²', label: 'DA / m²', qtyLabel: 'المساحة (m²)' },
  facade: { short: 'façade', label: 'DA / façade', qtyLabel: 'عدد الواجهات' },
  coupe: { short: 'coupe', label: 'DA / coupe', qtyLabel: 'عدد المقاطع' },
  image: { short: 'image', label: 'DA / image', qtyLabel: 'عدد الصور' },
  semaine: { short: 'semaine', label: 'DA / semaine', qtyLabel: 'عدد الأسابيع' },
  mois: { short: 'mois', label: 'DA / mois', qtyLabel: 'عدد الأشهر' },
  forfait: { short: 'forfait', label: 'DA (forfait)', qtyLabel: 'الكمية' }
};

const PRICING_CATALOG = [
  {
    id: 'conseil',
    badge: '🟣',
    title: 'Conseil & Étude',
    ar: 'استشارة ودراسة',
    items: [
      { id: 'cs_consult', name: 'Consultation architecturale à distance', unit: 'forfait', b2c: { min: 6000, max: 10000 }, b2b: { min: 5000, max: 8000 } },
      { id: 'cs_analyse', name: 'Analyse de projet', unit: 'm2', b2c: { min: 120, max: 180, minTotal: 7000 }, b2b: { min: 100, max: 150, minTotal: 6000 } },
      { id: 'cs_diag', name: 'Diagnostic préliminaire avant travaux', unit: 'm2', b2c: { min: 150, max: 200, minTotal: 8000 }, b2b: { min: 120, max: 170, minTotal: 7000 } },
      { id: 'cs_optim', name: 'Optimisation des plans', unit: 'm2', b2c: { min: 120, max: 180 }, b2b: { min: 100, max: 150 } },
      { id: 'cs_redist', name: 'Redistribution des espaces', unit: 'm2', b2c: { min: 150, max: 220 }, b2b: { min: 130, max: 190 } },
      { id: 'cs_acc_sem', name: 'Accompagnement de projet — Semaine', unit: 'semaine', b2c: { min: 10000, max: 15000 }, b2b: { min: 8000, max: 12000 } },
      { id: 'cs_acc_mois', name: 'Accompagnement de projet — Mois', unit: 'mois', b2c: { min: 30000, max: 45000 }, b2b: { min: 25000, max: 35000 } }
    ]
  },
  {
    id: 'conception',
    badge: '🟡',
    title: 'Conception Architecturale',
    ar: 'التصميم المعماري',
    items: [
      { id: 'con_maison', name: 'Conception de maisons', unit: 'm2', b2c: { min: 200, max: 280 }, b2b: { min: 170, max: 230 } },
      { id: 'con_batiment', name: 'Conception de bâtiments / locaux', unit: 'm2', b2c: { min: 220, max: 300 }, b2b: { min: 180, max: 250 } },
      { id: 'con_esquisse', name: 'Étude préliminaire / Esquisse', unit: 'm2', b2c: { min: 120, max: 180 }, b2b: { min: 100, max: 150 } },
      { id: 'con_renov', name: 'Rénovation & Réaménagement', unit: 'm2', b2c: { min: 250, max: 350 }, b2b: { min: 200, max: 300 } }
    ]
  },
  {
    id: 'design',
    badge: '🟢',
    title: 'Design',
    ar: 'التصميم الداخلي والخارجي',
    items: [
      { id: 'des_int', name: 'Design intérieur', unit: 'm2', b2c: { min: 280, max: 400 }, b2b: { min: 220, max: 320 } },
      { id: 'des_ext', name: 'Design extérieur', unit: 'm2', b2c: { min: 180, max: 250 }, b2b: { min: 150, max: 220 } },
      { id: 'des_fac2d', name: 'Conception de façades — Façade 2D', unit: 'facade', b2c: { min: 10000, max: 15000 }, b2b: { min: 9000, max: 13000 } },
      { id: 'des_fac3d', name: 'Conception de façades — Façade 3D', unit: 'facade', b2c: { min: 12000, max: 20000 }, b2b: { min: 10000, max: 17000 } },
      { id: 'des_amenag_ext', name: 'Aménagement extérieur', unit: 'm2', b2c: { min: 180, max: 250 }, b2b: { min: 150, max: 220 } },
      { id: 'des_jardin', name: 'Conception jardins & paysage', unit: 'm2', b2c: { min: 180, max: 250 }, b2b: { min: 150, max: 220 } },
      { id: 'des_cuisine', name: 'Design de cuisine', unit: 'm2', b2c: { min: 200, max: 300, minTotal: 10000 }, b2b: { min: 170, max: 250, minTotal: 9000 } },
      { id: 'des_sdb', name: 'Design salle de bain', unit: 'm2', b2c: { min: 200, max: 300, minTotal: 8000 }, b2b: { min: 170, max: 250, minTotal: 7000 } },
      { id: 'des_salon', name: 'Design salon / séjour', unit: 'm2', b2c: { min: 200, max: 280 }, b2b: { min: 170, max: 240 } },
      { id: 'des_chambre', name: 'Design chambre', unit: 'm2', b2c: { min: 180, max: 250 }, b2b: { min: 150, max: 220 } },
      { id: 'des_bureau', name: 'Design bureau', unit: 'm2', b2c: { min: 200, max: 280 }, b2b: { min: 170, max: 240 } },
      { id: 'des_comm', name: 'Design espace commercial', unit: 'm2', b2c: { min: 280, max: 400 }, b2b: { min: 230, max: 330 } }
    ]
  },
  {
    id: 'plans',
    badge: '🔵',
    title: 'Plans Techniques',
    ar: 'المخططات التقنية',
    items: [
      { id: 'plan_arch2d', name: 'Plan architectural 2D', unit: 'm2', b2c: { min: 180, max: 250 }, b2b: { min: 150, max: 210 } },
      { id: 'plan_fac2d', name: 'Façades 2D', unit: 'facade', b2c: { min: 10000, max: 15000 }, b2b: { min: 9000, max: 13000 } },
      { id: 'plan_coupes', name: 'Coupes', unit: 'coupe', b2c: { min: 8000, max: 12000 }, b2b: { min: 7000, max: 11000 } },
      { id: 'plan_amenag', name: "Plan d'aménagement", unit: 'm2', b2c: { min: 120, max: 180 }, b2b: { min: 100, max: 150 } },
      { id: 'plan_mob', name: 'Plan mobilier', unit: 'm2', b2c: { min: 80, max: 120 }, b2b: { min: 65, max: 100 } },
      { id: 'plan_cuisine', name: 'Plan cuisine', unit: 'forfait', b2c: { min: 5000, max: 8000 }, b2b: { min: 4000, max: 6000 } },
      { id: 'plan_elec', name: "Plan d'électricité", unit: 'm2', b2c: { min: 80, max: 120 }, b2b: { min: 70, max: 100 } },
      { id: 'plan_eclair', name: "Plan d'éclairage", unit: 'm2', b2c: { min: 80, max: 120 }, b2b: { min: 70, max: 100 } },
      { id: 'plan_plafond', name: 'Plan faux plafond', unit: 'm2', b2c: { min: 80, max: 120 }, b2b: { min: 70, max: 100 } },
      { id: 'plan_plomb', name: 'Plan plomberie', unit: 'm2', b2c: { min: 80, max: 120 }, b2b: { min: 70, max: 100 } }
    ]
  },
  {
    id: '3d',
    badge: '🖥️',
    title: '3D & Visualisation',
    ar: 'التصور ثلاثي الأبعاد',
    items: [
      { id: 'td_model', name: 'Modélisation 3D', unit: 'm2', b2c: { min: 350, max: 500 }, b2b: { min: 300, max: 420 } },
      { id: 'td_vis_amenag', name: 'Visualisation 3D aménagée', unit: 'm2', b2c: { min: 450, max: 650 }, b2b: { min: 400, max: 550 } },
      { id: 'td_rendu', name: 'Rendu photoréaliste', unit: 'image', b2c: { min: 7000, max: 10000 }, b2b: { min: 6000, max: 9000 } },
      { id: 'td_fac3d', name: 'Façade 3D', unit: 'facade', b2c: { min: 12000, max: 20000 }, b2b: { min: 10000, max: 17000 } }
    ]
  },
  {
    id: 'packs',
    badge: '👑',
    title: 'LES PACKS',
    ar: 'الباقات الكاملة',
    items: [
      {
        id: 'pk_cuisine',
        name: '🍽️ Pack Cuisine',
        unit: 'm2',
        b2c: { min: 350, max: 500, minTotal: 18000 },
        b2b: { min: 200, max: 350, minTotal: 15000 },
        includes: ['Analyse et optimisation', 'Design cuisine', 'Plan cuisine', 'Plan mobilier', 'Modélisation 3D', 'Visualisations réalistes']
      },
      {
        id: 'pk_interieur',
        name: '🛋️ Pack Aménagement Intérieur',
        unit: 'm2',
        b2c: { min: 450, max: 650 },
        b2b: { min: 400, max: 550 },
        includes: ['Analyse', 'Optimisation', "Plan d'aménagement", 'Plan mobilier', "Plan d'éclairage", 'Plan faux plafond', 'Modélisation 3D', 'Rendus 3D']
      },
      {
        id: 'pk_facade',
        name: '🏛️ Pack Façade',
        unit: 'facade',
        b2c: { min: 18000, max: 30000 },
        b2b: { min: 15000, max: 25000 },
        includes: ['Étude', 'Design façade', 'Façade 2D', 'Modélisation 3D', 'Rendus']
      },
      {
        id: 'pk_jardin',
        name: '🌳 Pack Jardin & Extérieur',
        unit: 'm2',
        b2c: { min: 250, max: 380 },
        b2b: { min: 200, max: 320 },
        includes: ['Aménagement extérieur', 'Paysage', 'Terrasse', 'Jardin', 'Modélisation 3D', 'Rendus']
      },
      {
        id: 'pk_renov',
        name: '🔨 Pack Rénovation',
        unit: 'm2',
        b2c: { min: 450, max: 650 },
        b2b: { min: 400, max: 550 },
        includes: ['Analyse', 'Diagnostic préliminaire', 'Redistribution', 'Nouveau concept', 'Plans techniques', 'Modélisation 3D', 'Rendus']
      },
      {
        id: 'pk_complet',
        name: '👑 Pack Projet Complet',
        unit: 'm2',
        b2c: { min: 650, max: 900 },
        b2b: { min: 550, max: 750 },
        includes: ['Consultation', 'Analyse', 'Optimisation', 'Conception architecturale', 'Plans techniques', 'Design intérieur', 'Cuisine', 'Façade', 'Extérieur', 'Jardin', 'Modélisation 3D', 'Rendus']
      }
    ]
  }
];

function findPricingItem(id) {
  for (const cat of PRICING_CATALOG) {
    const it = cat.items.find(x => x.id === id);
    if (it) return { item: it, category: cat };
  }
  return null;
}
