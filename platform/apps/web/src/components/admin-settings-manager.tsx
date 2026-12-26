"use client";

import { useEffect, useState, type FormEvent } from "react";
import type { Locale } from "@/lib/locale";
import { apiRequest } from "@/lib/api-client";
import AdminPaymentGatewaySettings from "@/components/admin-payment-gateway-settings";
import AdminMediationApplicationDocuments from "@/components/admin-mediation-application-documents";
import styles from "./admin-settings-manager.module.css";

type Groups = Record<string, Record<string, { value: unknown; is_public: boolean }>>;
type SettingsResponse = { data: Groups; meta: { groups: string[]; permissions: string[] } };
type GroupId = "general" | "contact" | "branding" | "seo" | "notifications";
type TabId = GroupId | "mediation-documents" | "security" | "payment-gateways";

const GROUPS: { id: GroupId; heading: string; en: string; bn: string }[] = [
  { id: "general", heading: "GENERAL", en: "General", bn: "সাধারণ" },
  { id: "contact", heading: "CONTACT & OFFICE", en: "Contact & Office", bn: "যোগাযোগ ও অফিস" },
  { id: "branding", heading: "BRANDING", en: "Branding", bn: "ব্র্যান্ডিং" },
  { id: "seo", heading: "SEO", en: "SEO", bn: "SEO" },
  { id: "notifications", heading: "NOTIFICATIONS", en: "Notifications", bn: "নোটিফিকেশন" },
];

const F = [
  ["general", "site.name", "Site name"],
  ["general", "site.tagline", "Tagline"],
  ["general", "site.default_locale", "Default language"],
  ["general", "site.enabled_locales", "Enabled languages"],
  ["contact", "company.address", "Office address"],
  ["contact", "company.email", "Contact email"],
  ["contact", "company.phone", "Phone"],
  ["branding", "brand.logo_url", "Logo path"],
  ["branding", "brand.primary_colour", "Primary colour"],
  ["branding", "brand.accent_colour", "Accent colour"],
  ["seo", "seo.default_title", "Default SEO title"],
  ["seo", "seo.default_description", "Default SEO description"],
  ["notifications", "notifications.enquiry_email", "Enquiry notification email"],
] as const;

