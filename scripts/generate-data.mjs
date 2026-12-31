/**
 * Generates realistic synthetic sample medicine datasets for all demo stores:
 *  - Shanti Medical Store: 60 medicines
 *  - Ganga Medical Store: 500 medicines
 *  - Sanjeevani Hospital Counter 1 (OPD): 10,000 medicines (speed test!)
 *  - Sanjeevani Hospital Counter 2 (IPD/Emergency): 1,000 medicines
 *
 * Outputs:
 *  - CSV files matching the brief's schema under data/medicines/*.csv
 *  - Compact JSON tuples under public/data/medicines-*.json
 *  - Initial 20-item SSR seed preview under src/data/seed-preview.json
 */

import fs from 'node:fs';
import path from 'node:path';

const ifMissing = process.argv.includes('--if-missing');
const rootDir = process.cwd();
const csvDir = path.join(rootDir, 'data', 'medicines');
const publicDataDir = path.join(rootDir, 'public', 'data');
const seedPreviewPath = path.join(rootDir, 'src', 'data', 'seed-preview.json');

const targets = [
  { id: 'shanti', count: 60, seed: 101 },
  { id: 'ganga', count: 500, seed: 202 },
  { id: 'sanjeevani-opd', count: 10000, seed: 303 },
  { id: 'sanjeevani-ipd', count: 1000, seed: 404 },
];

if (
  ifMissing &&
  fs.existsSync(seedPreviewPath) &&
  targets.every((t) => fs.existsSync(path.join(publicDataDir, `medicines-${t.id}.json`)))
) {
  console.log('Sample medicine datasets already exist. Skipping generation.');
  process.exit(0);
}

fs.mkdirSync(csvDir, { recursive: true });
fs.mkdirSync(publicDataDir, { recursive: true });
fs.mkdirSync(path.dirname(seedPreviewPath), { recursive: true });

