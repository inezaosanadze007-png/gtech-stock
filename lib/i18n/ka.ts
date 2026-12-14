// All user-facing Georgian text lives here. Fix wording in one place.

// Dynamic Georgian messages that need runtime values — kept here rather
// than in `ka` below since that object is a flat, static dictionary.
export function duplicateSerialMessage(shipmentLabel: string, statusLabel: string): string {
  return `ეს სერიული ნომერი უკვე არსებობს: ${shipmentLabel} (სტატუსი: ${statusLabel})`;
}

export function notGtechUnitMessage(serial: string): string {
  return `სერიული ნომერი "${serial}" GTech-ის სისტემაში არ მოიძებნა`;
}

export function unitNotAvailableMessage(serial: string, statusLabel: string): string {
  return `სერიული ნომერი "${serial}" მარაგში არ არის (სტატუსი: ${statusLabel})`;
}

export function unitSoldElsewhereMessage(
  serial: string,
  customerName: string,
  dateLabel: string,
): string {
  return `სერიული ნომერი "${serial}" უკვე გაყიდულია: ${customerName} (${dateLabel})`;
}

export function alreadyInSaleMessage(serial: string): string {
  return `სერიული ნომერი "${serial}" უკვე დამატებულია ამ გაყიდვაში`;
}

export function importSummaryMessage(okCount: number, errorCount: number): string {
  return `სწორია: ${okCount} · შეცდომებით: ${errorCount}`;
}

export function importSuccessMessage(count: number): string {
  return `იმპორტირებულია ${count} ჩანაწერი`;
}

export function missingFieldMessage(fieldLabel: string): string {
  return `ველი "${fieldLabel}" სავალდებულოა`;
}

export function badDateMessage(fieldLabel: string): string {
  return `ველში "${fieldLabel}" თარიღი არასწორია`;
}

export function badNumberMessage(fieldLabel: string): string {
  return `ველში "${fieldLabel}" რიცხვი არასწორია`;
}

export function duplicateInFileMessage(fieldLabel: string): string {
  return `"${fieldLabel}" დუბლირებულია ფაილში`;
}

export function unknownProductMessage(label: string): string {
  return `პროდუქტი ვერ მოიძებნა: ${label}`;
}

export function unknownSupplierMessage(name: string): string {
  return `მომწოდებელი ვერ მოიძებნა: ${name}`;
}

export function unknownStoreMessage(name: string): string {
  return `მაღაზია ვერ მოიძებნა: ${name}`;
}

export function unknownSerialMessage(serial: string): string {
  return `სერიული ნომერი "${serial}" ვერ მოიძებნა`;
}

export function serialExistsMessage(serial: string): string {
  return `სერიული ნომერი "${serial}" უკვე არსებობს სისტემაში`;
}

export function barcodeExistsMessage(barcode: string): string {
  return `ბარკოდი "${barcode}" უკვე გამოყენებულია`;
}

