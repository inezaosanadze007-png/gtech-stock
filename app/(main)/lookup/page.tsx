import { LookupScreen } from "@/components/lookup/lookup-screen";

export default async function LookupPage({ searchParams }: PageProps<"/lookup">) {
  const params = await searchParams;
  const serial = params.serial;
  const initialSerial = typeof serial === "string" ? serial : "";

  return <LookupScreen initialSerial={initialSerial} />;
}
