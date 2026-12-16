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
    lead: 'Private AI workshop · 60 minutes online',
    highlight: 'Learn by doing.',
    artIndex: 'Ideas → working prototypes',
    artCaption: 'Built to move your idea forward.',
    description:
      'Bring the idea you keep coming back to. I’ll help you turn it into a first draft, a tool or a workflow you can try yourself. Leave with a one-page plan for what to do next.',
    experience:
      'Starting a business? Try out your offer before investing in a full website. Running one? Pick a task you’d love to get off your plate. Here to learn? Bring a personal project you’re excited about.',
    skills: 'No coding skills required. If you already code, we can go deeper.',
    discount: 'Regional discount',
    sampleIntro:
      'Pick a project to see what your first experiment could look like.',
    plans: [
      {
        label: 'Launch a product',
        sample: 'Test a new offer',
        request:
          '“I want to sell a weekend photography class for people who only use their phones.”',
        fields: [
          ['Audience', 'Phone photographers'],
          ['Headline', 'Take sharper photos after sunset'],
          ['First lesson', 'Find the best light on your street'],
          ['Call to action', 'Join the weekend waitlist'],
        ],
        goal: 'Ask AI to draft three versions of a landing page for your class. Pick one skill your students want to learn and make it the headline.',
        test: 'Show the draft to three potential students. Can they tell you what they’ll learn, who it’s for and how to sign up?',
      },
      {
        label: 'Handle quotes',
        sample: 'Sort new quote requests',
        request: '“Could you send a quote for 50 custom notebooks by Friday?”',
        fields: [
          ['Product', 'Custom notebooks'],
          ['Quantity', '50'],
          ['Quote due', 'Friday'],
          ['Ask about', 'Cover design'],
        ],
        goal: 'Give AI five anonymized emails. Ask it to list the product, quantity and quote deadline for each request and flag any missing details.',
        test: 'Compare each row with the original email. Did the AI ask about the cover design? Did it mistake the quote deadline for a delivery date?',
      },
      {
        label: 'Learn a skill',
        sample: 'Practise a pitch',
        request:
          '“I have ten minutes a day to get better at explaining my idea to customers.”',
        fields: [
          ['Your audience', 'A first-time customer'],
          ['Opening question', 'What would this help me do?'],
          ['Time limit', '30 seconds'],
          ['Try again', 'Give a concrete example'],
        ],
        goal: 'Ask AI to play a curious customer. Pitch your idea out loud, then have it ask one question at a time about anything unclear.',
        test: 'Record a second pitch. Play it for a friend and ask them to describe who it helps and what changes for that person.',
      },
    ],
    format: '60 minutes online · Come solo or bring one colleague',
    paymentNote: 'One payment · Private session',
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
      [
        'Explore',
        'Show me how you do the work today. We’ll use an anonymized example or make one up together.',
      ],
      [
        'Plan',
        'We’ll start with the tools you already use, check what any new ones cost and decide what to test first.',
      ],
      [
        'Build',
        'You’ll try the first step yourself. We’ll check the result together and write down what to do next.',
      ],
    ],
    process: 'How the workshop works',
    takeaway: 'What you’ll take away',
    examplePlan: 'Sample workshop plan',
    firstStep: 'First step',
    check: 'How to test it',
    exploreTopics: 'Explore workshop ideas',
    footerLead: 'A good place to start',
    footerHeading: 'What would you',
    footerHighlight: 'like to try?',
    footerBody:
      'Describe a task you’d like to make easier. The workshop assistant can help you choose a goal that fits into one hour.',
    footerAction: 'Chat about your idea',
    help: 'Prefer help building it?',
    services: 'Explore my services',
    helpBody:
      'I also design and build websites, custom software, and AI workflows for businesses.',
    paid: 'Payment status',
    pending: 'We’re waiting for Stripe to confirm your payment.',
    received: 'Payment confirmed. Your booking link is being prepared.',
    bookingReady:
      'Payment confirmed. Request a time on Cal.com and add one colleague if you like. Once I approve the request, Cal.com will email the calendar invitations.',
    bookWorkshop: 'Choose a workshop time',
    bookingReview:
      'Payment confirmed. Your booking link needs attention. Email me with the reference below so I can help.',
    bookingLost:
      'This browser could not open your order. If you paid, email me with the reference below so I can help.',
    bookingRefunded:
      'Your payment was refunded. If you already booked a time, contact me about your appointment.',
    bookingReference: 'Booking support reference',
    bookingSupport: 'Email Rudolfs',
    unavailable: 'Checkout is currently unavailable. Please try again later.',
  },
  lv: {
    title: 'Veidojiet ar MI',
    lead: 'Privāta MI darbnīca · 60 minūtes tiešsaistē',
    highlight: 'Īstenojiet ideju.',
    artIndex: 'Ideja → prototips',
    artCaption: 'Mācieties, īstenojot savu ieceri.',
    description:
      'Ņemiet līdzi ideju, pie kuras domās atgriežaties. Kopā izveidosim pirmo skici, izmēģināsim rīku vai vienkāršosim kādu darbu. Saņemsiet plānu vienas lapas apjomā, lai varētu turpināt patstāvīgi.',
    experience:
      'Sākat savu biznesu? Pārbaudiet piedāvājumu, pirms ieguldāt mājaslapā. Jau vadāt uzņēmumu? Izvēlieties darbu, kam gribētu veltīt mazāk laika. Gribat apgūt MI? Sāksim ar projektu, kas jūs aizrauj.',
    skills:
      'Programmēšanas prasmes nav nepieciešamas. Ja jau programmējat, varam iedziļināties arī tehniskajās detaļās.',
    discount: 'Reģionālā atlaide',
    sampleIntro:
      'Izvēlieties piemēru un apskatiet, kā varētu sākt darbu pie savas idejas.',
    plans: [
      {
        label: 'Jauns piedāvājums',
        sample: 'Pārbaudīt interesi par kursu',
        request:
          '“Gribu nedēļas nogalē rīkot fotokursus cilvēkiem, kuri fotografē tikai ar telefonu.”',
        fields: [
          ['Auditorija', 'Cilvēki, kas fotografē ar telefonu'],
          ['Virsraksts', 'Asi attēli arī pēc saulrieta'],
          ['Pirmā nodarbība', 'Atrodiet labāko gaismu savā ielā'],
          ['Aicinājums', 'Pieteikties gaidītāju sarakstā'],
        ],
        goal: 'Lūdziet MI sagatavot trīs kursa reklāmas lapas variantus. Izvēlieties vienu prasmi, ko dalībnieki vēlas apgūt, un izceliet to virsrakstā.',
        test: 'Parādiet lapu trim potenciālajiem dalībniekiem. Vai viņi saprot, ko apgūs, kam kurss paredzēts un kā pieteikties?',
      },
      {
        label: 'Cenu pieprasījumi',
        sample: 'Sakārtot cenu pieprasījumus',
        request:
          '“Vai līdz piektdienai varat atsūtīt cenu piedāvājumu 50 piezīmju grāmatiņām ar individuālu dizainu?”',
        fields: [
          ['Prece', 'Piezīmju grāmatiņas'],
          ['Daudzums', '50'],
          ['Piedāvājums jānosūta', 'Līdz piektdienai'],
          ['Jāprecizē', 'Vāka dizains'],
        ],
        goal: 'Iedodiet MI piecus anonimizētus e-pastus. Lūdziet tabulā norādīt preci, daudzumu un piedāvājuma iesniegšanas termiņu, kā arī atzīmēt trūkstošo informāciju.',
        test: 'Salīdziniet katru rindu ar sākotnējo e-pastu. Vai MI pamanīja, ka jāprecizē vāka dizains? Vai tas nesajauca piedāvājuma iesniegšanas termiņu ar piegādes datumu?',
      },
      {
        label: 'Jauna prasme',
        sample: 'Trenēties prezentēt ideju',
        request:
          '“Man ir desmit minūtes dienā, lai iemācītos klientiem labāk izstāstīt savu ideju.”',
        fields: [
          ['Klausītājs', 'Jauns klients'],
          ['Pirmais jautājums', 'Ko tas man palīdzēs paveikt?'],
          ['Laiks', '30 sekundes'],
          ['Nākamais mēģinājums', 'Miniet konkrētu piemēru'],
        ],
        goal: 'Lūdziet MI iejusties zinātkāra klienta lomā. Izstāstiet ideju skaļi un lūdziet pa vienam uzdot jautājumus par neskaidro.',
        test: 'Ierakstiet otro mēģinājumu. Atskaņojiet to draugam un palūdziet pastāstīt, kam jūsu ideja palīdzēs un kā tā mainīs šī cilvēka ikdienu.',
      },
    ],
    format: '60 minūtes tiešsaistē · Piedalieties viens vai kopā ar kolēģi',
    paymentNote: 'Vienreizējs maksājums · Privāta darbnīca',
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
        'Parādiet, kā šo darbu veicat pašlaik. Izmantosim jūsu anonimizētu piemēru vai kopā izdomāsim jaunu.',
      ],
      [
        'Plāns',
        'Sāksim ar rīkiem, ko jau lietojat. Noskaidrosim, cik maksātu jauni rīki, un vienosimies, ko izmēģināt vispirms.',
      ],
      [
        'Izveide',
        'Pirmo soli veiksiet paši. Kopā pārbaudīsim rezultātu un pierakstīsim, ko darīt tālāk.',
      ],
    ],
    process: 'Kā notiek darbnīca',
    takeaway: 'Ko iegūsiet darbnīcā',
    examplePlan: 'Darbnīcas plāna piemērs',
    firstStep: 'Pirmais solis',
    check: 'Kā pārbaudīt rezultātu',
    exploreTopics: 'Idejas darbnīcai',
    footerLead: 'Ar ko sākt',
    footerHeading: 'Ko vēlaties',
    footerHighlight: 'izmēģināt?',
    footerBody:
      'Pastāstiet, kuru ikdienas darbu vēlaties atvieglot. Darbnīcas asistents palīdzēs izvēlēties mērķi, ko var sasniegt vienā stundā.',
    footerAction: 'Pārrunāt savu ideju',
    help: 'Vēlaties, lai palīdzu to izveidot?',
    services: 'Apskatīt pakalpojumus angļu valodā',
    helpBody:
      'Veidoju mājaslapas, pielāgotu programmatūru un MI risinājumus uzņēmumiem.',
    paid: 'Maksājuma statuss',
    pending: 'Gaidām maksājuma apstiprinājumu no Stripe.',
    received: 'Maksājums apstiprināts. Tiek sagatavota rezervācijas saite.',
    bookingReady:
      'Maksājums apstiprināts. Izvēlieties vēlamo laiku vietnē Cal.com. Varat uzaicināt arī vienu kolēģi. Kad apstiprināšu rezervāciju, Cal.com nosūtīs kalendāra ielūgumus e-pastā.',
    bookWorkshop: 'Izvēlēties darbnīcas laiku',
    bookingReview:
      'Maksājums apstiprināts. Palīdzēšu atgūt rezervācijas saiti. Nosūtiet man zemāk redzamo atsauces numuru.',
    bookingLost:
      'Šajā pārlūkā neizdevās atvērt pasūtījumu. Ja samaksājāt, nosūtiet man zemāk redzamo atsauces numuru.',
    bookingRefunded:
      'Maksājums ir atmaksāts. Ja jau rezervējāt darbnīcas laiku, sazinieties ar mani par rezervāciju.',
    bookingReference: 'Rezervācijas atsauces numurs',
    bookingSupport: 'Rakstīt Rudolfam',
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
