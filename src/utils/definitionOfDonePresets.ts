/**
 * Definition of Done (DoD) Presets
 * Pre-configured quality standards and completion criteria for different task types
 */

import { DefinitionOfDone, DoDPresetType } from '../App';

/**
 * Get DoD preset by type
 */
export function getDoDPreset(presetType: DoDPresetType): DefinitionOfDone {
  const presets: Record<DoDPresetType, DefinitionOfDone> = {
    SCREENPLAY: {
      id: 'preset-screenplay',
      presetType: 'SCREENPLAY',
      title: 'Screenplay / Script Completion',
      criteria: [
        'Script zawiera wszystkie wymagane sceny zgodnie z brief',
        'Format zgodny z standardem branżowym (fountain/celtx)',
        'Dialogi zgodne z brand voice i tonem marki',
        'Długość zgodna z wymaganiami (określona liczba minut/stron)',
        'Brak błędów ortograficznych i gramatycznych',
        'Uwzględnione feedback z briefu klienta',
        'Dodane tzw. "slug lines" (lokacje, czas)',
        'Zaakceptowane przez producenta/admina przed produkcją',
      ],
      deliverableFormat: 'PDF lub Fountain (.fountain)',
      qualityStandards: 'Zgodność z briefem klienta, profesjonalny format, dopracowany język',
      notes: 'Script musi być zatwierdzony przez klienta przed rozpoczęciem zdjęć. Maksymalnie 2 rundy poprawek.',
    },
    
    SHOT_LIST: {
      id: 'preset-shotlist',
      presetType: 'SHOT_LIST',
      title: 'Shot List Completion',
      criteria: [
        'Lista wszystkich ujęć (wide, medium, close-up itd.)',
        'Każde ujęcie opisane: numer, typ, opis, lokacja',
        'Sprzęt określony dla każdego ujęcia (kamera, lens, oświetlenie)',
        'Talent/aktorzy określeni dla każdego ujęcia',
        'Kolejność logiczna (optymalizacja lokacji i czasu)',
        'Uzgodnione z reżyserem/DoP',
        'Backup ujęcia dla kluczowych scen',
      ],
      deliverableFormat: 'Excel/Google Sheets lub PDF z tabelą',
      qualityStandards: 'Kompletna lista, czytelna, gotowa do realizacji na planie',
      notes: 'Shot list musi być gotowy minimum 2 dni przed dniem zdjęciowym.',
    },
    
    SHOOT_DAY: {
      id: 'preset-shootday',
      presetType: 'SHOOT_DAY',
      title: 'Shoot Day Completion',
      criteria: [
        'Wszystkie ujęcia z shot list zrealizowane',
        'Materiał zarchiwizowany (backup na 2 nośnikach)',
        'Audio zsynchronizowane z wideo',
        'Ilość materiału: minimum 3:1 ratio (3x więcej niż finalny cut)',
        'Jakość techniczna potwierdzona (ostrość, ekspozycja, sound)',
        'Backup karty SD/dyski przekazane do bezpiecznego miejsca',
        'Notatki ze zdjęć uzupełnione (problemy, specjalne uwagi)',
        'Klient/admin poinformowany o zakończeniu',
      ],
      deliverableFormat: 'Materiał na dysku/chmurze + raport z dnia zdjęciowego',
      qualityStandards: 'Pełny materiał zgodny z shot list, backup wykonany, jakość techniczna OK',
      notes: 'Materiał musi być zabezpieczony i zarchiwizowany tego samego dnia.',
    },
    
    EDITING: {
      id: 'preset-editing',
      presetType: 'EDITING',
      title: 'Editing Completion',
      criteria: [
        'Montaż zgodny z briefem i założeniami (długość, ton, tempo)',
        'Wszystkie ujęcia wykorzystane zgodnie z planem',
        'Smooth przejścia i płynna narracja',
        'Muzyka/SFX dobrane i zgranie (jeśli wymagane)',
        'Podstawowy color grading wykonany (jeśli w zakresie)',
        'Tekst/grafika dodane (lower thirds, tytuły)',
        'Export w wymaganym formacie i rozdzielczości',
        'Backup projektu wykonany',
      ],
      deliverableFormat: 'Wideo (MP4/ProRes/H.264) + link do preview (Vimeo/Frame.io)',
      qualityStandards: 'Zgodność z briefem, płynna narracja, jakość techniczna zgodna z standardem produkcji',
      notes: 'Klient ma prawo do 2 rund poprawek. Każda kolejna runda wymaga dodatkowej zgody admina.',
    },
    
    COLOR_GRADING: {
      id: 'preset-color',
      presetType: 'COLOR_GRADING',
      title: 'Color Grading Completion',
      criteria: [
        'Color grading zgodny z visual style briefu',
        'Spójność kolorystyczna we wszystkich ujęciach',
        'Balans bieli skorygowany',
        'Ekspozycja wyrównana (żadne ujęcie za jasne/ciemne)',
        'Skin tones naturalne i spójne',
        'Look zgodny z referencjami od klienta',
        'Export w formacie master (ProRes 422 HQ lub lepszy)',
        'LUT/preset użyty opisany i zapisany',
      ],
      deliverableFormat: 'Wideo master (ProRes 422 HQ / DaVinci format) + LUT (jeśli custom)',
      qualityStandards: 'Profesjonalny look, spójność, zgodność z briefem i referencjami',
      notes: 'Color grading musi być zatwierdzony przez klienta przed finalnym exportem.',
    },
    
    SOUND_DESIGN: {
      id: 'preset-sound',
      presetType: 'SOUND_DESIGN',
      title: 'Sound Design / Mixing Completion',
      criteria: [
        'Audio zmixowane i wybalansowane (dialog, muzyka, SFX)',
        'Poziomy audio zgodne z standardami (-3dB headroom)',
        'Usunięte szumy i zakłócenia',
        'SFX dodane tam, gdzie potrzeba',
        'Muzyka zgranie z obrazem i nastrojem',
        'Przejścia dźwiękowe płynne',
        'Export audio master w wysokiej jakości (48kHz/24bit)',
        'Backup projektu audio wykonany',
      ],
      deliverableFormat: 'Audio master (WAV 48kHz/24bit) + mixdown w formacie projektu wideo',
      qualityStandards: 'Profesjonalny mix, czytelny dialog, balans muzyki i SFX',
      notes: 'Sound mix musi być wykonany przed finalnym exportem całego projektu.',
    },
    
    DELIVERY: {
      id: 'preset-delivery',
      presetType: 'DELIVERY',
      title: 'Final Delivery / Export Completion',
      criteria: [
        'Wszystkie formaty exportu wykonane (zgodnie z zamówieniem)',
        'Jakość techniczna sprawdzona (brak artefaktów, poprawna rozdzielczość)',
        'Pliki nazwane zgodnie z konwencją',
        'Wszystkie deliverable przetestowane (odtwarzają się poprawnie)',
        'Upload do chmury/serwera wykonany',
        'Klient otrzymał linki/dostęp do plików',
        'Backup master + projekt wykonany',
        'Dokumentacja projektu uzupełniona (technical specs)',
      ],
      deliverableFormat: 'Wszystkie wymagane formaty (4K, 1080p, 9:16, itp.) + master',
      qualityStandards: 'Wszystkie deliverable zgodne z zamówieniem, jakość techniczna idealna, dostęp dla klienta',
      notes: 'Klient musi potwierdzić odbiór plików. Backup musi być przechowywany przez min. 30 dni.',
    },
  };
  
  return presets[presetType];
}

