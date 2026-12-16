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
      'Bring one business problem or an idea you want to build. In an hour together, we’ll research what today’s AI tools can do, choose an approach and try it on a real example.',
    experience:
      'Maybe you’re testing a new service, or your team spends every Monday piecing together updates from a spreadsheet. You know the work. I’ll help you see where AI could make it easier and where your judgment matters.',
    skills: 'No coding skills required. If you already code, we can go deeper.',
    discount: 'Regional discount',
    sampleIntro:
      'See how a question from your business can turn into a decision you’re ready to act on.',
    plans: [
      {
        label: 'New offer',
        sample: 'A pilot offer',
        request:
          '“Customers keep asking for training. Will anyone pay for a full course?”',
        fields: [
          ['Audience', 'Existing customers'],
          ['Offer', 'One live group session'],
          ['Signal to watch', 'Paid reservations'],
        ],
        goal: 'We could draft a short invitation for a single paid session and decide what would count as enough interest.',
        test: 'Would a small pilot tell you enough to invest in the full course?',
      },
      {
        label: 'Customer requests',
        sample: 'A request ready for review',
        request:
          '“We lose time reading long email threads before we can even quote a job.”',
        fields: [
          ['Request', '50 custom notebooks'],
          ['Quote due', 'Friday'],
          ['Still missing', 'Cover artwork'],
        ],
        goal: 'We could test how well AI turns a real enquiry into a short summary, with missing details flagged for your team.',
        test: 'Which details can AI collect reliably, and what should a person check before replying?',
      },
      {
        label: 'Team workflow',
        sample: 'A morning handover',
        request:
          '“Everyone updates the spreadsheet, but I still have to ask which orders are late.”',
        fields: [
          ['Order', 'Sample batch 24'],
          ['Waiting for', 'Supplier confirmation'],
          ['Next action', 'Purchasing to follow up today'],
        ],
        goal: 'We could sketch a daily view that brings delayed orders, owners and next actions together, then test it with a few rows.',
        test: 'Can your existing spreadsheet do the job, or is it time for a small internal tool?',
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
        'Research',
        'Show me the task or idea. We’ll compare what’s possible with the tools you already use and what a new AI tool would add.',
      ],
      [
        'Plan',
        'We’ll map the work, weigh costs and trade-offs, and choose the smallest version that could answer your question.',
      ],
      [
        'Try it',
        'We’ll work through one example together. You’ll see what holds up, what needs checking and which step to take next.',
      ],
    ],
    process: 'How we’ll spend the hour',
    takeaway: 'What could change for you?',
    examplePlan: 'Sample workshop plans',
    firstStep: 'What we could try',
    check: 'The decision',
    exploreTopics: 'Explore workshop ideas',
    footerLead: 'A good place to start',
    footerHeading: 'What would you',
    footerHighlight: 'like to try?',
    footerBody:
      'Describe a task you’d like to make easier. The workshop assistant can help you choose a goal that fits into one hour.',
    footerAction: 'Chat about your idea',
    help: 'Who you’ll work with',
    services: 'What I can help you build',
    work: 'Selected work',
    helpBody:
      'I’m Rudolfs Pukitis. I’ve spent 15 years building software, from mobile payment apps to the tools teams use to manage orders and accounts.',
    background:
      'I started working with AI coding agents in 2024. That experience helps me spot what you can try in an afternoon, what needs careful engineering and when a tool you already own will do.',
    faqTitle: 'Before you book',
    questions: [
      [
        'What should I bring?',
        'Bring one real problem or an idea you want to explore. A short description is enough. An anonymized email, spreadsheet or sketch can help us get started.',
      ],
      [
        'Do I need to know how to code?',
        'No. We can map your workflow and compare tools together. If you already code, we can look at the architecture or try a coding agent on one part of your project.',
      ],
      [
        'What will I leave with?',
        'You’ll have a one-page plan for your next step and a way to check the result. Depending on your goal, we might also sketch a workflow, compare tools or try a prototype together.',
      ],
      [
        'Can a colleague join?',
        'Yes. The price covers one business. You can invite one colleague when requesting a time. We’ll work on the same goal together.',
      ],
      [
        'When can we meet?',
        'Pay once by card, then use the private Cal.com link on the confirmation page. Choose a time at least 24 hours ahead and describe your goal. Once I approve the request, Cal.com emails the invitation. We can meet in English or Latvian.',
      ],
    ],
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
      'Izvēlieties vienu uzņēmuma problēmu vai ideju, ko vēlaties īstenot. Stundas laikā kopā izpētīsim mūsdienu MI rīku iespējas, izvēlēsimies pieeju un izmēģināsim to ar konkrētu piemēru.',
    experience:
      'Varbūt vēlaties noskaidrot, vai klientus interesē jauns pakalpojums. Varbūt katru pirmdienu apkopojat komandas atskaites. Kopā izvērtēsim, kur MI var atvieglot darbu un kur vajadzīgs jūsu vērtējums.',
    skills:
      'Programmēšanas prasmes nav nepieciešamas. Ja jau programmējat, varam iedziļināties arī tehniskajās detaļās.',
    discount: 'Reģionālā atlaide',
    sampleIntro:
      'Trīs piemēri, kā darbnīcā no ikdienas jautājuma nonākt līdz konkrētam lēmumam.',
    plans: [
      {
        label: 'Jauns piedāvājums',
        sample: 'Pirmā izmēģinājuma nodarbība',
        request:
          '“Klienti bieži jautā par apmācībām. Vai viņi būtu gatavi maksāt par veselu kursu?”',
        fields: [
          ['Auditorija', 'Esošie klienti'],
          ['Piedāvājums', 'Viena grupas nodarbība tiešsaistē'],
          ['Intereses rādītājs', 'Apmaksāti pieteikumi'],
        ],
        goal: 'Varam sagatavot uzaicinājumu uz vienu maksas nodarbību un vienoties, cik pieteikumu liecinātu par pietiekamu interesi.',
        test: 'Vai ar vienu izmēģinājuma nodarbību pietiks, lai izlemtu, vai vērts veidot visu kursu?',
      },
      {
        label: 'Klientu ziņas',
        sample: 'Pieprasījuma kopsavilkums',
        request:
          '“Pirms varam nosaukt cenu, mums jāpārlasa gara e-pastu sarakste.”',
        fields: [
          ['Pieprasījums', '50 piezīmju grāmatiņas'],
          ['Piedāvājuma termiņš', 'Piektdiena'],
          ['Vēl vajag', 'Vāka maketu'],
        ],
        goal: 'Varam pārbaudīt, cik precīzi MI apkopo klienta pieprasījumu un norāda, kāda informācija vēl jānoskaidro.',
        test: 'Kuras ziņas var uzticēt MI un kas pirms atbildes jāapstiprina cilvēkam?',
      },
      {
        label: 'Komandas darbs',
        sample: 'Rīta darba pārskats',
        request:
          '“Visi aizpilda tabulu, bet man tik un tā jājautā, kuri pasūtījumi kavējas.”',
        fields: [
          ['Pasūtījums', 'Paraugu partija Nr. 24'],
          ['Gaidām', 'Piegādātāja apstiprinājumu'],
          [
            'Nākamais solis',
            'Iepirkumu nodaļa šodien sazināsies ar piegādātāju',
          ],
        ],
        goal: 'Varam izveidot pārskata skici ar kavētajiem pasūtījumiem, atbildīgajiem un nākamajiem soļiem un pārbaudīt to ar dažām tabulas rindām.',
        test: 'Vai pietiek ar esošo tabulu, vai laiks izveidot nelielu iekšējo rīku?',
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
        'Pastāstiet par savu uzdevumu vai ideju. Izpētīsim, ko var paveikt ar esošajiem rīkiem un ko dotu jauns MI rīks.',
      ],
      [
        'Plāns',
        'Iezīmēsim darba gaitu, salīdzināsim izmaksas un ierobežojumus un izvēlēsimies, ko vērts izmēģināt vispirms.',
      ],
      [
        'Izmēģinājums',
        'Kopā strādāsim ar vienu piemēru. Redzēsiet, kas izdodas, ko vajag pārbaudīt un kā turpināt patstāvīgi.',
      ],
    ],
    process: 'Ko paveiksim stundas laikā',
    takeaway: 'Kas varētu mainīties jūsu darbā?',
    examplePlan: 'Darbnīcas plānu piemēri',
    firstStep: 'Ko varam izmēģināt',
    check: 'Par ko jāizlemj',
    exploreTopics: 'Idejas darbnīcai',
    footerLead: 'Ar ko sākt',
    footerHeading: 'Ko vēlaties',
    footerHighlight: 'izmēģināt?',
    footerBody:
      'Pastāstiet, kuru ikdienas darbu vēlaties atvieglot. Darbnīcas asistents palīdzēs izvēlēties mērķi, ko var sasniegt vienā stundā.',
    footerAction: 'Pārrunāt savu ideju',
    help: 'Ar ko kopā strādāsiet',
    services: 'Pakalpojumi (angliski)',
    work: 'Darbu izlase (angliski)',
    helpBody:
      'Esmu Rūdolfs. Jau 15 gadus izstrādāju programmatūru, sākot ar mobilo maksājumu lietotnēm un beidzot ar pasūtījumu pārvaldības un grāmatvedības rīkiem.',
    background:
      'Kopš 2024. gada programmēšanā izmantoju MI aģentus. Šī pieredze palīdz izvērtēt, ko var izmēģināt vienā pēcpusdienā, kam vajadzīga rūpīga izstrāde un kad pietiek ar jau esošu rīku.',
    faqTitle: 'Pirms rezervācijas',
    questions: [
      [
        'Ko sagatavot darbnīcai?',
        'Izvēlieties vienu reālu problēmu vai ideju, ko vēlaties izpētīt. Pietiks ar īsu aprakstu. Var noderēt arī anonimizēts e-pasts, tabula vai skice.',
      ],
      [
        'Vai jāprot programmēt?',
        'Nē. Varam kopā izpētīt darba gaitu un salīdzināt rīkus. Ja jau programmējat, varam apspriest sistēmas arhitektūru vai izmēģināt MI aģentu kādā projekta daļā.',
      ],
      [
        'Ko iegūšu darbnīcā?',
        'Saņemsiet plānu vienas lapas apjomā ar nākamo soli un veidu, kā pārbaudīt rezultātu. Atkarībā no mērķa varam arī ieskicēt darba gaitu, salīdzināt rīkus vai izmēģināt prototipu.',
      ],
      [
        'Vai varu piedalīties kopā ar kolēģi?',
        'Jā. Cena ir par vienu uzņēmumu. Rezervējot laiku, varat uzaicināt vienu kolēģi. Kopā strādāsim pie viena mērķa.',
      ],
      [
        'Kad varam tikties?',
        'Pēc vienreizēja maksājuma ar karti apstiprinājuma lapā atveriet privāto Cal.com saiti. Izvēlieties laiku vismaz 24 stundas iepriekš un aprakstiet savu mērķi. Kad apstiprināšu rezervāciju, Cal.com nosūtīs ielūgumu e-pastā. Darbnīca var notikt latviešu vai angļu valodā.',
      ],
    ],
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
