/* =====================================================================
   THE W ARCHITECTURE & DESIGN — i18n ENGINE (FR primary / AR / EN)
   Storefront + Devis (16Q) + Portfolio + Before/After + Contact
   Note: Admin panel (#admin) remains Arabic RTL intentionally.
   ===================================================================== */

const TW_LANGS = [
  { code: 'fr', label: 'FR', name: 'Français' },
  { code: 'ar', label: 'AR', name: 'العربية' },
  { code: 'en', label: 'EN', name: 'English' }
];

function getLang() {
  try {
    const saved = localStorage.getItem('tw_lang');
    if (saved === 'fr' || saved === 'ar' || saved === 'en') return saved;
  } catch {}
  return 'fr';
}

const TW_UI = {
  fr: {
    'meta.title': 'THE W Architecture & Design',
    'meta.desc': 'THE W Architecture & Design — Architecture, Design Intérieur, Design Extérieur, Landscape et Visualisation 3D. Demande de devis en ligne.',
    'nav.home': 'Accueil',
    'nav.about': 'À Propos',
    'nav.services': 'Services',
    'nav.portfolio': 'Portfolio',
    'nav.contact': 'Contact',
    'nav.devis': 'Demander un devis',
    'hero.scroll': '↓ Découvrir',
    'stats.1': 'Expertises dédiées',
    'stats.2': 'Étapes structurées',
    'stats.3': 'Rendus photoréalistes',
    'stats.4': 'Accompagnement en ligne',
    'srv.label': 'Expertise',
    'srv.title': 'Nos Services',
    'srv.seeAll': 'Voir tous nos services',
    'srv.requestBtn': 'Demander ce service',
    'brief.title': 'Démarrez votre projet avec notre formulaire',
    'brief.desc': "Répondez à quelques questions courtes pour nous présenter votre projet et vos besoins afin que nous puissions vous orienter vers le bon service et préparer un devis précis.",
    'brief.b1': '6 étapes simples',
    'brief.b2': 'Brouillon sauvegardé',
    'brief.b3': 'Envoi direct des fichiers',
    'brief.btn1': 'Remplir le formulaire',
    'brief.btn2': 'Discussion WhatsApp',
    'why.label': 'Pourquoi nous',
    'why.title': 'Pourquoi choisir THE W ?',
    'proc.label': 'Notre méthode',
    'proc.title': 'Comment nous travaillons',
    'test.label': 'Témoignages',
    'test.title': 'Ce que disent nos clients',
    'faq.label': 'FAQ',
    'faq.title': 'Questions Fréquentes',
    'cta.home.h2': 'Prêt à concrétiser votre projet ?',
    'cta.home.p': 'Remplissez notre questionnaire rapide pour recevoir une proposition personnalisée.',
    'cta.home.b1': 'Demander un devis',
    'cta.srv.h2': "Besoin d'un devis personnalisé ?",
    'cta.srv.p': 'Chaque projet est unique. Décrivez vos besoins via notre formulaire structuré.',
    'cta.srv.b1': 'Remplir le formulaire',
    'about.h1': 'À Propos',
    'about.p': 'Découvrez THE W Architecture & Design.',
    'about.mission': 'Notre Mission',
    'about.vision': 'Notre Vision',
    'about.valLabel': 'Notre ADN',
    'about.valTitle': 'Nos Valeurs',
    'about.brandLabel': 'Charte Graphique',
    'about.brandTitle': 'Notre Identité Visuelle',
    'about.palette': 'Palette (cliquer pour copier)',
    'about.copiedColor': 'Couleur copiée : ',
    'about.typo': 'Typographie',
    'about.typoCinzel': 'Cinzel — Titres & Élégance',
    'about.typoMont': 'Montserrat — Textes Français & Anglais',
    'about.typoTaj': 'Tajawal — Contenu Arabe',
    'about.typoTajSample': 'هندسة معمارية وتصميم داخلي راقٍ',
    'services.h1': 'Nos Services',
    'services.p': 'Une gamme complète de services pour tous vos projets architecturaux.',
    'packs.label': 'Offres complètes',
    'packs.title': 'Nos Packs',
    'packs.btn': 'Choisir ce pack',
    'pf.h1': 'Portfolio',
    'pf.p': 'Découvrez nos réalisations architecturales.',
    'pf.label': 'Réalisations',
    'pf.homeTitle': 'Notre Portfolio',
    'pf.baHint': 'Faites glisser pour comparer avant et après ↔',
    'pf.baBadge': 'Avant / Après',
    'pf.baDefaultBefore': 'Avant',
    'pf.baDefaultAfter': 'Après',
    'pf.viewDetails': 'Voir les détails',
    'pf.similar': 'Projet similaire',
    'pf.viewAll': 'Voir tout le portfolio',
    'pf.viewProject': 'Voir le projet →',
    'pf.all': 'Tous',
    'pf.noMatch': 'Aucun projet ne correspond à ce filtre.',
    'pf.showAll': 'Afficher tout',
    'pf.soonH2': 'Nos projets arrivent bientôt',
    'pf.soonP': 'Nous préparons actuellement une sélection de nos meilleures réalisations. Revenez prochainement ou soumettez votre projet via notre formulaire.',
    'pf.soonBtn': 'Soumettre mon projet',
    'pf.tabBA': 'Comparaison Avant / Après',
    'pf.tabGallery': 'Galerie',
    'pf.modalHint': 'Faites glisser le curseur à gauche ou à droite pour comparer ↔',
    'pf.specLoc': 'Localisation',
    'pf.specArea': 'Surface',
    'pf.specYear': 'Année',
    'pf.specCat': 'Catégorie',
    'pf.specSvc': 'Service',
    'pf.reqSimilar': 'Demander un projet similaire',
    'pf.waConsult': 'Consultation WhatsApp',
    'pf.prev': '← Projet précédent',
    'pf.next': 'Projet suivant →',
    'pf.waMsg': 'Bonjour THE W Architecture & Design, je souhaite un projet similaire à : ',
    'devis.h1': 'Demande de Service',
    'devis.p': 'Formulaire général de demande de service',
    'devis.arSub': 'THE W – Architecture & Design',
    'devis.title': 'Formulaire de demande de service',
    'devis.subTitle': 'Sélectionnez vos besoins en quelques étapes',
    'devis.draft': 'Brouillon sauvegardé automatiquement',
    'devis.intro': 'Bienvenue chez <strong>THE W – Architecture & Design</strong>.<br>Ce formulaire nous permet de découvrir votre projet et vos besoins initiaux afin de vous orienter vers le service adapté et préparer une proposition sur mesure. Merci de répondre brièvement aux questions suivantes.',
    'devis.stepOf': 'Étape {cur} sur 6',
    'devis.prev': '← Précédent',
    'devis.next': 'Suivant →',
    'devis.clear': 'Effacer les réponses',
    'devis.submit': 'Confirmer et envoyer ✓',
    'devis.submitting': 'Envoi en cours...',
    'devis.opt': '(optionnel)',
    'devis.multi': '(plusieurs choix possibles)',
    'devis.confirmReset': 'Voulez-vous effacer toutes vos réponses et recommencer ?',
    'devis.cleared': 'Formulaire effacé',
    'devis.preselected': "Service présélectionné à l'étape 3 — complétez vos informations",
    'devis.fixErrors': 'Veuillez compléter les champs obligatoires pour continuer',
    'devis.uploadTitle': 'Envoi du fichier {i} sur {n}',
    'devis.saving': 'Enregistrement de votre demande...',
    'devis.errHead': "Impossible de finaliser l'envoi",
    'devis.retry': 'Réessayer',
    'devis.sendNoFiles': 'Envoyer sans fichiers (via WhatsApp plus tard)',
    'devis.dropTitle': 'Cliquez pour choisir vos fichiers ou glissez-les ici',
    'devis.dropSub': "PDF, JPG, PNG, WEBP, DWG, DXF, ZIP, RAR, DOC — jusqu'à {max} fichiers ({size} / fichier)",
    'devis.fileNoteUp': 'Vos fichiers seront envoyés automatiquement lors du clic sur <strong>Confirmer et envoyer</strong> à la dernière étape (ne rechargez pas la page avant la fin).',
    'devis.fileNoteMan': 'Les noms des fichiers sélectionnés seront joints au récapitulatif pour les transmettre ensuite via WhatsApp ou e-mail.',
    'devis.pendingFilesUp': '<strong>{n}</strong> fichier(s) seront joints automatiquement à votre demande.',
    'devis.pendingFilesMan': '<strong>{n}</strong> fichier(s) notés dans votre demande pour envoi ultérieur.',
    'devis.rejectedFiles': '{n} fichier(s) ignoré(s) (format non supporté ou > 15 Mo)',
    'devis.maxFiles': 'Maximum {max} fichiers',
    'devis.doneCode': 'Référence :',
    'devis.doneH3Ok': 'Votre demande a bien été reçue',
    'devis.doneH3Local': 'Votre demande est prête — envoyez-la pour confirmation',
    'devis.doneMsgOk': 'Merci d’avoir choisi <strong>THE W – Architecture & Design</strong>.<br>Votre demande a bien été enregistrée sous la référence <strong dir="ltr">{code}</strong>. Notre équipe va analyser vos informations puis vous recontacter concernant la suite et votre devis.',
    'devis.doneMsgLocal': 'Merci d’avoir choisi <strong>THE W – Architecture & Design</strong>.<br>L’envoi automatique est momentanément indisponible. Merci de cliquer sur <strong>Envoyer via WhatsApp</strong> ou par e-mail pour nous transmettre votre demande.',
    'devis.doneOptNote': 'Optionnel : vous pouvez conserver une copie du récapitulatif ou ouvrir une discussion directe avec nous.',
    'devis.waShare': 'Partager une copie via WhatsApp',
    'devis.waSend': 'Envoyer via WhatsApp',
    'devis.mailShare': 'Envoyer une copie par e-mail',
    'devis.mailSend': 'Envoyer par e-mail',
    'devis.copySum': 'Copier le récapitulatif',
    'devis.copiedSum': 'Récapitulatif copié',
    'devis.newReq': 'Nouvelle demande',
    'devis.backHome': "Retour à l'accueil",
    'devis.toastOk': 'Votre demande a bien été reçue',
    'devis.toastLocal': 'Récapitulatif prêt — envoyez-le via WhatsApp',
    'devis.filesNone': 'Aucun',
    'devis.filesSkip': 'Non envoyés — vous pouvez les transmettre via WhatsApp ou e-mail',
    'devis.filesCount': '{n} fichier(s) envoyé(s)',
    'devis.s1.t': 'Informations client',
    'devis.s2.t': 'Identification du projet',
    'devis.s3.t': 'Nature de la demande',
    'devis.s4.t': 'Documents disponibles',
    'devis.s5.t': 'Délais',
    'devis.s6.t': 'Communication',
    'devis.s1.short': 'Client',
    'devis.s2.short': 'Projet',
    'devis.s3.short': 'Demande',
    'devis.s4.short': 'Docs',
    'devis.s5.short': 'Délais',
    'devis.s6.short': 'Contact',
    'devis.q1': 'Quel est votre nom complet ?',
    'devis.q1.ph': 'Ex : Ahmed Benali',
    'devis.q1.err': 'Veuillez saisir votre nom complet.',
    'devis.q2': 'Quel est votre numéro de téléphone ou WhatsApp ?',
    'devis.q2.ph': '+213 ...',
    'devis.q2.err': 'Veuillez saisir un numéro valide.',
    'devis.q3': 'Quelle est votre adresse e-mail ?',
    'devis.q3.ph': 'nom@email.com',
    'devis.q3.err': 'Adresse e-mail invalide.',
    'devis.q4': 'Quel est votre rôle dans ce projet ?',
    'devis.q4.otherPh': 'Veuillez préciser votre rôle...',
    'devis.q4.err': 'Veuillez sélectionner votre rôle.',
    'devis.q5': 'Quel est le type de projet ?',
    'devis.q5.otherPh': 'Veuillez préciser le type de projet...',
    'devis.q5.err': 'Veuillez sélectionner un type de projet.',
    'devis.q6': 'Où se situe le projet ? (Pays, Wilaya, Commune)',
    'devis.q6.country': 'Pays (ex : Algérie)',
    'devis.q6.wilaya': 'Wilaya / Ville',
    'devis.q6.commune': 'Commune (optionnel)',
    'devis.q6.err': 'Veuillez indiquer au moins le pays et la wilaya.',
    'devis.q7': 'Quel est l’état actuel du projet ?',
    'devis.q7.err': 'Veuillez sélectionner l’état actuel du projet.',
    'devis.q8': 'De quel(s) service(s) avez-vous besoin ?',
    'devis.q8.err': 'Veuillez sélectionner au moins un service.',
    'devis.q9': "Avez-vous besoin d'un seul service ou de plusieurs ?",
    'devis.q9.err': 'Veuillez préciser la portée des services.',
    'devis.q10': 'Expliquez brièvement votre demande : que souhaitez-vous réaliser ou quel problème résoudre ?',
    'devis.q10.ph': 'Surface approximative, idée, style souhaité ou besoin principal...',
    'devis.q10.err': 'Veuillez décrire brièvement votre demande (10 caractères minimum).',
    'devis.q11': 'Disposez-vous de plans, photos ou documents liés au projet ?',
    'devis.q11.err': 'Veuillez sélectionner une réponse.',
    'devis.q12': 'Vous pouvez joindre vos fichiers ou photos ici, ou les envoyer plus tard',
    'devis.q13': 'Quand souhaitez-vous démarrer la prestation ?',
    'devis.q13.err': 'Veuillez sélectionner une période souhaitée.',
    'devis.q14': 'Avez-vous un délai précis pour terminer la prestation ?',
    'devis.q14.ph': 'Ex : avant fin juin 2027 ou sous 3 semaines...',
    'devis.q14.err': 'Veuillez indiquer si vous avez une échéance précise.',
    'devis.q15': 'Quel est votre moyen de contact préféré ?',
    'devis.q15.err': 'Veuillez choisir un moyen de contact.',
    'devis.q16': 'Comment avez-vous connu THE W – Architecture & Design ?',
    'devis.q16.otherPh': 'Précisez comment vous nous avez découverts...',
    'devis.q16.err': 'Veuillez sélectionner une option.',
    'sum.name': 'Nom complet',
    'sum.phone': 'Téléphone / WhatsApp',
    'sum.email': 'E-mail',
    'sum.role': 'Rôle',
    'sum.type': 'Type de projet',
    'sum.loc': 'Localisation',
    'sum.status': 'État actuel',
    'sum.services': 'Services demandés',
    'sum.scope': 'Portée',
    'sum.desc': 'Description',
    'sum.docs': 'Documents / Fichiers',
    'sum.start': 'Démarrage souhaité',
    'sum.deadline': 'Échéance',
    'sum.comm': 'Contact préféré',
    'sum.source': 'Source',
    'contact.h1': 'Contact',
    'contact.p': 'Restons en contact. Nous sommes à votre écoute.',
    'contact.formH3': 'Envoyez-nous un message rapide',
    'contact.formSub': 'Pour un projet détaillé, <a href="#devis" style="text-decoration:underline;font-weight:600" onclick="goPage(\'devis\');return false">utilisez notre formulaire de demande</a>.',
    'contact.name': 'Nom complet *',
    'contact.namePh': 'Votre nom',
    'contact.email': 'Email',
    'contact.emailPh': 'votre@email.com',
    'contact.phone': 'Téléphone / WhatsApp',
    'contact.subj': 'Sujet',
    'contact.subjPh': 'Objet de votre message',
    'contact.msg': 'Message *',
    'contact.msgPh': 'Décrivez votre projet...',
    'contact.sendWa': 'Envoyer via WhatsApp',
    'contact.toastWa': 'WhatsApp ouvert avec votre message',
    'contact.cardH3': 'Restons en contact',
    'contact.cardSub': 'Nous sommes à votre écoute',
    'contact.phoneLbl': 'Téléphone',
    'contact.locLbl': 'Localisation',
    'contact.remote': 'Travail à distance',
    'contact.btnForm': 'Remplir le formulaire de demande',
    'contact.btnWa': 'Ouvrir WhatsApp',
    'footer.nav': 'Navigation',
    'footer.contact': 'Contact',
    'footer.devis': 'Demande de devis',
    'footer.top': 'Back to Top ↑',
    'wa.default': "Bonjour THE W Architecture & Design, je souhaite avoir plus d'informations sur vos services."
  },
  ar: {
    'meta.title': 'THE W Architecture & Design — الهندسة المعمارية والتصميم',
    'meta.desc': 'THE W Architecture & Design — هندسة معمارية، تصميم داخلي، واجهات، حدائق وتصور ثلاثي الأبعاد. اطلب عرض سعر عبر الإنترنت.',
    'nav.home': 'الرئيسية',
    'nav.about': 'من نحن',
    'nav.services': 'الخدمات',
    'nav.portfolio': 'المشاريع',
    'nav.contact': 'تواصل معنا',
    'nav.devis': 'اطلب عرض سعر',
    'hero.scroll': '↓ اكتشف المزيد',
    'stats.1': 'تخصصات متكاملة',
    'stats.2': 'خطوات منظمة',
    'stats.3': 'رندرات واقعية 3D',
    'stats.4': 'مرافقة عن بُعد',
    'srv.label': 'خبراتنا',
    'srv.title': 'خدماتنا',
    'srv.seeAll': 'عرض جميع الخدمات',
    'srv.requestBtn': 'اطلب هذه الخدمة',
    'brief.title': 'ابدأ مشروعك عبر استمارة تحديد الطلب',
    'brief.desc': 'أجب عن بضعة أسئلة مختصرة لتعريفنا بمشروعك واحتياجاتك الأولية، وسنوجّهك نحو الخدمة الأنسب ونُعدّ لك عرض سعر دقيق.',
    'brief.b1': '6 خطوات بسيطة',
    'brief.b2': 'حفظ تلقائي للمسودة',
    'brief.b3': 'إرفاق الملفات والمخططات مباشرة',
    'brief.btn1': 'ملء الاستمارة',
    'brief.btn2': 'محادثة WhatsApp',
    'why.label': 'لماذا نحن',
    'why.title': 'لماذا تختار THE W ؟',
    'proc.label': 'منهجية العمل',
    'proc.title': 'كيف نعمل معك',
    'test.label': 'آراء العملاء',
    'test.title': 'ماذا يقول عملاؤنا',
    'faq.label': 'أسئلة شائعة',
    'faq.title': 'الأسئلة المتكررة',
    'cta.home.h2': 'هل أنت جاهز لتحويل فكرتك إلى واقع؟',
    'cta.home.p': 'املأ استمارة المشروع السريعة للحصول على اقتراح وعرض سعر مخصص.',
    'cta.home.b1': 'اطلب عرض سعر',
    'cta.srv.h2': 'هل تحتاج إلى عرض سعر مخصص؟',
    'cta.srv.p': 'كل مشروع فريد. اشرح احتياجاتك عبر استمارتنا المنظمة.',
    'cta.srv.b1': 'ملء الاستمارة',
    'about.h1': 'من نحن',
    'about.p': 'تعرّف على استوديو THE W Architecture & Design.',
    'about.mission': 'رسالتنا',
    'about.vision': 'رؤيتنا',
    'about.valLabel': 'هويتنا',
    'about.valTitle': 'قيمنا',
    'about.brandLabel': 'الدليل البصري',
    'about.brandTitle': 'هويتنا البصرية',
    'about.palette': 'لوحة الألوان (اضغط للنسخ)',
    'about.copiedColor': 'تم نسخ اللون ',
    'about.typo': 'الخطوط المعتمدة',
    'about.typoCinzel': 'Cinzel — العناوين الفرنسية والأناقة',
    'about.typoMont': 'Montserrat — النصوص الفرنسية والإنجليزية',
    'about.typoTaj': 'Tajawal — المحتوى العربي والاستمارات',
    'about.typoTajSample': 'هندسة معمارية وتصميم داخلي راقٍ',
    'services.h1': 'خدماتنا',
    'services.p': 'باقة متكاملة من الخدمات المعمارية والتصميمية لمشاريعك.',
    'packs.label': 'عروض شاملة',
    'packs.title': 'باقاتنا',
    'packs.btn': 'اختر هذه الباقة',
    'pf.h1': 'معرض المشاريع',
    'pf.p': 'اكتشف أبرز أعمالنا المعمارية والتصميمية.',
    'pf.label': 'أعمالنا',
    'pf.homeTitle': 'معرض المشاريع',
    'pf.baHint': 'اسحب الشريط للمقارنة بين قبل وبعد ↔',
    'pf.baBadge': 'قبل / بعد',
    'pf.baDefaultBefore': 'قبل',
    'pf.baDefaultAfter': 'بعد',
    'pf.viewDetails': 'عرض التفاصيل',
    'pf.similar': 'مشروع مشابه',
    'pf.viewAll': 'عرض كل المشاريع',
    'pf.viewProject': 'عرض المشروع ←',
    'pf.all': 'الكل',
    'pf.noMatch': 'لا توجد مشاريع مطابقة لهذا التصنيف.',
    'pf.showAll': 'عرض الكل',
    'pf.soonH2': 'مشاريعنا قادمة قريباً',
    'pf.soonP': 'نُجهّز حالياً مجموعة مختارة من أفضل أعمالنا. عُد قريباً أو أرسل تفاصيل مشروعك عبر الاستمارة.',
    'pf.soonBtn': 'قدّم مشروعك',
    'pf.tabBA': 'مقارنة قبل / بعد',
    'pf.tabGallery': 'معرض الصور',
    'pf.modalHint': 'اسحب المؤشر يميناً أو يساراً للمقارنة بين الصورتين ↔',
    'pf.specLoc': 'الموقع',
    'pf.specArea': 'المساحة',
    'pf.specYear': 'السنة',
    'pf.specCat': 'التصنيف',
    'pf.specSvc': 'الخدمة',
    'pf.reqSimilar': 'اطلب مشروعاً مشابهاً',
    'pf.waConsult': 'استشارة عبر WhatsApp',
    'pf.prev': 'المشروع السابق →',
    'pf.next': '← المشروع التالي',
    'pf.waMsg': 'مرحباً THE W Architecture & Design، أرغب في مشروع مشابه لـ: ',
    'devis.h1': 'طلب خدمة',
    'devis.p': 'استمارة عامة لطلب الخدمات المعمارية والتصميمية',
    'devis.arSub': 'استمارة استقبال وتحديد طلب العميل',
    'devis.title': 'استمارة استقبال وتحديد طلب العميل',
    'devis.subTitle': 'Formulaire général de demande de service',
    'devis.draft': 'مسودة محفوظة تلقائياً',
    'devis.intro': 'مرحباً بكم في <strong>THE W – Architecture & Design</strong>.<br>هذه الاستمارة مخصصة للتعرف على طلبكم ومشروعكم، وفهم احتياجاتكم الأولية حتى نتمكن من توجيهكم نحو الخدمة المناسبة وإعداد عرض يتناسب مع طبيعة طلبكم. يرجى الإجابة عن الأسئلة التالية باختصار.',
    'devis.stepOf': 'الخطوة {cur} من 6',
    'devis.prev': '→ السابق',
    'devis.next': 'التالي ←',
    'devis.clear': 'مسح الإجابات',
    'devis.submit': 'تأكيد وإرسال الطلب ✓',
    'devis.submitting': 'جاري إرسال الطلب...',
    'devis.opt': '(اختياري)',
    'devis.multi': '(يمكن اختيار أكثر من خدمة)',
    'devis.confirmReset': 'هل تريد مسح جميع الإجابات والبدء من جديد؟',
    'devis.cleared': 'تم مسح الاستمارة',
    'devis.preselected': 'تم تحديد الخدمة تلقائياً في الخطوة 3 — أكمل بياناتك',
    'devis.fixErrors': 'يرجى إكمال الحقول المطلوبة للمتابعة',
    'devis.uploadTitle': 'جاري رفع الملف {i} من {n}',
    'devis.saving': 'جاري حفظ تفاصيل طلبك...',
    'devis.errHead': 'تعذر إكمال الإرسال',
    'devis.retry': 'إعادة المحاولة',
    'devis.sendNoFiles': 'إرسال الطلب بدون ملفات (وإرسالها عبر WhatsApp لاحقاً)',
    'devis.dropTitle': 'اضغط لاختيار الملفات أو اسحبها وأفلتها هنا',
    'devis.dropSub': 'PDF, JPG, PNG, WEBP, DWG, DXF, ZIP, RAR, DOC — حتى {max} ملفات ({size} لكل ملف)',
    'devis.fileNoteUp': 'تُرفع الملفات تلقائياً عند الضغط على <strong>تأكيد وإرسال الطلب</strong> في الخطوة الأخيرة (يرجى عدم تحديث الصفحة قبل إتمام الإرسال).',
    'devis.fileNoteMan': 'تُحفظ أسماء الملفات المختارة ضمن ملخص طلبك لتتمكن من إرسالها مباشرة عبر WhatsApp أو البريد الإلكتروني بعد التأكيد.',
    'devis.pendingFilesUp': 'سيتم رفع <strong>{n}</strong> ملف مرفق مع طلبك فور الضغط على "تأكيد وإرسال الطلب".',
    'devis.pendingFilesMan': 'تم تسجيل أسماء <strong>{n}</strong> ملف ضمن طلبك لإرسالها لاحقاً عبر WhatsApp أو البريد الإلكتروني.',
    'devis.rejectedFiles': 'تم استبعاد {n} ملف (صيغة غير مدعومة أو أكبر من 15MB)',
    'devis.maxFiles': 'الحد الأقصى {max} ملفات',
    'devis.doneCode': 'رقم الطلب:',
    'devis.doneH3Ok': 'تم استلام طلبك بنجاح',
    'devis.doneH3Local': 'الطلب جاهز — أرسِله الآن لتأكيد الاستلام',
    'devis.doneMsgOk': 'شكراً لاختياركم <strong>THE W – Architecture & Design</strong>.<br>لقد وصلنا طلبكم بنجاح وتم تسجيله برقم <strong dir="ltr">{code}</strong>. سيقوم فريقنا الآن بالاطلاع على المعلومات المقدمة وتحديد طبيعة الخدمة والتفاصيل الضرورية، ثم التواصل معكم بشأن الخطوة التالية وعرض السعر.',
    'devis.doneMsgLocal': 'شكراً لاختياركم <strong>THE W – Architecture & Design</strong>.<br>تعذّر إرسال الطلب تلقائياً في الوقت الحالي، لذا يرجى الضغط على <strong>إرسال الطلب عبر WhatsApp</strong> أو البريد الإلكتروني حتى يصلنا مباشرة.',
    'devis.doneOptNote': 'إجراء اختياري: يمكنك الاحتفاظ بنسخة من ملخص طلبك أو فتح محادثة مباشرة معنا.',
    'devis.waShare': 'مشاركة نسخة عبر WhatsApp',
    'devis.waSend': 'إرسال الطلب عبر WhatsApp',
    'devis.mailShare': 'إرسال نسخة عبر البريد',
    'devis.mailSend': 'إرسال الطلب عبر البريد',
    'devis.copySum': 'نسخ ملخص الطلب',
    'devis.copiedSum': 'تم نسخ ملخص الطلب',
    'devis.newReq': 'تقديم طلب جديد',
    'devis.backHome': 'العودة للرئيسية',
    'devis.toastOk': 'تم استلام طلبك بنجاح',
    'devis.toastLocal': 'جهّزنا ملخص الطلب — يرجى إرساله عبر WhatsApp لتأكيد الاستلام',
    'devis.filesNone': 'لا توجد',
    'devis.filesSkip': 'لم تُرفع الملفات — يمكنك إرسالها عبر WhatsApp أو البريد الإلكتروني',
    'devis.filesCount': '{n} ملف مرفوع',
    'devis.s1.t': 'معلومات العميل',
    'devis.s2.t': 'تعريف المشروع',
    'devis.s3.t': 'طبيعة الطلب',
    'devis.s4.t': 'الوثائق المتوفرة',
    'devis.s5.t': 'الآجال',
    'devis.s6.t': 'التواصل',
    'devis.s1.short': 'العميل',
    'devis.s2.short': 'المشروع',
    'devis.s3.short': 'الطلب',
    'devis.s4.short': 'الوثائق',
    'devis.s5.short': 'الآجال',
    'devis.s6.short': 'التواصل',
    'devis.q1': 'ما الاسم الكامل؟',
    'devis.q1.ph': 'مثال: أحمد بن علي',
    'devis.q1.err': 'يرجى إدخال الاسم الكامل.',
    'devis.q2': 'ما رقم الهاتف أو WhatsApp؟',
    'devis.q2.ph': '+213 ...',
    'devis.q2.err': 'يرجى إدخال رقم هاتف أو WhatsApp صالح.',
    'devis.q3': 'ما البريد الإلكتروني؟',
    'devis.q3.ph': 'name@email.com',
    'devis.q3.err': 'صيغة البريد الإلكتروني غير صحيحة.',
    'devis.q4': 'ما صفتكم بالنسبة للمشروع؟',
    'devis.q4.otherPh': 'يرجى توضيح صفتكم بالنسبة للمشروع...',
    'devis.q4.err': 'يرجى اختيار صفتكم بالنسبة للمشروع.',
    'devis.q5': 'ما نوع المشروع؟',
    'devis.q5.otherPh': 'يرجى تحديد نوع المشروع...',
    'devis.q5.err': 'يرجى اختيار نوع المشروع.',
    'devis.q6': 'أين يقع المشروع؟ (الدولة، الولاية، البلدية)',
    'devis.q6.country': 'الدولة (مثال: الجزائر)',
    'devis.q6.wilaya': 'الولاية / المدينة',
    'devis.q6.commune': 'البلدية (اختياري)',
    'devis.q6.err': 'يرجى تحديد الدولة والولاية على الأقل.',
    'devis.q7': 'ما الوضعية الحالية للمشروع؟',
    'devis.q7.err': 'يرجى تحديد الوضعية الحالية للمشروع.',
    'devis.q8': 'ما الخدمة التي تحتاجون إليها؟',
    'devis.q8.err': 'يرجى اختيار خدمة واحدة على الأقل (أو "لا أعرف، أحتاج إلى توجيه").',
    'devis.q9': 'هل تحتاجون إلى خدمة واحدة أم عدة خدمات؟',
    'devis.q9.err': 'يرجى تحديد نطاق الخدمات المطلوبة.',
    'devis.q10': 'اشرحوا لنا باختصار طلبكم: ماذا تريدون إنجازه أو ما المشكلة التي ترغبون في حلها؟',
    'devis.q10.ph': 'اكتبوا نبذة مختصرة عن المساحة، الفكرة، الأسلوب المفضل، أو المشكلة المراد حلها...',
    'devis.q10.err': 'يرجى كتابة شرح مختصر عن طلبكم (10 أحرف على الأقل).',
    'devis.q11': 'هل تتوفر لديكم مخططات أو صور أو وثائق متعلقة بالمشروع؟',
    'devis.q11.err': 'يرجى اختيار إحدى الإجابات.',
    'devis.q12': 'يمكنكم إرفاق الملفات أو الصور المتوفرة لديكم، أو إرسالها لاحقاً',
    'devis.q13': 'متى ترغبون في بدء الخدمة؟',
    'devis.q13.err': 'يرجى اختيار التوقيت المناسب لبدء الخدمة.',
    'devis.q14': 'هل لديكم أجل محدد لإنهاء الخدمة؟',
    'devis.q14.ph': 'مثال: قبل نهاية شهر جوان 2027 أو خلال 3 أسابيع...',
    'devis.q14.err': 'يرجى تحديد ما إذا كان لديكم أجل محدد.',
    'devis.q15': 'ما وسيلة التواصل المفضلة لديكم؟',
    'devis.q15.err': 'يرجى اختيار وسيلة التواصل المفضلة.',
    'devis.q16': 'كيف تعرفتم على THE W – Architecture & Design؟',
    'devis.q16.otherPh': 'اذكر كيف تعرفتم علينا...',
    'devis.q16.err': 'يرجى اختيار كيفية التعرف علينا.',
    'sum.name': 'الاسم الكامل',
    'sum.phone': 'الهاتف / WhatsApp',
    'sum.email': 'البريد الإلكتروني',
    'sum.role': 'الصفة',
    'sum.type': 'نوع المشروع',
    'sum.loc': 'موقع المشروع',
    'sum.status': 'الوضعية الحالية',
    'sum.services': 'الخدمات المطلوبة',
    'sum.scope': 'نطاق الخدمات',
    'sum.desc': 'شرح الطلب',
    'sum.docs': 'الوثائق / الملفات',
    'sum.start': 'موعد البدء',
    'sum.deadline': 'أجل الإنهاء',
    'sum.comm': 'وسيلة التواصل المفضلة',
    'sum.source': 'مصدر المعرفة بنا',
    'contact.h1': 'تواصل معنا',
    'contact.p': 'نحن هنا للاستماع إليك والإجابة عن استفساراتك.',
    'contact.formH3': 'أرسل لنا رسالة سريعة',
    'contact.formSub': 'لمشروع مفصل، <a href="#devis" style="text-decoration:underline;font-weight:600" onclick="goPage(\'devis\');return false">استخدم استمارة الطلب الكاملة</a>.',
    'contact.name': 'الاسم الكامل *',
    'contact.namePh': 'اسمك الكامل',
    'contact.email': 'البريد الإلكتروني',
    'contact.emailPh': 'name@email.com',
    'contact.phone': 'الهاتف / WhatsApp',
    'contact.subj': 'الموضوع',
    'contact.subjPh': 'عنوان رسالتك',
    'contact.msg': 'الرسالة *',
    'contact.msgPh': 'اشرح مشروعك باختصار...',
    'contact.sendWa': 'إرسال عبر WhatsApp',
    'contact.toastWa': 'تم فتح محادثة WhatsApp برسالتك',
    'contact.cardH3': 'لنتواصل مباشرة',
    'contact.cardSub': 'يسعدنا الرد على جميع استفساراتكم',
    'contact.phoneLbl': 'الهاتف',
    'contact.locLbl': 'الموقع',
    'contact.remote': 'العمل عن بُعد',
    'contact.btnForm': 'ملء استمارة طلب الخدمة',
    'contact.btnWa': 'فتح WhatsApp',
    'footer.nav': 'روابط الموقع',
    'footer.contact': 'التواصل',
    'footer.devis': 'طلب عرض سعر',
    'footer.top': 'العودة للأعلى ↑',
    'wa.default': 'مرحباً THE W Architecture & Design، أرغب في الحصول على مزيد من المعلومات حول خدماتكم.'
  },
  en: {
    'meta.title': 'THE W Architecture & Design',
    'meta.desc': 'THE W Architecture & Design — Architecture, Interior Design, Exterior Design, Landscape & 3D Visualization. Request a quote online.',
    'nav.home': 'Home',
    'nav.about': 'About',
    'nav.services': 'Services',
    'nav.portfolio': 'Portfolio',
    'nav.contact': 'Contact',
    'nav.devis': 'Request a Quote',
    'hero.scroll': '↓ Discover',
    'stats.1': 'Dedicated Services',
    'stats.2': 'Structured Steps',
    'stats.3': 'Photorealistic 3D',
    'stats.4': 'Remote Collaboration',
    'srv.label': 'Expertise',
    'srv.title': 'Our Services',
    'srv.seeAll': 'View all services',
    'srv.requestBtn': 'Request this service',
    'brief.title': 'Start your project with our request form',
    'brief.desc': 'Answer a few short questions to introduce your project and initial needs so we can guide you toward the right service and prepare an accurate quote.',
    'brief.b1': '6 simple steps',
    'brief.b2': 'Auto-saved draft',
    'brief.b3': 'Direct file upload',
    'brief.btn1': 'Fill the form',
    'brief.btn2': 'WhatsApp Chat',
    'why.label': 'Why us',
    'why.title': 'Why choose THE W?',
    'proc.label': 'Our method',
    'proc.title': 'How we work',
    'test.label': 'Testimonials',
    'test.title': 'What our clients say',
    'faq.label': 'FAQ',
    'faq.title': 'Frequently Asked Questions',
    'cta.home.h2': 'Ready to bring your project to life?',
    'cta.home.p': 'Fill out our quick questionnaire to receive a tailored proposal.',
    'cta.home.b1': 'Request a Quote',
    'cta.srv.h2': 'Need a custom quote?',
    'cta.srv.p': 'Every project is unique. Share your needs through our structured form.',
    'cta.srv.b1': 'Fill the form',
    'about.h1': 'About Us',
    'about.p': 'Discover THE W Architecture & Design.',
    'about.mission': 'Our Mission',
    'about.vision': 'Our Vision',
    'about.valLabel': 'Our DNA',
    'about.valTitle': 'Our Values',
    'about.brandLabel': 'Brand Guidelines',
    'about.brandTitle': 'Our Visual Identity',
    'about.palette': 'Color Palette (click to copy)',
    'about.copiedColor': 'Color copied: ',
    'about.typo': 'Typography',
    'about.typoCinzel': 'Cinzel — Headings & Elegance',
    'about.typoMont': 'Montserrat — French & English Copy',
    'about.typoTaj': 'Tajawal — Arabic Content',
    'about.typoTajSample': 'هندسة معمارية وتصميم داخلي راقٍ',
    'services.h1': 'Our Services',
    'services.p': 'A complete range of architectural and design services for your projects.',
    'packs.label': 'Complete Packages',
    'packs.title': 'Our Packs',
    'packs.btn': 'Choose this pack',
    'pf.h1': 'Portfolio',
    'pf.p': 'Explore our architectural and design works.',
    'pf.label': 'Selected Works',
    'pf.homeTitle': 'Our Portfolio',
    'pf.baHint': 'Drag the slider to compare before and after ↔',
    'pf.baBadge': 'Before / After',
    'pf.baDefaultBefore': 'Before',
    'pf.baDefaultAfter': 'After',
    'pf.viewDetails': 'View details',
    'pf.similar': 'Similar project',
    'pf.viewAll': 'View full portfolio',
    'pf.viewProject': 'View project →',
    'pf.all': 'All',
    'pf.noMatch': 'No projects match this filter.',
    'pf.showAll': 'Show all',
    'pf.soonH2': 'Our projects are coming soon',
    'pf.soonP': 'We are currently curating a selection of our finest works. Check back soon or submit your project via our form.',
    'pf.soonBtn': 'Submit my project',
    'pf.tabBA': 'Before / After Comparison',
    'pf.tabGallery': 'Gallery',
    'pf.modalHint': 'Drag the handle left or right to compare ↔',
    'pf.specLoc': 'Location',
    'pf.specArea': 'Area',
    'pf.specYear': 'Year',
    'pf.specCat': 'Category',
    'pf.specSvc': 'Service',
    'pf.reqSimilar': 'Request a similar project',
    'pf.waConsult': 'WhatsApp Consultation',
    'pf.prev': '← Previous project',
    'pf.next': 'Next project →',
    'pf.waMsg': 'Hello THE W Architecture & Design, I would like a project similar to: ',
    'devis.h1': 'Service Request',
    'devis.p': 'General service request form',
    'devis.arSub': 'THE W – Architecture & Design',
    'devis.title': 'Service Request Form',
    'devis.subTitle': 'Tell us about your project in 6 quick steps',
    'devis.draft': 'Draft auto-saved',
    'devis.intro': 'Welcome to <strong>THE W – Architecture & Design</strong>.<br>This form helps us understand your project and initial needs so we can recommend the right service and prepare a tailored proposal. Please answer the following questions briefly.',
    'devis.stepOf': 'Step {cur} of 6',
    'devis.prev': '← Previous',
    'devis.next': 'Next →',
    'devis.clear': 'Clear answers',
    'devis.submit': 'Confirm & Submit ✓',
    'devis.submitting': 'Submitting...',
    'devis.opt': '(optional)',
    'devis.multi': '(multiple choices allowed)',
    'devis.confirmReset': 'Clear all answers and start over?',
    'devis.cleared': 'Form cleared',
    'devis.preselected': 'Service preselected in Step 3 — complete your details',
    'devis.fixErrors': 'Please complete the required fields to continue',
    'devis.uploadTitle': 'Uploading file {i} of {n}',
    'devis.saving': 'Saving your request...',
    'devis.errHead': 'Could not complete submission',
    'devis.retry': 'Try again',
    'devis.sendNoFiles': 'Submit without files (send via WhatsApp later)',
    'devis.dropTitle': 'Click to select files or drag & drop them here',
    'devis.dropSub': 'PDF, JPG, PNG, WEBP, DWG, DXF, ZIP, RAR, DOC — up to {max} files ({size} each)',
    'devis.fileNoteUp': 'Files will upload automatically when you click <strong>Confirm & Submit</strong> on the final step (please do not refresh until done).',
    'devis.fileNoteMan': 'Selected file names will be included in your summary so you can attach them via WhatsApp or e-mail.',
    'devis.pendingFilesUp': '<strong>{n}</strong> file(s) will be uploaded automatically with your request.',
    'devis.pendingFilesMan': '<strong>{n}</strong> file(s) recorded in your request for later sharing.',
    'devis.rejectedFiles': '{n} file(s) skipped (unsupported format or larger than 15 MB)',
    'devis.maxFiles': 'Maximum {max} files',
    'devis.doneCode': 'Reference:',
    'devis.doneH3Ok': 'Your request has been received',
    'devis.doneH3Local': 'Your request is ready — send it now to confirm',
    'devis.doneMsgOk': 'Thank you for choosing <strong>THE W – Architecture & Design</strong>.<br>Your request has been recorded under reference <strong dir="ltr">{code}</strong>. Our team will review your details and contact you regarding the next step and quote.',
    'devis.doneMsgLocal': 'Thank you for choosing <strong>THE W – Architecture & Design</strong>.<br>Automatic submission is temporarily unavailable. Please click <strong>Send via WhatsApp</strong> or e-mail to deliver your request directly.',
    'devis.doneOptNote': 'Optional: keep a copy of your summary or start a direct chat with us.',
    'devis.waShare': 'Share a copy via WhatsApp',
    'devis.waSend': 'Send via WhatsApp',
    'devis.mailShare': 'Email a copy',
    'devis.mailSend': 'Send via e-mail',
    'devis.copySum': 'Copy summary',
    'devis.copiedSum': 'Summary copied',
    'devis.newReq': 'Submit another request',
    'devis.backHome': 'Back to Home',
    'devis.toastOk': 'Request received successfully',
    'devis.toastLocal': 'Summary ready — send via WhatsApp to confirm',
    'devis.filesNone': 'None',
    'devis.filesSkip': 'Not uploaded — you can share them via WhatsApp or e-mail',
    'devis.filesCount': '{n} file(s) uploaded',
    'devis.s1.t': 'Client Information',
    'devis.s2.t': 'Project Details',
    'devis.s3.t': 'Service Request',
    'devis.s4.t': 'Available Documents',
    'devis.s5.t': 'Timeline',
    'devis.s6.t': 'Communication',
    'devis.s1.short': 'Client',
    'devis.s2.short': 'Project',
    'devis.s3.short': 'Request',
    'devis.s4.short': 'Docs',
    'devis.s5.short': 'Timeline',
    'devis.s6.short': 'Contact',
    'devis.q1': 'What is your full name?',
    'devis.q1.ph': 'e.g. Ahmed Benali',
    'devis.q1.err': 'Please enter your full name.',
    'devis.q2': 'What is your phone or WhatsApp number?',
    'devis.q2.ph': '+213 ...',
    'devis.q2.err': 'Please enter a valid phone number.',
    'devis.q3': 'What is your email address?',
    'devis.q3.ph': 'name@email.com',
    'devis.q3.err': 'Invalid email format.',
    'devis.q4': 'What is your role in this project?',
    'devis.q4.otherPh': 'Please specify your role...',
    'devis.q4.err': 'Please select your role.',
    'devis.q5': 'What type of project is it?',
    'devis.q5.otherPh': 'Please specify the project type...',
    'devis.q5.err': 'Please select a project type.',
    'devis.q6': 'Where is the project located? (Country, State/Wilaya, City)',
    'devis.q6.country': 'Country (e.g. Algeria)',
    'devis.q6.wilaya': 'State / Wilaya',
    'devis.q6.commune': 'City / District (optional)',
    'devis.q6.err': 'Please enter at least the country and wilaya.',
    'devis.q7': 'What is the current status of the project?',
    'devis.q7.err': 'Please select the current project status.',
    'devis.q8': 'Which service(s) do you need?',
    'devis.q8.err': 'Please select at least one service.',
    'devis.q9': 'Do you need a single service or multiple services?',
    'devis.q9.err': 'Please select the scope of services.',
    'devis.q10': 'Briefly describe your request: what would you like to build or solve?',
    'devis.q10.ph': 'Approximate area, concept, preferred style, or main goal...',
    'devis.q10.err': 'Please write a brief description (at least 10 characters).',
    'devis.q11': 'Do you have plans, photos, or documents for this project?',
    'devis.q11.err': 'Please select an answer.',
    'devis.q12': 'You can attach available files or photos here, or share them later',
    'devis.q13': 'When would you like to start?',
    'devis.q13.err': 'Please select your preferred start window.',
    'devis.q14': 'Do you have a specific completion deadline?',
    'devis.q14.ph': 'e.g. before end of June 2027 or within 3 weeks...',
    'devis.q14.err': 'Please indicate whether you have a fixed deadline.',
    'devis.q15': 'What is your preferred contact method?',
    'devis.q15.err': 'Please select a preferred contact method.',
    'devis.q16': 'How did you hear about THE W – Architecture & Design?',
    'devis.q16.otherPh': 'Tell us how you found us...',
    'devis.q16.err': 'Please select an option.',
    'sum.name': 'Full name',
    'sum.phone': 'Phone / WhatsApp',
    'sum.email': 'Email',
    'sum.role': 'Role',
    'sum.type': 'Project type',
    'sum.loc': 'Location',
    'sum.status': 'Current status',
    'sum.services': 'Requested services',
    'sum.scope': 'Scope',
    'sum.desc': 'Description',
    'sum.docs': 'Documents / Files',
    'sum.start': 'Preferred start',
    'sum.deadline': 'Deadline',
    'sum.comm': 'Preferred contact',
    'sum.source': 'Source',
    'contact.h1': 'Contact',
    'contact.p': 'Get in touch. We are here to listen.',
    'contact.formH3': 'Send us a quick message',
    'contact.formSub': 'For a detailed project, <a href="#devis" style="text-decoration:underline;font-weight:600" onclick="goPage(\'devis\');return false">use our full request form</a>.',
    'contact.name': 'Full name *',
    'contact.namePh': 'Your name',
    'contact.email': 'Email',
    'contact.emailPh': 'your@email.com',
    'contact.phone': 'Phone / WhatsApp',
    'contact.subj': 'Subject',
    'contact.subjPh': 'Message subject',
    'contact.msg': 'Message *',
    'contact.msgPh': 'Describe your project...',
    'contact.sendWa': 'Send via WhatsApp',
    'contact.toastWa': 'WhatsApp opened with your message',
    'contact.cardH3': "Let's connect",
    'contact.cardSub': 'We are ready to assist you',
    'contact.phoneLbl': 'Phone',
    'contact.locLbl': 'Location',
    'contact.remote': 'Remote Studio',
    'contact.btnForm': 'Fill out the request form',
    'contact.btnWa': 'Open WhatsApp',
    'footer.nav': 'Navigation',
    'footer.contact': 'Contact',
    'footer.devis': 'Request a Quote',
    'footer.top': 'Back to Top ↑',
    'wa.default': 'Hello THE W Architecture & Design, I would like more information about your services.'
  }
};

