"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import type { Locale } from "@/lib/locale";
import { apiRequest } from "@/lib/api-client";

type Provider = "aamarpay" | "sslcommerz" | "bkash";
type Gateway = {
  provider: Provider;
  label: string;
  mode: "sandbox" | "live";
  enabled: boolean;
  base_url: string;
  credentials: Record<string, boolean>;
  configured_credentials: string[];
  missing_credentials: string[];
  callback_urls: Record<string, string>;
};
type GatewayResponse = { data: { gateways: Record<Provider, Gateway> } };
type GatewayDefinition = { provider: Provider; label: string; fields: { key: string; label: string }[]; note: string };

const definitions: GatewayDefinition[] = [
  { provider: "aamarpay", label: "aamarPay", fields: [
    { key: "store_id", label: "Store ID" },
    { key: "signature_key", label: "Signature Key" },
  ], note: "Merchant Store ID and Signature Key issued by aamarPay." },
  { provider: "sslcommerz", label: "SSLCOMMERZ", fields: [
    { key: "store_id", label: "Store ID" },
    { key: "store_passwd", label: "Store Password" },
  ], note: "Sandbox and Live stores use separate credentials." },
  { provider: "bkash", label: "bKash", fields: [
    { key: "username", label: "API Username" },
    { key: "password", label: "API Password" },
    { key: "app_key", label: "App Key" },
    { key: "app_secret", label: "App Secret" },
  ], note: "Tokenized Checkout merchant credentials." },
];

