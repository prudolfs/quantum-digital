export const workshopSlug = 'diy-consulting'
export const workshopPrice = 14900
export const workshopRegionalPrice = 11920
export type WorkshopLocale = 'en' | 'lv'

export const workshopPaths = {
  en: '/services/diy-consulting',
  lv: '/lv/pakalpojumi/mi-darbnica',
} as const

export const workshopChatPaths = { en: '/chat', lv: '/lv/chat' } as const
export const workshopBookingPaths = {
  en: '/services/diy-consulting/booking',
  lv: '/lv/pakalpojumi/mi-darbnica/rezervacija',
} as const

export const workshopCopy = {
  en: {
    title: 'Build it with AI',
    lead: 'A practical workshop for your business',
    description:
      'Bring one thing you’d like to build or improve. In a private 60-minute online workshop, we’ll choose a starting point, work through an example together, and make a plan you can follow yourself.',
    experience:
      'No coding skills required. If you already code, we can go deeper.',
    format: '60 minutes online · Come solo or bring one colleague',
    regional: 'Regional pricing may apply at checkout.',
    buy: 'Pay and book the workshop',
    ask: 'Ask about the workshop',
    talk: 'Let’s talk',
    examples: 'What could we work on?',
    topics: [
      [
        'Build a marketing page',
        'Draft a landing page for a product or service and review what it needs before publishing.',
      ],
      [
        'Build software for your business',
        'Prototype a quote calculator, an intake form, or a small internal tool.',
      ],
      [
        'Do deeper research',
        'Compare suppliers or explore a market, then check key claims against original sources.',
      ],
      [
        'Introduce AI into your business',
        'Try AI on a recurring task and decide where someone should review the result.',
      ],
    ],
    stages: [
      ['Explore', 'Bring a goal and, if you have one, an anonymized example.'],
      ['Plan', 'Choose tools you can use and agree on a useful first version.'],
      [
        'Build',
        'Try one step together. Get a one-page plan with a way to test it and a concrete next task.',
      ],
    ],
    takeaway: 'See a sample takeaway',
    sample: 'Sort new quote requests',
    sampleGoal:
      'Use five anonymized requests to draft a review queue with the requested service, town, preferred date, and missing details.',
    sampleTest:
      'Compare each result with the original. Ask the office lead to review missing or invented details before using it with real customers.',
    help: 'Prefer help building it?',
    services: 'Explore my services',
    helpBody:
      'I also design and build websites, custom software, and AI workflows for businesses.',
    paid: 'Payment status',
    pending: 'We’re waiting for Stripe to confirm your payment.',
    received: 'Payment confirmed. Your booking link is being prepared.',
    unavailable: 'Checkout is currently unavailable. Please try again later.',
  },
  lv: {
    title: 'Veidojiet ar MI',
    lead: 'Praktiska darbnīca jūsu uzņēmumam',
    description:
      'Izvēlieties vienu lietu, ko vēlaties izveidot vai uzlabot. Individuālā 60 minūšu tiešsaistes darbnīcā kopā izvēlēsimies, ar ko sākt, izmēģināsim risinājumu uz konkrēta piemēra un sagatavosim plānu, pēc kura varēsiet turpināt patstāvīgi.',
    experience:
      'Programmēšanas prasmes nav nepieciešamas. Ja jau programmējat, varam padziļināti apskatīt arī tehnisko pusi.',
    format: '60 minūtes tiešsaistē · Piedalieties viens vai kopā ar kolēģi',
    regional: 'Maksājuma lapā var tikt piemērota reģionālā cena.',
    buy: 'Apmaksāt un rezervēt darbnīcu',
    ask: 'Uzdot jautājumu par darbnīcu',
    talk: 'Parunāsim',
    examples: 'Ko varam darīt darbnīcā?',
    topics: [
      [
        'Izveidot reklāmas lapu',
        'Sagatavojiet produkta vai pakalpojuma lapas pirmo versiju un izvērtējiet, kas vēl vajadzīgs pirms publicēšanas.',
      ],
      [
        'Izveidot rīku savam uzņēmumam',
        'Izmēģiniet cenu kalkulatora, pieteikuma formas vai cita iekšēja rīka prototipu.',
      ],
      [
        'Veikt padziļinātu izpēti',
        'Salīdziniet piegādātājus vai izpētiet tirgu, pārbaudot svarīgākos apgalvojumus avotos.',
      ],
      [
        'Ieviest MI uzņēmumā',
        'Izmēģiniet MI kādā regulārā darbā un izlemiet, kas jāpārbauda cilvēkam.',
      ],
    ],
    stages: [
      [
        'Izpēte',
        'Izvēlieties mērķi un, ja iespējams, sagatavojiet anonimizētu piemēru.',
      ],
      [
        'Plāns',
        'Izvēlēsimies piemērotus rīkus un vienosimies par pirmo izmantojamo versiju.',
      ],
      [
        'Izveide',
        'Kopā izmēģināsim vienu soli. Saņemsiet vienas lapas plānu ar pārbaudes veidu un nākamo uzdevumu.',
      ],
    ],
    takeaway: 'Apskatīt plāna piemēru',
    sample: 'Sakārtot cenu piedāvājumu pieprasījumus',
    sampleGoal:
      'Izmantojiet piecus anonimizētus pieprasījumus, lai izveidotu pārskatāmu sarakstu ar pakalpojumu, pilsētu, vēlamo datumu un trūkstošo informāciju.',
    sampleTest:
      'Salīdziniet katru rezultātu ar oriģinālu. Pirms risinājuma izmantošanas ar īstiem klientiem lūdziet biroja vadītājam pārbaudīt trūkstošās vai izdomātās detaļas.',
    help: 'Vēlaties, lai palīdzu to izveidot?',
    services: 'Apskatīt pakalpojumus angļu valodā',
    helpBody:
      'Veidoju mājaslapas, pielāgotu programmatūru un MI risinājumus uzņēmumiem.',
    paid: 'Maksājuma statuss',
    pending: 'Gaidām maksājuma apstiprinājumu no Stripe.',
    received: 'Maksājums apstiprināts. Tiek sagatavota rezervācijas saite.',
    unavailable: 'Maksājumi pašlaik nav pieejami. Lūdzu, mēģiniet vēlāk.',
  },
} as const

export function workshopLocale(path: string): WorkshopLocale {
  return path.startsWith('/lv/') ? 'lv' : 'en'
}

export function workshopChatMode(request: Request) {
  const value = new URL(request.url).searchParams.get('workshop')
  return value === 'en' || value === 'lv' ? value : undefined
}

export function conversationKey(session: string, workshop?: WorkshopLocale) {
  return workshop ? `${session}:workshop:${workshop}` : session
}
