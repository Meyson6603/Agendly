import PublicBookingPage from "@/components/business/public-booking-page";
import type { BookingPageProps } from "@/components/business/public-booking-page";

export default function LegacyPublicBookingPage(props: BookingPageProps) {
  return <PublicBookingPage {...props} />;
}