// Deterministic PRNG (Mulberry32) so output is reproducible
function createRng(seed) {
  let state = seed >>> 0;
  return () => {
    state += 0x6d2b79f5;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t ^= t + Math.imul(t ^ (t >>> 7), 61 | t);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Core anchor items directly inspired by the brief so demos & checklists always match
const CORE_ITEMS = [
  ['Sample Para 500', 'Paracetamol', '500 mg', 'Tablet', 't', 'Strip of 15 tablets', 'Sample Pharma A', 18, 0, 12, 16, 120, false],
  ['Sample Para 650', 'Paracetamol', '650 mg', 'Tablet', 't', 'Strip of 15 tablets', 'Sample Pharma B', 34, 30, 21, 30, 85, false],
  ['Sample Panto 40', 'Pantoprazole', '40 mg', 'Tablet', 't', 'Strip of 15 tablets', 'Sample Pharma B', 95, 88, 61, 85, 40, true],
  ['Sample Azi 500', 'Azithromycin', '500 mg', 'Tablet', 't', 'Strip of 5 tablets', 'Sample Pharma A', 120, 0, 78, 110, 0, true],
  ['Sample Para Syrup', 'Paracetamol', '250 mg/5 ml', 'Syrup', 's', '60 ml bottle', 'Sample Pharma C', 42, 0, 28, 38, 25, false],
  ['Sample Diclo Gel', 'Diclofenac', '1%', 'Gel', 'c', '30 g tube', 'Sample Pharma B', 78, 72, 50, 70, 18, false],
  ['Sample ORS', 'Oral rehydration salts', '21 g', 'Powder', 'o', 'Sachet', 'Sample Pharma C', 22, 0, 15, 20, 200, false],
  ['Sample Cetz 10', 'Cetirizine', '10 mg', 'Tablet', 't', 'Strip of 10 tablets', 'Sample Pharma D', 24, 21, 14, 20, 64, false],
  ['Sample Amox 500', 'Amoxicillin', '500 mg', 'Capsule', 't', 'Strip of 10 capsules', 'Sample Pharma A', 89, 80, 56, 78, 32, true],
  ['Sample Ibu 400', 'Ibuprofen', '400 mg', 'Tablet', 't', 'Strip of 15 tablets', 'Sample Pharma E', 28, 25, 17, 24, 70, false],
  ['Sample Levocet 5', 'Levocetirizine', '5 mg', 'Tablet', 't', 'Strip of 10 tablets', 'Sample Pharma D', 48, 42, 29, 41, 0, true],
  ['Sample Cough Relief', 'Dextromethorphan + Chlorpheniramine', '10 mg/5 ml', 'Syrup', 's', '100 ml bottle', 'Sample Pharma C', 105, 95, 68, 92, 44, false],
  ['Sample Antacid Mint', 'Aluminium Hydroxide + Magnesium', '250 mg/5 ml', 'Syrup', 's', '170 ml bottle', 'Sample Pharma B', 112, 99, 71, 98, 52, false],
  ['Sample Mupi Oint', 'Mupirocin', '2%', 'Ointment', 'c', '5 g tube', 'Sample Pharma F', 135, 120, 88, 118, 16, true],
  ['Sample Clotri Cream', 'Clotrimazole', '1%', 'Cream', 'c', '15 g tube', 'Sample Pharma D', 62, 56, 40, 55, 27, false],
  ['Sample Ceftri 1g Inj', 'Ceftriaxone', '1 g', 'Injection', 'i', 'Vial with WFI', 'Sample Pharma A', 68, 0, 42, 60, 35, true],
  ['Sample Panto IV', 'Pantoprazole', '40 mg', 'Injection', 'i', 'Vial', 'Sample Pharma B', 56, 0, 34, 49, 48, true],
  ['Sample Insulin R', 'Human Insulin Regular', '40 IU/ml', 'Injection', 'i', '10 ml vial', 'Sample Pharma G', 180, 165, 128, 162, 12, true],
  ['Sample Vit D3 60K', 'Cholecalciferol', '60000 IU', 'Sachet', 'o', '1 g sachet', 'Sample Pharma E', 38, 34, 24, 33, 90, false],
  ['Sample Cal Plus', 'Calcium Carbonate + Vitamin D3', '500 mg', 'Tablet', 't', 'Strip of 15 tablets', 'Sample Pharma F', 94, 85, 60, 84, 58, false],
];

const GENERICS = [
  ['Paracetamol', 'Para', ['325 mg', '500 mg', '650 mg', '125 mg/5 ml', '250 mg/5 ml'], 't', false, 20],
  ['Pantoprazole', 'Panto', ['20 mg', '40 mg'], 't', true, 88],
  ['Azithromycin', 'Azi', ['250 mg', '500 mg', '100 mg/5 ml'], 't', true, 115],
  ['Amoxicillin + Clavulanic Acid', 'AmoxClav', ['375 mg', '625 mg', '1.2 g'], 't', true, 195],
  ['Cefixime', 'Cefix', ['100 mg', '200 mg', '50 mg/5 ml'], 't', true, 125],
  ['Ciprofloxacin', 'Cipro', ['250 mg', '500 mg'], 't', true, 54],
  ['Metformin', 'Metf', ['500 mg', '850 mg', '1000 mg'], 't', true, 36],
  ['Glimepiride', 'Glime', ['1 mg', '2 mg', '4 mg'], 't', true, 78],
  ['Amlodipine', 'Amlo', ['2.5 mg', '5 mg', '10 mg'], 't', true, 42],
  ['Telmisartan', 'Telmi', ['20 mg', '40 mg', '80 mg'], 't', true, 96],
  ['Atorvastatin', 'Atorva', ['10 mg', '20 mg', '40 mg'], 't', true, 112],
  ['Rosuvastatin', 'Rosu', ['5 mg', '10 mg', '20 mg'], 't', true, 145],
  ['Cetirizine', 'Cetz', ['5 mg', '10 mg'], 't', false, 25],
  ['Levocetirizine', 'Levocet', ['5 mg', '10 mg'], 't', true, 48],
  ['Montelukast + Levocetirizine', 'MontLC', ['10 mg + 5 mg'], 't', true, 138],
  ['Omeprazole', 'Omez', ['20 mg', '40 mg'], 't', true, 52],
  ['Rabeprazole', 'Rabe', ['20 mg'], 't', true, 74],
  ['Diclofenac', 'Diclo', ['50 mg', '75 mg', '1%'], 't', false, 45],
  ['Ibuprofen', 'Ibu', ['200 mg', '400 mg', '600 mg'], 't', false, 29],
  ['Aceclofenac + Paracetamol', 'AcecloP', ['100 mg + 325 mg'], 't', true, 64],
  ['Domperidone', 'Domp', ['10 mg'], 't', true, 32],
  ['Ondansetron', 'Ondan', ['4 mg', '8 mg'], 't', true, 56],
  ['Ofloxacin + Ornidazole', 'OfloOZ', ['200 mg + 500 mg'], 't', true, 118],
  ['Doxycycline', 'Doxy', ['100 mg'], 't', true, 62],
  ['Metronidazole', 'Metro', ['200 mg', '400 mg'], 't', true, 24],
  ['Levothyroxine', 'Thyro', ['25 mcg', '50 mcg', '75 mcg', '100 mcg'], 't', true, 128],
  ['Aspirin', 'Aspi', ['75 mg', '150 mg'], 't', true, 18],
  ['Clopidogrel', 'Clopi', ['75 mg'], 't', true, 92],
  ['Losartan', 'Losar', ['25 mg', '50 mg'], 't', true, 68],
  ['Furosemide', 'Furo', ['40 mg'], 't', true, 22],
  ['Vitamin B Complex', 'VitB', ['Standard'], 't', false, 45],
  ['Vitamin C', 'VitC', ['500 mg'], 't', false, 34],
  ['Zinc Sulphate', 'Zinc', ['20 mg', '50 mg'], 't', false, 38],
  ['Folic Acid', 'Folic', ['5 mg'], 't', false, 16],
  ['Ferrous Ascorbate', 'IronA', ['100 mg'], 't', false, 110],
  ['Calcium + Vitamin D3', 'CalD', ['500 mg + 250 IU'], 't', false, 98],
  ['Ambroxol + Guaifenesin', 'AmbroG', ['30 mg/5 ml'], 's', false, 92],
  ['Lactulose', 'Lactu', ['10 g/15 ml'], 's', false, 145],
  ['Sucralfate', 'Sucra', ['1 g/5 ml'], 's', true, 165],
  ['Albendazole', 'Alben', ['400 mg', '200 mg/5 ml'], 't', true, 26],
  ['Terbinafine', 'Terbi', ['1%', '250 mg'], 'c', true, 118],
  ['Ketoconazole', 'Keto', ['2%'], 'c', false, 108],
  ['Betamethasone', 'Beta', ['0.05%', '0.1%'], 'c', true, 48],
  ['Silver Sulfadiazine', 'SilvS', ['1%'], 'c', false, 84],
  ['Povidone Iodine', 'Povi', ['5%', '10%'], 'c', false, 72],
  ['Ceftriaxone', 'Ceftri', ['500 mg', '1 g', '2 g'], 'i', true, 76],
  ['Piperacillin + Tazobactam', 'PipTazo', ['4.5 g'], 'i', true, 240],
  ['Meropenem', 'Mero', ['500 mg', '1 g'], 'i', true, 490],
  ['Dexamethasone', 'Dexa', ['4 mg/ml'], 'i', true, 19],
  ['Normal Saline 0.9%', 'NS', ['100 ml', '500 ml'], 'i', true, 38],
  ['Ringer Lactate', 'RL', ['500 ml'], 'i', true, 45],
  ['Oral rehydration salts', 'ORS', ['21 g', '4.2 g'], 'o', false, 22],
  ['Salbutamol', 'Salbu', ['100 mcg', '2.5 mg/2.5 ml'], 'o', true, 132],
  ['Budesonide', 'Bude', ['200 mcg', '0.5 mg/2 ml'], 'o', true, 210],
  ['Moxifloxacin Eye Drops', 'MoxiEye', ['0.5%'], 'o', true, 148],
  ['Carboxymethylcellulose Drops', 'CMC', ['0.5%'], 'o', false, 126],
];

const MANUFACTURERS = [
  'Sample Pharma A',
  'Sample Pharma B',
  'Sample Pharma C',
  'Sample Pharma D',
  'Sample Pharma E',
  'Sample Pharma F',
  'Sample Pharma G',
  'Sample Care Labs',
  'Sample Meditech',
  'Sample Lifesciences',
];

const BRAND_SUFFIXES = ['Plus', 'Max', 'Care', 'Forte', 'DS', 'SR', 'ER', 'MD', 'Kid', 'Relief', 'Fast', 'Pro', 'Gold', 'Prime', 'Safe'];
const BRAND_PREFIXES = ['Sample', 'Apex', 'Cure', 'Life', 'Med', 'Nova', 'Heal', 'Tru', 'Well', 'Zen', 'Surya', 'Kaveri', 'Arogya', 'Neev', 'Jyoti'];

const FORM_META = {
  t: [
    { form: 'Tablet', packs: ['Strip of 10 tablets', 'Strip of 15 tablets', 'Strip of 6 tablets'] },
    { form: 'Capsule', packs: ['Strip of 10 capsules', 'Strip of 15 capsules'] },
  ],
  s: [
    { form: 'Syrup', packs: ['60 ml bottle', '100 ml bottle', '170 ml bottle'] },
    { form: 'Suspension', packs: ['60 ml bottle', '100 ml bottle'] },
  ],
  c: [
    { form: 'Cream', packs: ['15 g tube', '30 g tube'] },
    { form: 'Gel', packs: ['20 g tube', '30 g tube'] },
    { form: 'Ointment', packs: ['10 g tube', '20 g tube'] },
  ],
  i: [
    { form: 'Injection', packs: ['Vial', 'Ampoule', 'Pre-filled syringe'] },
    { form: 'IV Infusion', packs: ['100 ml bottle', '500 ml bottle'] },
  ],
  o: [
    { form: 'Sachet', packs: ['1 g sachet', '21 g sachet'] },
    { form: 'Drops', packs: ['10 ml bottle', '15 ml bottle'] },
    { form: 'Inhaler', packs: ['200 MD inhaler'] },
  ],
};

function generateDataset(count, seed) {
  const rng = createRng(seed);
  const rows = [];

  for (let i = 0; i < Math.min(CORE_ITEMS.length, count); i++) {
    rows.push([...CORE_ITEMS[i]]);
  }

  for (let i = rows.length; i < count; i++) {
    const gen = GENERICS[Math.floor(rng() * GENERICS.length)];
    const [genericName, shortBrand, strengths, catCode, rx, baseMrp] = gen;
    const strength = strengths[Math.floor(rng() * strengths.length)];
    const manufacturer = MANUFACTURERS[Math.floor(rng() * MANUFACTURERS.length)];
    const prefix = BRAND_PREFIXES[Math.floor(rng() * BRAND_PREFIXES.length)];
    const suffix = BRAND_SUFFIXES[Math.floor(rng() * BRAND_SUFFIXES.length)];
    const variantNum = i >= 150 ? ` ${Math.floor(rng() * 90) + 10}` : '';

    const formPool = FORM_META[catCode];
    const formChoice = formPool[Math.floor(rng() * formPool.length)];
    const pack = formChoice.packs[Math.floor(rng() * formChoice.packs.length)];

    // Vary brand name cleanly so search returns multiple brands per salt
    const brand =
      rng() < 0.5
        ? `Sample ${prefix} ${shortBrand}${variantNum}`
        : `Sample ${shortBrand} ${suffix}${variantNum}`;

    // Realistic prices; occasionally leave sellingRate = 0 so "hide 0/empty" rule is exercised
    const mrp = Math.max(12, Math.round(baseMrp * (0.7 + rng() * 0.9)));
    const sellingRate = rng() < 0.25 ? 0 : Math.max(10, Math.round(mrp * (0.86 + rng() * 0.1)));
    const ptr = Math.max(8, Number((mrp * (0.58 + rng() * 0.14)).toFixed(2)));
    const ptc = Math.max(ptr + 2, Number((mrp * (0.82 + rng() * 0.13)).toFixed(2)));

    // ~78% in stock, ~22% out of stock (quantity is stored only in CSV, never shown in UI)
    const quantity = rng() < 0.78 ? Math.floor(rng() * 140) + 1 : 0;

    rows.push([brand, genericName, strength, formChoice.form, catCode, pack, manufacturer, mrp, sellingRate, ptr, ptc, quantity, rx]);
  }

  return rows;
}

function escapeCsv(val) {
  const s = String(val);
  if (/[",\n]/.test(s)) return `"${s.replace(/"/g, '""')}"`;
  return s;
}

const seedPreview = {};

for (const target of targets) {
  const rows = generateDataset(target.count, target.seed);

  // 1. Write CSV matching brief's exact schema
  const csvHeader = 'brand,generic,strength,form,pack,manufacturer,mrp,selling_rate,ptr,ptc,quantity,prescription';
  const csvLines = [csvHeader];
  for (const r of rows) {
    csvLines.push(
      [
        r[0], // brand
        r[1], // generic
        r[2], // strength
        r[3], // form
        r[5], // pack
        r[6], // manufacturer
        Number(r[7]).toFixed(2),
        r[8] === 0 ? 0 : Number(r[8]).toFixed(2),
        Number(r[9]).toFixed(2),
        Number(r[10]).toFixed(2),
        r[11], // quantity
        r[12] ? 'yes' : 'no',
      ]
        .map(escapeCsv)
        .join(','),
    );
  }
  const csvPath = path.join(csvDir, `${target.id}.csv`);
  fs.writeFileSync(csvPath, csvLines.join('\n'), 'utf8');

  // 2. Write compact JSON tuples for fast mobile load (drops exact quantity -> 0/1 inStock)
  const tuples = rows.map((r) => [
    r[0], // brand
    r[1], // generic
    r[2], // strength
    r[3], // form
    r[4], // categoryCode
    r[5], // pack
    r[6], // manufacturer
    r[7], // mrp
    r[8], // sellingRate
    r[9], // ptr
    r[10], // ptc
    r[11] > 0 ? 1 : 0, // inStock
    r[12] ? 1 : 0, // prescription
  ]);
  const jsonPath = path.join(publicDataDir, `medicines-${target.id}.json`);
  fs.writeFileSync(jsonPath, JSON.stringify(tuples), 'utf8');

  // 3. First 20 in-stock-first items for instant SSR HTML rendering
  const sortedForPreview = [...tuples].sort((a, b) => b[11] - a[11]);
  seedPreview[target.id] = sortedForPreview.slice(0, 20);

  const kb = (fs.statSync(jsonPath).size / 1024).toFixed(1);
  console.log(`Generated ${target.id}: ${rows.length} medicines (${kb} KB JSON) -> ${jsonPath}`);
}

fs.writeFileSync(seedPreviewPath, JSON.stringify(seedPreview), 'utf8');
console.log(`Saved SSR seed preview -> ${seedPreviewPath}`);
