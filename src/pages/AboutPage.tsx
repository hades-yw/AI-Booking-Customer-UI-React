import { CalendarCheck, Clock, Search, ShieldCheck, Store, Users } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { Link } from "react-router-dom";
import { Footer } from "../components/layout/Footer";
import { PageContainer } from "../components/layout/PageContainer";
import { Card } from "../components/ui/Card";

interface Item {
  icon: LucideIcon;
  title: string;
  body: string;
}

const STEPS: Item[] = [
  { icon: Search, title: "Discover", body: "Browse local businesses by category or search for the service you need." },
  { icon: Clock, title: "Pick a time", body: "See real availability, by date or by the team member you prefer, and choose a slot that suits you." },
  { icon: CalendarCheck, title: "Book and get confirmed", body: "Review the price up front, book in a few taps, and receive a confirmation with your booking details." },
];

const PILLARS: Item[] = [
  { icon: Clock, title: "Always up to date", body: "Availability reflects each business's opening hours, closures and staff schedules, so the times you see are times you can book." },
  { icon: Users, title: "Choose your person", body: "Where a business has a team, you can book a specific staff member or simply the first available time." },
  { icon: ShieldCheck, title: "Clear and secure", body: "Prices are calculated by the business's own system before you confirm, and you sign in through a dedicated secure sign-in service." },
  { icon: Store, title: "Built for local businesses", body: "Each business gets its own booking page, services, packages and add-ons, so customers book exactly what is offered." },
];

function Section({ eyebrow, title, children }: { eyebrow: string; title: string; children: React.ReactNode }) {
  return (
    <section className="mx-auto w-full max-w-[1100px] px-4 py-10 md:px-8 md:py-14">
      <p className="mb-1 text-[11px] font-extrabold uppercase tracking-wider text-brand-600">{eyebrow}</p>
      <h2 className="mb-6 text-xl font-extrabold text-ink-900 md:text-2xl">{title}</h2>
      {children}
    </section>
  );
}

function IconTile({ icon: Icon }: { icon: LucideIcon }) {
  return (
    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
      <Icon size={20} />
    </span>
  );
}

/** Static "About" page linked from the footer: what Rservo is, how it works and who it is for. */
export function AboutPage() {
  return (
    <PageContainer>
      <header className="w-full bg-linear-to-br from-brand-600 to-brand-500 px-4 pb-10 pt-12 md:px-8 md:pb-16 md:pt-20 lg:px-12">
        <div className="mx-auto w-full max-w-[1100px]">
          <p className="mb-2 text-[11px] font-extrabold uppercase tracking-wider text-brand-100">About Rservo</p>
          <h1 className="mb-3 max-w-2xl text-3xl font-extrabold leading-tight text-white md:text-4xl">
            Booking local services, made simple.
          </h1>
          <p className="max-w-xl text-sm leading-relaxed text-brand-100 md:text-base">
            Rservo connects people with the local businesses they love, from salons and clinics to photographers
            and detailers, and makes booking an appointment as easy as it should be.
          </p>
        </div>
      </header>

      <main className="flex-1">
        <Section eyebrow="Our mission" title="Less back-and-forth, more time for what matters">
          <div className="grid gap-4 md:grid-cols-2 md:gap-8">
            <p className="text-sm leading-relaxed text-ink-600">
              Booking an appointment shouldn't mean phone tag or waiting for a reply. Rservo gives every business a
              simple online booking page that is always open, so customers can see what is available and book in
              moments, at any hour.
            </p>
            <p className="text-sm leading-relaxed text-ink-600">
              For businesses, it means fewer missed calls, fewer double bookings and a calendar that stays in
              step with the team. For customers, it means clear prices, clear times and a confirmation they can rely on.
            </p>
          </div>
        </Section>

        <div className="border-y border-ink-100 bg-white">
          <Section eyebrow="How it works" title="Three steps from search to confirmed">
            <ol className="m-0 grid list-none gap-4 p-0 md:grid-cols-3">
              {STEPS.map((step, index) => (
                <li key={step.title}>
                  <Card className="h-full p-5">
                    <div className="mb-3 flex items-center gap-3">
                      <IconTile icon={step.icon} />
                      <span className="text-xs font-extrabold text-ink-400">Step {index + 1}</span>
                    </div>
                    <h3 className="mb-1 text-[15px] font-extrabold text-ink-900">{step.title}</h3>
                    <p className="m-0 text-[13px] leading-relaxed text-ink-500">{step.body}</p>
                  </Card>
                </li>
              ))}
            </ol>
          </Section>
        </div>

        <Section eyebrow="Why Rservo" title="Designed around customers and the businesses they book">
          <div className="grid gap-4 sm:grid-cols-2">
            {PILLARS.map((pillar) => (
              <Card key={pillar.title} className="flex gap-4 p-5">
                <IconTile icon={pillar.icon} />
                <div>
                  <h3 className="mb-1 text-[15px] font-extrabold text-ink-900">{pillar.title}</h3>
                  <p className="m-0 text-[13px] leading-relaxed text-ink-500">{pillar.body}</p>
                </div>
              </Card>
            ))}
          </div>
        </Section>

        <section className="mx-auto w-full max-w-[1100px] px-4 pb-6 md:px-8">
          <div className="flex flex-col items-start justify-between gap-4 rounded-[18px] bg-linear-to-br from-brand-600 to-brand-500 p-6 md:flex-row md:items-center md:p-8">
            <div>
              <h2 className="mb-1 text-lg font-extrabold text-white md:text-xl">Ready to book your next appointment?</h2>
              <p className="m-0 text-sm text-brand-100">Find a local business and pick a time that works for you.</p>
            </div>
            <Link
              to="/"
              className="shrink-0 rounded-full bg-white px-5 py-2.5 text-[13px] font-bold text-brand-700 hover:bg-brand-50"
            >
              Explore businesses
            </Link>
          </div>
        </section>
      </main>

      <Footer />
    </PageContainer>
  );
}
