import { ServiceSettings } from "@/features/service-settings";

export default function Page({ searchParams }: PageProps<"/settings/notification">) {
  return <ServiceSettings service="notification" searchParams={searchParams} />;
}
