import { settingsServices, type SettingsService } from "@/utils/constant";

export type HealthService = SettingsService;
export const healthServices = Object.keys(settingsServices) as HealthService[];

export function serviceHealthPath(service: HealthService) {
  return "/external/" + (service === "notification" ? "notify" : service) + "/health";
}
