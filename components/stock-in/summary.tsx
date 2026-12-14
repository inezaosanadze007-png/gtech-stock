import { ka } from "@/lib/i18n/ka";
import { formatGel, formatRate, formatUsd } from "@/lib/format";
import type { Database } from "@/lib/database.types";

type Unit = Database["public"]["Tables"]["units"]["Row"];
type ShipmentCost = Database["public"]["Tables"]["shipment_costs"]["Row"];
type CostType = Database["public"]["Tables"]["cost_types"]["Row"];
type Product = Pick<
  Database["public"]["Tables"]["products"]["Row"],
  "id" | "brand" | "model"
>;

function isEligible(costType: CostType | undefined, vatRegistered: boolean): boolean {
  if (!costType) return true;
  if (!costType.include_in_landed_cost) return false;
  if (vatRegistered && costType.is_import_vat) return false;
  return true;
}

export function Summary({
  units,
  costs,
  costTypes,
  products,
  vatRegistered,
}: {
  units: Unit[];
  costs: ShipmentCost[];
  costTypes: CostType[];
  products: Product[];
  vatRegistered: boolean;
}) {
  const productById = new Map(products.map((p) => [p.id, p]));
  const costTypeById = new Map(costTypes.map((t) => [t.id, t]));

  const totalDirectCostGel = units.reduce((sum, u) => sum + u.unit_cost_gel, 0);
  const totalLandedCostGel = units.reduce((sum, u) => sum + u.landed_cost_gel, 0);

  const byType = new Map<string, number>();
  let totalExcludedVatGel = 0;
  for (const cost of costs) {
    const type = costTypeById.get(cost.cost_type_id);
    if (isEligible(type, vatRegistered)) {
      byType.set(cost.cost_type_id, (byType.get(cost.cost_type_id) ?? 0) + cost.amount_gel);
    } else {
      totalExcludedVatGel += cost.amount_gel;
    }
  }

  return (
    <section>
      <h2 className="mb-3 text-lg font-semibold text-zinc-900">{ka.stockIn.summary}</h2>

      <div className="mb-4 space-y-2 rounded-xl border border-zinc-200 bg-white p-4 text-sm">
        <div className="flex justify-between">
          <span className="text-zinc-600">{ka.stockIn.totalDirect}</span>
          <span className="font-medium text-zinc-900">{formatGel(totalDirectCostGel)}</span>
        </div>

        {[...byType.entries()].map(([typeId, amount]) => (
          <div key={typeId} className="flex justify-between">
            <span className="text-zinc-600">{costTypeById.get(typeId)?.name_ka ?? ""}</span>
            <span className="font-medium text-zinc-900">{formatGel(amount)}</span>
          </div>
        ))}

        {vatRegistered && totalExcludedVatGel > 0 && (
          <div className="flex justify-between text-zinc-400">
            <span>{ka.stockIn.excludedVat}</span>
            <span>{formatGel(totalExcludedVatGel)}</span>
          </div>
        )}

        <div className="flex justify-between border-t border-zinc-200 pt-2 text-base">
          <span className="font-semibold text-zinc-900">{ka.stockIn.totalLanded}</span>
          <span className="font-semibold text-zinc-900">{formatGel(totalLandedCostGel)}</span>
        </div>
      </div>

      {units.length > 0 && (
        <div className="overflow-x-auto rounded-xl border border-zinc-200 bg-white">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-zinc-200 text-left text-xs text-zinc-500">
                <th className="px-3 py-2 font-medium">{ka.stockIn.colSerial}</th>
                <th className="px-3 py-2 font-medium">{ka.stockIn.colProduct}</th>
                <th className="px-3 py-2 font-medium">{ka.stockIn.colUsdPrice}</th>
                <th className="px-3 py-2 font-medium">{ka.stockIn.colRate}</th>
                <th className="px-3 py-2 font-medium">{ka.stockIn.colUnitCostGel}</th>
                <th className="px-3 py-2 font-medium">{ka.stockIn.colAllocatedGel}</th>
                <th className="px-3 py-2 font-medium">{ka.stockIn.colLandedGel}</th>
              </tr>
            </thead>
            <tbody>
              {units.map((unit) => {
                const product = productById.get(unit.product_id);
                return (
                  <tr key={unit.id} className="border-b border-zinc-100 last:border-0">
                    <td className="whitespace-nowrap px-3 py-2 text-zinc-800">{unit.serial}</td>
                    <td className="whitespace-nowrap px-3 py-2 text-zinc-600">
                      {product ? `${product.brand} ${product.model}` : ""}
                    </td>
                    <td className="whitespace-nowrap px-3 py-2 text-zinc-600">
                      {formatUsd(unit.unit_cost_usd)}
                    </td>
                    <td className="whitespace-nowrap px-3 py-2 text-zinc-600">
                      {formatRate(unit.rate)}
                    </td>
                    <td className="whitespace-nowrap px-3 py-2 text-zinc-600">
                      {formatGel(unit.unit_cost_gel)}
                    </td>
                    <td className="whitespace-nowrap px-3 py-2 text-zinc-600">
                      {formatGel(unit.allocated_cost_gel)}
                    </td>
                    <td className="whitespace-nowrap px-3 py-2 font-medium text-zinc-900">
                      {formatGel(unit.landed_cost_gel)}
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
