# Admin Email & SMS Communications

Recipient categories:

- Staff accounts
- Client accounts
- Partner accounts
- Mediator accounts
- Consented enquiries (privacy_consent = true)
- Mediation applicants (consent_to_contact_at is present)
- Professional applicants (consent_at is present)

Recipient previews expose counts only. Delivery history stores masked email addresses or phone numbers, never the full destination.

## Email configuration

Configure a real Laravel mailer on the API server. The Admin Panel will not allow a campaign to send when MAIL_MAILER=log or the selected mailer has no transport configuration.

Example SMTP settings (use credentials issued by your mail provider):

    MAIL_MAILER=smtp
    MAIL_HOST=
    MAIL_PORT=587
    MAIL_USERNAME=
    MAIL_PASSWORD=
    MAIL_SCHEME=smtp
    MAIL_FROM_ADDRESS=noreply@lobbyingandlaw.com
    MAIL_FROM_NAME="Lobbying and The Law"

## SMS configuration

SMS delivery uses a generic JSON REST contract because providers use different APIs. Configure an SMS provider endpoint that accepts a Bearer token and this JSON body:

    {
      "to": "+8801XXXXXXXXX",
      "message": "Message text",
      "sender_id": "LLCA"
    }

On the API server:

    SMS_GATEWAY_URL=https://your-provider.example/api/send
    SMS_GATEWAY_TOKEN=provider-issued-secret
    SMS_GATEWAY_SENDER_ID=LLCA
    COMMUNICATIONS_MAX_RECIPIENTS=250

The provider must return a 2xx HTTP response for an accepted delivery. This generic contract is not a provider certification; map it in AdminCommunicationController if the chosen SMS provider requires a different request or response format.

## Operational safeguards

- Only users with communications.manage can access campaigns.
- The send endpoint is rate-limited to five requests per minute.
- The default maximum is 250 channel deliveries per campaign.
- Public intake categories are included only where the corresponding contact-consent record exists.
- Campaign activity is audited. Delivery history stores masked destinations.
- Configure and test email/SMS using a controlled internal category before sending to applicants.