/* ---------- CANONICAL DEFAULT CONTENT TRANSLATIONS ---------- */
const TW_DATA_MAP = {
  // Hero & slogan
  'Concevoir • Imaginer • Sublimer': { ar: 'نصمم • نتخيل • نُبدع', en: 'Design • Imagine • Elevate' },
  'Voir nos projets': { ar: 'شاهد مشاريعنا', en: 'View Projects' },
  'Demander un devis': { ar: 'اطلب عرض سعر', en: 'Request a Quote' },
  // About
  "THE W Architecture & Design est un studio d'architecture et de design d'intérieur spécialisé dans la conception d'espaces uniques, fonctionnels et intemporels. Nous transformons chaque vision en réalité, en alliant esthétique raffinée et fonctionnalité optimale pour créer des environnements qui inspirent et transcendent le quotidien.": {
    ar: 'استوديو THE W Architecture & Design متخصص في الهندسة المعمارية والتصميم الداخلي لابتكار مساحات فريدة، عملية وخالدة. نحوّل كل رؤية إلى واقع يجمع بين الجمال الراقي والوظيفة المثالية لخلق بيئات تُلهم الحياة اليومية.',
    en: 'THE W Architecture & Design is an architecture and interior design studio specializing in unique, functional, and timeless spaces. We turn every vision into reality by blending refined aesthetics with optimal functionality to create inspiring environments.'
  },
  "Concevoir des espaces élégants, fonctionnels et intemporels qui répondent aux besoins, au style de vie et aux aspirations de chaque client.": {
    ar: 'تصميم مساحات أنيقة وعملية وخالدة تلبّي احتياجات وأسلوب حياة وتطلعات كل عميل.',
    en: 'To design elegant, functional, and timeless spaces tailored to each client’s needs, lifestyle, and aspirations.'
  },
  "Devenir un studio reconnu pour son approche minimaliste, son exigence de qualité et sa capacité à transformer chaque idée en un projet unique.": {
    ar: 'أن نكون استوديو رائداً بنهجه البسيط الراقي، ومعايير جودته العالية، وقدرته على تحويل كل فكرة إلى مشروع فريد.',
    en: 'To become a studio recognized for its minimalist approach, commitment to quality, and ability to turn every idea into a unique project.'
  },
  // Services titles, descriptions & items
  'Architecture': { ar: 'الهندسة المعمارية', en: 'Architecture' },
  'Conception architecturale complète pour vos projets résidentiels et commerciaux.': { ar: 'تصميم معماري متكامل لمشاريعك السكنية والتجارية.', en: 'Complete architectural design for residential and commercial projects.' },
  'Consultation architecturale': { ar: 'استشارة معمارية', en: 'Architectural consultation' },
  'Analyse de projet': { ar: 'تحليل المشروع', en: 'Project analysis' },
  'Diagnostic avant travaux': { ar: 'تشخيص قبل الأشغال', en: 'Pre-work assessment' },
  'Optimisation des plans': { ar: 'تحسين المخططات', en: 'Plan optimization' },
  'Redistribution des espaces': { ar: 'إعادة توزيع المساحات', en: 'Space redistribution' },
  'Accompagnement de projet': { ar: 'مرافقة المشروع', en: 'Project supervision' },
  'Design Intérieur': { ar: 'التصميم الداخلي', en: 'Interior Design' },
  "Création d'intérieurs raffinés et fonctionnels qui reflètent votre personnalité.": { ar: 'ابتكار مساحات داخلية راقية وعملية تعكس شخصيتك.', en: 'Crafting refined, functional interiors that reflect your personality.' },
  'Salon & séjour': { ar: 'الصالون وغرفة المعيشة', en: 'Living room & lounge' },
  'Chambres & suites': { ar: 'الغرف والأجنحة', en: 'Bedrooms & suites' },
  'Bureaux & espaces de travail': { ar: 'المكاتب ومساحات العمل', en: 'Offices & workspaces' },
  'Cuisines': { ar: 'المطابخ', en: 'Kitchens' },
  'Salles de bain': { ar: 'الحمامات', en: 'Bathrooms' },
  'Espaces commerciaux': { ar: 'المساحات التجارية', en: 'Commercial spaces' },
  'Design Extérieur': { ar: 'التصميم الخارجي', en: 'Exterior Design' },
  "Conception de façades et aménagements extérieurs d'esthétique contemporaine.": { ar: 'تصميم الواجهات والتهيئات الخارجية بطابع عصري أنيق.', en: 'Contemporary façade design and exterior landscaping.' },
  'Conception de façades 2D & 3D': { ar: 'تصميم واجهات 2D و3D', en: '2D & 3D façade design' },
  'Aménagement extérieur': { ar: 'التهيئة الخارجية', en: 'Outdoor layout' },
  'Revêtements & matériaux': { ar: 'الكساء والمواد', en: 'Cladding & materials' },
  'Éclairage extérieur': { ar: 'الإنارة الخارجية', en: 'Exterior lighting' },
  'Terrasses & pergolas': { ar: 'الشرفات والبرجولات', en: 'Terraces & pergolas' },
  'Espaces de réception': { ar: 'مساحات الاستقبال', en: 'Reception areas' },
  'Conception Jardins & Paysage': { ar: 'تصميم الحدائق والمناظر الطبيعية', en: 'Garden & Landscape Design' },
  'Aménagement paysager créatif transformant vos espaces extérieurs.': { ar: 'تنسيق حدائق إبداعي يحوّل مساحاتك الخارجية إلى ملاذ هادئ.', en: 'Creative landscaping that transforms your outdoor spaces.' },
  'Conception de jardins': { ar: 'تصميم الحدائق', en: 'Garden design' },
  'Aménagement paysager': { ar: 'تنسيق المناظر الطبيعية', en: 'Landscaping' },
  "Systèmes d'irrigation": { ar: 'أنظمة السقي', en: 'Irrigation systems' },
  'Éclairage paysager': { ar: 'إنارة الحدائق', en: 'Landscape lighting' },
  'Mobilier extérieur': { ar: 'الأثاث الخارجي', en: 'Outdoor furniture' },
  'Espaces verts': { ar: 'المساحات الخضراء', en: 'Green spaces' },
  'Plans Techniques': { ar: 'المخططات التقنية', en: 'Technical Drawings' },
  'Plans techniques détaillés pour une exécution parfaite de votre projet.': { ar: 'مخططات تقنية دقيقة لتنفيذ مشروعك بأعلى احترافية.', en: 'Detailed technical drawings for flawless project execution.' },
  'Plans 2D & coupes': { ar: 'مخططات 2D ومقاطع', en: '2D plans & sections' },
  "Plans d'aménagement & mobilier": { ar: 'مخططات التهيئة والأثاث', en: 'Layout & furniture plans' },
  'Plans cuisine & électricité': { ar: 'مخططات المطبخ والكهرباء', en: 'Kitchen & electrical plans' },
  'Plans éclairage & faux plafond': { ar: 'مخططات الإنارة والأسقف المعلقة', en: 'Lighting & ceiling plans' },
  'Plans plomberie': { ar: 'مخططات السباكة', en: 'Plumbing plans' },
  'Plans de façade': { ar: 'مخططات الواجهة', en: 'Façade elevations' },
  'Rendus 3D Photoréalistes': { ar: 'الرندر والتصور ثلاثي الأبعاد', en: 'Photorealistic 3D Renders' },
  'Visualisations 3D haute qualité donnant vie à vos projets.': { ar: 'تصورات ثلاثية الأبعاد عالية الدقة تبث الحياة في مشروعك.', en: 'High-quality 3D visualizations that bring your project to life.' },
  'Modélisation 3D': { ar: 'النمذجة ثلاثية الأبعاد', en: '3D modeling' },
  'Perspectives intérieures & extérieures': { ar: 'مناظير داخلية وخارجية', en: 'Interior & exterior views' },
  'Rendus photoréalistes': { ar: 'رندرات واقعية', en: 'Photorealistic renders' },
  'Façades 3D': { ar: 'واجهات 3D', en: '3D façades' },
  'Animations 3D & visites virtuelles': { ar: 'فيديو 3D وجولات افتراضية', en: '3D animations & virtual tours' },
  'Cuisine & salle de bain 3D': { ar: 'مطابخ وحمامات 3D', en: '3D kitchen & bathroom' },
  // Why Us
  'Design sur mesure': { ar: 'تصميم حسب الطلب', en: 'Bespoke Design' },
  'Chaque projet est unique et personnalisé selon vos besoins': { ar: 'كل مشروع فريد ومصمّم بدقة حسب احتياجاتك', en: 'Every project is unique and tailored to your needs' },
  'Plans techniques détaillés': { ar: 'مخططات تقنية دقيقة', en: 'Detailed Technical Plans' },
  'Des plans précis pour une exécution parfaite': { ar: 'مخططات مفصّلة لضمان تنفيذ مثالي على أرض الواقع', en: 'Accurate drawings for seamless execution' },
  'Accompagnement personnalisé': { ar: 'مرافقة شخصية', en: 'Dedicated Guidance' },
  'Un suivi dédié de A à Z tout au long du projet': { ar: 'متابعة مستمرة من الفكرة حتى التسليم النهائي', en: 'End-to-end support from concept to completion' },
  'Respect des délais': { ar: 'الالتزام بالمواعيد', en: 'On-Time Delivery' },
  'Engagement sur les délais convenus': { ar: 'احترام تام للآجال المتفق عليها مع كل عميل', en: 'Committed to every agreed schedule' },
  'Qualité professionnelle': { ar: 'جودة احترافية', en: 'Professional Quality' },
  'Un souci du détail et une finition irréprochable': { ar: 'عناية فائقة بالتفاصيل وإتقان في الإخراج', en: 'Obsessive attention to detail and finish' },
  'Expertise Architecture & 3D': { ar: 'خبرة معمارية و3D', en: 'Architecture & 3D Mastery' },
  "Maîtrise complète de l'architecture et de la 3D": { ar: 'إتقان شامل للهندسة المعمارية والتصور ثلاثي الأبعاد', en: 'Full command of architectural design and 3D visuals' },
  // Process
  'Consultation': { ar: 'الاستشارة', en: 'Consultation' },
  'Premier échange pour comprendre vos besoins': { ar: 'أول تواصل لفهم رؤيتك واحتياجاتك', en: 'Initial chat to understand your vision' },
  'Analyse': { ar: 'التحليل', en: 'Analysis' },
  'Étude approfondie du projet et du site': { ar: 'دراسة دقيقة للمشروع والمساحة والموقع', en: 'In-depth review of project & site' },
  'Concept': { ar: 'الفكرة الأولية', en: 'Concept' },
  'Élaboration du concept créatif': { ar: 'بلورة الفكرة الإبداعية والتوجه التصميمي', en: 'Developing the creative direction' },
  'Réalisation des plans détaillés': { ar: 'إعداد المخططات التقنية والتنفيذية', en: 'Drafting detailed technical drawings' },
  'Visualisation photoréaliste': { ar: 'إنتاج مجسمات ورندرات واقعية 3D', en: 'Photorealistic 3D visualization' },
  'Validation': { ar: 'المراجعة والاعتماد', en: 'Approval' },
  'Révision et approbation finale': { ar: 'تعديل الملاحظات والمصادقة النهائية', en: 'Final review and client sign-off' },
  'Réalisation': { ar: 'التنفيذ', en: 'Delivery' },
  'Suivi et accompagnement': { ar: 'المرافقة والمتابعة أثناء التنفيذ', en: 'Guidance and ongoing support' },
  // Testimonials
  'Propriétaire': { ar: 'مالكة عقار', en: 'Homeowner' },
  'Entrepreneur': { ar: 'مقاول / مستثمر', en: 'Entrepreneur' },
  'Architecte partenaire': { ar: 'مهندسة معمارية شريكة', en: 'Partner Architect' },
  'THE W a transformé notre maison en un espace de rêve. Leur attention aux détails et créativité sont remarquables !': {
    ar: 'حوّل استوديو THE W منزلنا إلى مساحة أحلام. اهتمامهم بالتفاصيل وإبداعهم يستحقان كل التقدير!',
    en: 'THE W transformed our house into a dream space. Their attention to detail and creativity are remarkable!'
  },
  'Un studio professionnel qui a su comprendre nos besoins et livrer un projet exceptionnel.': {
    ar: 'استوديو محترف استوعب احتياجاتنا بدقة وسلّمنا مشروعاً استثنائياً في الوقت المحدد.',
    en: 'A professional studio that truly understood our needs and delivered an outstanding project.'
  },
  "Collaborer avec THE W est un plaisir. Leur approche minimaliste et leur exigence de qualité font d'eux un partenaire de confiance.": {
    ar: 'التعاون مع THE W متعة حقيقية. نهجهم البسيط الراقي ومعايير الجودة العالية تجعلهم شريكاً موثوقاً.',
    en: 'Collaborating with THE W is a pleasure. Their minimalist approach and high standards make them a trusted partner.'
  },
  // FAQ
  'Combien coûte un projet ?': { ar: 'كم تكلفة المشروع؟', en: 'How much does a project cost?' },
  'Le coût dépend de la taille et de la complexité. Remplissez notre formulaire de demande pour recevoir une estimation personnalisée.': {
    ar: 'تعتمد التكلفة على مساحة المشروع وتعقيده. املأ استمارة الطلب للحصول على تقدير وعرض سعر مخصص.',
    en: 'Cost depends on project size and complexity. Fill out our request form to receive a tailored estimate.'
  },
  'Quel est le délai pour un projet ?': { ar: 'ما المدة اللازمة لإنجاز المشروع؟', en: 'What is the typical timeline?' },
  "Un projet de design intérieur prend généralement 2 à 4 semaines, un projet architectural complet 4 à 8 semaines selon l'envergure.": {
    ar: 'يستغرق مشروع التصميم الداخلي عادةً من 2 إلى 4 أسابيع، والمشروع المعماري الكامل من 4 إلى 8 أسابيع حسب حجمه.',
    en: 'An interior design project typically takes 2 to 4 weeks, while a full architectural project takes 4 to 8 weeks depending on scope.'
  },
  'Travaillez-vous à distance ?': { ar: 'هل تعملون عن بُعد؟', en: 'Do you work remotely?' },
  'Oui, nous travaillons entièrement en ligne et accompagnons nos clients partout dans le monde.': {
    ar: 'نعم، نعمل بالكامل عبر الإنترنت ونرافق عملاءنا داخل الجزائر وفي جميع أنحاء العالم.',
    en: 'Yes, we work fully online and support clients worldwide.'
  },
  'Comment se déroule un projet ?': { ar: 'كيف تسير مراحل المشروع؟', en: 'How does the process work?' },
  'Consultation → Analyse → Concept → Plans techniques → Modélisation 3D → Validation → Réalisation.': {
    ar: 'الاستشارة ← التحليل ← الفكرة الأولية ← المخططات التقنية ← النمذجة 3D ← الاعتماد ← التنفيذ.',
    en: 'Consultation → Analysis → Concept → Technical Plans → 3D Modeling → Approval → Delivery.'
  },
  // Values
  'Passion': { ar: 'الشغف', en: 'Passion' },
  'Concevoir avec passion': { ar: 'التصميم بشغف وإتقان', en: 'Designing with passion' },
  'Créativité': { ar: 'الإبداع', en: 'Creativity' },
  'Des idées innovantes': { ar: 'أفكار مبتكرة ومتجددة', en: 'Innovative ideas' },
  'Authenticité': { ar: 'الأصالة', en: 'Authenticity' },
  'Reflet de votre identité': { ar: 'تعكس شخصيتك وهويتك', en: 'Reflecting your identity' },
  'Excellence': { ar: 'التميّز', en: 'Excellence' },
  'Qualité irréprochable': { ar: 'جودة عالية بلا تنازل', en: 'Uncompromising quality' },
  'Confiance': { ar: 'الثقة', en: 'Trust' },
  'Écoute et transparence': { ar: 'إنصات وشفافية كاملة', en: 'Listening & transparency' },
  // Logos & Colors
  'LOGO PRINCIPAL': { ar: 'الشعار الرئيسي', en: 'PRIMARY LOGO' },
  'LOGO SECONDAIRE': { ar: 'الشعار الثانوي', en: 'SECONDARY LOGO' },
  'ICÔNE': { ar: 'الأيقونات', en: 'ICON' },
  'MONOGRAMME': { ar: 'المونوغرام', en: 'MONOGRAM' },
  'Charbon': { ar: 'أسود فحمي', en: 'Charcoal' },
  'Taupe': { ar: 'رمادي رملي', en: 'Taupe' },
  'Beige Doux': { ar: 'بيج ناعم', en: 'Soft Beige' },
  'Gris Clair': { ar: 'رمادي فاتح', en: 'Light Grey' },
  'Blanc Chaud': { ar: 'أبيض دافئ', en: 'Warm White' },
  // Packs
  'Pack Cuisine': { ar: 'باقة المطبخ', en: 'Kitchen Pack' },
  'Design cuisine': { ar: 'تصميم المطبخ', en: 'Kitchen design' },
  'Plan cuisine': { ar: 'مخطط المطبخ', en: 'Kitchen plan' },
  'Visualisations réalistes': { ar: 'تصورات واقعية', en: 'Realistic visuals' },
  'Pack Aménagement Intérieur': { ar: 'باقة التهيئة الداخلية', en: 'Interior Design Pack' },
  'Analyse & optimisation': { ar: 'تحليل وتحسين', en: 'Analysis & optimization' },
  "Plan d'aménagement & mobilier": { ar: 'مخطط التهيئة والأثاث', en: 'Layout & furniture plan' },
  "Plan d'éclairage & faux plafond": { ar: 'مخطط الإنارة والسقف المعلق', en: 'Lighting & ceiling plan' },
  'Pack Façade': { ar: 'باقة الواجهة', en: 'Façade Pack' },
  'Étude & design façade': { ar: 'دراسة وتصميم الواجهة', en: 'Façade study & design' },
  'Façade 3D': { ar: 'واجهة 3D', en: '3D Façade' },
  'Pack Jardin & Extérieur': { ar: 'باقة الحديقة والخارجي', en: 'Garden & Outdoor Pack' },
  'Conception paysagère': { ar: 'تصميم المناظر الطبيعية', en: 'Landscape design' },
  'Terrasse & jardin': { ar: 'الشرفة والحديقة', en: 'Terrace & garden' },
  'Pack Rénovation': { ar: 'باقة الترميم والتجديد', en: 'Renovation Pack' },
  'Analyse & diagnostic': { ar: 'تحليل وتشخيص', en: 'Analysis & assessment' },
  'Nouveau concept': { ar: 'مفهوم وتصميم جديد', en: 'New design concept' },
  'Pack Projet Complet': { ar: 'باقة المشروع الكامل', en: 'Full Project Pack' },
  'Consultation & analyse': { ar: 'استشارة وتحليل', en: 'Consultation & analysis' },
  'Plans techniques complets': { ar: 'مخططات تقنية كاملة', en: 'Complete technical plans' },
  'Design intérieur & extérieur': { ar: 'تصميم داخلي وخارجي', en: 'Interior & exterior design' },
  'Façade & aménagement': { ar: 'واجهة وتهيئة خارجية', en: 'Façade & layout' },
  'Accompagnement du projet': { ar: 'مرافقة المشروع', en: 'Project supervision' },
  // Contact
  'Nous travaillons à distance et accompagnons nos clients partout dans le monde selon leurs besoins.': {
    ar: 'نعمل عن بُعد ونرافق عملاءنا في كل أنحاء العالم حسب احتياجات مشاريعهم.',
    en: 'We work remotely and support clients worldwide according to their project needs.'
  }
};

