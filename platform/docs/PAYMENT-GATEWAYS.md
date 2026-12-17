# Payment gateway setup

This platform supports invoice-based checkout through **aamarPay**, **SSLCOMMERZ** and **bKash**. The code defaults to each provider's sandbox endpoint. Live payment collection must not be enabled until the company has approved merchant accounts, production credentials and callback URLs with the provider.

## 1. Configure the API environment

Set these variables in the Laravel API deployment environment. Do not put credentials in the Next.js public environment, source code, CMS fields or browser configuration.

```dotenv
APP_URL=https://api.example.com
WEB_APP_URL=https://lobbyingandlaw.com

AAMARPAY_BASE_URL=https://sandbox.aamarpay.com
AAMARPAY_STORE_ID=
AAMARPAY_SIGNATURE_KEY=

SSLCOMMERZ_BASE_URL=https://sandbox.sslcommerz.com
SSLCOMMERZ_STORE_ID=
SSLCOMMERZ_STORE_PASSWORD=

BKASH_BASE_URL=https://tokenized.sandbox.bka.sh/v1.2.0-beta
BKASH_USERNAME=
BKASH_PASSWORD=
BKASH_APP_KEY=
BKASH_APP_SECRET=
```

Replace the API and web URLs with the actual HTTPS deployment URLs. Populate each provider's credentials through the server's secret/environment manager.

## 2. Register provider callback URLs

Register the following public HTTPS callback endpoints with the respective merchant dashboard/support team:

- aamarPay: `/api/v1/public/payments/aamarpay/success`, `/fail`, and `/cancel`.
- SSLCOMMERZ: `/api/v1/public/payments/sslcommerz/success`, `/fail`, `/cancel`, and `/ipn`.
- bKash: `/api/v1/public/payments/bkash/callback`.

The complete callback URL is the configured `APP_URL` followed by the listed path. Keep the API reachable over HTTPS from the payment provider.

## 3. Run database migrations

From `platform/apps/api`:

```bash
php artisan migrate --force
php artisan config:cache
```

The migration adds fee invoices, payment transactions and the locale used to return customers to the correct language version of the payment result page.

## 4. Create an invoice and collect the fee

1. Sign in with a staff account that has `finance.manage` / `finance.view` permissions.
2. Open `/[locale]/admin/payments` and create an invoice with the correct customer, service description and BDT amount.
3. Share the generated `FEE-YYYY-XXXXXXXX` reference with the customer.
4. The customer opens `/[locale]/payments`, enters the invoice reference and selects a provider.
5. The API obtains the amount from the invoice record. The customer cannot override it in the browser.
6. The provider callback is verified server-to-server before the invoice is marked paid. An unverified return URL is never treated as proof of payment.

## 5. Sandbox and live launch checklist

- Complete a successful payment and failed/cancelled payment test with each provider's sandbox account.
- Verify exact invoice amount, currency, transaction reference and callback/IPN delivery.
- Confirm refund, reversal, duplicate callback and reconciliation procedures with the Finance team.
- Obtain the provider's production merchant credentials and production base URL directly from the provider.
- Change the relevant base URL and secret values in the API environment only after approval; then clear/rebuild the Laravel configuration cache.
- Run a low-value controlled production transaction and reconcile it against the merchant dashboard before accepting customer payments.

The integration code does not activate a merchant account. Live transactions remain unavailable until valid production credentials and provider-side merchant configuration are supplied.
