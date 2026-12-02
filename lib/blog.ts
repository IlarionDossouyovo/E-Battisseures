export type BlogSection = {
  title: string;
  paragraphs: string[];
  bullets?: string[];
};

export type BlogPost = {
  slug: string;
  title: string;
  excerpt: string;
  category: string;
  date: string;
  readMinutes: number;
  author: string;
  authorRole: string;
  icon: string;
  hue: number;
  tags: string[];
  featured?: boolean;
  intro: string;
  sections: BlogSection[];
  relatedTrades: string[];
};

export const BLOG_POSTS: BlogPost[] = [
  {
    slug: "prix-ciment-benin-2026",
    title: "Prix du ciment au Bénin : lire un devis sans se tromper",
    excerpt:
      "Sac de 50 kg, paliers dégressifs, transport et TVA : les lignes qui font vraiment varier le prix du ciment sur un chantier.",
    category: "Matériaux",
    date: "2026-11-18",
    readMinutes: 6,
    author: "Rédaction E-Bâtisseurs",
    authorRole: "Équipe matériaux",
    icon: "brick",
    hue: 32,
    tags: ["ciment", "devis", "gros œuvre", "prix"],
    featured: true,
    intro:
      "Le ciment est rarement la ligne la plus chère d'un devis, mais c'est souvent celle qui dérape le plus vite. Entre le prix du sac, la palette, le transport et les quantités réellement consommées, un écart de quelques pourcents peut peser lourd sur un chantier.",
    sections: [
      {
        title: "Partir du bon conditionnement",
        paragraphs: [
          "Un prix au sac n'est comparable qu'à conditionnement égal. Un sac de 50 kg de CEM II 42,5 et un sac de 25 kg de CEM I 52,5 ne rendent pas le même service. Notez toujours : la classe, le poids, le type de ciment et le prix unitaire.",
          "Pour comparer deux offres, ramenez le prix au kilogramme, puis au mètre cube de béton selon le dosage prévu. C'est cette seconde conversion qui révèle les vrais écarts.",
        ],
        bullets: ["Classe et type de ciment", "Poids du sac", "Prix au kg", "Dosage prévu au m³"],
      },
      {
        title: "Comprendre les paliers dégressifs",
        paragraphs: [
          "Beaucoup de fournisseurs appliquent un prix différent à partir de 10, 50 ou 100 sacs. Le palier s'applique à la quantité commandée, pas à la quantité utilisée. Commander 48 sacs pour bénéficier du palier à 50 peut être pertinent si le reliquat est réellement consommé.",
          "À l'inverse, surstocker n'est pas gratuit : le ciment craint l'humidité et vieillit. Un sac stocké trop longtemps perd de sa réactivité. Le bon calcul intègre le prix, le délai de consommation et les pertes.",
        ],
      },
      {
        title: "Transport, déchargement et attente",
        paragraphs: [
          "Le prix affiché en dépôt n'est pas le prix rendu chantier. Le transport, le déchargement et parfois l'attente du camion s'ajoutent. Pour un chantier enclavé, ces coûts peuvent dépasser l'écart de prix entre deux ciments.",
          "Demandez systématiquement un prix rendu chantier, avec l'adresse exacte, l'heure de livraison et les conditions d'accès. Un camion qui ne peut pas entrer repart, et la livraison est reportée.",
        ],
      },
      {
        title: "La TVA et les arrondis",
        paragraphs: [
          "Au Bénin, la TVA de 18 % s'applique sur la plupart des matériaux. Un devis sérieux affiche le prix hors taxes, la TVA et le total. Méfiez-vous des totaux qui ne se reconstituent pas.",
          "Vérifiez aussi les arrondis : un prix unitaire arrondi au centime peut produire un écart visible sur 500 sacs. Le total de la commande doit toujours égaler la somme des lignes.",
        ],
      },
    ],
    relatedTrades: ["maconnerie", "outillage"],
  },
  {
    slug: "budget-villa-cotonou",
    title: "Construire une villa à Cotonou : les 6 postes qui font le budget",
    excerpt:
      "Gros œuvre, toiture, second œuvre, finitions, réseaux et imprévus : comment structurer un budget de villa sans oublier de poste.",
    category: "Chantier",
    date: "2026-11-06",
    readMinutes: 8,
    author: "Rédaction E-Bâtisseurs",
    authorRole: "Équipe chantier",
    icon: "chart",
    hue: 42,
    tags: ["budget", "villa", "Cotonou", "planning"],
    featured: true,
    intro:
      "Un budget de villa se construit par lots, pas par intuition. Les six postes ci-dessous couvrent l'essentiel d'une construction individuelle. Les pourcentages varient selon le terrain, la finition et la région, mais la structure reste la même.",
    sections: [
      {
        title: "1. Gros œuvre",
        paragraphs: [
          "Fondations, élévation, dalles et escaliers. C'est le poste le plus lourd et le moins compressible. Une erreur de dosage ou de section d'acier se paie plus tard, souvent plus cher que le matériau lui-même.",
          "La bonne pratique est de chiffrer par phase : semelles, longrines, élévation, dalle haute. Chaque phase a son propre bon de livraison et son propre contrôle.",
        ],
      },
      {
        title: "2. Toiture et étanchéité",
        paragraphs: [
          "La toiture protège tout le reste. Le budget dépend de la pente, du type de couverture, de l'isolation et des évacuations d'eau. Une toiture-terrasse ajoute l'étanchéité et le drainage.",
          "Ne sous-estimez pas les accessoires : faîtières, rives, crochets, fixations et solins représentent souvent 15 à 25 % du lot couverture.",
        ],
      },
      {
        title: "3. Second œuvre",
        paragraphs: [
          "Cloisons, plâtre, isolation, portes intérieures et menuiseries. C'est le poste où les choix de finition font le plus varier la facture. Une porte standard et une porte sur mesure n'ont pas le même délai ni le même prix.",
          "Commandez les menuiseries tôt : les délais de fabrication peuvent conditionner la pose des cloisons et des finitions.",
        ],
      },
      {
        title: "4. Réseaux",
        paragraphs: [
          "Plomberie, électricité et climatisation. Les réseaux doivent être pensés avant les finitions, même si les appareils sont achetés plus tard. Prévoyez les réserves, les gaines et les alimentations dès le gros œuvre.",
          "Un tableau électrique sous-dimensionné ou une évacuation mal pentue se corrigent difficilement après la pose du carrelage.",
        ],
      },
      {
        title: "5. Finitions",
        paragraphs: [
          "Carrelage, peinture, moulures, luminaires et décoration. C'est le lot le plus visible et le plus facile à ajuster. Définissez une enveloppe, puis arbitrez entre les pièces.",
          "Pour le carrelage, ajoutez environ 10 % de pertes. Pour la peinture, vérifiez le rendement au litre et le nombre de couches.",
        ],
      },
      {
        title: "6. Imprévus et logistique",
        paragraphs: [
          "Prévoyez une réserve de 5 à 10 % pour les aléas : modification de plan, hausse de prix, casse, retard de livraison. Cette réserve n'est pas un luxe, c'est ce qui évite d'arrêter le chantier.",
          "Ajoutez aussi la logistique : transport, déchargement, gardiennage, stockage et évacuation des déchets. Ces coûts sont réels même s'ils ne figurent pas sur la facture du matériau.",
        ],
      },
    ],
    relatedTrades: ["maconnerie", "toiture", "carrelage", "plomberie"],
  },
  {
    slug: "etancheite-toiture-terrasse",
    title: "Toiture-terrasse : 7 erreurs d'étanchéité à éviter",
    excerpt:
      "Pente, relevés, joints, drainage et protection : les points qui décident si une terrasse reste sèche après la saison des pluies.",
    category: "Toiture",
    date: "2026-10-22",
    readMinutes: 7,
    author: "Rédaction E-Bâtisseurs",
    authorRole: "Équipe couverture",
    icon: "roof",
    hue: 205,
    tags: ["toiture", "étanchéité", "terrasse", "membrane"],
    intro:
      "Une toiture-terrasse ne fuit presque jamais au milieu de la membrane. Les désordres arrivent aux points singuliers : relevés, angles, évacuations, joints et penetrations. Voici les erreurs les plus fréquentes.",
    sections: [
      {
        title: "1. Négliger la pente",
        paragraphs: [
          "L'eau doit pouvoir rejoindre une évacuation sans stagner. Une pente trop faible, ou une contre-pente locale, crée une flaque permanente. La membrane vieillit plus vite sous l'eau stagnante.",
          "Contrôlez la pente avant la pose, pas après. Une chape de rattrapage coûte moins cher qu'une reprise d'étanchéité.",
        ],
      },
      {
        title: "2. Bâcler les relevés",
        paragraphs: [
          "Le relevé remonte le long du mur ou de l'acrotère. Il doit être continu, renforcé et protégé en tête. Un relevé trop court laisse l'eau s'infiltrer derrière la membrane.",
          "Prévoyez une bande de renfort dans les angles et un profil de finition en tête de relevé.",
        ],
      },
      {
        title: "3. Oublier les évacuations",
        paragraphs: [
          "Une terrasse sans descente d'eau ou avec une descente obstruée se transforme en bassin. Les crapaudines doivent être dimensionnées, protégées et accessibles pour l'entretien.",
          "Prévoyez au moins un point d'évacuation par zone, avec une légère dépression autour.",
        ],
      },
      {
        title: "4. Coller sur un support humide",
        paragraphs: [
          "La membrane bitumineuse ne pardonne pas l'humidité piégée. Un support humide provoque des cloques et des décollements. Le support doit être sec, propre et dépoussiéré.",
          "En rénovation, vérifiez l'état de l'ancien complexe avant de le recouvrir. Une lame d'air ou un isolant humide doit être traité.",
        ],
      },
      {
        title: "5. Mal traiter les relevés et les angles",
        paragraphs: [
          "Les angles rentrants et sortants concentrent les contraintes. Ils demandent des renforts et un ordre de pose précis. Un simple pli de membrane ne suffit pas.",
          "Utilisez des bandes de renfort et respectez les recouvrements préconisés par le fabricant.",
        ],
      },
      {
        title: "6. Supprimer la protection",
        paragraphs: [
          "Une membrane exposée aux UV et au piétinement vieillit plus vite. La protection lourde (gravillons, dalles) ou un revêtement adapté prolonge sa durée de vie.",
          "Si la terrasse est accessible, prévoyez une protection et des appuis qui ne percent pas l'étanchéité.",
        ],
      },
      {
        title: "7. Ne pas entretenir",
        paragraphs: [
          "Feuilles, sable et débris bouchent les évacuations. Un contrôle avant la saison des pluies évite beaucoup de dégâts. Nettoyez les crapaudines et vérifiez les relevés.",
          "Conservez les plans et les références des produits utilisés : une réparation sera plus simple.",
        ],
      },
    ],
    relatedTrades: ["toiture", "maconnerie"],
  },
  {
    slug: "poser-carrelage-60x60",
    title: "Carrelage 60×60 : quantités, calepinage et joints",
    excerpt:
      "Combien de m² commander, comment placer la première rangée et pourquoi le joint compte autant que le carreau.",
    category: "Revêtements",
    date: "2026-10-09",
    readMinutes: 5,
    author: "Rédaction E-Bâtisseurs",
    authorRole: "Équipe revêtements",
    icon: "grid",
    hue: 38,
    tags: ["carrelage", "60x60", "pose", "joint"],
    intro:
      "Le 60×60 est devenu un standard pour les séjours et les terrasses. Il donne une impression d'espace, mais il pardonne moins les erreurs de calepinage et de planéité. La préparation compte autant que la pose.",
    sections: [
      {
        title: "Calculer la surface et les pertes",
        paragraphs: [
          "Mesurez la surface réelle, puis ajoutez environ 10 % pour les coupes et les casse. Pour une pose en diagonale ou une pièce avec de nombreux angles, prévoyez 12 à 15 %.",
          "Vérifiez le nombre de carreaux par carton et arrondissez au carton supérieur. Un carreau de rechange du même bain est précieux en cas de casse ultérieure.",
        ],
        bullets: ["Surface réelle en m²", "Pertes 10 à 15 %", "Carreaux par carton", "Un carton de réserve"],
      },
      {
        title: "Préparer le support",
        paragraphs: [
          "Le support doit être plan, sec et propre. Une différence de planéité trop importante se voit immédiatement avec un grand format. Utilisez un ragreage adapté si nécessaire.",
          "Vérifiez la planéité avec une règle de 2 m. Les écarts doivent rester dans les tolérances du format et de la colle utilisée.",
        ],
      },
      {
        title: "Calepiner avant de coller",
        paragraphs: [
          "Tracez les axes et simulez la pose. Évitez les petites bandes de carreaux en périphérie : mieux vaut couper des deux côtés de façon équilibrée.",
          "Pour un 60×60, prévoyez des joints de 2 à 3 mm selon le format et le fabricant. Un joint trop fin augmente le risque d'éclatement.",
        ],
      },
      {
        title: "Coller et jointoyer",
        paragraphs: [
          "Utilisez une colle adaptée au support et au format. Peignez la colle sur le support et sur l'envers du carreau pour une bonne couverture, surtout en extérieur.",
          "Respectez le temps ouvert de la colle. Un carreau posé sur une colle trop sèche n'adhère pas. Attendez le séchage avant de jointoyer.",
        ],
      },
      {
        title: "Entretenir sans abîmer",
        paragraphs: [
          "Un nettoyage régulier à l'eau claire suffit pour la plupart des grès cérames. Évitez les acides forts sur les joints ciment et les carreaux sensibles.",
          "Pour une terrasse, vérifiez l'antidérapance et la résistance au gel avant l'achat.",
        ],
      },
    ],
    relatedTrades: ["carrelage", "finitions-decoration"],
  },
  {
    slug: "securite-chantier-epi",
    title: "EPI de chantier : le kit minimum par poste",
    excerpt:
      "Casque, chaussures, gilet, lunettes et gants : ce qu'il faut réellement prévoir selon le métier et la phase du chantier.",
    category: "Sécurité",
    date: "2026-09-24",
    readMinutes: 6,
    author: "Rédaction E-Bâtisseurs",
    authorRole: "Équipe prévention",
    icon: "helmet",
    hue: 28,
    tags: ["sécurité", "EPI", "chantier", "prévention"],
    intro:
      "Les EPI ne sont pas un accessoire administratif. Ils sont la dernière barrière entre l'équipe et un accident. Le bon kit dépend du poste, de la phase et de l'environnement, pas seulement du métier.",
    sections: [
      {
        title: "Le socle commun",
        paragraphs: [
          "Sur la plupart des chantiers, le socle comprend un casque, des chaussures de sécurité, un gilet haute visibilité et des gants adaptés. Les lunettes sont nécessaires dès qu'il y a projection ou poussière.",
          "Vérifiez la norme, l'état et la date de péremption. Un casque fissuré ou un gilet décoloré ne protège plus correctement.",
        ],
        bullets: ["Casque conforme", "Chaussures S3", "Gilet haute visibilité", "Gants et lunettes"],
      },
      {
        title: "Gros œuvre et maçonnerie",
        paragraphs: [
          "Poussière de ciment, projections de mortier et manutention : protégez les yeux, les voies respiratoires et les mains. Un masque adapté aux poussières fines est souvent nécessaire.",
          "Pour les travaux en hauteur, ajoutez un harnais et des points d'ancrage. Le harnais ne sert à rien sans ancrage correct.",
        ],
      },
      {
        title: "Électricité",
        paragraphs: [
          "Les risques sont électriques et thermiques. Utilisez des gants isolants adaptés à la tension, des chaussures isolantes et des écrans faciaux pour les travaux à risque.",
          "Travaillez hors tension quand c'est possible, vérifiez l'absence de tension et balisez la zone.",
        ],
      },
      {
        title: "Toiture et travaux en hauteur",
        paragraphs: [
          "Le risque de chute domine. Prévoyez des garde-corps, des filets ou un harnais avec un point d'ancrage. Les échelles doivent être stabilisées et les accès sécurisés.",
          "Ne montez jamais sur une toiture humide ou venteuse sans protection collective.",
        ],
      },
      {
        title: "Entretenir et remplacer",
        paragraphs: [
          "Nettoyez les EPI après usage, stockez-les à l'abri du soleil et remplacez-les dès qu'ils sont endommagés. Un équipement mal entretenu perd ses propriétés.",
          "Tenez un registre de dotation par salarié et par date. Cela facilite les contrôles et le remplacement.",
        ],
      },
    ],
    relatedTrades: ["securite-chantier", "maconnerie", "toiture"],
  },
  {
    slug: "estimer-mur-parpaings",
    title: "Estimer un mur en parpaings : la méthode en 4 étapes",
    excerpt:
      "Surface, nombre de blocs, mortier et chaînages : comment passer d'un plan à une commande de matériaux cohérente.",
    category: "Méthode",
    date: "2026-09-10",
    readMinutes: 5,
    author: "Rédaction E-Bâtisseurs",
    authorRole: "Équipe estimation",
    icon: "layers",
    hue: 30,
    tags: ["parpaing", "mur", "métré", "maçonnerie"],
    intro:
      "Estimer un mur en parpaings ne demande pas un logiciel. Il faut une surface juste, un format de bloc connu, une épaisseur de joint maîtrisée et une marge pour les ouvertures et les pertes.",
    sections: [
      {
        title: "1. Mesurer la surface nette",
        paragraphs: [
          "Mesurez la longueur et la hauteur du mur, puis déduisez les ouvertures (portes, fenêtres). Pour un mur avec pignon, découpez la surface en rectangle et triangle.",
          "Notez les dimensions en mètres et arrondissez la surface au m² supérieur pour éviter les sous-commandes.",
        ],
      },
      {
        title: "2. Calculer le nombre de blocs",
        paragraphs: [
          "Un parpaing courant de 15×20×40 couvre environ 0,08 m² avec joint. Divisez la surface par cette valeur, puis ajoutez 5 à 10 % de pertes.",
          "Le format exact et l'épaisseur de joint changent le résultat. Vérifiez toujours la fiche du bloc utilisé.",
        ],
        bullets: ["Surface nette", "Surface d'un bloc avec joint", "Marge de 5 à 10 %", "Arrondi à l'unité supérieure"],
      },
      {
        title: "3. Prévoir le mortier",
        paragraphs: [
          "Le mortier de montage dépend de l'épaisseur du joint et de la hauteur du mur. Un mur courant consomme environ 0,02 à 0,03 m³ de mortier par m², à vérifier avec le dosage retenu.",
          "Ajoutez le mortier des chaînages, des linteaux et des scellements. Ces postes sont souvent oubliés dans l'estimation.",
        ],
      },
      {
        title: "4. Ajouter les armatures et accessoires",
        paragraphs: [
          "Chaînages horizontaux et verticaux, linteaux, attaches et produits de traitement. Un mur sans chaînage correct peut fissurer, surtout en zone sismique ou sur sol souple.",
          "Faites valider la structure par un professionnel. L'estimation matériaux ne remplace pas une note de calcul.",
        ],
      },
    ],
    relatedTrades: ["maconnerie", "outillage"],
  },
  {
    slug: "installer-application-chantier",
    title: "Installer l'application E-Bâtisseurs sur son téléphone",
    excerpt:
      "Un QR code, deux minutes et l'icône reste sur l'écran d'accueil. Guide Android, iPhone et ordinateur.",
    category: "Digital",
    date: "2026-12-02",
    readMinutes: 4,
    author: "Rédaction E-Bâtisseurs",
    authorRole: "Équipe produit",
    icon: "smartphone",
    hue: 190,
    tags: ["application", "PWA", "QR code", "chantier"],
    intro:
      "L'application E-Bâtisseurs s'installe directement depuis le navigateur, sans passer par un store. Le catalogue, le panier et le suivi de commande restent accessibles depuis une icône dédiée.",
    sections: [
      {
        title: "Scanner le QR code",
        paragraphs: [
          "Ouvrez l'appareil photo de votre téléphone et visez le QR code affiché sur la page d'installation. Le lien s'ouvre dans le navigateur.",
          "Le même QR code fonctionne sur Android et sur iPhone. Il pointe vers la page d'installation officielle.",
        ],
      },
      {
        title: "Android",
        paragraphs: [
          "Dans Chrome, ouvrez le menu à trois points puis choisissez « Installer l'application » ou « Ajouter à l'écran d'accueil ».",
          "Confirmez : l'icône E-Bâtisseurs apparaît avec vos autres applications.",
        ],
      },
      {
        title: "iPhone et iPad",
        paragraphs: [
          "Ouvrez le site dans Safari, touchez le bouton Partager, puis « Sur l'écran d'accueil ».",
          "Nommez l'application et validez. Elle s'ouvrira en plein écran, comme une application native.",
        ],
      },
      {
        title: "Ordinateur",
        paragraphs: [
          "Dans Chrome ou Edge, une icône d'installation apparaît dans la barre d'adresse. Cliquez dessus pour ouvrir l'application dans sa propre fenêtre.",
          "Les pages déjà visitées restent disponibles plus rapidement, même si la connexion est instable.",
        ],
      },
    ],
    relatedTrades: ["outillage", "maconnerie"],
  },
];

export function findPost(slug: string) {
  return BLOG_POSTS.find((post) => post.slug === slug);
}

export function formatPostDate(value: string) {
  return new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "long", year: "numeric" }).format(new Date(value));
}
