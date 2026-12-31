import type { Dictionary } from './types';

export const PRODUCT_NAME_HI = 'Xcode Pharmacy Store';

export const hi: Dictionary = {
  language: 'hi',
  switchToLabel: 'English',
  demoBanner: 'डेमो पेज, नमूना डेटा',
  offlineLabel: 'ऑफ़लाइन',
  offlineUpdatedPrefix: 'आख़िरी बार लोड हुआ',
  openNow: 'अभी खुला है',
  open24Hours: '24 घंटे खुला है',
  openTill: (time) => `अभी खुला है, ${time} तक`,
  closedNow: 'बंद है',
  opensTodayAt: (time) => `बंद है। आज ${time} बजे खुलेगा`,
  opensTomorrowAt: (time) => `बंद है। कल ${time} बजे खुलेगा`,
  opensOnDayAt: (day, time) => `बंद है। ${day} को ${time} बजे खुलेगा`,
  dayNames: [
    'रविवार',
    'सोमवार',
    'मंगलवार',
    'बुधवार',
    'गुरुवार',
    'शुक्रवार',
    'शनिवार',
  ],
  dayShortNames: ['रवि', 'सोम', 'मंगल', 'बुध', 'गुरु', 'शुक्र', 'शनि'],
  todayTag: 'आज',
  weeklyHoliday: 'साप्ताहिक अवकाश',
  closedDay: 'बंद',
  counterLabel: 'काउंटर',
  otherCounterLabel: 'काउंटर बदलें',

  // Search
  searchLabel: 'दवा या सॉल्ट खोजें',
  searchPlaceholder: 'दवा या सॉल्ट लिखें (जैसे पैरासिटामोल, Paracetamol)',
  searchHint: 'ब्रांड नाम, सॉल्ट नाम, गलत वर्तनी और हिंदी में भी काम करता है।',
  searchMinCharsHint: 'खोजने के लिए कम से कम 2 अक्षर लिखें।',
  clearSearch: 'साफ़ करें',
  noExactMatchPrefix: 'सटीक मिलान नहीं मिला।',
  noExactMatchShowing: (term) => `सटीक मिलान नहीं मिला। "${term}" दिखा रहे हैं`,
  noMedicineFound: 'कोई दवा नहीं मिली',
  noMedicineFoundHint: 'यह नाम दुकान की सूची में नहीं है। आप सीधे WhatsApp पर पूछ सकते हैं।',
  askStoreOnWhatsApp: 'WhatsApp पर पूछें',
  resultCount: (shown, total) => `${total} में से ${shown} दिखा रहे हैं`,
  searchResultsLabel: 'खोज के परिणाम',

  // Summary line
  licenceDetailsLink: 'लाइसेंस विवरण',
  stockUpdatedOn: (date) => `स्टॉक अपडेट: ${date}`,
  staleStockWarning: (days) => `${days} दिन पहले अपडेट हुआ। कृपया कॉल करके पक्का करें।`,

  // Tabs & Filters
  medicinesTab: 'दवाइयाँ',
  priceListTab: 'रेट सूची',
  filterLabel: 'दवाइयाँ छाँटें',
  filters: {
    all: 'सभी',
    inStock: 'उपलब्ध',
    tablet: 'गोली',
    syrup: 'सिरप',
    cream: 'क्रीम',
    injection: 'इंजेक्शन',
    other: 'अन्य',
  },
  shelfHeadings: {
    tablet: 'गोली और कैप्सूल',
    syrup: 'सिरप और लिक्विड',
    cream: 'क्रीम, जेल और मलहम',
    injection: 'इंजेक्शन और IV',
    other: 'अन्य सामान',
  },

  // Medicine card
  inStock: 'स्टॉक में है',
  outOfStock: 'स्टॉक में नहीं है',
  mrpLabel: 'MRP',
  sellingRateLabel: 'दर',
  prescriptionNeeded: 'डॉक्टर की पर्ची ज़रूरी',
  askButton: 'पूछें',
  showMore: (remaining) => `और देखें (${remaining} बाकी)`,
  loadingMedicines: 'दवाइयाँ लोड हो रही हैं…',
  stockListNotAddedTitle: 'स्टॉक सूची अभी नहीं जुड़ी है',
  stockListNotAddedBody:
    'इस मेडिकल स्टोर ने अभी दवाइयों की सूची नहीं जोड़ी है। किसी दवा के बारे में जानने के लिए WhatsApp या कॉल करें।',
  errorLoadingStock: 'अभी दवाइयों की सूची लोड नहीं हो सकी।',
  retry: 'फिर से कोशिश करें',

  // Hospital Price list
  ptrExplanationTitle: 'PTR (फार्मेसी खरीद दर)',
  ptrExplanation: 'वह दर जिस पर फार्मेसी यह दवा खरीदती है।',
  ptcExplanationTitle: 'PTC (मरीज़ के लिए दर)',
  ptcExplanation: 'वह कीमत जो फार्मेसी मरीज़ से लेती है।',
  priceListColumns: {
    manufacturer: 'कंपनी',
    brand: 'ब्रांड नाम',
    generic: 'जेनेरिक नाम',
    ptr: 'PTR',
    ptc: 'PTC',
  },

  // WhatsApp prefill & Ask dialog
  whatsAppAskMessage: (medicineName, strength, pack) => {
    const details = [medicineName, strength].filter(Boolean).join(' ');
    const packText = pack ? ` (${pack})` : '';
    return `नमस्ते, क्या ${details}${packText} आज उपलब्ध है?`;
  },
  whatsAppSearchMissingMessage: (query) =>
    `नमस्ते, क्या आपके पास "${query}" आज उपलब्ध है?`,
  whatsAppGeneralMessage: (storeName) =>
    `नमस्ते ${storeName}, मुझे एक दवा की उपलब्धता के बारे में पूछना है।`,
  askDialogTitle: 'WhatsApp पर पूछें',
  askDialogSubtitle: 'यह संदेश WhatsApp में पहले से लिखा हुआ खुलेगा। भेजने से पहले आप इसे बदल सकते हैं।',
  openWhatsAppButton: 'WhatsApp खोलें',
  cancelButton: 'रद्द करें',

  // Licence & Pharmacist
  licenceSectionHeading: 'लाइसेंस और फार्मासिस्ट',
  providedByStore: 'दुकान द्वारा दी गई जानकारी',
  form20Label: 'फ़ॉर्म 20 लाइसेंस',
  form21Label: 'फ़ॉर्म 21 लाइसेंस',
  otherLicenceLabel: 'अन्य लाइसेंस',
  holderLabel: 'लाइसेंस धारक',
  premisesAddressLabel: 'दुकान का पता',
  validityLabel: 'वैधता',
  pharmacistHeading: 'पंजीकृत फार्मासिस्ट',
  pharmacistRegLabel: 'पंजीकरण संख्या',
  jumpToTop: 'खोज पर वापस जाएँ',

  // Address, Hours & Map
  addressAndHoursHeading: 'पता, समय और नक्शा',
  addressLabel: 'पता',
  hoursHeading: 'खुलने का समय',
  mapHeading: 'दुकान का नक्शा',
  loadMapButton: 'नक्शा लोड करें',
  mapTapHint: 'मोबाइल डेटा बचाने के लिए नक्शा दबाने पर ही लोड होगा।',
  openInMapsLink: 'Google Maps में खोलें',

  // Disclaimer & Report
  disclaimerHeading: 'अस्वीकरण',
  disclaimerBody:
    `इस पेज की जानकारी फार्मेसी द्वारा दी गई है और वही इसके लिए ज़िम्मेदार है। ${PRODUCT_NAME_HI} ने इसकी पुष्टि नहीं की है। हम ऑनलाइन दवाइयाँ नहीं बेचते। यह पेज केवल जानकारी के लिए है और कोई ऑर्डर, भुगतान या पर्ची स्वीकार नहीं करता। ${PRODUCT_NAME_HI} एक निजी सेवा है, सरकारी वेबसाइट नहीं।`,
  reportLink: 'गलत जानकारी की सूचना दें',
  reportTitle: 'गलत जानकारी की सूचना दें',
  reportIntro: 'बताएँ कि इस पेज पर क्या गलत दिख रहा है। इस डेमो में कुछ भी सर्वर पर सेव नहीं होता।',
  reportReasonLabel: 'क्या गलत है?',
  reportReasons: [
    'दवा की उपलब्धता गलत है',
    'फ़ोन या WhatsApp नंबर गलत है',
    'खुलने का समय या पता गलत है',
    'लाइसेंस या फार्मासिस्ट विवरण गलत है',
    'कीमत गलत दिख रही है',
    'अन्य समस्या',
  ],
  reportNoteLabel: 'संक्षिप्त टिप्पणी (वैकल्पिक)',
  reportNotePlaceholder: 'थोड़ी जानकारी लिखें…',
  reportSubmit: 'सूचना भेजें',
  reportThanksTitle: 'धन्यवाद',
  reportThanksBody: 'सूचना देने के लिए धन्यवाद। यह डेमो पेज है, इसलिए कोई जानकारी सेव नहीं की गई।',
  closeButton: 'बंद करें',

  // Bottom Contact Bar
  callAction: 'कॉल',
  whatsAppAction: 'WhatsApp',
  directionsAction: 'रास्ता',

  // Special Page States
  notLiveTitle: 'पेज उपलब्ध नहीं है',
  notLiveBody: 'यह फार्मेसी पेज अभी उपलब्ध नहीं है।',
  unknownLinkTitle: 'फार्मेसी नहीं मिली',
  unknownLinkBody: 'हमें यह फार्मेसी नहीं मिली। कृपया QR कोड या वेब पता दोबारा जाँचें।',
  backToDemoDirectory: 'सभी डेमो स्टोर देखें',

  // Demo options panel (?demo=1)
  demoOptionsButton: 'डेमो विकल्प',
  demoOptionsTitle: 'डेमो विकल्प',
  demoStoreLabel: 'स्टोर',
  demoTemplateLabel: 'टेम्पलेट',
  demoColourLabel: 'स्टोर का रंग',
  demoCustomColourLabel: 'कस्टम रंग (Hex)',
  demoContrastAutoDarkened: 'पढ़ने में आसान रखने के लिए रंग को थोड़ा गहरा किया गया है।',
  demoStateLabel: 'पेज की स्थिति',
  demoStates: {
    live: 'लाइव',
    'not-live': 'लाइव नहीं (भुगतान बाकी / प्रीव्यू)',
    unknown: 'अज्ञात लिंक',
    'no-stock': 'स्टॉक सूची नहीं जुड़ी',
    'stale-stock': 'पुराना स्टॉक (> 7 दिन)',
    closed: 'अभी बंद है',
    'slow-network': 'धीमा इंटरनेट',
    offline: 'इंटरनेट नहीं (ऑफ़लाइन)',
  },
  templateNames: {
    counter: 'काउंटर',
    shelf: 'शेल्फ',
    register: 'रजिस्टर',
  },
  colourNames: {
    green: 'हरा',
    blue: 'नीला',
    teal: 'गहरा टील',
    purple: 'जामुनी',
    amber: 'गहरा अंबर',
  },
};
