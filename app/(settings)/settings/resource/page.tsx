import { ServiceSettings } from "@/features/service-settings";

export default function Page({ searchParams }: PageProps<"/settings/resource">) {
  return <ServiceSettings service="resource" searchParams={searchParams} />;
}
