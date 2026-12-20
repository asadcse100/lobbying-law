<?php

namespace App\Mail;

use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Queue\SerializesModels;

class CaseEventUpdateMail extends Mailable
{
    use Queueable;
    use SerializesModels;

    public function __construct(public string $portalUrl)
    {
    }

    public function build(): static
    {
        $url = htmlspecialchars($this->portalUrl, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');

        $html = '<!doctype html><html lang="en"><head><meta charset="utf-8"></head><body style="margin:0;padding:32px;background:#f6f4ee;color:#182b36;font-family:Arial,sans-serif;">'
            . '<main style="max-width:560px;margin:0 auto;padding:32px;background:#ffffff;border:1px solid #d9d8d0;">'
            . '<p style="margin:0 0 12px;color:#8b6b3e;font-size:11px;font-weight:bold;letter-spacing:2px;">LOBBYING AND THE LAW</p>'
            . '<h1 style="margin:0 0 18px;font-family:Georgia,serif;font-size:25px;font-weight:normal;">A secure portal update is available</h1>'
            . '<p style="font-size:15px;line-height:1.7;">There is a new update in your secure case portal. Sign in and complete authenticator MFA to view information authorised for your account.</p>'
            . '<p style="font-size:14px;line-height:1.8;">আপনার নিরাপদ কেস পোর্টালে একটি নতুন আপডেট রয়েছে। আপনার অ্যাকাউন্টের জন্য অনুমোদিত তথ্য দেখতে সাইন ইন করে Authenticator MFA সম্পন্ন করুন।</p>'
            . '<p style="margin:26px 0;"><a href="'.$url.'" style="display:inline-block;padding:13px 20px;background:#152b3b;color:#ffffff;text-decoration:none;font-size:13px;font-weight:bold;">Open secure portal</a></p>'
            . '<p style="margin:0;color:#697780;font-size:11px;line-height:1.6;">For confidentiality, this email does not contain case references, party names or case documents. Do not forward this message.</p>'
            . '</main></body></html>';

        return $this->subject('Secure case portal update')->html($html);
    }
}