/* ---------- DEVIS CANONICAL OPTION LABELS (values stay unchanged!) ---------- */
const TW_OPT_MAP = {
  // Roles
  'مالك العقار': { fr: 'Propriétaire', en: 'Property owner' },
  'مستثمر': { fr: 'Investisseur', en: 'Investor' },
  'مقاول': { fr: 'Entrepreneur / Constructeur', en: 'Contractor' },
  'مهندس معماري': { fr: 'Architecte', en: 'Architect' },
  'مكتب دراسات': { fr: "Bureau d'études", en: 'Engineering firm' },
  'شركة': { fr: 'Entreprise / Société', en: 'Company' },
  'ممثل عن المالك': { fr: 'Représentant du propriétaire', en: "Owner's representative" },
  'أخرى': { fr: 'Autre', en: 'Other' },
  // Project types
  'Villa / Maison individuelle': { ar: 'فيلا / منزل فردي', en: 'Villa / Private house' },
  'Appartement': { ar: 'شقة سكنية', en: 'Apartment' },
  'Immeuble': { ar: 'عمارة', en: 'Building' },
  'Résidence': { ar: 'إقامة سكنية', en: 'Residential complex' },
  'Local commercial': { ar: 'محل تجاري', en: 'Commercial space' },
  'Bureau': { ar: 'مكتب', en: 'Office' },
  'Restaurant / Café': { ar: 'مطعم / مقهى', en: 'Restaurant / Café' },
  'Projet immobilier': { ar: 'مشروع عقاري', en: 'Real estate project' },
  'Autre': { ar: 'أخرى', en: 'Other' },
  // Statuses
  'أرض فارغة': { fr: 'Terrain vide', en: 'Empty plot' },
  'مشروع في مرحلة الدراسة': { fr: "Projet en phase d'étude", en: 'In study / planning phase' },
  'مبنى موجود': { fr: 'Bâtiment existant', en: 'Existing building' },
  'أشغال قيد الإنجاز': { fr: 'Travaux en cours', en: 'Under construction' },
  'مبنى مكتمل': { fr: 'Bâtiment achevé', en: 'Completed building' },
  'مشروع يحتاج إلى تجديد أو تعديل': { fr: 'Projet à rénover ou modifier', en: 'Needs renovation / remodeling' },
  // Services
  'Étude architecturale': { ar: 'دراسة معمارية', en: 'Architectural study' },
  'Conception architecturale': { ar: 'تصميم معماري', en: 'Architectural design' },
  'Plans 2D': { ar: 'مخططات 2D', en: '2D Plans' },
  "Plans d'exécution": { ar: 'مخططات تنفيذية', en: 'Execution drawings' },
  'Design intérieur': { ar: 'تصميم داخلي', en: 'Interior design' },
  'Design extérieur & Façades': { ar: 'تصميم خارجي وواجهات', en: 'Exterior & façade design' },
  'Landscape': { ar: 'حدائق ومناظر طبيعية', en: 'Landscape design' },
  'Rénovation & Réaménagement': { ar: 'ترميم وإعادة تهيئة', en: 'Renovation & remodeling' },
  'Modélisation 3D & Rendu': { ar: 'نمذجة ورندر 3D', en: '3D modeling & rendering' },
  'Métré & Quantitatif': { ar: 'حساب الكميات والأمتار', en: 'Quantity survey' },
  'Conseil architectural': { ar: 'استشارة معمارية', en: 'Architectural advice' },
  'Collaboration / Sous-traitance': { ar: 'تعاون / مناولة هندسية', en: 'Collaboration / Outsourcing' },
  'Pack complet': { ar: 'باقة كاملة (Pack complet)', en: 'Full package' },
  'لا أعرف، أحتاج إلى توجيه': { fr: "Je ne sais pas, j'ai besoin de conseil", en: "I'm not sure, I need guidance" },
  // Scope
  'خدمة واحدة': { fr: 'Un seul service', en: 'Single service' },
  'عدة خدمات': { fr: 'Plusieurs services', en: 'Multiple services' },
  'أحتاج إلى استشارة لتحديد الخدمات': { fr: "J'ai besoin d'un conseil pour définir", en: 'I need advice to define services' },
  // Yes/No/Some
  'نعم': { fr: 'Oui', en: 'Yes' },
  'لا': { fr: 'Non', en: 'No' },
  'بعضها متوفر': { fr: 'Quelques-uns disponibles', en: 'Some available' },
  // Start when
  'في أقرب وقت': { fr: 'Dès que possible', en: 'As soon as possible' },
  'خلال الأسابيع القادمة': { fr: 'Dans les prochaines semaines', en: 'In the coming weeks' },
  'لاحقاً': { fr: 'Plus tard', en: 'Later' },
  'لم أحدد بعد': { fr: 'Pas encore décidé', en: 'Not decided yet' },
  // Deadline
  'حسب الاتفاق': { fr: 'À convenir', en: 'To be agreed' },
  // Comm prefs
  'Téléphone': { ar: 'الهاتف', en: 'Phone' },
  'E-mail': { ar: 'البريد الإلكتروني', en: 'Email' },
  // Source
  'توصية': { fr: 'Recommandation', en: 'Referral' }
};