export default function AdminSettingsManager({ locale }: { locale: Locale }) {
  const bn = locale === "bn";
  const [values, setValues] = useState<Record<string, string>>({});
  const [availableGroups, setAvailableGroups] = useState<string[]>([]);
  const [availablePermissions, setAvailablePermissions] = useState<string[]>([]);
  const [activeTab, setActiveTab] = useState<TabId>("general");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let active = true;

    apiRequest<SettingsResponse>("/api/v1/admin/settings")
      .then((response) => {
        if (!active) return;
        const nextValues: Record<string, string> = {};
        Object.values(response.data).forEach((group) => {
          Object.entries(group).forEach(([key, setting]) => {
            nextValues[key] = Array.isArray(setting.value)
              ? setting.value.join(", ")
              : String(setting.value ?? "");
          });
        });
        setValues(nextValues);
        setAvailableGroups(response.meta.groups);
        setAvailablePermissions(response.meta.permissions);
      })
      .catch((caught) => {
        if (active) setError(caught instanceof Error ? caught.message : "Cannot load settings.");
      });

    return () => {
      active = false;
    };
  }, []);

  const groups = GROUPS.filter((group) => availableGroups.includes(group.id));
  const tabs: { id: TabId; en: string; bn: string }[] = [
    ...groups.map((group) => ({ id: group.id, en: group.en, bn: group.bn })),
    ...(groups.some((group) => group.id === "general")
      ? [{ id: "mediation-documents" as const, en: "Mediation Documents", bn: "মধ্যস্থতার ডকুমেন্ট" }]
      : []),
    ...(availablePermissions.includes("settings.security.manage")
      ? [{ id: "security" as const, en: "Security", bn: "নিরাপত্তা" }]
      : []),
    ...(availablePermissions.includes("settings.integrations.manage")
      ? [{ id: "payment-gateways" as const, en: "Payment Gateways", bn: "পেমেন্ট গেটওয়ে" }]
      : []),
  ];
  const currentTab = tabs.some((tab) => tab.id === activeTab) ? activeTab : tabs[0]?.id ?? "general";
  const currentGroup = groups.find((group) => group.id === currentTab);

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    setNotice("");

    const settings: Record<string, unknown> = { ...values };
    settings["site.enabled_locales"] = (values["site.enabled_locales"] ?? "en, bn")
      .split(",")
      .map((value) => value.trim())
      .filter(Boolean);

    try {
      await apiRequest("/api/v1/admin/settings", {
        method: "PATCH",
        csrf: true,
        body: { settings },
      });
      setNotice(bn ? "সেটিংস সংরক্ষণ হয়েছে।" : "Settings saved.");
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Cannot save settings.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="admin-management-page admin-settings-page">
      <div className="dashboard-top">
        <div>
          <span className="section-index">PLATFORM / CONFIGURATION</span>
          <h2>{bn ? "সাইট ও প্ল্যাটফর্ম সেটিংস" : "Site & platform settings"}</h2>
          <p>
            {bn
              ? "অফিসের ঠিকানা, ব্র্যান্ডিং, ভাষা ও SEO configuration পরিচালনা করুন।"
              : "Manage office details, branding, language and SEO configuration."}
          </p>
        </div>
      </div>

      {error && <p className="form-error" role="alert">{error}</p>}
      {notice && <p className="form-success" role="status">{notice}</p>}

      <div className={styles.tabs} role="tablist" aria-label={bn ? "সেটিংস বিভাগ" : "Settings sections"}>
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            id={"settings-tab-" + tab.id}
            aria-selected={currentTab === tab.id}
            aria-controls={"settings-panel-" + tab.id}
            className={styles.tab}
            onClick={() => setActiveTab(tab.id)}
          >
            {bn ? tab.bn : tab.en}
          </button>
        ))}
      </div>

      {currentGroup && (
        <section
          id={"settings-panel-" + currentGroup.id}
          className={styles.panel}
          role="tabpanel"
          aria-labelledby={"settings-tab-" + currentGroup.id}
          tabIndex={0}
        >
          <form className="admin-management-card" onSubmit={save}>
            <div className="admin-management-heading">
              <h3>{currentGroup.heading}</h3>
              <p>{bn ? currentGroup.bn + " সেটিংস পরিচালনা করুন।" : "Manage " + currentGroup.en.toLowerCase() + " settings."}</p>
            </div>
            <div className={"admin-management-form" + (currentGroup.id === "general" ? " admin-settings-general-form" : "")}>
              {F.filter((field) => field[0] === currentGroup.id).map((field) => (
                <label key={field[1]}>
                  {field[2]}
                  {field[1].includes("description") ? (
                    <textarea
                      rows={3}
                      value={values[field[1]] ?? ""}
                      onChange={(event) => setValues((previous) => ({ ...previous, [field[1]]: event.target.value }))}
                    />
                  ) : (
                    <input
                      value={values[field[1]] ?? ""}
                      onChange={(event) => setValues((previous) => ({ ...previous, [field[1]]: event.target.value }))}
                    />
                  )}
                </label>
              ))}
            </div>
            <div className="admin-management-actions">
              <button className="button" disabled={busy}>
                {busy ? "Saving…" : bn ? "সংরক্ষণ করুন" : "Save settings"}
              </button>
            </div>
            <p className="admin-management-note">
              {bn
                ? "SMTP password environment secret store-এ রাখুন; payment gateway credentials নিচের encrypted settings থেকে পরিচালিত হবে।"
                : "SMTP passwords remain in environment/secret management. Payment gateway API credentials are managed in the encrypted Payment Gateways tab."}
            </p>
          </form>
        </section>
      )}

      {currentTab === "mediation-documents" && (
        <div
          id="settings-panel-mediation-documents"
          className={styles.panel}
          role="tabpanel"
          aria-labelledby="settings-tab-mediation-documents"
          tabIndex={0}
        >
          <AdminMediationApplicationDocuments locale={locale} />
        </div>
      )}

      {currentTab === "security" && (
        <section
          id="settings-panel-security"
          className={"admin-management-card " + styles.panel}
          role="tabpanel"
          aria-labelledby="settings-tab-security"
          tabIndex={0}
        >
          <div className="admin-management-heading">
            <h3>SECURITY</h3>
            <p>
              {bn
                ? "MFA, account access এবং security audit role অনুযায়ী নিয়ন্ত্রিত।"
                : "MFA, account access and security audit are managed through role-based controls."}
            </p>
          </div>
          <p className="admin-management-note">
            {bn
              ? "ব্যক্তিগত token, encryption key বা password এখানে রাখা হয় না। Environment/secret manager ব্যবহার করুন।"
              : "Do not store personal tokens, encryption keys or passwords here. Use the deployment environment or a secret manager."}
          </p>
        </section>
      )}

      {currentTab === "payment-gateways" && (
        <div
          id="settings-panel-payment-gateways"
          className={styles.panel}
          role="tabpanel"
          aria-labelledby="settings-tab-payment-gateways"
          tabIndex={0}
        >
          <div id="settings-integrations">
            <AdminPaymentGatewaySettings locale={locale} />
          </div>
        </div>
      )}
    </div>
  );
}
