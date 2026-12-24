import Link from "next/link";
import { notFound } from "next/navigation";
import { isLocale, locales } from "@/lib/locale";
import MediationOnlineApplication from "@/components/mediation-online-application";
import styles from "../apply.module.css";

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export default async function OnlineApplyPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  const bn = locale === "bn";

  return (
    <div className={styles.page} lang={locale}>
      <Link className={styles.backLink} href={"/" + locale + "/apply"}>
        <span aria-hidden="true">←</span>
        {bn ? "আবেদনের পদ্ধতি নির্বাচন" : "Back to application options"}
      </Link>
      <MediationOnlineApplication locale={locale} />
    </div>
  );
}