function twUI(key, vars = null) {
  const lang = getLang();
  let txt = (TW_UI[lang] && TW_UI[lang][key] !== undefined)
    ? TW_UI[lang][key]
    : (TW_UI.fr[key] !== undefined ? TW_UI.fr[key] : key);
  if (vars && typeof vars === 'object') {
    Object.keys(vars).forEach(k => {
      txt = txt.replace(new RegExp(`\\{${k}\\}`, 'g'), String(vars[k]));
    });
  }
  return txt;
}

function twDataText(val) {
  const s = String(val ?? '');
  const lang = getLang();
  if (lang === 'fr') return s;
  const hit = TW_DATA_MAP[s];
  if (hit && hit[lang]) return hit[lang];
  return s;
}

function twOptLabel(rawVal) {
  const s = String(rawVal ?? '');
  const lang = getLang();
  const hit = TW_OPT_MAP[s];
  if (hit && hit[lang]) return hit[lang];
  return s;
}

function twPfCatLabel(cat) {
  const lang = getLang();
  if (!cat) return '';
  if (lang === 'ar') return cat.ar || cat.label;
  if (lang === 'en') return cat.en || cat.label;
  return cat.label;
}

function renderLangSwitcher() {
  const wrap = document.getElementById('lang-switch');
  if (!wrap) return;
  const cur = getLang();
  const globeSVG = '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 014 10 15.3 15.3 0 01-4 10 15.3 15.3 0 01-4-10 15.3 15.3 0 014-10z"/></svg>';
  const chevSVG = '<svg class="lang-chev" viewBox="0 0 24 24"><polyline points="6 9 12 15 18 9"/></svg>';
  wrap.innerHTML = `
    <button type="button" class="lang-btn" aria-haspopup="true" aria-expanded="false" aria-label="Language" onclick="twToggleLangMenu(event)">
      ${globeSVG}<span>${cur.toUpperCase()}</span>${chevSVG}
    </button>
    <div class="lang-menu" role="menu">
      ${TW_LANGS.map(l => `
        <button type="button" class="lang-opt ${l.code === cur ? 'on' : ''}" data-lang="${l.code}" role="menuitem" onclick="setLang('${l.code}')">
          <span class="ln">${l.name}</span>
          <span style="display:inline-flex;align-items:center;gap:.35rem"><span class="lc">${l.label}</span><span class="lchk">✓</span></span>
        </button>`).join('')}
    </div>`;
}

