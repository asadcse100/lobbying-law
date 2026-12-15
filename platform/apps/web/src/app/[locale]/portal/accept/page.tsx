import { notFound } from "next/navigation";
import { isLocale, locales } from "@/lib/locale";
import PortalInvitationAccept from "@/components/portal-invitation-accept";

export function generateStaticParams() { return locales.map((locale) => ({ locale })); }

export default async function PortalInvitationAcceptPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ token?: string }>;
}) {
  const [{ locale }, query] = await Promise.all([params, searchParams]);
  if (!isLocale(locale)) notFound();

  return <div className="inner-page admin-auth-page">
    <section className="section-block">
      <PortalInvitationAccept locale={locale} token={query.token ?? ""} />
    </section>
  </div>;
}
