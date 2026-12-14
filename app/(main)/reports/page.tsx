import { ka } from "@/lib/i18n/ka";
import { getReportsData } from "@/app/actions/reports";
import { getPresetRange } from "@/lib/reports/date-range";
import { ReportsScreen } from "@/components/reports/reports-screen";

function todayIso(): string {
  return new Date().toISOString().slice(0, 10);
}

export default async function ReportsPage() {
  const range = getPresetRange("this_month", todayIso());
  const initialData = await getReportsData(range.start, range.end);

  return (
    <div className="mx-auto max-w-4xl p-4 md:p-8">
      <h1 className="mb-6 text-xl font-semibold text-zinc-900">{ka.reports.title}</h1>
      <ReportsScreen initialData={initialData} />
    </div>
  );
}
