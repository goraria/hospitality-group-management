import { ServiceSettings } from "@/features/service-settings";

export default function Page({ searchParams }: PageProps<"/settings/billing">) {
  return <ServiceSettings service="billing" searchParams={searchParams} />;
}
