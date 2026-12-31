import type { MedicineCategory, MedicineDto, SearchResult } from '@/types/pharmacy';

export type FilterKey = 'all' | 'inStock' | MedicineCategory;

/**
 * Common Hindi (Devanagari) medicine terms & symptom aliases mapped to generic English terms.
 * This ensures exact hits for commonly typed Hindi names like "पैरासिटामोल" or "पेरासिटामोल".
 */
const HINDI_ALIAS_MAP: Record<string, string> = {
  'पैरासिटामोल': 'paracetamol',
  'पेरासिटामोल': 'paracetamol',
  'पेरासीटामोल': 'paracetamol',
  'पैरासीटामोल': 'paracetamol',
  'अजिथ्रोमाइसिन': 'azithromycin',
  'एजिथ्रोमाइसिन': 'azithromycin',
  'एज़ीथ्रोमाइसिन': 'azithromycin',
  'पैंटोप्राज़ोल': 'pantoprazole',
  'पैंटोप्राजोल': 'pantoprazole',
  'पेंटोप्राजोल': 'pantoprazole',
  'डाइक्लोफेनाक': 'diclofenac',
  'डाइक्लोफ़ेनाक': 'diclofenac',
  'डिक्लोफेनाक': 'diclofenac',
  'ओआरएस': 'oral rehydration',
  'ओ आर एस': 'oral rehydration',
  'आइबुप्रोफेन': 'ibuprofen',
  'इबुप्रोफेन': 'ibuprofen',
  'सिट्रिज़ीन': 'cetirizine',
  'सिट्रिजीन': 'cetirizine',
  'सेटीरीजीन': 'cetirizine',
  'अमोक्सिसिलिन': 'amoxicillin',
  'एमोक्सिसिलिन': 'amoxicillin',
  'मेटफॉर्मिन': 'metformin',
  'मेटफ़ॉर्मिन': 'metformin',
  'एटोरवास्टेटिन': 'atorvastatin',
  'एम्लोडिपाइन': 'amlodipine',
  'ओमेप्राज़ोल': 'omeprazole',
  'ओमेप्राजोल': 'omeprazole',
  'रैनिटिडाइन': 'ranitidine',
  'लेवोसिट्रिजीन': 'levocetirizine',
  'मोंटेलुकास्ट': 'montelukast',
  'सेफिक्सिम': 'cefixime',
  'सिप्रोफ्लोक्सासिन': 'ciprofloxacin',
  'विटामिन': 'vitamin',
  'कैल्शियम': 'calcium',
  'आयरन': 'iron',
  'इंसुलिन': 'insulin',
  'सिरप': 'syrup',
  'गोली': 'tablet',
  'टैबलेट': 'tablet',
  'क्रीम': 'cream',
  'जेल': 'gel',
  'इंजेक्शन': 'injection',
  'कैप्सूल': 'capsule',
  'बुखार': 'paracetamol',
  'सिरदर्द': 'paracetamol',
  'एसिडिटी': 'pantoprazole',
  'गैस': 'pantoprazole',
  'दर्द': 'diclofenac',
  'एलर्जी': 'cetirizine',
  'खांसी': 'cough',
  'जुकाम': 'cetirizine',
};

const DEVANAGARI_REGEX = /[\u0900-\u097F]/;

const DEV_CONSONANTS: Record<string, string> = {
  क: 'k', ख: 'kh', ग: 'g', घ: 'gh', ङ: 'ng',
  च: 'ch', छ: 'chh', ज: 'j', झ: 'jh', ञ: 'ny',
  ट: 't', ठ: 'th', ड: 'd', ढ: 'dh', ण: 'n',
  त: 't', थ: 'th', द: 'd', ध: 'dh', न: 'n',
  प: 'p', फ: 'ph', ब: 'b', भ: 'bh', म: 'm',
  य: 'y', र: 'r', ल: 'l', व: 'v', श: 'sh',
  ष: 'sh', स: 's', ह: 'h', ळ: 'l',
  क़: 'q', ख़: 'kh', ग़: 'g', ज़: 'z', ड़: 'r', ढ़: 'rh', फ़: 'f',
};

