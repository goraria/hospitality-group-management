import { ServiceSettings } from "@/features/service-settings";

export default function Page({ searchParams }: PageProps<"/settings/payment">) {
  return <ServiceSettings service="payment" searchParams={searchParams} />;
}
