"use client";

import { useFetcherQuery } from "@gorth-com/primitive/utils/fetcher";
import { reservationListResponse } from "@/schemas/reservation";

export function useReservationList() {
  return useFetcherQuery({
    queryKey: ["hospitality", "my-reservations"],
    queryOptions: { enabled: false, retry: false },
    unwrapData: false,
    schema: reservationListResponse,
    url: "/internal/reservation",
  });
}
