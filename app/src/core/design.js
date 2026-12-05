// The design workspace model. Everything the customer chooses lives here so
// that save / compare / tailor-sheet / generation all read one object.
//
// Asset values are either data: URLs (local, never uploaded unless the user
// asks) or https signed URLs (from their private cloud account).

import { FABRIC_USES, SILHOUETTES, VIEWS, styleById } from './styles.js';

export const EXTRA_FABRIC_SLOTS = [
  { key: 'fabric2', useKey: 'fabricUse', label: 'Second fabric', help: 'Add lace, plain fabric, or a contrasting print.' },
  { key: 'fabric3', useKey: 'fabricUse3', label: 'Third fabric', help: 'Choose another fabric and where it goes.' },
  { key: 'fabric4', useKey: 'fabricUse4', label: 'Fourth fabric', help: 'Add a final contrasting fabric or trim.' },
];

export const ASSET_KEYS = ['fabric', 'fabric2', 'fabric3', 'fabric4', 'inspiration', 'garment', 'photo', 'generated'];
export const PHOTO_CONSENT_VERSION = 'ntoma-photo-consent-v1';

export function newDesign(overrides = {}) {
  return {
    // identity
    id: null, // set when saved to the cloud
    createdAt: null,

    // garment
    styleId: 'kaba-slit',
    sleeve: 'Short sleeves',
    neck: 'Round neck',
    length: 'Midi',
    silhouette: SILHOUETTES[0],
    top: 'Classic top',
    bottom: 'Straight skirt',
    details: [],
    description: '',
    view: VIEWS[0],
    fit: 'Regular',

    // fabrics & references
    fabric: null,
    fabric2: null,
    fabric3: null,
    fabric4: null,
    fabricUse: 'Top',
    fabricUse3: 'Skirt or trousers',
    fabricUse4: 'Sleeves',
    fabricAnalysis: '',
    inspiration: null,
    garment: null,
    generated: null,
    generatedAt: null,

    // character
    characterMode: 'character', // 'character' | 'photo'
    characterId: null,
    characterConsent: false, // explicit per-generation consent for synthetic character use
    photo: null,
    photoConsent: false,
    photoConsentVersion: null,
    photoConsentAt: null,

    // generation bookkeeping
    tryOnMode: 'Fabric to design',
    garmentCategory: 'Dress / one-piece',
    generationStatus: 'idle', // idle | working | done | error | blocked
    generationError: '',

    // tailoring
    measurements: {},
    notes: '',

    // saved design metadata
    favourite: false,
    assetPaths: null,

    ...overrides,
  };
}

/** Deep-ish clone that is safe for JSON storage. */
export function snapshotDesign(design) {
  return JSON.parse(JSON.stringify(design));
}

/** Fields persisted in the cloud `design` jsonb (assets go to Storage). */
export const DESIGN_FIELDS = [
  'styleId', 'sleeve', 'neck', 'length', 'silhouette', 'top', 'bottom',
  'details', 'description', 'view', 'fit', 'fabricUse', 'fabricUse3', 'fabricUse4',
  'fabricAnalysis', 'characterMode', 'characterId', 'tryOnMode', 'garmentCategory',
  'measurements', 'notes', 'favourite', 'generatedAt', 'createdAt',
];

/** Human labels used in the tailor sheet and PDF. */
export function designSheetLines(design, stylesById = styleById) {
  const style = stylesById(design.styleId);
  const extras = EXTRA_FABRIC_SLOTS.filter((s) => design[s.key]).map(
    (s) => `${s.label}: ${design[s.useKey]}`
  );
  return [
    `Style: ${style.name}`,
    `Sleeves: ${design.sleeve}; Neckline: ${design.neck}; Length: ${design.length}`,
    `Silhouette: ${design.silhouette}; Top: ${design.top}; Bottom: ${design.bottom}`,
    `Details: ${(design.details || []).join(', ') || 'None'}`,
    `Additional fabrics: ${extras.join('; ') || 'None'}`,
    `Idea: ${design.description || 'None'}`,
    `Fit preference: ${design.fit || 'Regular'}`,
    `Measurements (cm): ${
      Object.entries(design.measurements || {})
        .map(([k, v]) => `${k}: ${v}`)
        .join(', ') || 'Not supplied'
    }`,
    `Notes: ${design.notes || 'None'}`,
    'AI preview is design inspiration. A tailor must verify fit and construction before cutting.',
  ];
}

export const ALLOWED_FABRIC_USES = FABRIC_USES;

/** Basic validation of the garment fields before calling the generation API. */
export function validateDesignForGeneration(design) {
  const problems = [];
  if (!design.styleId) problems.push('Choose a style.');
  if (!design.fabric) problems.push('Add a fabric photo first.');
  if (design.characterMode === 'photo' && !design.photo) problems.push('Add your photo, or choose a Ntoma character.');
  if (design.characterMode === 'character' && !design.characterId) problems.push('Choose a character.');
  if (design.tryOnMode === 'Existing garment try-on' && !design.garment) problems.push('Add your finished garment photo.');
  return problems;
}
