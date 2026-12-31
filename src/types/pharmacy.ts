export type Language = 'hi' | 'en';

export type TemplateId = 'counter' | 'shelf' | 'register';

export type StoreKind = 'retail' | 'hospital';

export type MedicineCategory =
  | 'tablet'
  | 'syrup'
  | 'cream'
  | 'injection'
  | 'other';

export type DemoPageState =
  | 'live'
  | 'not-live'
  | 'unknown'
  | 'no-stock'
  | 'stale-stock'
  | 'closed'
  | 'slow-network'
  | 'offline';

export interface DailyHoursDto {
  /** 0 = Sunday, 1 = Monday, ..., 6 = Saturday */
  day: 0 | 1 | 2 | 3 | 4 | 5 | 6;
  closed?: boolean;
  open24h?: boolean;
  /** 24h HH:MM format in Asia/Kolkata (IST) */
  openTime?: string;
  /** 24h HH:MM format in Asia/Kolkata (IST) */
  closeTime?: string;
}

export interface LicenceDto {
  form20: string;
  form21: string;
  otherLabel?: string;
  otherNumber?: string;
  holderName: string;
  premisesAddress: string;
  validity: string;
}

export interface PharmacistDto {
  name: string;
  registrationNumber: string;
  photoUrl?: string;
}

export interface StoreCounterLinkDto {
  slug: string;
  shortCode: string;
  labelEn: string;
  labelHi: string;
}

/**
 * Canonical Store DTO — designed to be served directly from local data files
 * in the demo and seamlessly replaced by a NestJS + Supabase/PostgreSQL API later.
 */
export interface StoreDto {
  id: string;
  slug: string;
  shortCode: string;
  name: string;
  kind: StoreKind;
  counterName?: string;
  siblingCounters?: StoreCounterLinkDto[];
  city: string;
  state: string;
  fullAddress: string;
  mapQuery: string;
  /** Full Google Maps directions link; hide Directions button if omitted */
  directionsUrl?: string;
  /** E.164 phone number for tel: link; hide Call button if omitted */
  phone?: string;
  /** Digits-only international number for wa.me link; hide WhatsApp button if omitted */
  whatsapp?: string;
  defaultLanguage: Language;
  template: TemplateId;
  /** Main hex colour per store (auto-darkened if needed for WCAG AA contrast) */
  primaryColor: string;
  sellingRateEnabled: boolean;
  priceListEnabled: boolean;
  is24Hours?: boolean;
  hours: DailyHoursDto[];
  /** ISO date string (YYYY-MM-DD) when stock was last updated */
  stockUpdatedAt: string;
  licence: LicenceDto;
  pharmacists: PharmacistDto[];
  medicineCount: number;
  /** Static JSON file path for demo mode; replaced by API endpoint in NestJS mode */
  medicineDataPath: string;
}

/**
 * Canonical Medicine DTO mirroring the brief's CSV schema:
 * brand,generic,strength,form,pack,manufacturer,mrp,selling_rate,ptr,ptc,quantity,prescription
 * Note: `quantity` is never rendered directly — only derived boolean `inStock`.
 */
export interface MedicineDto {
  id: string;
  brand: string;
  generic: string;
  strength: string;
  form: string;
  category: MedicineCategory;
  pack: string;
  manufacturer: string;
  mrp: number;
  sellingRate: number;
  ptr: number;
  ptc: number;
  inStock: boolean;
  prescription: boolean;
}

/**
 * Compact tuple format stored in public/data/*.json so 10,000 medicines download
 * and parse in milliseconds even on a 4G mid-range phone.
 * [brand, generic, strength, form, categoryCode, pack, manufacturer, mrp, sellingRate, ptr, ptc, inStock(0|1), prescription(0|1)]
 */
export type CompactMedicineTuple = [
  brand: string,
  generic: string,
  strength: string,
  form: string,
  categoryCode: 't' | 's' | 'c' | 'i' | 'o',
  pack: string,
  manufacturer: string,
  mrp: number,
  sellingRate: number,
  ptr: number,
  ptc: number,
  inStock: 0 | 1,
  prescription: 0 | 1,
];

export interface ShortLinkRecord {
  code: string;
  slug: string;
  label: string;
}

export interface SearchResult {
  items: MedicineDto[];
  total: number;
  fuzzyTerm: string | null;
  searchMs: number;
}
