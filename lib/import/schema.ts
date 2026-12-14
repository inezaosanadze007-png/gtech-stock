// Single source of truth for the Excel import column layout. Used both by
// the template generator (app/api/import-templates/[type]/route.ts) and
// the row parser (lib/import/read-workbook.ts) so header wording only
// changes in one place. See CLAUDE.md "Data model" for the underlying
// tables these map to.

export type ImportType = "products" | "stores" | "stock" | "sales";

export type ImportColumn = {
  key: string;
  headerKa: string;
  required: boolean;
};

export const importColumns: Record<ImportType, ImportColumn[]> = {
  products: [
    { key: "brand", headerKa: "ბრენდი", required: true },
    { key: "model", headerKa: "მოდელი", required: true },
    { key: "name", headerKa: "დასახელება", required: true },
    { key: "capacity", headerKa: "მოცულობა", required: false },
    { key: "barcode", headerKa: "ბარკოდი", required: false },
    { key: "warrantyMonths", headerKa: "გარანტია (თვე)", required: false },
    { key: "notes", headerKa: "შენიშვნა", required: false },
  ],
  stores: [
    { key: "name", headerKa: "დასახელება", required: true },
    { key: "taxId", headerKa: "საიდენტიფიკაციო კოდი", required: false },
    { key: "contactPerson", headerKa: "საკონტაქტო პირი", required: false },
    { key: "phone", headerKa: "ტელეფონი", required: false },
    { key: "address", headerKa: "მისამართი", required: false },
    { key: "notes", headerKa: "შენიშვნა", required: false },
  ],
  stock: [
    { key: "brand", headerKa: "ბრენდი", required: true },
    { key: "model", headerKa: "მოდელი", required: true },
    { key: "capacity", headerKa: "მოცულობა", required: false },
    { key: "serial", headerKa: "სერიული ნომერი", required: true },
    { key: "unitCostUsd", headerKa: "ერთეულის ფასი ($)", required: true },
    { key: "supplier", headerKa: "მომწოდებელი", required: true },
    { key: "date", headerKa: "თარიღი", required: true },
    { key: "invoiceNo", headerKa: "ინვოისის ნომერი", required: false },
    { key: "rate", headerKa: "კურსი", required: true },
  ],
  sales: [
    { key: "store", headerKa: "მაღაზია", required: true },
    { key: "serial", headerKa: "სერიული ნომერი", required: true },
    { key: "date", headerKa: "თარიღი", required: true },
    { key: "invoiceNo", headerKa: "ინვოისის ნომერი", required: false },
    { key: "priceGel", headerKa: "ფასი (₾)", required: true },
    { key: "rate", headerKa: "კურსი", required: true },
    { key: "warrantyEnd", headerKa: "გარანტიის დასრულება", required: false },
  ],
};

export const importExampleRow: Record<ImportType, (string | number)[]> = {
  products: ["Samsung", "870 EVO", "Samsung 870 EVO SSD", "500GB", "8801643123456", 36, ""],
  stores: ['მაღაზია "მაგალითი"', "", "", "", "", ""],
  stock: ["Samsung", "870 EVO", "500GB", "SN00001", 40, "Supplier X", "01.03.2026", "INV-100", 2.7],
  sales: ['მაღაზია "მაგალითი"', "SN00001", "15.03.2026", "INV-200", 120, 2.72, ""],
};
