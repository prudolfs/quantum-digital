import {
  formatWorkshopPrice,
  workshopCopy,
  workshopPrice,
  workshopRegionalPrice,
  type WorkshopLocale,
} from './workshop'

const messages = {
  en: {
    subject: 'AI Guidance payment confirmed · Choose your workshop time',
    title: 'Let’s find a time.',
    intro:
      'Thank you for choosing AI Guidance. Your payment is confirmed. Use this private link now or save this email for later.',
    booked: 'Already requested a time?',
    note: 'You’re all set. The link on the payment page and in this email is the same. Once you submit a request, the link expires and Cal.com may say the page is unavailable. I’ll review your request and Cal.com will email you a calendar invitation once I approve it.',
    session: '60 minutes online · You and one optional colleague',
    price: 'Standard price',
    paid: 'Amount paid',
    bring: 'What to bring',
    prep: 'Bring one task you’d like to improve. A short description is enough. An anonymised example can help us try it together.',
    help: 'Need help choosing a time? Reply to this email.',
    name: 'Rudolfs Pukitis',
  },
  lv: {
    subject: 'MI konsultācija ir apmaksāta · Izvēlieties laiku',
    title: 'Vienosimies par laiku!',
    intro:
      'Paldies, ka izvēlējāties MI konsultāciju! Maksājums ir saņemts. Izmantojiet privāto saiti tagad vai saglabājiet šo e-pastu vēlākam laikam.',
    booked: 'Jau pieteicāt laiku?',
    note: 'Nekas vairāk nav jādara. Maksājuma apstiprinājuma lapā un šajā e-pastā ir viena un tā pati saite. Pēc pieteikuma iesniegšanas tā vairs nedarbojas, tāpēc Cal.com var norādīt, ka lapa nav pieejama. Kad apstiprināšu jūsu pieteikumu, Cal.com nosūtīs kalendāra ielūgumu e-pastā.',
    session: '60 minūtes tiešsaistē · Varat uzaicināt vienu kolēģi',
    price: 'Standarta cena',
    paid: 'Samaksāts',
    bring: 'Ko sagatavot?',
    prep: 'Izvēlieties vienu uzdevumu, ko gribētu paveikt ērtāk. Pietiks ar īsu aprakstu. Ja vēlaties, sagatavojiet anonimizētu piemēru, ko kopā izmēģināt.',
    help: 'Vajadzīga palīdzība ar rezervāciju? Atbildiet uz šo e-pastu.',
    name: 'Rūdolfs Puķītis',
  },
}

function attribute(value: string) {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('"', '&quot;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
}

export function workshopEmail(
  locale: WorkshopLocale,
  amount: number,
  bookingUrl: string,
  site: string,
) {
  const m = messages[locale]
  const copy = workshopCopy[locale]
  const assets = attribute(new URL('/workshop/', site).href)
  const money = (value: number) => formatWorkshopPrice(value, locale)
  const savings = workshopPrice - amount
  const rows =
    amount === workshopRegionalPrice
      ? [
          [m.price, money(workshopPrice)],
          [
            copy.discount +
              ' −' +
              Math.round((100 * savings) / workshopPrice) +
              '%',
            '−' + money(savings),
          ],
        ]
      : []
  rows.push([m.paid, money(amount)])
  const text = [
    'Quantum Digital · ' + copy.title,
    m.title,
    m.intro,
    copy.bookWorkshop + '\n' + bookingUrl,
    m.booked + '\n' + m.note,
    m.session,
    rows.map((row) => row.join('  ')).join('\n'),
    m.bring + '\n' + m.prep,
    m.help,
    m.name,
  ].join('\n\n')
  const heading = 'margin:0 0 6px;font-size:18px;line-height:24px;color:#0a2540'
  const html = `<!doctype html>
<html lang="${locale}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="color-scheme" content="light"><title>${m.subject}</title>
<style>@media(max-width:500px){.pad{padding:24px 20px!important}.art{width:88px!important}.title{font-size:30px!important}}</style></head>
<body style="margin:0;background:#f5f9fc">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" bgcolor="#f5f9fc"><tr><td align="center" style="padding:20px 8px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" bgcolor="#ffffff" style="max-width:600px;font:16px/1.5 Arial,sans-serif;color:#425466;border:1px solid #d5e3ee;border-radius:16px;text-align:left">
<tr><td class="pad" style="padding:32px 38px">
<img width="176" src="${assets}email-logo.png" alt="Quantum Digital" style="display:block;color:#0a2540;font-weight:bold">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:18px 0 10px"><tr>
<td><strong style="color:#006ea8;font-size:15px">${copy.title}</strong>
<h1 class="title" style="margin:6px 0;font-size:38px;line-height:1.1;letter-spacing:-1.4px;color:#0a2540">${m.title}</h1></td>
<td align="right"><img class="art" src="${assets}email-payment.png" width="146" alt="" style="display:block"></td></tr></table>
<p style="margin:0 0 20px">${m.intro}</p>
<a href="${attribute(bookingUrl)}" style="display:inline-block;background:#0068c4;border:14px solid #0068c4;padding:0 6px;border-radius:9px;color:white;font-weight:bold;text-decoration:none">${copy.bookWorkshop} &nbsp;→</a>
<h2 style="${heading};margin-top:24px">${m.booked}</h2>
<p style="margin:0 0 24px;font-size:15px">${m.note}</p>
<table width="100%" cellpadding="0" cellspacing="0" bgcolor="#f5f9fc" style="padding:14px 18px;font-size:15px;border-radius:10px;color:#0a2540">
<tr><td colspan="2" style="padding-bottom:10px;border-bottom:1px solid #d5e3ee"><strong>${copy.title}</strong><br>${m.session}</td></tr>
${rows.map(([label, value], i) => `<tr style="${i === rows.length - 1 ? 'font-weight:bold;font-size:18px' : i === 1 ? 'color:#006ea8' : ''}"><td style="padding-top:8px">${label}</td><td align="right" style="padding-top:8px;white-space:nowrap">${value}</td></tr>`).join('')}
</table>
<h2 style="${heading};margin-top:24px">${m.bring}</h2><p style="margin:0">${m.prep}</p>
<p style="margin:20px 0 8px">${m.help}</p><strong style="color:#0a2540">${m.name}</strong>
</td></tr></table></td></tr></table></body></html>`
  return { subject: m.subject, html, text }
}
