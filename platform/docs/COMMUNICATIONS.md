# Admin Email & SMS Communications

Recipient categories:

- Staff accounts
- Client accounts
- Partner accounts
- Mediator accounts
- Enquiries (`email_updates_consent` or `sms_updates_consent`, depending on the selected channel)
- Mediation applicants (a separate channel opt-in plus `consent_to_contact_at`)
- Professional applicants (a separate channel opt-in plus `consent_at`)

Recipient previews expose counts only. The privacy-policy consent and application-contact consent are not treated as bulk campaign permission. Enquiries and applicants must separately opt in to Email Updates or SMS Updates for that specific channel. Delivery history stores masked email addresses or phone numbers, never the full destination.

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
- Public applicant categories require both the application-contact consent and a separate channel-specific Email/SMS Updates opt-in.
- Campaign activity is audited. Delivery history stores masked destinations.
- Configure and test email/SMS using a controlled internal category before sending to applicants.


Registered users (staff, clients, partners and mediators) must opt in separately from their own Profile & Settings. They can provide a phone number and control email and SMS update preferences there. Existing accounts default to opted out.