const DEV_VOWELS: Record<string, string> = {
  अ: 'a', आ: 'a', इ: 'i', ई: 'i', उ: 'u', ऊ: 'u',
  ऋ: 'ri', ए: 'e', ऐ: 'ai', ओ: 'o', औ: 'au',
};

const DEV_MATRAS: Record<string, string> = {
  'ा': 'a', 'ि': 'i', 'ी': 'i', 'ु': 'u', 'ू': 'u',
  'ृ': 'ri', 'े': 'e', 'ै': 'ai', 'ो': 'o', 'ौ': 'au',
};

function transliterateDevanagari(input: string): string {
  const chars = Array.from(input);
  let out = '';
  for (let i = 0; i < chars.length; i++) {
    const ch = chars[i];
    const next = chars[i + 1];
    // Handle nukta combinations (e.g., ज़)
    if (next === '\u093C' && DEV_CONSONANTS[ch + next]) {
      const base = DEV_CONSONANTS[ch + next];
      const after = chars[i + 2];
      if (after === '\u094D') {
        out += base;
        i += 2;
      } else if (after && DEV_MATRAS[after]) {
        out += base + DEV_MATRAS[after];
        i += 2;
      } else {
        out += base + 'a';
        i += 1;
      }
      continue;
    }
    if (DEV_CONSONANTS[ch]) {
      if (next === '\u094D') {
        out += DEV_CONSONANTS[ch];
        i += 1;
      } else if (next && DEV_MATRAS[next]) {
        out += DEV_CONSONANTS[ch] + DEV_MATRAS[next];
        i += 1;
      } else {
        // Skip trailing schwa at word end
        const isWordEnd = !next || /\s/.test(next);
        out += DEV_CONSONANTS[ch] + (isWordEnd ? '' : 'a');
      }
    } else if (DEV_VOWELS[ch]) {
      out += DEV_VOWELS[ch];
    } else if (DEV_MATRAS[ch]) {
      out += DEV_MATRAS[ch];
    } else if (ch === 'ं' || ch === 'ँ') {
      out += 'n';
    } else if (ch === 'ः') {
      out += 'h';
    } else if (ch === 'ॉ') {
      out += 'o';
    } else if (ch === 'ॅ') {
      out += 'e';
    } else if (ch !== '\u094D' && ch !== '\u093C') {
      out += ch;
    }
  }
  return out;
}

