"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import type { Locale } from "@/lib/locale";
import { apiRequest } from "@/lib/api-client";

type Invoice = {
  id: number; reference: string; customer_name: string; customer_email: string; customer_phone: string;
  description: string; amount: string; currency: string; status: string; expires_at: string | null;
  paid_at: string | null; created_at: string;
  transactions?: { id: number; reference: string; provider: string; status: string; created_at: string }[];
};
type InvoicePage = { data: Invoice[]; current_page: number; last_page: number; total: number };
const blank = { customer_name: "", customer_email: "", customer_phone: "", description: "", amount: "", expires_in_days: "14" };

export default function AdminPaymentManager({ locale }: { locale: Locale }) {
  const bn = locale === "bn";
  const [items, setItems] = useState<InvoicePage | null>(null);
  const [form, setForm] = useState({ ...blank });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const load = useCallback(async () => {
    const result = await apiRequest<{ data: InvoicePage }>("/api/v1/admin/payments");
    setItems(result.data);
  }, []);

  useEffect(() => {
    let active = true;
    apiRequest<{ data: InvoicePage }>("/api/v1/admin/payments")
      .then((result) => { if (active) setItems(result.data); })
      .catch((caught) => { if (active) setError(caught instanceof Error ? caught.message : "Unable to load invoices."); });
    return () => { active = false; };
  }, []);

  function set<K extends keyof typeof blank>(key: K, value: string) {
    setForm((previous) => ({ ...previous, [key]: value }));
  }

  async function createInvoice(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setError(""); setNotice("");
    try {
      const result = await apiRequest<{ data: Invoice }>("/api/v1/admin/payments", {
        method: "POST", csrf: true, body: { ...form, amount: Number(form.amount), expires_in_days: Number(form.expires_in_days) },
      });
      setNotice((bn ? "ইনভয়েস তৈরি হয়েছে: " : "Invoice created: ") + result.data.reference);
      setForm({ ...blank });
      await load();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Unable to create invoice.");
    } finally { setBusy(false); }
  }

  return <div className="admin-management-page">
    <div className="dashboard-top"><div><span className="section-index">FINANCE / FEE COLLECTION</span><h2>{bn ? "পেমেন্ট ও ইনভয়েস" : "Payments & invoices"}</h2><p>{bn ? "Admin-issued invoice তৈরি করুন এবং payment status পর্যবেক্ষণ করুন।" : "Create admin-issued invoices and monitor server-verified payment status."}</p></div></div>
    {error && <p className="form-error" role="alert">{error}</p>}
    {notice && <p className="form-success" role="status">{notice}</p>}
    <section className="admin-management-card">
      <div className="admin-management-heading"><h3>{bn ? "নতুন Fee Invoice" : "Create fee invoice"}</h3></div>
      <form className="admin-management-form" onSubmit={createInvoice}>
        <label>Customer name<input required minLength={2} maxLength={160} value={form.customer_name} onChange={(e) => set("customer_name", e.target.value)} /></label>
        <label>Email<input required type="email" maxLength={190} value={form.customer_email} onChange={(e) => set("customer_email", e.target.value)} /></label>
        <label>Phone<input required maxLength={40} value={form.customer_phone} onChange={(e) => set("customer_phone", e.target.value)} /></label>
        <label>Service / description<input required minLength={3} maxLength={500} value={form.description} onChange={(e) => set("description", e.target.value)} /></label>
        <label>Amount (BDT)<input required type="number" min="1" max="999999999" step="0.01" value={form.amount} onChange={(e) => set("amount", e.target.value)} /></label>
        <label>Valid for (days)<input required type="number" min="1" max="90" value={form.expires_in_days} onChange={(e) => set("expires_in_days", e.target.value)} /></label>
        <div className="admin-management-actions"><button className="button" disabled={busy}>{busy ? "Creating…" : "Create invoice"}</button></div>
      </form>
      <p className="admin-management-note">The customer cannot alter the amount. Gateway credentials are kept in the API environment and never exposed to the browser.</p>
    </section>
    <section className="admin-management-card">
      <div className="admin-management-heading"><h3>Invoice ledger · {items?.total ?? "—"}</h3><button type="button" className="button button-outline button-small" onClick={() => void load()}>Refresh</button></div>
      <div className="admin-management-table-wrap"><table className="admin-management-table"><thead><tr><th>Invoice / customer</th><th>Service</th><th>Amount</th><th>Status</th><th>Payment attempts</th><th>Expires</th></tr></thead><tbody>
        {items?.data.map((invoice) => <tr key={invoice.id}>
          <td><strong>{invoice.reference}</strong><small>{invoice.customer_name} · {invoice.customer_email}</small></td>
          <td>{invoice.description}</td><td>{invoice.currency} {Number(invoice.amount).toLocaleString("en-BD", { minimumFractionDigits: 2 })}</td>
          <td><span className="status-pill">{invoice.status}</span></td>
          <td>{invoice.transactions?.map((tx) => <small key={tx.id}>{tx.provider} · {tx.status} · {tx.reference}</small>) ?? "—"}</td>
          <td>{invoice.expires_at ? new Date(invoice.expires_at).toLocaleDateString(locale === "bn" ? "bn-BD" : "en-GB") : "—"}</td>
        </tr>)}
        {items?.data.length === 0 && <tr><td colSpan={6}>No invoices have been created.</td></tr>}
        {!items && <tr><td colSpan={6}>Loading invoices…</td></tr>}
      </tbody></table></div>
    </section>
  </div>;
}
