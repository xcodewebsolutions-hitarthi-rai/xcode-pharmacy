import type { ShortLinkRecord, StoreDto } from '@/types/pharmacy';

/**
 * Single source of truth for demo pharmacy stores.
 * Replace the dummy phone / WhatsApp numbers and map links here before sharing live.
 * In production, this data will come from a NestJS + Supabase/PostgreSQL backend.
 */
export const DEMO_STORES: StoreDto[] = [
  {
    id: 'shanti',
    slug: 'shanti-medical-store',
    shortCode: 'SHNT01',
    name: 'Shanti Medical Store',
    kind: 'retail',
    city: 'Lucknow',
    state: 'Uttar Pradesh',
    fullAddress: 'Shop 14, Ground Floor, Hazratganj Market Road, Lucknow, Uttar Pradesh 226001',
    mapQuery: 'Hazratganj, Lucknow, Uttar Pradesh 226001',
    directionsUrl: 'https://www.google.com/maps/search/?api=1&query=Hazratganj+Lucknow+Uttar+Pradesh+226001',
    // Dummy Indian numbers — replace with real numbers provided by the client
    phone: '+919876500001',
    whatsapp: '919876500001',
    defaultLanguage: 'hi',
    template: 'counter',
    primaryColor: '#156D3F', // Pharmacy green
    sellingRateEnabled: false,
    priceListEnabled: false,
    hours: [
      { day: 0, closed: true }, // Closed Sunday
      { day: 1, openTime: '09:00', closeTime: '21:00' },
      { day: 2, openTime: '09:00', closeTime: '21:00' },
      { day: 3, openTime: '09:00', closeTime: '21:00' },
      { day: 4, openTime: '09:00', closeTime: '21:00' },
      { day: 5, openTime: '09:00', closeTime: '21:00' },
      { day: 6, openTime: '09:00', closeTime: '21:00' },
    ],
    stockUpdatedAt: '2026-12-30',
    licence: {
      form20: 'SAMPLE-20-0001',
      form21: 'SAMPLE-21-0001',
      holderName: 'Ramesh Kumar Verma',
      premisesAddress: 'Shop 14, Ground Floor, Hazratganj Market Road, Lucknow, UP 226001',
      validity: '01 Apr 2024 – 31 Mar 2029 (SAMPLE)',
    },
    pharmacists: [
      {
        name: 'Ramesh Kumar Verma',
        registrationNumber: 'UP-SAMPLE-4821',
      },
    ],
    medicineCount: 60,
    medicineDataPath: '/data/medicines-shanti.json',
  },
  {
    id: 'ganga',
    slug: 'ganga-medical-store',
    shortCode: 'GNGA02',
    name: 'Ganga Medical Store',
    kind: 'retail',
    city: 'Kanpur',
    state: 'Uttar Pradesh',
    fullAddress: '28/4, Civil Lines Main Crossing, Near Parade Ground, Kanpur, Uttar Pradesh 208001',
    mapQuery: 'Civil Lines, Kanpur, Uttar Pradesh 208001',
    directionsUrl: 'https://www.google.com/maps/search/?api=1&query=Civil+Lines+Kanpur+Uttar+Pradesh+208001',
    // Dummy Indian numbers — replace with real numbers provided by the client
    phone: '+919876500002',
    whatsapp: '919876500002',
    defaultLanguage: 'hi',
    template: 'shelf',
    primaryColor: '#17509A', // Blue
    sellingRateEnabled: true,
    priceListEnabled: false,
    hours: [
      { day: 0, openTime: '08:00', closeTime: '22:00' },
      { day: 1, openTime: '08:00', closeTime: '22:00' },
      { day: 2, openTime: '08:00', closeTime: '22:00' },
      { day: 3, openTime: '08:00', closeTime: '22:00' },
      { day: 4, openTime: '08:00', closeTime: '22:00' },
      { day: 5, openTime: '08:00', closeTime: '22:00' },
      { day: 6, openTime: '08:00', closeTime: '22:00' },
    ],
    stockUpdatedAt: '2026-12-30',
    licence: {
      form20: 'SAMPLE-20-0002',
      form21: 'SAMPLE-21-0002',
      holderName: 'Sunita Sharma',
      premisesAddress: '28/4, Civil Lines Main Crossing, Kanpur, UP 208001',
      validity: '15 Jun 2023 – 14 Jun 2028 (SAMPLE)',
    },
    pharmacists: [
      {
        name: 'Sunita Sharma',
        registrationNumber: 'UP-SAMPLE-5104',
      },
      {
        name: 'Arvind Mishra',
        registrationNumber: 'UP-SAMPLE-6239',
      },
    ],
    medicineCount: 500,
    medicineDataPath: '/data/medicines-ganga.json',
  },
  {
    id: 'sanjeevani-opd',
    slug: 'sanjeevani-hospital-opd',
    shortCode: 'SNJV03',
    name: 'Sanjeevani Hospital Pharmacy',
    kind: 'hospital',
    counterName: 'Counter 1 — OPD Pharmacy',
    siblingCounters: [
      {
        slug: 'sanjeevani-hospital-opd',
        shortCode: 'SNJV03',
        labelEn: 'Counter 1 — OPD',
        labelHi: 'काउंटर 1 — ओपीडी',
      },
      {
        slug: 'sanjeevani-hospital-ipd',
        shortCode: 'SNJV04',
        labelEn: 'Counter 2 — IPD / Emergency',
        labelHi: 'काउंटर 2 — आईपीडी / इमरजेंसी',
      },
    ],
    city: 'Varanasi',
    state: 'Uttar Pradesh',
    fullAddress: 'Ground Floor, OPD Block, Lanka Main Road, Varanasi, Uttar Pradesh 221005',
    mapQuery: 'Lanka, Varanasi, Uttar Pradesh 221005',
    directionsUrl: 'https://www.google.com/maps/search/?api=1&query=Lanka+Varanasi+Uttar+Pradesh+221005',
    // Dummy Indian numbers — replace with real numbers provided by the client
    phone: '+919876500003',
    whatsapp: '919876500003',
    defaultLanguage: 'hi',
    template: 'register',
    primaryColor: '#0E5E63', // Dark teal
    sellingRateEnabled: false,
    priceListEnabled: true,
    is24Hours: true,
    hours: [
      { day: 0, open24h: true },
      { day: 1, open24h: true },
      { day: 2, open24h: true },
      { day: 3, open24h: true },
      { day: 4, open24h: true },
      { day: 5, open24h: true },
      { day: 6, open24h: true },
    ],
    stockUpdatedAt: '2026-12-31',
    licence: {
      form20: 'SAMPLE-20-0003A',
      form21: 'SAMPLE-21-0003A',
      otherLabel: 'Hospital Pharmacy Permit',
      otherNumber: 'SAMPLE-HP-VNS-01',
      holderName: 'Sanjeevani Health Trust',
      premisesAddress: 'Ground Floor, OPD Block, Lanka Main Road, Varanasi, UP 221005',
      validity: '01 Jan 2025 – 31 Dec 2029 (SAMPLE)',
    },
    pharmacists: [
      {
        name: 'Priya Tiwari',
        registrationNumber: 'UP-SAMPLE-7741',
      },
    ],
    medicineCount: 10000,
    medicineDataPath: '/data/medicines-sanjeevani-opd.json',
  },
  {
    id: 'sanjeevani-ipd',
    slug: 'sanjeevani-hospital-ipd',
    shortCode: 'SNJV04',
    name: 'Sanjeevani Hospital Pharmacy',
    kind: 'hospital',
    counterName: 'Counter 2 — IPD & Emergency',
    siblingCounters: [
      {
        slug: 'sanjeevani-hospital-opd',
        shortCode: 'SNJV03',
        labelEn: 'Counter 1 — OPD',
        labelHi: 'काउंटर 1 — ओपीडी',
      },
      {
        slug: 'sanjeevani-hospital-ipd',
        shortCode: 'SNJV04',
        labelEn: 'Counter 2 — IPD / Emergency',
        labelHi: 'काउंटर 2 — आईपीडी / इमरजेंसी',
      },
    ],
    city: 'Varanasi',
    state: 'Uttar Pradesh',
    fullAddress: 'Emergency Wing, First Corridor, Lanka Main Road, Varanasi, Uttar Pradesh 221005',
    mapQuery: 'Lanka, Varanasi, Uttar Pradesh 221005',
    directionsUrl: 'https://www.google.com/maps/search/?api=1&query=Lanka+Varanasi+Uttar+Pradesh+221005',
    // Dummy Indian numbers — replace with real numbers provided by the client
    phone: '+919876500004',
    whatsapp: '919876500004',
    defaultLanguage: 'hi',
    template: 'register',
    primaryColor: '#0E5E63', // Dark teal
    sellingRateEnabled: false,
    priceListEnabled: true,
    is24Hours: true,
    hours: [
      { day: 0, open24h: true },
      { day: 1, open24h: true },
      { day: 2, open24h: true },
      { day: 3, open24h: true },
      { day: 4, open24h: true },
      { day: 5, open24h: true },
      { day: 6, open24h: true },
    ],
    stockUpdatedAt: '2026-12-31',
    licence: {
      form20: 'SAMPLE-20-0003B',
      form21: 'SAMPLE-21-0003B',
      otherLabel: 'Hospital Pharmacy Permit',
      otherNumber: 'SAMPLE-HP-VNS-02',
      holderName: 'Sanjeevani Health Trust',
      premisesAddress: 'Emergency Wing, First Corridor, Lanka Main Road, Varanasi, UP 221005',
      validity: '01 Jan 2025 – 31 Dec 2029 (SAMPLE)',
    },
    pharmacists: [
      {
        name: 'Manoj Kumar Gupta',
        registrationNumber: 'UP-SAMPLE-7742',
      },
    ],
    medicineCount: 1000,
    medicineDataPath: '/data/medicines-sanjeevani-ipd.json',
  },
];

export const SHORT_LINKS: ShortLinkRecord[] = DEMO_STORES.map((store) => ({
  code: store.shortCode,
  slug: store.slug,
  label: store.counterName ? `${store.name} (${store.counterName})` : store.name,
}));

/**
 * Legacy / convenience alias slugs kept separate from short links.
 */
export const SLUG_ALIASES: Record<string, string> = {
  'sanjeevani-hospital': 'sanjeevani-hospital-opd',
  'sanjeevani-hospital-pharmacy': 'sanjeevani-hospital-opd',
};