function normalizeText(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function resolveHindiQuery(raw: string): { latinQuery: string; mappedFromHindi: boolean } {
  const trimmed = raw.trim().replace(/\s+/g, ' ');
  if (!DEVANAGARI_REGEX.test(trimmed)) {
    return { latinQuery: normalizeText(trimmed), mappedFromHindi: false };
  }

  // Direct alias hit
  if (HINDI_ALIAS_MAP[trimmed]) {
    return { latinQuery: HINDI_ALIAS_MAP[trimmed], mappedFromHindi: true };
  }

  // Token-level alias replacement or transliteration
  const tokens = trimmed.split(' ').map((token) => {
    if (HINDI_ALIAS_MAP[token]) return HINDI_ALIAS_MAP[token];
    if (DEVANAGARI_REGEX.test(token)) return transliterateDevanagari(token);
    return token;
  });

  return {
    latinQuery: normalizeText(tokens.join(' ')),
    mappedFromHindi: true,
  };
}

function phoneticKey(token: string): string {
  return token
    .toLowerCase()
    .replace(/ph/g, 'f')
    .replace(/ck/g, 'k')
    .replace(/z/g, 'j')
    .replace(/w/g, 'v')
    .replace(/[aeiouy]+/g, 'a')
    .replace(/(.)\1+/g, '$1');
}

function damerauLevenshtein(a: string, b: string, maxDist = 2): number {
  const lenA = a.length;
  const lenB = b.length;
  if (Math.abs(lenA - lenB) > maxDist) return maxDist + 1;
  if (a === b) return 0;

  let prev2 = new Array<number>(lenB + 1);
  let prev = new Array<number>(lenB + 1);
  let curr = new Array<number>(lenB + 1);

  for (let j = 0; j <= lenB; j++) prev[j] = j;

  for (let i = 1; i <= lenA; i++) {
    curr[0] = i;
    let minInRow = curr[0];
    const ca = a.charCodeAt(i - 1);

    for (let j = 1; j <= lenB; j++) {
      const cost = ca === b.charCodeAt(j - 1) ? 0 : 1;
      let val = Math.min(prev[j] + 1, curr[j - 1] + 1, prev[j - 1] + cost);
      if (
        i > 1 &&
        j > 1 &&
        ca === b.charCodeAt(j - 2) &&
        a.charCodeAt(i - 2) === b.charCodeAt(j - 1)
      ) {
        val = Math.min(val, prev2[j - 2] + 1);
      }
      curr[j] = val;
      if (val < minInRow) minInRow = val;
    }

    if (minInRow > maxDist) return maxDist + 1;
    const tmp = prev2;
    prev2 = prev;
    prev = curr;
    curr = tmp;
  }

  return prev[lenB];
}

interface TokenEntry {
  token: string;
  displayLabel: string;
  phonetic: string;
}

export interface SearchIndex {
  medicines: MedicineDto[];
  searchStrings: string[];
  brandLower: string[];
  genericLower: string[];
  tokensByFirstChar: Map<string, TokenEntry[]>;
  allTokens: TokenEntry[];
  itemsByToken: Map<string, number[]>;
}

/**
 * Builds an in-memory inverted token index for fast (<50ms) exact, salt,
 * Hindi, and fuzzy search even with 10,000+ medicines.
 */
export function buildSearchIndex(medicines: MedicineDto[]): SearchIndex {
  const searchStrings = new Array<string>(medicines.length);
  const brandLower = new Array<string>(medicines.length);
  const genericLower = new Array<string>(medicines.length);
  const tokenMap = new Map<string, TokenEntry>();
  const itemsByToken = new Map<string, number[]>();

  for (let i = 0; i < medicines.length; i++) {
    const m = medicines[i];
    const bLower = normalizeText(m.brand);
    const gLower = normalizeText(m.generic);
    const full = normalizeText(`${m.brand} ${m.generic} ${m.strength} ${m.form} ${m.manufacturer}`);
    brandLower[i] = bLower;
    genericLower[i] = gLower;
    searchStrings[i] = full;

    const seenForItem = new Set<string>();
    const rawParts = `${m.brand} ${m.generic}`.split(/[^\p{L}\p{N}]+/gu);
    for (const part of rawParts) {
      if (part.length < 3) continue;
      const lower = part.toLowerCase();
      if (seenForItem.has(lower)) continue;
      seenForItem.add(lower);

      if (!tokenMap.has(lower)) {
        tokenMap.set(lower, {
          token: lower,
          displayLabel: part,
          phonetic: phoneticKey(lower),
        });
      }

      let bucket = itemsByToken.get(lower);
      if (!bucket) {
        bucket = [];
        itemsByToken.set(lower, bucket);
      }
      bucket.push(i);
    }
  }

  const tokensByFirstChar = new Map<string, TokenEntry[]>();
  const allTokens: TokenEntry[] = [];
  for (const entry of tokenMap.values()) {
    allTokens.push(entry);
    const ch = entry.token[0];
    let list = tokensByFirstChar.get(ch);
    if (!list) {
      list = [];
      tokensByFirstChar.set(ch, list);
    }
    list.push(entry);
  }

  return {
    medicines,
    searchStrings,
    brandLower,
    genericLower,
    tokensByFirstChar,
    allTokens,
    itemsByToken,
  };
}

function matchesFilter(item: MedicineDto, filter: FilterKey): boolean {
  if (filter === 'all') return true;
  if (filter === 'inStock') return item.inStock;
  return item.category === filter;
}

export function searchMedicines(
  index: SearchIndex,
  rawQuery: string,
  filter: FilterKey = 'all',
): SearchResult {
  const start = typeof performance !== 'undefined' ? performance.now() : Date.now();
  const trimmed = rawQuery.trim();

  // Below 2 characters: return full filtered list (already in-stock first)
  if (trimmed.length < 2) {
    const filtered =
      filter === 'all'
        ? index.medicines
        : index.medicines.filter((item) => matchesFilter(item, filter));
    const end = typeof performance !== 'undefined' ? performance.now() : Date.now();
    return {
      items: filtered,
      total: filtered.length,
      fuzzyTerm: null,
      searchMs: Math.round(end - start),
    };
  }

  const { latinQuery } = resolveHindiQuery(trimmed);
  const queryTerms = latinQuery.split(' ').filter(Boolean);

  // 1. Exact / substring pass across brand, salt, strength, form, manufacturer
  const exactMatches: MedicineDto[] = [];
  const exactScores: number[] = [];

  for (let i = 0; i < index.medicines.length; i++) {
    const item = index.medicines[i];
    if (!matchesFilter(item, filter)) continue;

    const hay = index.searchStrings[i];
    let allFound = true;
    for (let t = 0; t < queryTerms.length; t++) {
      if (!hay.includes(queryTerms[t])) {
        allFound = false;
        break;
      }
    }
    if (!allFound) continue;

    // Score: in-stock first (handled strongly), then exact/prefix brand/generic match
    let score = item.inStock ? 1000 : 0;
    if (index.brandLower[i].startsWith(latinQuery)) score += 300;
    else if (index.genericLower[i].startsWith(latinQuery)) score += 250;
    else if (index.brandLower[i].includes(latinQuery)) score += 150;
    else if (index.genericLower[i].includes(latinQuery)) score += 120;
    else score += 50;

    exactMatches.push(item);
    exactScores.push(score);
  }

  if (exactMatches.length > 0) {
    const order = exactMatches.map((_, idx) => idx);
    order.sort((a, b) => exactScores[b] - exactScores[a]);
    const sorted = order.map((idx) => exactMatches[idx]);
    const end = typeof performance !== 'undefined' ? performance.now() : Date.now();
    return {
      items: sorted,
      total: sorted.length,
      fuzzyTerm: null,
      searchMs: Math.round(end - start),
    };
  }

  // 2. Fuzzy / typo-tolerance pass (e.g., "paracetmol" -> "Paracetamol")
  const primaryTerm = queryTerms[0] ?? latinQuery;
  const maxDist = primaryTerm.length <= 4 ? 1 : 2;
  const queryPhonetic = phoneticKey(primaryTerm);

  // Check tokens starting with the same first letter first, fall back to all tokens if needed
  let bestToken: TokenEntry | null = null;
  let bestDist = maxDist + 1;
  let bestItemCount = -1;

  const firstChar = primaryTerm[0];
  const candidatePool =
    index.tokensByFirstChar.get(firstChar) && primaryTerm.length >= 4
      ? [
          ...(index.tokensByFirstChar.get(firstChar) ?? []),
          ...index.allTokens.filter((t) => t.token[0] !== firstChar && t.phonetic === queryPhonetic),
        ]
      : index.allTokens;

  for (let i = 0; i < candidatePool.length; i++) {
    const entry = candidatePool[i];
    if (Math.abs(entry.token.length - primaryTerm.length) > maxDist + 1) continue;
    let dist = damerauLevenshtein(primaryTerm, entry.token, maxDist);

    // Bonus for matching phonetic skeleton (helps Hindi transliterations like "perasitamol")
    if (dist > maxDist && entry.phonetic === queryPhonetic && primaryTerm.length >= 5) {
      dist = maxDist;
    }

    if (dist <= maxDist) {
      const count = index.itemsByToken.get(entry.token)?.length ?? 0;
      if (dist < bestDist || (dist === bestDist && count > bestItemCount)) {
        bestDist = dist;
        bestToken = entry;
        bestItemCount = count;
      }
    }
  }

  if (bestToken) {
    const matchedIndices = index.itemsByToken.get(bestToken.token) ?? [];
    const fuzzyItems: MedicineDto[] = [];
    for (let i = 0; i < matchedIndices.length; i++) {
      const item = index.medicines[matchedIndices[i]];
      if (matchesFilter(item, filter)) {
        fuzzyItems.push(item);
      }
    }
    // In-stock first
    fuzzyItems.sort((a, b) => Number(b.inStock) - Number(a.inStock));

    const end = typeof performance !== 'undefined' ? performance.now() : Date.now();
    if (fuzzyItems.length > 0) {
      return {
        items: fuzzyItems,
        total: fuzzyItems.length,
        fuzzyTerm: bestToken.displayLabel,
        searchMs: Math.round(end - start),
      };
    }
  }

  const end = typeof performance !== 'undefined' ? performance.now() : Date.now();
  return {
    items: [],
    total: 0,
    fuzzyTerm: null,
    searchMs: Math.round(end - start),
  };
}
