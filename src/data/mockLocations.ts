import { Location } from '../types';

/**
 * Mock Locations for HITRO
 * Re-exported from mockData.ts for cleaner imports
 */

export const mockLocations: Location[] = [
  // Public marketplace locations (no owner)
  {
    id: 'l1',
    name: 'Studio Białe',
    address: 'ul. Kleczkowska 20-24, 50-227 Wrocław',
    type: 'studio',
    lat: 51.1079,
    lng: 17.0385,
    images: ['https://images.unsplash.com/photo-1497366216548-37526070297c?w=800'],
    pricePerHour: 150,
    amenities: ['Naturalne światło', 'Białe tło (cyclorama)', 'Profesjonalne oświetlenie', 'Garderoba', 'WiFi', 'Parking'],
    ownerId: null,
    isPublic: true
  },
  {
    id: 'l2',
    name: 'Rynek Wrocławski - Stary Rynek',
    address: 'Rynek, 50-101 Wrocław',
    type: 'outdoor',
    lat: 51.1097,
    lng: 17.0314,
    images: ['https://images.unsplash.com/photo-1568515387631-8b650bbcdb90?w=800'],
    pricePerHour: 0,
    amenities: ['Architektura historyczna', 'Widoki', 'Publiczny dostęp', 'Centrum miasta'],
    ownerId: null,
    isPublic: true
  },
  {
    id: 'l3',
    name: 'Concordia Design - Przestrzeń Kreatywna',
    address: 'pl. Solny 7-8, 50-062 Wrocław',
    type: 'venue',
    lat: 51.1102,
    lng: 17.0294,
    images: ['https://images.unsplash.com/photo-1497366811353-6870744d04b2?w=800'],
    pricePerHour: 200,
    amenities: ['Industrialny design', 'Wysokie sufity', 'Naturalne światło', 'Garderoba', 'Kuchnia', 'Parking'],
    ownerId: null,
    isPublic: true
  },
  {
    id: 'l4',
    name: 'Fabryka Fotografii',
    address: 'ul. Białowieska 56, 54-234 Wrocław',
    type: 'studio',
    lat: 51.1335,
    lng: 16.9335,
    images: ['https://images.unsplash.com/photo-1497366754035-f200968a6e72?w=800'],
    pricePerHour: 120,
    amenities: ['Profesjonalne oświetlenie', 'Przestrzeń loftowa', 'Sprzęt fotograficzny', 'Garderoba', 'WiFi', 'Parking'],
    ownerId: null,
    isPublic: true
  },
  {
    id: 'l5',
    name: 'Ostrów Tumski - Most Tumski',
    address: 'Most Tumski, 50-158 Wrocław',
    type: 'outdoor',
    lat: 51.1145,
    lng: 17.0445,
    images: ['https://images.unsplash.com/photo-1449824913935-59a10b8d2000?w=800'],
    pricePerHour: 0,
    amenities: ['Widok na Odrę', 'Zabytkowa dzielnica', 'Kłódki Miłości', 'Publiczny dostęp'],
    ownerId: null,
    isPublic: true
  },
  {
    id: 'l6',
    name: 'Hub 65 - Przestrzeń Event & Foto',
    address: 'ul. Księcia Witolda 65, 50-202 Wrocław',
    type: 'studio',
    lat: 51.1052,
    lng: 17.0547,
    images: ['https://images.unsplash.com/photo-1524758631624-e2822e304c36?w=800'],
    pricePerHour: 180,
    amenities: ['Cegła loftowa', 'Wysokie sufity', 'Sprzęt profesjonalny', 'Strefa makijażu', 'Parking', 'Catering'],
    ownerId: null,
    isPublic: true
  },
  {
    id: 'l7',
    name: 'Wyspa Słodowa - Bulwar Odry',
    address: 'Wyspa Słodowa, 50-266 Wrocław',
    type: 'outdoor',
    lat: 51.1079,
    lng: 17.0478,
    images: ['https://images.unsplash.com/photo-1519327232521-1ea2c736d34d?w=800'],
    pricePerHour: 0,
    amenities: ['Widoki na Odrę', 'Zieleń', 'Urban landscape', 'Publiczny dostęp'],
    ownerId: null,
    isPublic: true
  },
  // User-owned public locations (shared with marketplace)
  {
    id: 'l8',
    name: 'Akademia Fotografii Wrocław',
    address: 'ul. Świdnicka 53, 50-030 Wrocław',
    type: 'studio',
    lat: 51.1065,
    lng: 17.0294,
    images: ['https://images.unsplash.com/photo-1497366412874-3415097a27e7?w=800'],
    pricePerHour: 140,
    amenities: ['Naturalne światło', 'Białe tło', 'Zestaw oświetleniowy', 'Garderoba', 'Strefa kawy'],
    ownerId: 't1',
    isPublic: true
  },
  {
    id: 'l9',
    name: 'Centrum Kongresowe Wrocław',
    address: 'ul. Pawia 11, 53-227 Wrocław',
    type: 'venue',
    lat: 51.0960,
    lng: 17.0618,
    images: ['https://images.unsplash.com/photo-1497366858526-0766cadbe8fa?w=800'],
    pricePerHour: 300,
    amenities: ['Sprzęt video', 'Green screen', 'Kabina dźwiękowa', 'Sala edycji', 'Lobby', 'Parking'],
    ownerId: 't2',
    isPublic: true
  },
  // Private user locations (only visible to owner)
  {
    id: 'l10',
    name: 'Studio Domowe - Nadodrze',
    address: 'ul. Jedności Narodowej 117, 50-301 Wrocław',
    type: 'studio',
    lat: 51.1179,
    lng: 17.0208,
    images: ['https://images.unsplash.com/photo-1497366672149-e5e4b4d34eb3?w=800'],
    pricePerHour: 0,
    amenities: ['Podstawowe oświetlenie', 'Tło', 'WiFi'],
    ownerId: 't1',
    isPublic: false
  },
  {
    id: 'l11',
    name: 'Biuro Klienta - Sky Tower',
    address: 'ul. Powstańców Śląskich 95, 53-332 Wrocław',
    type: 'venue',
    lat: 51.0964,
    lng: 17.0328,
    images: ['https://images.unsplash.com/photo-1497366811353-6870744d04b2?w=800'],
    pricePerHour: 0,
    amenities: ['Sala konferencyjna', 'Przestrzeń biurowa', 'WiFi', 'Prywatny dostęp'],
    ownerId: 'c1',
    isPublic: false
  },
  {
    id: 'l12',
    name: 'Ogród Botaniczny - prywatna część',
    address: 'ul. Sienkiewicza 23, 50-335 Wrocław',
    type: 'outdoor',
    lat: 51.1118,
    lng: 17.0759,
    images: ['https://images.unsplash.com/photo-1519327232521-1ea2c736d34d?w=800'],
    pricePerHour: 0,
    amenities: ['Otoczenie roślinne', 'Naturalne światło', 'Prywatność', 'Sezonowe kwiaty'],
    ownerId: 't3',
    isPublic: false
  }
];
