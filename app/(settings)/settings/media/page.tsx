import { ServiceSettings } from "@/features/service-settings";

export default function Page({ searchParams }: PageProps<"/settings/media">) {
  return <ServiceSettings service="media" searchParams={searchParams} />;
}
