import { ServiceSettings } from "@/features/service-settings";

export default function Page({ searchParams }: PageProps<"/settings/commerce">) {
  return <ServiceSettings service="commerce" searchParams={searchParams} />;
}