/**
 * Get all available DoD presets
 */
export function getAllDoDPresets(): DefinitionOfDone[] {
  const presetTypes: DoDPresetType[] = [
    'SCREENPLAY',
    'SHOT_LIST',
    'SHOOT_DAY',
    'EDITING',
    'COLOR_GRADING',
    'SOUND_DESIGN',
    'DELIVERY',
  ];
  
  return presetTypes.map(type => getDoDPreset(type));
}

/**
 * Get preset type from task execution module type
 */
export function getPresetTypeFromModuleType(moduleType: string): DoDPresetType | null {
  const mapping: Record<string, DoDPresetType> = {
    'SCREENPLAY': 'SCREENPLAY',
    'SHOT_LIST': 'SHOT_LIST',
    'SHOOT_DAY': 'SHOOT_DAY',
    'EDITING': 'EDITING',
    'COLOR_GRADING': 'COLOR_GRADING',
    'SOUND_DESIGN': 'SOUND_DESIGN',
    'DELIVERY_EXPORT': 'DELIVERY',
  };
  
  return mapping[moduleType] || null;
}

/**
 * Create custom DoD from preset with modifications
 */
export function createCustomDoD(
  presetType: DoDPresetType,
  customizations: {
    additionalCriteria?: string[];
    removeCriteria?: string[];
    customDeliverableFormat?: string;
    customQualityStandards?: string;
    customNotes?: string;
  }
): DefinitionOfDone {
  const preset = getDoDPreset(presetType);
  
  let criteria = [...preset.criteria];
  
  // Add custom criteria
  if (customizations.additionalCriteria) {
    criteria = [...criteria, ...customizations.additionalCriteria];
  }
  
  // Remove criteria
  if (customizations.removeCriteria) {
    criteria = criteria.filter(c => !customizations.removeCriteria?.includes(c));
  }
  
  return {
    ...preset,
    id: `custom-${Date.now()}`,
    criteria,
    deliverableFormat: customizations.customDeliverableFormat || preset.deliverableFormat,
    qualityStandards: customizations.customQualityStandards || preset.qualityStandards,
    notes: customizations.customNotes || preset.notes,
  };
}
