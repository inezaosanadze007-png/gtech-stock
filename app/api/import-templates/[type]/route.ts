import { NextResponse } from "next/server";
import * as XLSX from "xlsx";
import { createClient } from "@/lib/supabase/server";
import { importColumns, importExampleRow, type ImportType } from "@/lib/import/schema";

const FILENAMES: Record<ImportType, string> = {
  products: "produqtebi.xlsx",
  stores: "maghaziebi.xlsx",
  stock: "maragi.xlsx",
  sales: "gayidvebi.xlsx",
};

function isImportType(value: string): value is ImportType {
  return value in importColumns;
}

export async function GET(_request: Request, { params }: { params: Promise<{ type: string }> }) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return new NextResponse(null, { status: 401 });

  const { type } = await params;
  if (!isImportType(type)) return new NextResponse(null, { status: 404 });

  const headerRow = importColumns[type].map((c) => c.headerKa);
  const exampleRow = importExampleRow[type];

  const sheet = XLSX.utils.aoa_to_sheet([headerRow, exampleRow]);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, sheet, "Sheet1");
  const buffer = XLSX.write(workbook, { type: "buffer", bookType: "xlsx" }) as Buffer;

  return new NextResponse(new Uint8Array(buffer), {
    headers: {
      "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": `attachment; filename="${FILENAMES[type]}"`,
    },
  });
}