export const ka = {
  appName: "GTech საწყობი",
  appFullName: "GTech Distribution",

  nav: {
    home: "მთავარი",
    lookup: "სერიულის ძიება",
    stockIn: "მიღება",
    sale: "გაყიდვა",
    stock: "მარაგი",
    products: "პროდუქტები",
    suppliers: "მომწოდებლები",
    stores: "მაღაზიები",
    reports: "რეპორტები",
    settings: "პარამეტრები",
    converter: "კონვერტორი",
  },

  auth: {
    loginTitle: "შესვლა",
    email: "ელფოსტა",
    password: "პაროლი",
    loginButton: "შესვლა",
    loggingIn: "შესვლა...",
    logout: "გასვლა",
    invalidCredentials: "ელფოსტა ან პაროლი არასწორია",
    genericError: "შეცდომა მოხდა. სცადეთ ხელახლა.",
  },

  common: {
    comingSoon: "ეს გვერდი მალე დაემატება",
    back: "მთავარზე დაბრუნება",
    save: "შენახვა",
    cancel: "გაუქმება",
    add: "დამატება",
    edit: "რედაქტირება",
    archive: "არქივში გადატანა",
    unarchive: "არქივიდან დაბრუნება",
    archived: "არქივში",
    showArchived: "არქივის ჩვენება",
    requiredField: "ეს ველი სავალდებულოა",
    saveError: "შეცდომა შენახვისას. სცადეთ ხელახლა.",
  },

  products: {
    title: "პროდუქტები",
    add: "პროდუქტის დამატება",
    edit: "პროდუქტის რედაქტირება",
    brand: "ბრენდი",
    model: "მოდელი",
    name: "დასახელება",
    capacity: "მოცულობა",
    barcode: "ბარკოდი",
    scan: "სკანირება",
    warrantyMonths: "გარანტია (თვე)",
    notes: "შენიშვნა",
    searchPlaceholder: "ძებნა ბრენდით, მოდელით, დასახელებით ან ბარკოდით",
    empty: "პროდუქტი არ მოიძებნა",
    duplicateBarcode: "ეს ბარკოდი უკვე გამოყენებულია სხვა პროდუქტზე",
  },

  suppliers: {
    title: "მომწოდებლები",
    add: "მომწოდებლის დამატება",
    edit: "მომწოდებლის რედაქტირება",
    name: "დასახელება",
    country: "ქვეყანა",
    contact: "კონტაქტი",
    notes: "შენიშვნა",
    searchPlaceholder: "ძებნა დასახელებით",
    empty: "მომწოდებელი არ მოიძებნა",
  },

  stores: {
    title: "მაღაზიები",
    add: "მაღაზიის დამატება",
    edit: "მაღაზიის რედაქტირება",
    name: "დასახელება",
    taxId: "საიდენტიფიკაციო კოდი",
    contactPerson: "საკონტაქტო პირი",
    phone: "ტელეფონი",
    address: "მისამართი",
    notes: "შენიშვნა",
    searchPlaceholder: "ძებნა დასახელებით",
    empty: "მაღაზია არ მოიძებნა",
    purchaseHistory: "შესყიდვების ისტორია",
    noPurchases: "შესყიდვები ჯერ არ არის",
  },

  settings: {
    title: "პარამეტრები",
    vatRegistered: "დღგ-ს გადამხდელი",
    vatExplanation:
      "ჩართვის შემთხვევაში საიმპორტო დღგ-ის ხარჯები აღირიცხება, მაგრამ არ ჩაითვლება თვითღირებულებაში, რადგან ის დასაბრუნებელია.",
    defaultAllocation: "ხარჯების განაწილების ნაგულისხმევი მეთოდი",
    allocationByValue: "ღირებულების პროპორციულად",
    allocationByQuantity: "თანაბრად, რაოდენობით",
    defaultWarrantyMonths: "ნაგულისხმევი გარანტია (თვე)",
    saved: "ცვლილებები შენახულია",
    costTypesTitle: "ხარჯის ტიპები",
    costTypesAdd: "ტიპის დამატება",
    costTypeName: "დასახელება",
    costTypeCurrency: "ვალუტა",
    costTypeIncludeInLanded: "ითვლება თვითღირებულებაში",
    costTypeIsImportVat: "საიმპორტო დღგ-ა",
    moveUp: "მაღლა აწევა",
    moveDown: "დაბლა ჩაწევა",
  },

  scanner: {
    title: "სკანირება",
    manualPlaceholder: "შეიყვანეთ კოდი ხელით",
    duplicate: "დუბლირებული",
    done: "დასრულება",
    permissionDenied:
      "კამერაზე წვდომა დაშვებული არ არის. დაუშვით წვდომა ბრაუზერის პარამეტრებში და სცადეთ ხელახლა.",
    noCamera: "კამერა ვერ მოიძებნა",
    cameraError: "კამერის გახსნა ვერ მოხერხდა",
  },

  exchangeRate: {
    title: "ვალუტის კონვერტორი",
    amount: "თანხა",
    rate: "კურსი",
    direction: "მიმართულება",
    usdToGel: "აშშ დოლარი → ლარი",
    gelToUsd: "ლარი → აშშ დოლარი",
    result: "შედეგი",
    lastUsedRateHint: "ბოლოს გამოყენებული კურსი — გადაამოწმეთ შენახვამდე",
    kursiGe: "kursi.ge",
    invalidRate: "კურსი უნდა იყოს დადებითი რიცხვი, მაქსიმუმ 4 ათწილადი ნიშნით",
  },

  stockIn: {
    title: "მიღებები",
    newShipment: "ახალი მიღება",
    empty: "მიღება არ მოიძებნა",
    supplier: "მომწოდებელი",
    selectSupplier: "აირჩიეთ მომწოდებელი",
    date: "თარიღი",
    invoiceNo: "ინვოისის ნომერი",
    allocationMethod: "ხარჯების განაწილების მეთოდი",
    rate: "კურსი",
    statusDraft: "მონახაზი",
    statusFinalized: "დადასტურებული",
    finalize: "დადასტურება",
    finalizeConfirm:
      "დარწმუნებული ხართ? დადასტურების შემდეგ მიღების რედაქტირება ვეღარ მოხერხდება.",
    shipmentLocked: "მიღება დადასტურებულია და აღარ ექვემდებარება რედაქტირებას",
    noUnits: "დადასტურებამდე დაამატეთ მინიმუმ ერთი ერთეული",

    units: "ერთეულები",
    noUnitsYet: "ერთეული ჯერ არ არის დამატებული",
    addProductBatch: "პროდუქტის დამატება",
    pickProduct: "აირჩიეთ პროდუქტი",
    productSearchPlaceholder: "ძებნა ბრენდით, მოდელით ან ბარკოდით",
    scanProduct: "სკანირება",
    productNotFound: "ამ ბარკოდით პროდუქტი ვერ მოიძებნა",
    unitPriceUsd: "ერთეულის ფასი ($)",
    startScanning: "სერიულების სკანირება",
    serial: "სერიული ნომერი",
    remove: "წაშლა",
    unitStatusLabels: {
      in_stock: "მარაგში",
      sold: "გაყიდული",
      returned: "დაბრუნებული",
      in_repair: "შეკეთებაში",
      replaced: "შეცვლილი",
      written_off: "ჩამოწერილი",
    },

    payments: "მომწოდებლის გადახდები",
    addPayment: "გადახდის დამატება",
    amountUsd: "თანხა ($)",
    weightedAvgRate: "შეწონილი საშუალო კურსი",
    noPaymentsYet: "გადახდა ჯერ არ არის დამატებული",
    paymentMismatchWarning:
      "გადახდების ჯამი არ ემთხვევა ერთეულების ჯამურ ღირებულებას",

    costs: "ხარჯები",
    addCost: "ხარჯის დამატება",
    costType: "ტიპი",
    amount: "თანხა",
    currency: "ვალუტა",
    note: "შენიშვნა",
    noCostsYet: "ხარჯი ჯერ არ არის დამატებული",
    newCostTypeShortcut: "+ ახალი ტიპი",

    summary: "შეჯამება",
    totalDirect: "პირდაპირი ღირებულება",
    totalIndirect: "ირიბი ხარჯები",
    excludedVat: "საიმპორტო დღგ (დასაბრუნებელი, თვითღირებულებაში არ ითვლება)",
    totalLanded: "სრული თვითღირებულება",
    perUnitTable: "ერთეულების ცხრილი",
    colSerial: "სერიული",
    colProduct: "პროდუქტი",
    colUsdPrice: "ფასი ($)",
    colRate: "კურსი",
    colUnitCostGel: "პირდაპირი ღირ. (₾)",
    colAllocatedGel: "განაწილებული (₾)",
    colLandedGel: "თვითღირებულება (₾)",
  },

  sale: {
    title: "გაყიდვები",
    newSale: "ახალი გაყიდვა",
    empty: "გაყიდვა არ მოიძებნა",
    searchPlaceholder: "ძებნა მაღაზიით, ინვოისით ან სერიულით",

    store: "მაღაზია",
    selectStore: "აირჩიეთ მაღაზია",
    addStoreInline: "+ ახალი მაღაზია",
    date: "თარიღი",
    invoiceNo: "ინვოისის ნომერი",
    rate: "კურსი",

    items: "ერთეულები",
    noItemsYet: "ერთეული ჯერ არ არის დამატებული",
    startScanning: "სერიულების სკანირება",
    serial: "სერიული",
    product: "პროდუქტი",
    landedCost: "თვითღირებულება",
    priceGel: "ფასი (₾)",
    margin: "მარჟა",
    remove: "წაშლა",

    finish: "დასრულება",
    summaryTitle: "გაყიდვის შეჯამება",
    totalItems: "ერთეულები",
    totalGel: "ჯამი (₾)",
    totalMargin: "ჯამური მარჟა",
    backToList: "გაყიდვების სია",
  },

  lookup: {
    placeholder: "სერიული ნომერი",
    scan: "სკანირება",
    search: "ძებნა",
    searching: "იძებნება...",
    notFound: "სერიული ნომერი ვერ მოიძებნა",

    badgeNotGtech: "არ არის GTech-ის ერთეული",
    badgeNotSold: "ჯერ არ გაყიდულა",
    badgeUnderWarranty: "გარანტიაში",
    badgeWarrantyExpired: "გარანტია ამოიწურა",

    product: "პროდუქტი",
    shipment: "მიღება",
    supplier: "მომწოდებელი",
    landedCost: "თვითღირებულება",
    status: "სტატუსი",

    store: "მაღაზია",
    phone: "ტელეფონი",
    saleDate: "გაყიდვის თარიღი",
    invoiceNo: "ინვოისის ნომერი",
    price: "ფასი",
    warrantyEnd: "გარანტიის ვადა",

    openClaim: "პრეტენზიის გახსნა",
    claimsHistory: "პრეტენზიების ისტორია",
    noClaimsYet: "პრეტენზია ჯერ არ არის დამატებული",
    allClaims: "ყველა პრეტენზია",
  },

  warrantyClaims: {
    title: "პრეტენზიები",
    dateReceived: "მიღების თარიღი",
    issue: "პრობლემის აღწერა",
    resolution: "გადაწყვეტა",
    closedDate: "დახურვის თარიღი",
    filterByStatus: "სტატუსით გაფილტვრა",
    allStatuses: "ყველა",
    empty: "პრეტენზია არ მოიძებნა",
    statusLabels: {
      open: "გახსნილი",
      sent_to_supplier: "მომწოდებელთან გაგზავნილი",
      repaired: "შეკეთებული",
      replaced: "შეცვლილი",
      refunded: "თანხა დაბრუნებული",
      rejected: "უარყოფილი",
    },
  },

  import: {
    title: "Excel იმპორტი",
    typeLabels: {
      products: "პროდუქტები",
      stores: "მაღაზიები",
      stock: "მარაგი",
      sales: "გაყიდვები",
    },
    downloadTemplate: "შაბლონის ჩამოტვირთვა",
    check: "შემოწმება",
    checking: "მოწმდება...",
    row: "მწკრივი",
    confirmImport: "იმპორტი",
    importing: "მიმდინარეობს იმპორტი...",
    rateMismatchInGroup: "ამ ინვოისის ფარგლებში კურსი უნდა იყოს ერთნაირი ყველა მწკრივში",
  },

  reports: {
    title: "რეპორტები",

    filter: {
      thisMonth: "ეს თვე",
      lastMonth: "წინა თვე",
      thisYear: "ეს წელი",
      custom: "მორგებული",
      from: "დან",
      to: "მდე",
    },

    periodSection: "ამ პერიოდში",
    currentSection: "ამჟამად",

    cards: {
      revenue: "შემოსავალი",
      cogs: "თვითღირებულება",
      margin: "მთლიანი მარჟა",
      marginPct: "მარჟა %",
      unitsSold: "გაყიდული ერთეულები",
      stockValue: "მარაგის ღირებულება",
      unitsInStock: "ერთეულები მარაგში",
    },

    monthlyChartTitle: "შემოსავალი და მარჟა თვეების მიხედვით",
    legendRevenue: "შემოსავალი",
    legendMargin: "მარჟა",

    exportButton: "Excel-ში ექსპორტი",
    empty: "მონაცემები არ მოიძებნა",

    tables: {
      monthly: {
        title: "ცხრილი თვეების მიხედვით",
        month: "თვე",
        revenue: "შემოსავალი (₾)",
        margin: "მარჟა (₾)",
        marginPct: "მარჟა (%)",
      },
      byProduct: {
        title: "მარჟა პროდუქტების მიხედვით",
        product: "პროდუქტი",
        revenue: "შემოსავალი (₾)",
        cogs: "თვითღირებულება (₾)",
        margin: "მარჟა (₾)",
        marginPct: "მარჟა (%)",
        unitsSold: "ერთეულები",
      },
      byStore: {
        title: "შემოსავალი და მარჟა მაღაზიების მიხედვით",
        store: "მაღაზია",
        revenue: "შემოსავალი (₾)",
        margin: "მარჟა (₾)",
        marginPct: "მარჟა (%)",
      },
      slowStock: {
        title: "ნელი მარაგი (60+ დღე)",
        serial: "სერიული",
        product: "პროდუქტი",
        supplier: "მომწოდებელი",
        daysInStock: "დღე მარაგში",
        landedCost: "თვითღირებულება (₾)",
      },
      warrantyByProduct: {
        title: "საგარანტიო დაბრუნების % პროდუქტების მიხედვით",
        product: "პროდუქტი",
        sold: "გაყიდული",
        claimed: "პრეტენზიით",
        ratePct: "% ",
      },
      warrantyBySupplier: {
        title: "საგარანტიო დაბრუნების % მომწოდებლების მიხედვით",
        supplier: "მომწოდებელი",
        sold: "გაყიდული",
        claimed: "პრეტენზიით",
        ratePct: "%",
      },
    },
  },
} as const;
