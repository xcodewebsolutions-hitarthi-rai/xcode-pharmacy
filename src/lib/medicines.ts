import type { CompactMedicineTuple, MedicineCategory, MedicineDto } from '@/types/pharmacy';

const CATEGORY_MAP: Record<CompactMedicineTuple[4], MedicineCategory> = {
  t: 'tablet',
  s: 'syrup',
  c: 'cream',
  i: 'injection',
  o: 'other',
};

export function inflateMedicines(tuples: CompactMedicineTuple[], storeId: string): MedicineDto[] {
  const result = new Array<MedicineDto>(tuples.length);
  for (let i = 0; i < tuples.length; i++) {
    const t = tuples[i];
    result[i] = {
      id: `${storeId}-${i}`,
      brand: t[0],
      generic: t[1],
      strength: t[2],
      form: t[3],
      category: CATEGORY_MAP[t[4]] ?? 'other',
      pack: t[5],
      manufacturer: t[6],
      mrp: t[7],
      sellingRate: t[8],
      ptr: t[9],
      ptc: t[10],
      inStock: t[11] === 1,
      prescription: t[12] === 1,
    };
  }
  // Brief rule: list in-stock medicines first, then out-of-stock.
  result.sort((a, b) => Number(b.inStock) - Number(a.inStock));
  return result;
}

/**
 * Formats a positive INR amount. Returns null for empty, NaN, or <= 0 so ₹0 is never shown.
 */
export function formatPrice(amount: number | null | undefined): string | null {
  if (typeof amount !== 'number' || !Number.isFinite(amount) || amount <= 0) {
    return null;
  }
  const hasDecimals = Math.abs(amount - Math.round(amount)) > 0.001;
  return `₹${amount.toLocaleString('en-IN', {
    minimumFractionDigits: hasDecimals ? 2 : 0,
    maximumFractionDigits: 2,
  })}`;
}

export function buildWhatsAppUrl(whatsappDigits: string | undefined, message: string): string | null {
  if (!whatsappDigits) return null;
  const cleaned = whatsappDigits.replace(/\D/g, '');
  if (!cleaned) return null;
  return `https://wa.me/${cleaned}?text=${encodeURIComponent(message)}`;
}

export function buildTelUrl(phone: string | undefined): string | null {
  if (!phone) return null;
  const cleaned = phone.replace(/[^\d+]/g, '');
  if (!cleaned) return null;
  return `tel:${cleaned}`;
}

export function getInitials(name: string): string {
  const words = name
    .replace(/^(dr\.?|mr\.?|mrs\.?|ms\.?)\s+/i, '')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (words.length === 0) return 'RX';
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return `${words[0][0]}${words[words.length - 1][0]}`.toUpperCase();
}
