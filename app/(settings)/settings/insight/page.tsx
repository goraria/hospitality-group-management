import { ServiceSettings } from "@/features/service-settings";

export default function Page({ searchParams }: PageProps<"/settings/insight">) {
  return <ServiceSettings service="insight" searchParams={searchParams} />;
}
