import { DemoData } from "@/components/demo-data";
import { ServiceHealth } from "@/components/service-health";
import { SectionLayout } from "@/layouts/section";

export const metadata = { title: "Demo" };

export default function Page() {
  return (
    <SectionLayout>
      <h1 className="text-2xl font-semibold">Demo</h1>
      <div className="grid gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <DemoData />
        <ServiceHealth />
      </div>
    </SectionLayout>
  );
}
