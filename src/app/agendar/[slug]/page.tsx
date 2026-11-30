import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { formatInTimeZone } from "date-fns-tz";
import { CalendarDays, Clock3, MapPin } from "lucide-react";
import { AppointmentBookingForm } from "@/components/business/appointment-booking-form";
import { Brand } from "@/components/brand";
import { ThemeToggle } from "@/components/theme-toggle";
import { auth } from "@/auth";
import { companyCategoryLabels } from "@/lib/schemas/company";
import { bookingAvailabilitySchema } from "@/lib/schemas/scheduling";
import {
  getBookingAvailability,
  getPublicBookingPage,
} from "@/services/appointment.service";
import { getConnectedAccountReadiness } from "@/services/payment.service";

type BookingPageProps = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{
    date?: string;
    professionalId?: string;
    serviceId?: string;
  }>;
};

function getReturnPath(
  slug: string,
  values: { date: string; professionalId: string; serviceId: string },
) {
  const query = new URLSearchParams(values);
  return `/agendar/${slug}?${query.toString()}`;
}

async function PublicBookingContent({ params, searchParams }: BookingPageProps) {
  await connection();
  const [{ slug }, query] = await Promise.all([params, searchParams]);
  const company = await getPublicBookingPage(slug);
  if (!company) {
    notFound();
  }

  const service =
    company.services.find((item) => item.id === query.serviceId) ?? company.services[0];
  const professional =
    company.professionals.find((item) => item.id === query.professionalId) ??
    company.professionals[0];
  const today = formatInTimeZone(new Date(), company.timeZone, "yyyy-MM-dd");
  const requestedDate = query.date ?? today;
  const date = bookingAvailabilitySchema.safeParse({
    slug,
    serviceId: service?.id ?? "",
    professionalId: professional?.id ?? "",
    date: requestedDate,
  }).success
    ? requestedDate
    : today;
  const availabilityInput = bookingAvailabilitySchema.safeParse({
    slug,
    serviceId: service?.id ?? "",
    professionalId: professional?.id ?? "",
    date,
  });
  let paymentsReady = false;
  if (company.stripeAccountId && process.env.STRIPE_SECRET_KEY) {
    const readiness = await getConnectedAccountReadiness(company.stripeAccountId);
    paymentsReady = readiness.canAcceptPayments;
  }
  const slots =
    paymentsReady && availabilityInput.success && service && professional
      ? ((await getBookingAvailability(availabilityInput.data)) ?? [])
      : [];
  const session = await auth();
  const isCustomer = session?.user.role === "CUSTOMER";
  const returnTo = getReturnPath(slug, {
    date,
    professionalId: professional?.id ?? "",
    serviceId: service?.id ?? "",
  });

  return (
    <div className="booking-container">
      <section className="booking-business">
        <span className="eyebrow">Agendamento online</span>
        <h1>{company.name}</h1>
        <div className="booking-business-meta">
          <span>
            <CalendarDays aria-hidden="true" size={16} />
            {companyCategoryLabels[company.category]}
          </span>
          {company.phone && (
            <span>
              <MapPin aria-hidden="true" size={16} />
              {company.phone}
            </span>
          )}
        </div>
      </section>

      {company.services.length === 0 || company.professionals.length === 0 ? (
        <section className="booking-panel">
          <h2>Agendamento indisponível</h2>
          <p>Este espaço ainda está configurando serviços e profissionais.</p>
        </section>
      ) : !paymentsReady ? (
        <section className="booking-panel">
          <h2>Agendamentos temporariamente indisponíveis</h2>
          <p>
            Este espaço ainda está finalizando a configuração dos recebimentos. Tente
            novamente mais tarde.
          </p>
        </section>
      ) : (
        <section className="booking-panel">
          <div className="booking-panel-heading">
            <span className="booking-step">01</span>
            <div>
              <h2>Escolha o atendimento</h2>
              <p>Selecione o serviço, profissional e uma data.</p>
            </div>
          </div>
          <form className="booking-search-form" method="get">
            <label>
              Serviço
              <select defaultValue={service?.id} name="serviceId" required>
                {company.services.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.name} · {item.durationMinutes} min ·{" "}
                    {new Intl.NumberFormat("pt-BR", {
                      style: "currency",
                      currency: "BRL",
                    }).format(item.priceCents / 100)}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Profissional
              <select defaultValue={professional?.id} name="professionalId" required>
                {company.professionals.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.name}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Data
              <input defaultValue={date} min={today} name="date" required type="date" />
            </label>
            <button className="button button-outline" type="submit">
              <Clock3 aria-hidden="true" size={16} />
              Ver horários
            </button>
          </form>

          {service && professional && (
            <>
              <div className="booking-selected-service">
                <div>
                  <strong>{service.name}</strong>
                  <span>
                    {professional.name} · {service.durationMinutes} minutos
                  </span>
                </div>
                <strong>
                  {new Intl.NumberFormat("pt-BR", {
                    style: "currency",
                    currency: "BRL",
                  }).format(service.priceCents / 100)}
                </strong>
              </div>
              {isCustomer ? (
                <AppointmentBookingForm
                  date={date}
                  professionalId={professional.id}
                  serviceId={service.id}
                  slots={slots}
                  slug={company.slug ?? slug}
                />
              ) : (
                <div className="booking-login-prompt">
                  <p>Entre na sua conta de cliente para reservar este horário.</p>
                  <Link
                    className="button button-primary"
                    href={`/login?returnTo=${encodeURIComponent(returnTo)}`}
                  >
                    Entrar ou criar conta
                  </Link>
                </div>
              )}
            </>
          )}
        </section>
      )}
    </div>
  );
}

function BookingLoading() {
  return (
    <div className="booking-container">
      <section aria-label="Carregando agenda" className="booking-panel">
        Carregando a agenda...
      </section>
    </div>
  );
}

export default function PublicBookingPage(props: BookingPageProps) {
  return (
    <main className="booking-page">
      <header className="booking-header">
        <Link aria-label="Agendly início" href="/">
          <Brand />
        </Link>
        <ThemeToggle />
      </header>
      <Suspense fallback={<BookingLoading />}>
        <PublicBookingContent params={props.params} searchParams={props.searchParams} />
      </Suspense>
    </main>
  );
}
