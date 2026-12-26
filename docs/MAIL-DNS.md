# Mail record change for sattvalife.yoga (applied 2026-12-26)

**Applied on 2026-12-26 with the owner's yes.** Checked afterwards: `mail.sattvalife.yoga` resolves to 162.214.81.12, the MX record is unchanged and no longer goes through a stand-in name, the website, webmail and cPanel still load, and a test email sent after the change was accepted by the mail server. The server's certificate covers `mail.sattvalife.yoga` and ends on 2027-01-05; check that Bluehost has renewed it by then.

Not checked: signing in from a mail app, because mail ports are blocked where the checks ran.

The rest of this page is the plan as it was drafted.

## What was wrong

`mail.sattvalife.yoga` is an A record to the Bluehost server (162.214.81.12) with the Cloudflare proxy **on**. The proxy carries web traffic only, not mail.

| Path | Today | Why |
| --- | --- | --- |
| Other people sending to `info@` | Routed to Bluehost | Cloudflare spots the proxied mail target and answers the MX lookup with a stand-in name (`_dc-mx.….sattvalife.yoga`) that points straight at 162.214.81.12 |
| Webmail in a browser (`webmail.sattvalife.yoga`) | Loads | It is web traffic |
| Phone and desktop mail apps using `mail.sattvalife.yoga` (IMAP 993, SMTP 465/587) | Cannot connect | The name resolves to Cloudflare, which does not pass those ports |

So incoming mail is probably arriving, but someone who reads it in a mail app would see nothing new and could not send. Not proven: that the Bluehost mailbox accepts and stores the message. Mail ports are blocked from the environment that ran these checks, and no test email was sent.

## The change

Cloudflare dashboard → `sattvalife.yoga` → DNS → Records → `mail` → Edit → turn **Proxy status** off, so it reads **DNS only** → Save.

| | Type | Name | Content | Proxy | TTL |
| --- | --- | --- | --- | --- | --- |
| Before | A | `mail` | 162.214.81.12 | Proxied | Auto |
| After | A | `mail` | 162.214.81.12 | **DNS only** | Auto |

Change nothing else. MX, SPF, DKIM, DMARC, `webmail`, `cpanel` and the website records stay as they are. The website is not affected.

## Check it worked (about 5 minutes later)

1. `dig +short mail.sattvalife.yoga` gives `162.214.81.12`, not 104.21.x.x or 172.67.x.x.
2. `dig +short MX sattvalife.yoga` gives `0 mail.sattvalife.yoga.`; the `_dc-mx` stand-in is gone.
3. `https://sattvalife.yoga` and `https://webmail.sattvalife.yoga` still load.
4. From an outside mailbox, send one message to `info@sattvalife.yoga`, see it arrive in a mail app, and reply to it.

If the mail app warns about the certificate, Bluehost's certificate does not cover `mail.sattvalife.yoga`. Run AutoSSL in cPanel, or use the server's own name, `sh032.webhostingservices.com`, as the incoming and outgoing server.

## Undo

Edit the same record and turn **Proxy status** back on. The old behaviour returns within about 5 minutes. The content never changes, so there is nothing else to restore.
