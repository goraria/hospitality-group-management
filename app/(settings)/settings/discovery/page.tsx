import { ServiceSettings } from "@/features/service-settings";

export default function Page({ searchParams }: PageProps<"/settings/discovery">) {
  return <ServiceSettings service="discovery" searchParams={searchParams} />;
}
