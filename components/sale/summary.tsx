import { ka } from "@/lib/i18n/ka";
import { formatGel, formatPercent } from "@/lib/format";
import type { Database } from "@/lib/database.types";

type SaleItem = Database["public"]["Tables"]["sale_items"]["Row"];
type UnitInfo = { id: string; serial: string; landed_cost_gel: number; product_id: string };
type Product = Pick<Database["public"]["Tables"]["products"]["Row"], "id" | "brand" | "model">;

export function Summary({
  items,
  unitById,
  products,
}: {
  items: SaleItem[];
  unitById: Map<string, UnitInfo>;
  products: Product[];
}) {
  const productById = new Map(products.map((p) => [p.id, p]));

  const totalGel = items.reduce((sum, i) => sum + i.price_gel, 0);
  const totalLandedGel = items.reduce(
    (sum, i) => sum + (unitById.get(i.unit_id)?.landed_cost_gel ?? 0),
    0,
  );
  const totalMarginGel = totalGel - totalLandedGel;
  const marginPct = totalLandedGel > 0 ? (totalMarginGel / totalLandedGel) * 100 : null;

  return (
    <section>
      <h2 className="mb-3 text-lg font-semibold text-zinc-900">{ka.sale.summaryTitle}</h2>

      <div className="space-y-2 rounded-xl border border-zinc-200 bg-white p-4 text-sm">
        <div className="flex justify-between">
          <span className="text-zinc-600">{ka.sale.totalItems}</span>
          <span className="font-medium text-zinc-900">{items.length}</span>
        </div>

        <div className="flex justify-between">
          <span className="text-zinc-600">{ka.sale.totalGel}</span>
          <span className="font-medium text-zinc-900">{formatGel(totalGel)}</span>
        </div>

        <div className="flex justify-between border-t border-zinc-200 pt-2 text-base">
          <span className="font-semibold text-zinc-900">{ka.sale.totalMargin}</span>
          <span
            className={`font-semibold ${totalMarginGel < 0 ? "text-red-600" : "text-zinc-900"}`}
          >
            {formatGel(totalMarginGel)}
            {marginPct !== null && (
              <span className="ml-1 text-sm font-normal text-zinc-500">
                ({formatPercent(marginPct)})
              </span>
            )}
          </span>
        </div>
      </div>

      {items.length > 0 && (
        <div className="mt-3 overflow-x-auto rounded-xl border border-zinc-200 bg-white">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-zinc-200 text-left text-xs text-zinc-500">
                <th className="px-3 py-2 font-medium">{ka.sale.serial}</th>
                <th className="px-3 py-2 font-medium">{ka.sale.product}</th>
                <th className="px-3 py-2 font-medium">{ka.sale.priceGel}</th>
                <th className="px-3 py-2 font-medium">{ka.sale.margin}</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item) => {
                const unit = unitById.get(item.unit_id);
                const product = unit ? productById.get(unit.product_id) : undefined;
                const landedCost = unit?.landed_cost_gel ?? 0;
                const marginGel = item.price_gel - landedCost;

                return (
                  <tr key={item.id} className="border-b border-zinc-100 last:border-0">
                    <td className="whitespace-nowrap px-3 py-2 text-zinc-800">{unit?.serial}</td>
                    <td className="whitespace-nowrap px-3 py-2 text-zinc-600">
                      {product ? `${product.brand} ${product.model}` : ""}
                    </td>
                    <td className="whitespace-nowrap px-3 py-2 text-zinc-600">
                      {formatGel(item.price_gel)}
                    </td>
                    <td
                      className={`whitespace-nowrap px-3 py-2 font-medium ${
                        marginGel < 0 ? "text-red-600" : "text-zinc-900"
                      }`}
                    >
                      {formatGel(marginGel)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
