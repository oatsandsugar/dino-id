/**
 * Evolutionary Relatives Tree (Cladogram)
 * Kept intentionally separate from the visual quiz so parents and kids can see
 * that visual lookalikes (e.g. Spinosaurus vs. Dimetrodon, Saltasaurus vs. Ankylosaurus,
 * Pteranodon vs. Confuciusornis) are NOT close evolutionary relatives.
 */

export const RELATIVES_TREE = [
  {
    id: 'amniotes-synapsida',
    title: 'Synapsids (Early Mammal Relatives)',
    subtitle: 'NOT dinosaurs — closer to you and dogs than to T. rex!',
    isDinosaurBranch: false,
    accent: 'non-dino',
    branches: [
      {
        title: 'Sphenacodonts (Sail-backed Permian predators)',
        note: 'Sprawling stance, differentiated teeth, tall neural-spine sail.',
        animalIds: ['dimetrodon'],
      },
    ],
  },
  {
    id: 'marine-reptiles',
    title: 'Mesozoic Marine Reptiles',
    subtitle: 'NOT dinosaurs — three separate reptile groups that returned to the sea',
    isDinosaurBranch: false,
    accent: 'non-dino',
    branches: [
      {
        title: 'Ichthyosaurs (Fish-shaped swimmers)',
        note: 'Evolved dolphin-like bodies and dorsal fins independently.',
        animalIds: ['ichthyosaurus'],
      },
      {
        title: 'Plesiosaurs & Pliosaurs (Four-paddle swimmers)',
        note: 'Long-necked plesiosaurs and giant-headed pliosaurs.',
        animalIds: ['plesiosaurus', 'kronosaurus'],
      },
      {
        title: 'Mosasaurs (Giant sea lizards)',
        note: 'True lizards (squamates) closely related to monitor lizards and snakes.',
        animalIds: ['mosasaurus'],
      },
    ],
  },
  {
    id: 'archosaur-croc-line',
    title: 'Pseudosuchia (Crocodile Line)',
    subtitle: 'NOT dinosaurs — cousins of dinosaurs that share an Archosaur ancestor',
    isDinosaurBranch: false,
    accent: 'non-dino',
    branches: [
      {
        title: 'Upright Land Croc Relatives',
        note: 'Walked with legs tucked under their bodies — easy to mistake for dinosaurs!',
        animalIds: ['araripesuchus', 'postosuchus'],
      },
      {
        title: 'Giant Crocodyliforms',
        note: 'Sprawling amphibious ambush predators.',
        animalIds: ['deinosuchus'],
      },
    ],
  },
  {
    id: 'archosaur-pterosaurs',
    title: 'Pterosaurs (Flying Reptiles)',
    subtitle: 'NOT dinosaurs — closest flying cousins of dinosaurs, with stretched skin wings',
    isDinosaurBranch: false,
    accent: 'non-dino',
    branches: [
      {
        title: 'Early Long-Tailed Pterosaurs',
        note: 'Toothed jaws and long stiff tails (sometimes with a diamond tip vane).',
        animalIds: ['dimorphodon', 'rhamphorhynchus'],
      },
      {
        title: 'Later Short-Tailed Pterosaurs (Pterodactyloidea)',
        note: 'Short tails, often huge wingspans and dramatic head crests or toothless beaks.',
        animalIds: ['pteranodon', 'quetzalcoatlus', 'zhejiangopterus', 'anhanguera'],
      },
    ],
  },
  {
    id: 'dinosaurs-ornithischia',
    title: 'Dinosaurs · Ornithischia (Bird-Hipped Plant-Eaters)',
    subtitle: 'True dinosaurs — includes horned, armored, plated, and duck-billed dinosaurs',
    isDinosaurBranch: true,
    accent: 'dino',
    branches: [
      {
        title: 'Thyreophora: Plated & Armored Dinosaurs',
        note: 'Stegosaurs (upright plates & tail spikes) and Ankylosaurs (flat skin armor).',
        animalIds: ['stegosaurus', 'kentrosaurus', 'ankylosaurus', 'edmontonia', 'chuanqilong'],
      },
      {
        title: 'Marginocephalia: Horned & Dome-Headed Dinosaurs',
        note: 'Ceratopsians (neck shields and horns) and Pachycephalosaurs (thick skull domes).',
        animalIds: ['triceratops', 'kosmoceratops', 'styracosaurus', 'chasmosaurus', 'pachyrhinosaurus', 'protoceratops', 'pachycephalosaurus'],
      },
      {
        title: 'Ornithopoda: Duckbills & Beaked Plant-Eaters',
        note: 'Iguanodonts, Australian ornithopods, and crested/flat-headed duckbills.',
        animalIds: ['iguanodon', 'muttaburrasaurus', 'ouranosaurus', 'parasaurolophus', 'corythosaurus', 'lambeosaurus', 'edmontosaurus'],
      },
    ],
  },
  {
    id: 'dinosaurs-sauropoda',
    title: 'Dinosaurs · Sauropodomorpha (Long-Necked Dinosaurs)',
    subtitle: 'True dinosaurs — includes armored titanosaurs like Saltasaurus (NOT close to Ankylosaurus!)',
    isDinosaurBranch: true,
    accent: 'dino',
    branches: [
      {
        title: 'Early Two-Legged Long Necks',
        note: 'Triassic ancestors of the giant four-legged sauropods.',
        animalIds: ['plateosaurus'],
      },
      {
        title: 'Diplodocids (Whip-Tailed Giants)',
        note: 'Low narrow skulls and long whip-like tails.',
        animalIds: ['diplodocus', 'apatosaurus'],
      },
      {
        title: 'Macronarians & Titanosaurs',
        note: 'Boxy-muzzled Camarasaurus, high-shouldered brachiosaurs, and armored Saltasaurus.',
        animalIds: ['camarasaurus', 'brachiosaurus', 'giraffatitan', 'saltasaurus', 'argentinosaurus'],
      },
    ],
  },
  {
    id: 'dinosaurs-theropoda',
    title: 'Dinosaurs · Theropoda (Meat-Eaters, Raptors & Birds!)',
    subtitle: 'True dinosaurs — birds like Confuciusornis (and modern birds!) evolved right inside this branch',
    isDinosaurBranch: true,
    accent: 'dino',
    branches: [
      {
        title: 'Early & Horned Theropods',
        note: 'Early predators, nose-horned Ceratosaurus, and bull-horned Carnotaurus.',
        animalIds: ['coelophysis', 'dilophosaurus', 'ceratosaurus', 'carnotaurus'],
      },
      {
        title: 'Spinosaurids & Big-Clawed Carnosaurs',
        note: 'Fish-eating Spinosaurus/Baryonyx, Allosaurus, Giganotosaurus, and big-handed Australovenator.',
        animalIds: ['spinosaurus', 'baryonyx', 'allosaurus', 'giganotosaurus', 'australovenator'],
      },
      {
        title: 'Tyrannosaurs & Ostrich/Plant-Eating Theropods',
        note: 'T. rex, fast toothless Gallimimus, pot-bellied Therizinosaurus, and Oviraptor.',
        animalIds: ['tyrannosaurus', 'gallimimus', 'therizinosaurus', 'oviraptor'],
      },
      {
        title: 'Paraves: Raptors & Early Birds (Living Dinosaurs!)',
        note: 'Sickle-clawed raptors, four-winged Microraptor/Anchiornis, and true early birds.',
        animalIds: ['velociraptor', 'deinonychus', 'microraptor', 'anchiornis', 'archaeopteryx', 'confuciusornis'],
      },
    ],
  },
];

export const LOOKALIKE_CONTRASTS = [
  {
    pair: ['spinosaurus', 'dimetrodon'],
    headline: 'Both have giant sails — 180 million years apart!',
    explanation: 'Spinosaurus was a Cretaceous dinosaur; Dimetrodon was a Permian mammal relative that went extinct before dinosaurs even existed.',
  },
  {
    pair: ['saltasaurus', 'ankylosaurus'],
    headline: 'Both have bony armor in their skin — totally different branches!',
    explanation: 'Saltasaurus is a long-necked sauropod that evolved skin armor completely independently from Ankylosaurus.',
  },
  {
    pair: ['pteranodon', 'confuciusornis'],
    headline: 'Both flew — only one is a dinosaur!',
    explanation: 'Confuciusornis is an early bird (a true feathered dinosaur); Pteranodon is a skin-winged pterosaur, a flying cousin outside Dinosauria.',
  },
  {
    pair: ['araripesuchus', 'velociraptor'],
    headline: 'Both walked with legs tucked under the body!',
    explanation: 'Araripesuchus ("DogCroc") evolved an upright stance inside the crocodile line, completely separate from dinosaurs.',
  },
];
