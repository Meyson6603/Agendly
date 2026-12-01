import PublicBookingPage from "@/components/business/public-booking-page";
import type { BookingPageProps } from "@/components/business/public-booking-page";

type RootBookingPageProps = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

function normalizeSearchParams(
  searchParams: RootBookingPageProps["searchParams"],
): BookingPageProps["searchParams"] {
  return searchParams.then((query) => ({
    date: typeof query.date === "string" ? query.date : undefined,
    professionalId:
      typeof query.professionalId === "string" ? query.professionalId : undefined,
    serviceId: typeof query.serviceId === "string" ? query.serviceId : undefined,
  }));
}

export default function CompanyBookingPage({
  params,
  searchParams,
}: RootBookingPageProps) {
  return (
    <PublicBookingPage
      params={params}
      searchParams={normalizeSearchParams(searchParams)}
    />
  );
}