function twToggleLangMenu(e) {
  if (e) e.stopPropagation();
  const wrap = document.getElementById('lang-switch');
  if (!wrap) return;
  const isOpen = wrap.classList.toggle('open');
  const btn = wrap.querySelector('.lang-btn');
  if (btn) btn.setAttribute('aria-expanded', String(isOpen));
}

document.addEventListener('click', (e) => {
  const wrap = document.getElementById('lang-switch');
  if (wrap && !wrap.contains(e.target)) {
    wrap.classList.remove('open');
    const btn = wrap.querySelector('.lang-btn');
    if (btn) btn.setAttribute('aria-expanded', 'false');
  }
});

function twApplyStaticDOM() {
  const lang = getLang();
  document.documentElement.lang = lang;
  document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  document.body.classList.remove('lang-fr', 'lang-ar', 'lang-en');
  document.body.classList.add(`lang-${lang}`);
  document.title = twUI('meta.title');
  const metaDesc = document.querySelector('meta[name="description"]');
  if (metaDesc) metaDesc.setAttribute('content', twUI('meta.desc'));

  const setTxt = (sel, key) => {
    const el = document.querySelector(sel);
    if (el) el.textContent = twUI(key);
  };
  const setHTML = (sel, key) => {
    const el = document.querySelector(sel);
    if (el) el.innerHTML = twUI(key);
  };
  const setPh = (sel, key) => {
    const el = document.querySelector(sel);
    if (el) el.setAttribute('placeholder', twUI(key));
  };

  // Navbar
  ['home', 'about', 'services', 'portfolio', 'contact', 'devis'].forEach(p => {
    setTxt(`.nav-links a[data-p="${p}"]`, `nav.${p}`);
  });

  // Home static sections
  const stats = document.querySelectorAll('#page-home .stats-grid .stat-item span');
  stats.forEach((sp, i) => { sp.textContent = twUI(`stats.${i + 1}`); });

  setTxt('#home-srv .sec-label', 'srv.label');
  setTxt('#home-srv .sec-title', 'srv.title');
  setTxt('#home-srv button.btn', 'srv.seeAll');

  setTxt('#page-home .brief-banner .ar-copy h3', 'brief.title');
  setTxt('#page-home .brief-banner .ar-copy p', 'brief.desc');
  const badges = document.querySelectorAll('#page-home .brief-badge');
  badges.forEach((b, i) => { b.textContent = twUI(`brief.b${i + 1}`); });
  const bBtns = document.querySelectorAll('#page-home .brief-banner-actions button');
  if (bBtns[0]) bBtns[0].textContent = twUI('brief.btn1');
  if (bBtns[1]) bBtns[1].textContent = twUI('brief.btn2');

  setTxt('#home-why .sec-label', 'why.label');
  setTxt('#home-why .sec-title', 'why.title');
  setTxt('#home-process .sec-label', 'proc.label');
  setTxt('#home-process .sec-title', 'proc.title');
  setTxt('#home-test .sec-label', 'test.label');
  setTxt('#home-test .sec-title', 'test.title');
  setTxt('#home-faq .sec-label', 'faq.label');
  setTxt('#home-faq .sec-title', 'faq.title');

  setTxt('#page-home .cta-sec h2', 'cta.home.h2');
  setTxt('#page-home .cta-sec p', 'cta.home.p');
  setTxt('#page-home .cta-sec .cta-btns button:first-child', 'cta.home.b1');

  // About
  setTxt('#page-about .page-hero h1', 'about.h1');
  setTxt('#page-about .page-hero p', 'about.p');
  setTxt('#page-about section:nth-of-type(2) .sec-label', 'about.valLabel');
  setTxt('#page-about section:nth-of-type(2) .sec-title', 'about.valTitle');
  setTxt('#page-about section:nth-of-type(3) .sec-label', 'about.brandLabel');
  setTxt('#page-about section:nth-of-type(3) .sec-title', 'about.brandTitle');

  // Services
  setTxt('#page-services .page-hero h1', 'services.h1');
  setTxt('#page-services .page-hero p', 'services.p');
  setTxt('#page-services section:nth-of-type(2) .sec-label', 'packs.label');
  setTxt('#page-services section:nth-of-type(2) .sec-title', 'packs.title');
  setTxt('#page-services .cta-sec h2', 'cta.srv.h2');
  setTxt('#page-services .cta-sec p', 'cta.srv.p');
  setTxt('#page-services .cta-sec .cta-btns button:first-child', 'cta.srv.b1');

  // Portfolio
  setTxt('#page-portfolio .page-hero h1', 'pf.h1');
  setTxt('#page-portfolio .page-hero p', 'pf.p');

  // Devis hero
  setTxt('#page-devis .page-hero h1', 'devis.h1');
  setTxt('#page-devis .page-hero p', 'devis.p');
  setTxt('#page-devis .page-hero .ar-sub', 'devis.arSub');

  // Contact page
  setTxt('#page-contact .page-hero h1', 'contact.h1');
  setTxt('#page-contact .page-hero p', 'contact.p');
  setTxt('#page-contact .contact-grid > div:first-child > h3', 'contact.formH3');
  setHTML('#page-contact .contact-grid > div:first-child > p', 'contact.formSub');
  setTxt('label[for="cf-name"]', 'contact.name');
  setPh('#cf-name', 'contact.namePh');
  setTxt('label[for="cf-email"]', 'contact.email');
  setPh('#cf-email', 'contact.emailPh');
  setTxt('label[for="cf-phone"]', 'contact.phone');
  setTxt('label[for="cf-subj"]', 'contact.subj');
  setPh('#cf-subj', 'contact.subjPh');
  setTxt('label[for="cf-msg"]', 'contact.msg');
  setPh('#cf-msg', 'contact.msgPh');
  const cfBtn = document.querySelector('#quick-contact-form button[type="submit"]');
  if (cfBtn) {
    cfBtn.innerHTML = `<span class="wa-ic-slot">${typeof SVG !== 'undefined' ? SVG.wa : ''}</span>${esc(twUI('contact.sendWa'))}`;
  }

  renderLangSwitcher();
}

function setLang(lang) {
  if (lang !== 'fr' && lang !== 'ar' && lang !== 'en') lang = 'fr';
  try { localStorage.setItem('tw_lang', lang); } catch {}
  const wrap = document.getElementById('lang-switch');
  if (wrap) wrap.classList.remove('open');
  twApplyStaticDOM();
  if (typeof renderAll === 'function') renderAll();
  if (typeof renderDevis === 'function') renderDevis();
  if (typeof renderPortfolioViews === 'function') renderPortfolioViews();
  if (typeof pfModalProjectId !== 'undefined' && pfModalProjectId && typeof renderPfModal === 'function') {
    renderPfModal();
  }
}

document.addEventListener('DOMContentLoaded', () => {
  twApplyStaticDOM();
});
