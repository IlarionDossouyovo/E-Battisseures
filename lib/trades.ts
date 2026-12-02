export type TradeTemplate = "chantier" | "atelier" | "luxe" | "technique" | "durable";

export type Trade = {
  slug: string;
  name: string;
  shortName: string;
  kicker: string;
  tagline: string;
  description: string;
  icon: string;
  template: TradeTemplate;
  accent: string;
  accent2: string;
  category: string;
  keywords: string[];
  stats: Array<[string, string]>;
  services: Array<{ title: string; text: string; icon: string }>;
  templates: Array<{ name: string; price: string; text: string; features: string[]; highlight?: boolean }>;
  process: Array<{ title: string; text: string }>;
  faq: Array<{ q: string; a: string }>;
  seoTitle: string;
  seoDescription: string;
};

export const TRADES: Trade[] = [
  {
    slug: "maconnerie",
    name: "Maçonnerie & gros œuvre",
    shortName: "Maçonnerie",
    kicker: "Corps de métier · Structure",
    tagline: "Des fondations justes, des murs qui tiennent.",
    description:
      "Ciment, fer à béton, agrégats et blocs : tout le gros œuvre réuni avec des quantités calculées, des paliers dégressifs et une livraison coordonnée avec votre planning de chantier.",
    icon: "brick",
    template: "chantier",
    accent: "#c08a3e",
    accent2: "#e2c47a",
    category: "gros-oeuvre",
    keywords: ["maçonnerie", "gros œuvre", "ciment", "fer à béton", "parpaing", "fondation"],
    stats: [["5 min", "devis matériaux"], ["3", "dépôts Bénin"], ["24-72 h", "livraison"], ["FCFA", "prix directs"]],
    services: [
      { title: "Fondations & dalles", text: "Ciment, sable, gravier et armatures dimensionnés pour vos semelles, longrines et dallages.", icon: "layers" },
      { title: "Élévation de murs", text: "Parpaings, briques et mortier avec quantités au m² et pertes intégrées.", icon: "brick" },
      { title: "Dalle & plancher", text: "Béton, treillis, étais et planches de coffrage pour une dalle nivelée.", icon: "grid" },
      { title: "Chantier complet", text: "Une liste matériaux unique, livrée par phases pour éviter les ruptures.", icon: "truck" },
    ],
    templates: [
      {
        name: "Chantier Essentiel",
        price: "À partir du devis",
        text: "Pour une dalle, un mur ou une extension : les matériaux justes, sans surplus.",
        features: ["Métré au m² / m³", "Ciment + agrégats + armatures", "Livraison groupée au dépôt le plus proche"],
      },
      {
        name: "Villa Structurée",
        price: "Template premium",
        text: "Le gros œuvre d'une villa individuelle, phase par phase, avec suivi des reliquats.",
        features: ["Planning en 4 phases", "Paliers dégressifs sur volumes", "Contrôle des stocks avant coulage", "Interlocuteur unique"],
        highlight: true,
      },
      {
        name: "Promoteur Série",
        price: "Sur mesure",
        text: "Pour plusieurs unités : volumes consolidés, prix négociés et livraisons programmées.",
        features: ["Consolidation multi-chantiers", "Prix promoteur", "Livraisons échelonnées", "Reporting matériaux"],
      },
    ],
    process: [
      { title: "Métré", text: "Surface, épaisseurs et dosages sont convertis en quantités commandables." },
      { title: "Sélection", text: "Nous vérifions le stock du dépôt et les paliers de prix applicables." },
      { title: "Validation", text: "Devis détaillé, TVA et livraison confirmés avant paiement." },
      { title: "Livraison", text: "Les matériaux arrivent par phase, avec un bon de livraison signé." },
    ],
    faq: [
      { q: "Combien de ciment pour une dalle de 50 m² ?", a: "Cela dépend de l'épaisseur et du dosage. Utilisez l'estimation de chantier : elle convertit surface, épaisseur et dosage en sacs, sable et gravier." },
      { q: "Puis-je commander par phases ?", a: "Oui. Le template Villa Structurée découpe le gros œuvre en fondations, élévation, dalle et finitions, avec des livraisons séparées." },
      { q: "Les prix sont-ils dégressifs ?", a: "Oui, des paliers s'appliquent dès 10 et 50 unités sur de nombreuses références. Le prix affiché sur la fiche produit reste la référence." },
    ],
    seoTitle: "Maçonnerie & gros œuvre au Bénin — matériaux et devis",
    seoDescription: "Ciment, fer à béton, sable, gravier et parpaings pour vos fondations, murs et dalles. Devis matériaux en 5 minutes, livraison chantier au Bénin.",
  },
  {
    slug: "plomberie",
    name: "Plomberie & sanitaire",
    shortName: "Plomberie",
    kicker: "Corps de métier · Réseaux",
    tagline: "L'eau à sa place, du réseau au robinet.",
    description:
      "Tubes, raccords, robinetterie et sanitaires sélectionnés pour tenir dans le temps. Composez un réseau complet ou remplacez une pièce précise, sans courir les dépôts.",
    icon: "drop",
    template: "technique",
    accent: "#3d8faa",
    accent2: "#8fd3e4",
    category: "plomberie-sanitaire",
    keywords: ["plomberie", "tuyau", "robinet", "sanitaire", "WC", "chauffe-eau"],
    stats: [["DN 32-100", "tubes courants"], ["30 mA", "protection"], ["3", "dépôts"], ["24-72 h", "livraison"]],
    services: [
      { title: "Alimentation eau", text: "Tubes PVC pression, raccords et colles pour l'eau froide et chaude.", icon: "drop" },
      { title: "Évacuation", text: "PVC évacuation, coudes, culottes et regards pour un écoulement fiable.", icon: "layers" },
      { title: "Sanitaires", text: "WC complets, lavabos, receveurs et robinetterie coordonnée.", icon: "grid" },
      { title: "Eau chaude", text: "Chauffe-eau électriques et accessoires de raccordement.", icon: "bolt" },
    ],
    templates: [
      {
        name: "Réseau Conforme",
        price: "À partir du devis",
        text: "Le nécessaire pour une salle de bain ou une cuisine, sans oubli de raccord.",
        features: ["Liste tubes + raccords", "Diamètres vérifiés", "Conseils de mise en œuvre"],
      },
      {
        name: "Confort Sanitaire",
        price: "Template premium",
        text: "Une salle de bain complète : réseau, sanitaires et robinetterie assortis.",
        features: ["Pack salle de bain", "Robinetterie coordonnée", "Chauffe-eau dimensionné", "Livraison en une fois"],
        highlight: true,
      },
      {
        name: "Immeuble & Tertiaire",
        price: "Sur mesure",
        text: "Pour plusieurs points d'eau : réseaux verticaux, colonnes et sanitaires en série.",
        features: ["Étude par niveau", "Volumes dégressifs", "Livraisons par lot", "Suivi des reliquats"],
      },
    ],
    process: [
      { title: "Plan des points d'eau", text: "Nous listons chaque puisage, évacuation et appareil." },
      { title: "Dimensionnement", text: "Diamètres et raccords sont alignés sur les normes usuelles." },
      { title: "Devis", text: "Le devis sépare réseau, appareils et accessoires." },
      { title: "Livraison", text: "Tout arrive protégé, prêt à être posé par votre plombier." },
    ],
    faq: [
      { q: "Puis-je acheter seulement les raccords ?", a: "Oui. Le catalogue permet de commander à l'unité, au mètre ou au conditionnement, sans minimum imposé." },
      { q: "Quel diamètre pour une évacuation de WC ?", a: "Le DN 100 est le standard courant pour une évacuation de WC. Vérifiez toujours la pente et la configuration de votre réseau." },
      { q: "Livrez-vous les sanitaires à l'étage ?", a: "La livraison est faite au pied du chantier. Précisez l'étage et l'accès dans la commande pour organiser la manutention." },
    ],
    seoTitle: "Plomberie & sanitaire au Bénin — tubes, robinets, WC",
    seoDescription: "Tubes PVC, raccords, robinetterie, WC et chauffe-eau. Prix FCFA, stock par dépôt et livraison chantier à Cotonou, Calavi et Porto-Novo.",
  },
  {
    slug: "electricite",
    name: "Électricité",
    shortName: "Électricité",
    kicker: "Corps de métier · Énergie",
    tagline: "Un courant propre, un tableau qui protège.",
    description:
      "Câbles, tableaux, disjoncteurs et appareillage pour une installation lisible et protégée. Les bonnes sections, les bons différentiels, sans approximation.",
    icon: "bolt",
    template: "technique",
    accent: "#c29a32",
    accent2: "#f0d98a",
    category: "electricite",
    keywords: ["électricité", "câble", "tableau", "disjoncteur", "prise", "éclairage"],
    stats: [["30 mA", "différentiel"], ["2,5 mm²", "circuit prises"], ["24-72 h", "livraison"], ["FCFA", "prix directs"]],
    services: [
      { title: "Câblage", text: "Câbles H07V-U 1,5 / 2,5 / 6 mm² et gaines pour circuits dédiés.", icon: "bolt" },
      { title: "Protection", text: "Tableaux, disjoncteurs et différentiels 30 mA pour chaque rangée.", icon: "shield" },
      { title: "Appareillage", text: "Prises, interrupteurs et commandes adaptés aux pièces humides.", icon: "grid" },
      { title: "Éclairage technique", text: "Spots, appliques et alimentations pour intérieurs et extérieurs.", icon: "sparkle" },
    ],
    templates: [
      {
        name: "Mise aux Normes",
        price: "À partir du devis",
        text: "Remettre un tableau et les circuits principaux dans un état sûr.",
        features: ["Tableau + différentiel", "Circuits prioritaires", "Repérage des départs"],
      },
      {
        name: "Maison Connectée",
        price: "Template premium",
        text: "Une installation complète, prête pour l'éclairage et les usages connectés.",
        features: ["Tableau 24 modules", "Prises et interrupteurs coordonnés", "Éclairage LED", "Réserve pour extensions"],
        highlight: true,
      },
      {
        name: "Bâtiment Pro",
        price: "Sur mesure",
        text: "Bureaux, ateliers et commerces : circuits triphasés et protection renforcée.",
        features: ["Étude par zone", "Câbles de forte section", "Protection moteur", "Livraison par lot"],
      },
    ],
    process: [
      { title: "Inventaire", text: "Points lumineux, prises, appareils et puissances sont listés." },
      { title: "Sections & protections", text: "Chaque circuit reçoit une section et un disjoncteur adaptés." },
      { title: "Devis", text: "Le matériel est regroupé par tableau et par zone." },
      { title: "Livraison", text: "Câbles, appareillage et tableau arrivent étiquetés." },
    ],
    faq: [
      { q: "Quel câble pour une prise ?", a: "Un circuit de prises standard utilise généralement du 2,5 mm² protégé par un disjoncteur 16 A. Faites valider par un électricien qualifié." },
      { q: "Le différentiel 30 mA est-il obligatoire ?", a: "La protection différentielle 30 mA est un élément central de la sécurité des installations. Vérifiez les exigences locales avec un professionnel." },
      { q: "Puis-je commander le tableau déjà équipé ?", a: "Le catalogue propose tableaux et disjoncteurs séparés. Un électricien doit composer le tableau selon les circuits réels." },
    ],
    seoTitle: "Électricité au Bénin — câbles, tableaux, disjoncteurs",
    seoDescription: "Câbles H07V-U, tableaux, disjoncteurs différentiels et appareillage électrique. Prix FCFA et livraison chantier au Bénin.",
  },
  {
    slug: "menuiserie",
    name: "Menuiserie & aluminium",
    shortName: "Menuiserie",
    kicker: "Corps de métier · Bois & métal",
    tagline: "Des ouvertures qui ferment juste.",
    description:
      "Bois de coffrage, portes intérieures et fenêtres aluminium. Des menuiseries choisies pour leur tenue, avec les quincailleries et fixations qui vont avec.",
    icon: "door",
    template: "atelier",
    accent: "#9a6a3d",
    accent2: "#d8b38b",
    category: "menuiserie",
    keywords: ["menuiserie", "bois", "porte", "fenêtre", "aluminium", "coffrage"],
    stats: [["80 cm", "porte standard"], ["120×120", "fenêtre courante"], ["3", "dépôts"], ["24-72 h", "livraison"]],
    services: [
      { title: "Portes intérieures", text: "Blocs-portes isoplanes, huisseries et quincaillerie de pose.", icon: "door" },
      { title: "Fenêtres aluminium", text: "Châssis vitrés, ouvrants et accessoires pour façades.", icon: "grid" },
      { title: "Bois de coffrage", text: "Planches, chevrons et étais pour dalles et banches.", icon: "layers" },
      { title: "Agencement", text: "Étagères, plans de travail et petites menuiseries sur mesure.", icon: "tool" },
    ],
    templates: [
      {
        name: "Bois Sur Mesure",
        price: "À partir du devis",
        text: "Pour un coffrage, une cloison ou un meuble simple.",
        features: ["Bois séché", "Coupes sur demande", "Quincaillerie assortie"],
      },
      {
        name: "Aluminium Premium",
        price: "Template premium",
        text: "Fenêtres et baies aluminium avec vitrage et accessoires coordonnés.",
        features: ["Châssis sur mesure", "Vitrage adapté", "Quincaillerie premium", "Livraison protégée"],
        highlight: true,
      },
      {
        name: "Agencement Pro",
        price: "Sur mesure",
        text: "Pour un commerce ou un bureau : portes, cloisons et rangements.",
        features: ["Plan d'agencement", "Lots par pièce", "Finitions coordonnées", "Pose planifiée"],
      },
    ],
    process: [
      { title: "Relevé", text: "Dimensions des ouvertures et contraintes de pose sont vérifiées." },
      { title: "Choix matière", text: "Bois, aluminium ou mixte selon l'usage et l'exposition." },
      { title: "Fabrication", text: "Les éléments sont préparés aux dimensions validées." },
      { title: "Livraison", text: "Les menuiseries arrivent protégées, avec la quincaillerie." },
    ],
    faq: [
      { q: "Prenez-vous les dimensions ?", a: "La commande en ligne utilise des dimensions standard. Pour du sur-mesure, indiquez les cotes exactes dans la demande de devis." },
      { q: "Le vitrage est-il inclus ?", a: "Les fenêtres vitrées du catalogue incluent le vitrage. Vérifiez la fiche produit pour le type et l'épaisseur." },
      { q: "Quel bois pour un coffrage ?", a: "Un bois de coffrage doit être stable et résistant à l'humidité. Les planches proposées sont destinées à cet usage." },
    ],
    seoTitle: "Menuiserie & aluminium au Bénin — portes, fenêtres, bois",
    seoDescription: "Portes intérieures, fenêtres aluminium, planches de coffrage et quincaillerie. Prix FCFA et livraison chantier au Bénin.",
  },
  {
    slug: "peinture",
    name: "Peinture & finitions",
    shortName: "Peinture",
    kicker: "Corps de métier · Finition",
    tagline: "La dernière couche fait toute la différence.",
    description:
      "Peintures intérieures et extérieures, enduits de lissage et vernis. Des produits compatibles entre eux pour un rendu net, du support à la dernière couche.",
    icon: "brush",
    template: "atelier",
    accent: "#b35f45",
    accent2: "#e8b39f",
    category: "peinture",
    keywords: ["peinture", "enduit", "vernis", "façade", "intérieur", "finition"],
    stats: [["20 L", "seau courant"], ["2 couches", "rendu standard"], ["24-72 h", "livraison"], ["FCFA", "prix directs"]],
    services: [
      { title: "Intérieur", text: "Acryliques mates et satinées pour murs et plafonds.", icon: "brush" },
      { title: "Extérieur", text: "Glycéro et façades résistantes aux intempéries.", icon: "sun" },
      { title: "Préparation", text: "Enduits de lissage, rebouchage et sous-couches.", icon: "layers" },
      { title: "Bois & vernis", text: "Vernis polyuréthane et lasures pour menuiseries.", icon: "door" },
    ],
    templates: [
      {
        name: "Rafraîchissement",
        price: "À partir du devis",
        text: "Repeindre une pièce avec le bon rendement et les bonnes teintes.",
        features: ["Peinture + enduit", "Rendement calculé", "Protection des sols"],
      },
      {
        name: "Signature Déco",
        price: "Template premium",
        text: "Un intérieur coordonné : murs, plafonds, boiseries et accents.",
        features: ["Palette personnalisée", "Finition mate ou satinée", "Vernis boiseries", "Livraison par pièce"],
        highlight: true,
      },
      {
        name: "Façade Durable",
        price: "Sur mesure",
        text: "Pour une façade exposée : préparation, sous-couche et finition.",
        features: ["Diagnostic du support", "Peinture façade", "Protection UV", "Conseils d'application"],
      },
    ],
    process: [
      { title: "Surface", text: "Nous calculons les m² murs et plafonds, ouvertures déduites." },
      { title: "Support", text: "Enduit et sous-couche sont choisis selon l'état du mur." },
      { title: "Teinte", text: "La finition et le rendu sont validés avant commande." },
      { title: "Livraison", text: "Les seaux arrivent avec les accessoires de pose." },
    ],
    faq: [
      { q: "Combien de peinture pour 50 m² ?", a: "Un seau de 20 L couvre souvent 40 à 60 m² selon le support et le nombre de couches. Utilisez l'estimation pour ajuster." },
      { q: "Peut-on peindre sur un enduit neuf ?", a: "Un enduit neuf doit être sec et propre. Une sous-couche adaptée améliore l'accroche et l'uniformité." },
      { q: "Quelle peinture pour une salle de bain ?", a: "Une finition satinée ou spéciale pièces humides est préférable. Vérifiez la fiche technique du produit." },
    ],
    seoTitle: "Peinture & finitions au Bénin — acrylique, glycéro, vernis",
    seoDescription: "Peintures intérieures et extérieures, enduits de lissage et vernis. Prix FCFA, stock dépôt et livraison chantier au Bénin.",
  },
  {
    slug: "carrelage",
    name: "Carrelage & revêtements",
    shortName: "Carrelage",
    kicker: "Corps de métier · Revêtement",
    tagline: "Des sols qui tiennent la distance.",
    description:
      "Grès cérame, faïence et parquet stratifié. Des formats et des finitions pour chaque pièce, avec les quantités calculées et les conseils de calepinage.",
    icon: "grid",
    template: "luxe",
    accent: "#9b7a45",
    accent2: "#e0c28c",
    category: "carrelage-revetements",
    keywords: ["carrelage", "faïence", "parquet", "grès", "sol", "mur"],
    stats: [["60×60", "grand format"], ["+10 %", "pertes conseillées"], ["3", "dépôts"], ["24-72 h", "livraison"]],
    services: [
      { title: "Sols", text: "Grès cérame 30×30 et 60×60 pour intérieurs et terrasses.", icon: "grid" },
      { title: "Murs", text: "Faïences murales pour cuisines, salles de bain et crédences.", icon: "layers" },
      { title: "Parquet", text: "Stratifié chêne et plinthes pour un rendu chaleureux.", icon: "door" },
      { title: "Calepinage", text: "Quantités, sens de pose et pertes sont calculés avant commande.", icon: "chart" },
    ],
    templates: [
      {
        name: "Pose Essentielle",
        price: "À partir du devis",
        text: "Une pièce, un format, une quantité juste.",
        features: ["Métré au m²", "Pertes intégrées", "Conseils de pose"],
      },
      {
        name: "Grand Format",
        price: "Template premium",
        text: "Un sol 60×60 continu, avec plinthes et finitions coordonnées.",
        features: ["Calepinage pièce par pièce", "Grand format", "Plinthes assorties", "Livraison protégée"],
        highlight: true,
      },
      {
        name: "Mosaïque Signature",
        price: "Sur mesure",
        text: "Pour une salle de bain ou une réception : jeux de formats et détails.",
        features: ["Mix de formats", "Faïence décorative", "Calepinage détaillé", "Conseils de joint"],
      },
    ],
    process: [
      { title: "Métré", text: "Surface au sol, murs et ouvertures sont mesurés." },
      { title: "Format", text: "Le format et le sens de pose sont choisis ensemble." },
      { title: "Quantité", text: "10 % de pertes sont ajoutés pour les coupes." },
      { title: "Livraison", text: "Les cartons arrivent protégés, avec les conseils de pose." },
    ],
    faq: [
      { q: "Quelle quantité de carrelage prévoir ?", a: "Ajoutez environ 10 % à la surface réelle pour les coupes et les casse. Pour un calepinage complexe, prévoyez davantage." },
      { q: "Le carrelage 60×60 convient-il à une terrasse ?", a: "Le grès cérame peut convenir s'il est adapté à l'extérieur. Vérifiez la résistance au gel et l'antidérapance sur la fiche produit." },
      { q: "Le parquet stratifié se pose-t-il sur une dalle ?", a: "Oui, sur un support sec et plan, avec une sous-couche adaptée. Respectez les joints de dilatation." },
    ],
    seoTitle: "Carrelage & revêtements au Bénin — grès, faïence, parquet",
    seoDescription: "Carrelage grès cérame 60×60, faïence murale et parquet stratifié. Prix FCFA et livraison chantier au Bénin.",
  },
  {
    slug: "toiture",
    name: "Toiture & étanchéité",
    shortName: "Toiture",
    kicker: "Corps de métier · Couverture",
    tagline: "La pluie reste dehors.",
    description:
      "Tôles, faîtières, rives et membranes bitumineuses. Une toiture complète, des fixations aux relevés d'étanchéité, pour affronter la saison des pluies.",
    icon: "roof",
    template: "chantier",
    accent: "#6f7f86",
    accent2: "#c3d2d8",
    category: "toiture",
    keywords: ["toiture", "tôle", "faîtière", "étanchéité", "membrane", "couverture"],
    stats: [["0,5 mm", "bac acier"], ["10 m²", "rouleau membrane"], ["24-72 h", "livraison"], ["4", "villes"]],
    services: [
      { title: "Couverture", text: "Bacs acier, tôles ondulées et faîtières dimensionnés.", icon: "roof" },
      { title: "Accessoires", text: "Rives, crochets et fixations pour une pose propre.", icon: "nut" },
      { title: "Étanchéité", text: "Membranes bitumineuses pour terrasses et relevés.", icon: "layers" },
      { title: "Rénovation", text: "Remplacement de couverture et reprise des points singuliers.", icon: "tool" },
    ],
    templates: [
      {
        name: "Couverture Simple",
        price: "À partir du devis",
        text: "Remplacer une couverture ou couvrir un appentis.",
        features: ["Tôles + faîtière", "Fixations incluses", "Quantités calculées"],
      },
      {
        name: "Toiture Complète",
        price: "Template premium",
        text: "Couverture, rives, faîtage et évacuation des eaux.",
        features: ["Étude de pente", "Tôles + accessoires", "Rives et faîtières", "Livraison par zone"],
        highlight: true,
      },
      {
        name: "Étanchéité Pro",
        price: "Sur mesure",
        text: "Pour une terrasse ou un toit plat : membrane et relevés.",
        features: ["Membrane bitumineuse", "Primaire d'accroche", "Relevés et angles", "Conseils de mise en œuvre"],
      },
    ],
    process: [
      { title: "Relevé", text: "Surface, pente et points singuliers sont identifiés." },
      { title: "Système", text: "Couverture ou étanchéité est choisie selon le support." },
      { title: "Quantités", text: "Tôles, faîtières et fixations sont calculées avec recouvrements." },
      { title: "Livraison", text: "Les profilés arrivent protégés et repérés." },
    ],
    faq: [
      { q: "Quelle pente pour une tôle ondulée ?", a: "La pente minimale dépend du profil et du recouvrement. Respectez les préconisations du fabricant et les règles locales." },
      { q: "Combien de fixations par m² ?", a: "Cela varie avec la zone de vent et le profil. Prévoyez les fixations adaptées et renforcez les rives." },
      { q: "La membrane bitumineuse convient-elle à une terrasse ?", a: "Oui, pour un toit plat correctement préparé et drainé. Un relevé d'étanchéité soigné est essentiel." },
    ],
    seoTitle: "Toiture & étanchéité au Bénin — tôles, faîtières, membranes",
    seoDescription: "Tôles bac acier, tôles ondulées, faîtières, rives et membranes d'étanchéité. Prix FCFA et livraison chantier au Bénin.",
  },
  {
    slug: "climatisation",
    name: "Climatisation & ventilation",
    shortName: "Climatisation",
    kicker: "Corps de métier · Confort",
    tagline: "Un air juste, sans surconsommer.",
    description:
      "Splits, gainables et accessoires de ventilation. Dimensionnez le confort pièce par pièce et préparez les alimentations électriques qui vont avec.",
    icon: "wind",
    template: "durable",
    accent: "#2f8f72",
    accent2: "#9ad9c1",
    category: "electricite",
    keywords: ["climatisation", "split", "ventilation", "clim", "confort", "air"],
    stats: [["9-24 000", "BTU courants"], ["30 mA", "protection"], ["24-72 h", "livraison"], ["FCFA", "prix directs"]],
    services: [
      { title: "Split mural", text: "Unités 9 000 à 24 000 BTU pour chambres et salons.", icon: "wind" },
      { title: "Multi-split", text: "Une unité extérieure pour plusieurs pièces.", icon: "layers" },
      { title: "Ventilation", text: "Extracteurs, grilles et gaines pour renouveler l'air.", icon: "spark" },
      { title: "Alimentation", text: "Câbles et protections dédiés à la climatisation.", icon: "bolt" },
    ],
    templates: [
      {
        name: "Split Confort",
        price: "À partir du devis",
        text: "Une pièce, une unité, une alimentation propre.",
        features: ["Dimensionnement BTU", "Support et accessoires", "Câble dédié"],
      },
      {
        name: "Climatisation Globale",
        price: "Template premium",
        text: "Plusieurs pièces avec unités coordonnées et protection électrique.",
        features: ["Étude pièce par pièce", "Multi-split ou splits", "Protection différentielle", "Livraison groupée"],
        highlight: true,
      },
      {
        name: "Maintenance Pro",
        price: "Sur mesure",
        text: "Pour un bureau ou un commerce : entretien et pièces d'usure.",
        features: ["Filtres et accessoires", "Contrat de suivi", "Interventions planifiées", "Reporting"],
      },
    ],
    process: [
      { title: "Volume", text: "Surface, hauteur et exposition déterminent la puissance." },
      { title: "Emplacement", text: "Unités intérieure et extérieure sont positionnées." },
      { title: "Électricité", text: "L'alimentation et la protection sont vérifiées." },
      { title: "Livraison", text: "Le matériel arrive avec les supports et accessoires." },
    ],
    faq: [
      { q: "Quelle puissance pour une chambre ?", a: "Une chambre de 12 à 15 m² utilise souvent un split 9 000 BTU. L'exposition et l'isolation peuvent modifier ce choix." },
      { q: "Puis-je installer moi-même un split ?", a: "La mise en service demande des compétences frigorifiques et électriques. Faites appel à un technicien qualifié." },
      { q: "Le câble électrique est-il inclus ?", a: "Les splits sont vendus avec leurs accessoires de base selon la fiche. Vérifiez la longueur et la section nécessaires." },
    ],
    seoTitle: "Climatisation & ventilation au Bénin — splits et accessoires",
    seoDescription: "Splits muraux, multi-splits, ventilation et alimentation électrique. Prix FCFA et livraison chantier au Bénin.",
  },
  {
    slug: "finitions-decoration",
    name: "Finitions & décoration",
    shortName: "Finitions",
    kicker: "Corps de métier · Détail",
    tagline: "Les détails qui signent le projet.",
    description:
      "Moulures, luminaires et papiers peints pour transformer une pièce sans repartir de zéro. Des finitions choisies pour leur rendu et leur facilité de pose.",
    icon: "sparkle",
    template: "luxe",
    accent: "#b08a3e",
    accent2: "#ecd69b",
    category: "finitions-decoration",
    keywords: ["finitions", "décoration", "moulure", "luminaire", "papier peint", "spot"],
    stats: [["7 W", "spots LED"], ["5 m²", "rouleau papier"], ["24-72 h", "livraison"], ["FCFA", "prix directs"]],
    services: [
      { title: "Moulures", text: "Corniches et moulures pour plafonds et transitions.", icon: "layers" },
      { title: "Éclairage", text: "Spots LED encastrables et appliques.", icon: "sun" },
      { title: "Papier peint", text: "Rouleaux intissés et conseils de raccord.", icon: "grid" },
      { title: "Ambiances", text: "Une palette cohérente entre murs, lumière et boiseries.", icon: "sparkle" },
    ],
    templates: [
      {
        name: "Touches Finales",
        price: "À partir du devis",
        text: "Quelques détails pour finir une pièce proprement.",
        features: ["Moulures", "Spots LED", "Conseils de pose"],
      },
      {
        name: "Déco Signature",
        price: "Template premium",
        text: "Un salon ou une suite coordonnée, du mur au plafond.",
        features: ["Palette d'ambiance", "Papier peint", "Moulures", "Éclairage coordonné"],
        highlight: true,
      },
      {
        name: "Luminaires & Ambiances",
        price: "Sur mesure",
        text: "Pour un commerce ou une réception : scénographie lumière.",
        features: ["Plan lumière", "Spots et appliques", "Températures de couleur", "Livraison par zone"],
      },
    ],
    process: [
      { title: "Ambiance", text: "Le style et les teintes sont cadrés avec vous." },
      { title: "Sélection", text: "Moulures, luminaires et papiers sont assortis." },
      { title: "Quantités", text: "Rouleaux, mètres linéaires et spots sont calculés." },
      { title: "Livraison", text: "Les finitions arrivent protégées, prêtes à poser." },
    ],
    faq: [
      { q: "Combien de rouleaux de papier peint ?", a: "Mesurez la surface murale, déduisez les ouvertures et vérifiez le rendement du rouleau. Prévoyez 10 % de pertes pour les raccords." },
      { q: "Les spots sont-ils compatibles avec un variateur ?", a: "Cela dépend du driver et du luminaire. Vérifiez la fiche technique avant de choisir le variateur." },
      { q: "Puis-je coller une moulure sur un plafond peint ?", a: "Oui, après nettoyage et vérification de l'accroche. Utilisez la colle adaptée au support." },
    ],
    seoTitle: "Finitions & décoration au Bénin — moulures, luminaires, papier peint",
    seoDescription: "Moulures décoratives, spots LED et papier peint intissé. Prix FCFA et livraison chantier au Bénin.",
  },
  {
    slug: "securite-chantier",
    name: "Sécurité chantier",
    shortName: "Sécurité",
    kicker: "Corps de métier · Prévention",
    tagline: "Rentrer le soir, chaque soir.",
    description:
      "EPI, signalisation et protection collective. Les équipements qui protègent les équipes et limitent les interruptions de chantier, sans compromis sur le confort.",
    icon: "helmet",
    template: "durable",
    accent: "#c07a2c",
    accent2: "#efc27c",
    category: "securite-chantier",
    keywords: ["sécurité", "EPI", "casque", "chaussures", "gilet", "filet"],
    stats: [["S3", "chaussures"], ["EN 397", "casques"], ["24-72 h", "livraison"], ["4", "villes"]],
    services: [
      { title: "EPI individuels", text: "Casques, chaussures S3 et gilets haute visibilité.", icon: "helmet" },
      { title: "Protection collective", text: "Filets, garde-corps et signalisation de zone.", icon: "shield" },
      { title: "Signalisation", text: "Balises, panneaux et rubans pour délimiter les risques.", icon: "pin" },
      { title: "Kits équipe", text: "Équipements coordonnés pour une équipe complète.", icon: "user" },
    ],
    templates: [
      {
        name: "EPI Chantier",
        price: "À partir du devis",
        text: "L'équipement individuel de base pour une équipe.",
        features: ["Casques", "Gilets", "Chaussures S3"],
      },
      {
        name: "Sécurité Collective",
        price: "Template premium",
        text: "Protéger les zones à risque et les circulations.",
        features: ["Filets de protection", "Signalisation", "Garde-corps", "Plan de prévention"],
        highlight: true,
      },
      {
        name: "Audit & Formation",
        price: "Sur mesure",
        text: "Pour un chantier sensible : diagnostic et équipement ciblé.",
        features: ["Visite de chantier", "Plan d'actions", "Kits par poste", "Suivi des dotations"],
      },
    ],
    process: [
      { title: "Risques", text: "Les postes et zones à risque sont identifiés." },
      { title: "Équipement", text: "EPI et protections collectives sont dimensionnés." },
      { title: "Dotation", text: "Les tailles et quantités sont validées par équipe." },
      { title: "Livraison", text: "Les équipements arrivent avec les notices." },
    ],
    faq: [
      { q: "Quelles tailles de chaussures sont disponibles ?", a: "Les tailles disponibles sont indiquées sur la fiche produit. Pour un équipement d'équipe, indiquez les tailles dans la demande de devis." },
      { q: "Les casques sont-ils certifiés ?", a: "Les références proposées sont des EPI professionnels. Vérifiez la norme et la date de péremption sur l'étiquette." },
      { q: "Quand remplacer un casque ?", a: "Un casque choqué ou exposé durablement au soleil doit être remplacé. Respectez la durée de vie du fabricant." },
    ],
    seoTitle: "Sécurité chantier au Bénin — EPI, filets, signalisation",
    seoDescription: "Casques, chaussures S3, gilets, filets et signalisation de chantier. Prix FCFA et livraison au Bénin.",
  },
  {
    slug: "outillage",
    name: "Outillage professionnel",
    shortName: "Outillage",
    kicker: "Corps de métier · Équipement",
    tagline: "Le bon outil, au bon moment.",
    description:
      "Électroportatif, outillage à main et consommables. Des machines et accessoires pour les équipes qui travaillent vite, avec les consommables qui suivent.",
    icon: "tool",
    template: "technique",
    accent: "#6d7f8c",
    accent2: "#c3d0d9",
    category: "outillage",
    keywords: ["outillage", "perforateur", "meuleuse", "disque", "marteau", "niveau"],
    stats: [["800 W", "perforateur"], ["125 mm", "meuleuse"], ["24-72 h", "livraison"], ["FCFA", "prix directs"]],
    services: [
      { title: "Électroportatif", text: "Perforateurs SDS, meuleuses et niveaux laser.", icon: "bolt" },
      { title: "Outillage à main", text: "Marteaux, niveaux et outils de chantier.", icon: "tool" },
      { title: "Consommables", text: "Disques diamant, forets et abrasifs.", icon: "grid" },
      { title: "Kits équipe", text: "Dotations cohérentes pour une équipe ou un atelier.", icon: "user" },
    ],
    templates: [
      {
        name: "Kit Artisan",
        price: "À partir du devis",
        text: "L'essentiel pour un artisan qui démarre.",
        features: ["Perforateur", "Meuleuse", "Consommables de base"],
      },
      {
        name: "Atelier Pro",
        price: "Template premium",
        text: "Un atelier équipé pour la découpe, le perçage et le contrôle.",
        features: ["Électroportatif pro", "Niveau laser", "Stock de consommables", "Livraison groupée"],
        highlight: true,
      },
      {
        name: "Flotte Chantier",
        price: "Sur mesure",
        text: "Pour plusieurs équipes : machines et consommables par lot.",
        features: ["Kits par équipe", "Consommables récurrents", "Références standardisées", "Suivi des dotations"],
      },
    ],
    process: [
      { title: "Usage", text: "Les matériaux et fréquences d'utilisation sont précisés." },
      { title: "Machine", text: "La puissance et le format sont choisis pour l'usage." },
      { title: "Consommables", text: "Disques et forets compatibles sont ajoutés." },
      { title: "Livraison", text: "Les machines arrivent avec leurs accessoires." },
    ],
    faq: [
      { q: "Les machines sont-elles garanties ?", a: "Les conditions de garantie sont indiquées sur chaque fiche produit. Conservez la facture et l'emballage." },
      { q: "Quel disque pour le béton ?", a: "Un disque diamant adapté au béton, compatible avec la vitesse de la meuleuse. Vérifiez le diamètre et l'alésage." },
      { q: "Puis-je commander des consommables seuls ?", a: "Oui, disques, forets et accessoires sont vendus séparément." },
    ],
    seoTitle: "Outillage professionnel au Bénin — perforateurs, meuleuses",
    seoDescription: "Perforateurs SDS, meuleuses, niveaux laser, outillage à main et consommables. Prix FCFA et livraison au Bénin.",
  },
];

export function findTrade(slug: string) {
  return TRADES.find((trade) => trade.slug === slug);
}

export const TRADE_TEMPLATE_LABELS: Record<TradeTemplate, string> = {
  chantier: "Template Chantier",
  atelier: "Template Atelier",
  luxe: "Template Signature",
  technique: "Template Technique",
  durable: "Template Durable",
};
