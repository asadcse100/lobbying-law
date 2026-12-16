import { notFound } from "next/navigation";
import { isLocale, locales } from "@/lib/locale";
import PortalInvitationAccept from "@/components/portal-invitation-accept";

export function generateStaticParams() { return locales.map((locale) => ({ locale })); }

export default async function PortalInvitationAcceptPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  return <div className="inner-page admin-auth-page">
    <section className="section-block">
      <PortalInvitationAccept locale={locale} />
    </section>
  </div>;
}