export default function AdminPaymentGatewaySettings({ locale }: { locale: Locale }) {
  const bn = locale === "bn";
  const [gateways, setGateways] = useState<Partial<Record<Provider, Gateway>>>({});
  const [secrets, setSecrets] = useState<Record<string, string>>({});
  const [clearSecrets, setClearSecrets] = useState<Record<string, boolean>>({});
  const [busy, setBusy] = useState<Provider | "load" | null>("load");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const load = useCallback(async () => {
    const response = await apiRequest<GatewayResponse>("/api/v1/admin/settings/payment-gateways");
    setGateways(response.data.gateways);
  }, []);

  useEffect(() => {
    let active = true;
    apiRequest<GatewayResponse>("/api/v1/admin/settings/payment-gateways")
      .then((response) => { if (active) setGateways(response.data.gateways); })
      .catch((caught) => { if (active) setError(caught instanceof Error ? caught.message : "Unable to load gateway settings."); })
      .finally(() => { if (active) setBusy(null); });
    return () => { active = false; };
  }, []);

  function updateGateway(provider: Provider, patch: Partial<Gateway>) {
    setGateways((current) => ({
      ...current,
      [provider]: current[provider] ? { ...current[provider]!, ...patch } : current[provider],
    }));
  }

  async function save(event: FormEvent<HTMLFormElement>, definition: GatewayDefinition) {
    event.preventDefault();
    setBusy(definition.provider); setError(""); setNotice("");
    const credentials: Record<string, string> = {};
    const clear_credentials: string[] = [];
    for (const field of definition.fields) {
      const id = definition.provider + "." + field.key;
      const value = secrets[id]?.trim();
      if (value) credentials[field.key] = value;
      if (clearSecrets[id]) clear_credentials.push(field.key);
    }
    const current = gateways[definition.provider];
    if (!current) { setBusy(null); return; }

    try {
      await apiRequest("/api/v1/admin/settings/payment-gateways/" + definition.provider, {
        method: "PUT",
        csrf: true,
        body: {
          mode: current.mode,
          enabled: current.enabled,
          credentials,
          clear_credentials,
        },
      });
      for (const field of definition.fields) {
        const id = definition.provider + "." + field.key;
        setSecrets((previous) => ({ ...previous, [id]: "" }));
        setClearSecrets((previous) => ({ ...previous, [id]: false }));
      }
      await load();
      setNotice((bn ? "সংরক্ষণ হয়েছে: " : "Saved: ") + definition.label);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Unable to save gateway settings.");
    } finally {
      setBusy(null);
    }
  }

  return <section id="settings-payment-gateways" className="admin-management-card gateway-settings-section">
    <div className="admin-management-heading">
      <span className="section-index">INTEGRATIONS / PAYMENT GATEWAYS</span>
      <h3>{bn ? "Payment Gateway API Settings" : "Payment Gateway API Settings"}</h3>
      <p>{bn ? "Merchant API credentials, Sandbox/Live environment এবং payment availability এখান থেকে নিয়ন্ত্রণ করুন।" : "Manage merchant API credentials, Sandbox/Live environment and public checkout availability."}</p>
    </div>
    {error && <p className="form-error" role="alert">{error}</p>}
    {notice && <p className="form-success" role="status">{notice}</p>}
    {busy === "load" && <p className="admin-management-note">{bn ? "Gateway configuration লোড হচ্ছে…" : "Loading gateway configuration…"}</p>}
    <div className="gateway-settings-grid">
      {definitions.map((definition) => {
        const gateway = gateways[definition.provider];
        return <form className="gateway-settings-card" key={definition.provider} onSubmit={(event) => void save(event, definition)}>
          <div className="gateway-settings-card-head">
            <div><span className="section-index">PAYMENT PROVIDER</span><h4>{definition.label}</h4></div>
            <span className={"gateway-status " + (gateway?.enabled ? "is-enabled" : "is-disabled")}>
              {gateway?.enabled ? (bn ? "সক্রিয়" : "Enabled") : (bn ? "নিষ্ক্রিয়" : "Disabled")}
            </span>
          </div>
          <p className="gateway-settings-note">{definition.note}</p>
          <label className="gateway-field">
            {bn ? "Environment" : "Environment"}
            <select
              value={gateway?.mode ?? "sandbox"}
              disabled={!gateway}
              onChange={(event) => updateGateway(definition.provider, { mode: event.target.value as "sandbox" | "live" })}
            >
              <option value="sandbox">Sandbox / Test</option>
              <option value="live">Live / Production</option>
            </select>
          </label>
          <label className="gateway-toggle">
            <input
              type="checkbox"
              checked={gateway?.enabled ?? false}
              disabled={!gateway}
              onChange={(event) => updateGateway(definition.provider, { enabled: event.target.checked })}
            />
            <span>{bn ? "Public checkout-এ এই gateway চালু রাখুন" : "Enable this gateway for public checkout"}</span>
          </label>
          <div className="gateway-endpoint">
            <small>{bn ? "API Base URL" : "API Base URL"}</small>
            <code>{gateway?.base_url ?? "—"}</code>
          </div>
          <div className="gateway-credential-fields">
            {definition.fields.map((field) => {
              const id = definition.provider + "." + field.key;
              const configured = gateway?.configured_credentials.includes(field.key) ?? false;
              return <div className="gateway-credential-row" key={field.key}>
                <label className="gateway-field">
                  <span>{field.label} {configured && <small className="gateway-configured">{bn ? "সংরক্ষিত" : "Configured"}</small>}</span>
                  <input
                    type="password"
                    autoComplete="new-password"
                    value={secrets[id] ?? ""}
                    onChange={(event) => setSecrets((previous) => ({ ...previous, [id]: event.target.value }))}
                    placeholder={configured ? (bn ? "বর্তমান key গোপন রাখা হয়েছে — পরিবর্তন না করলে ফাঁকা রাখুন" : "Saved securely — leave blank to keep current value") : (bn ? "API credential দিন" : "Enter API credential")}
                  />
                </label>
                {configured && <label className="gateway-clear-field">
                  <input
                    type="checkbox"
                    checked={clearSecrets[id] ?? false}
                    onChange={(event) => setClearSecrets((previous) => ({ ...previous, [id]: event.target.checked }))}
                  />
                  <span>{bn ? "সংরক্ষিত credential মুছে দিন" : "Clear stored credential"}</span>
                </label>}
              </div>;
            })}
          </div>
          {gateway?.missing_credentials.length ? <p className="gateway-warning">{bn ? "প্রয়োজনীয় credential বাকি: " : "Missing required credentials: "}{gateway.missing_credentials.join(", ")}</p> : <p className="gateway-ready">{bn ? "প্রয়োজনীয় credentials সংরক্ষিত আছে।" : "Required credentials are configured."}</p>}
          <div className="gateway-callbacks">
            <strong>{bn ? "Provider callback URLs" : "Provider callback URLs"}</strong>
            {Object.entries(gateway?.callback_urls ?? {}).map(([name, url]) => <div key={name}><small>{name.toUpperCase()}</small><code>{url}</code></div>)}
          </div>
          <button className="button" disabled={!gateway || busy !== null}>
            {busy === definition.provider ? (bn ? "সংরক্ষণ হচ্ছে…" : "Saving…") : (bn ? "Gateway Settings সংরক্ষণ করুন" : "Save gateway settings")}
          </button>
        </form>;
      })}
    </div>
    <p className="admin-management-note gateway-security-note">
      {bn
        ? "নিরাপত্তা: API password ও secret Laravel encrypted cast দিয়ে database-এ encrypted অবস্থায় থাকে। API response, audit log বা browser-এ secret ফেরত পাঠানো হয় না। Live mode চালুর আগে provider-এর Live merchant credentials ব্যবহার করুন।"
        : "Security: API passwords and secrets are encrypted before database storage. They are never returned to the browser or written to the audit log. Use provider-issued Live merchant credentials before enabling production payments."}
    </p>
  </section>;
}
