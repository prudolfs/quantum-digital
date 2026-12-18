export const workshopCheckoutOrigin = 'https://checkout.stripe.com'
export const workshopSlug = 'ai-guidance'
export const legacyWorkshopSlug = 'diy-consulting'
export const workshopPrice = 14900
export const workshopRegionalPrice = 11920
export type WorkshopLocale = 'en' | 'lv'

export function formatWorkshopPrice(amount: number, locale: WorkshopLocale) {
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency: 'EUR',
    minimumFractionDigits: amount % 100 === 0 ? 0 : 2,
  }).format(amount / 100)
}

export const workshopPaths = {
  en: '/services/ai-guidance',
  lv: '/lv/pakalpojumi/mi-darbnica',
} as const

export const workshopChatPaths = { en: '/chat', lv: '/lv/chat' } as const
export const workshopBookingPaths = {
  en: '/services/ai-guidance/booking',
  lv: '/lv/pakalpojumi/mi-darbnica/rezervacija',
} as const

export const workshopCopy = {
  en: {
    title: 'AI Guidance',
    headline: 'Make AI useful',
    lead: 'AI Guidance · Private consultation · 60 minutes online',
    highlight: 'in your work.',
    artIndex: 'One task → one experiment',
    artCaption: 'Leave with a one-page action plan.',
    description:
      'Bring a problem, an idea or a task you’d like to improve. Explore what modern AI tools can do, try practical solutions together, and leave with a clear next step.',
    experience:
      'Start with a task you know well. We’ll see how much help you need, what information an AI tool can access and where you want to approve its work.',
    skills: 'No coding skills required. If you already code, we can go deeper.',
    discount: 'Regional discount',
    sampleIntro:
      'See how an everyday problem or an idea can turn into a practical AI experiment and a decision you can act on.',
    outcome: 'What you take away',
    plans: [
      {
        label: 'AI assistant',
        starter: 'Could an AI assistant answer questions from our documents?',
        image: 'assistant',
        sample: 'An answer with a source',
        request:
          '“The answers are in our documents, but people keep asking the same questions.”',
        fields: [
          ['Question', 'Can I return a sale item?'],
          ['Source', 'Returns policy, section 2'],
          ['Answer', 'Yes, within 14 days.'],
        ],
        goal: 'Give an assistant a policy and a few common questions. Check each answer against the passage it found.',
        test: 'Which answers can you trust, and when should the assistant ask a person for help?',
        result:
          'A tested example and a plan for which documents to include and how to keep them current.',
      },
      {
        label: 'Business tool',
        starter:
          'Could we turn a spreadsheet workflow into a small business tool?',
        image: 'tool',
        sample: 'A quote calculator',
        request:
          '“Every quote starts with a copy of the same spreadsheet. The formulas keep breaking.”',
        fields: [
          ['Quantity', '50 notebooks'],
          ['Unit price', '€8'],
          ['Draft quote', '€400 before tax'],
        ],
        goal: 'Pick one pricing rule and use AI to turn it into a small calculator. Compare the result with a past quote.',
        test: 'Would a custom tool save time, or would a protected spreadsheet do the job?',
        result:
          'A prototype or sketch of the calculator, with the rules to test before your team uses it.',
      },
      {
        label: 'Customer requests',
        starter:
          'Could AI help sort customer requests and draft replies for review?',
        image: 'requests',
        sample: 'A request ready for review',
        request:
          '“We spend hours reading enquiries and writing back for the details we need.”',
        fields: [
          ['Request', '50 custom notebooks'],
          ['Quote due', 'Friday'],
          ['Ask the customer', 'Can you send the artwork?'],
        ],
        goal: 'Try an anonymized email. Have AI extract the order details, flag gaps and draft a reply for your approval.',
        test: 'Which details can AI collect reliably, and what should a person check before sending?',
        result:
          'A tested workflow and a checklist for reviewing drafts in your inbox.',
      },
      {
        label: 'Website & apps',
        starter: 'Could AI help me update my website or build a small app?',
        image: 'website',
        sample: 'A website change to review',
        request:
          '“I have to call a developer every time our opening hours change.”',
        fields: [
          ['Instruction', 'Close at 4 pm on Fridays'],
          ['Affected pages', 'Contact and booking'],
          ['Before publishing', 'Check both previews'],
        ],
        goal: 'Ask a coding agent to find the hours in your project and prepare an edit in plain language. Review the changes together.',
        test: 'What access does the agent need, and which updates can you safely manage yourself?',
        result:
          'A repeatable review plan and, where possible, a sample change you can preview before publishing.',
      },
    ],
    format: '60 minutes online · Come solo or bring one colleague',
    paymentNote: 'One payment · Private session',
    buy: 'Pay and book a session',
    openingCheckout: 'Opening checkout…',
    ask: 'Ask about AI Guidance',
    talk: 'Let’s talk',
    examples: 'What can we work on?',
    topics: [
      [
        'AI as an assistant',
        'Compare supplier quotes, summarize a report or draft a customer email using information you provide.',
      ],
      [
        'AI connected to your tools',
        'Give a tool permission to search selected files or pull order details from your inbox into a report.',
      ],
      [
        'AI as an agent',
        'Ask an agent to plan and carry out several steps, like updating a website and preparing a preview for you to check.',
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
    exploreTopics: 'Explore AI Guidance',
    footerLead: 'A good place to start',
    footerHeading: 'What would you',
    footerHighlight: 'like to make possible?',
    footerBody:
      'Bring an idea, a business challenge or something you’d like to improve. Let’s explore what AI can do and figure out the best next step.',
    footerAction: 'Chat about your idea',
    help: 'Who you’ll work with',
    services: 'What I can help you build',
    work: 'Selected work',
    helpBody:
      'I’m Rudolfs Pukitis. I’ve spent over 15 years building software, from mobile payment apps to the tools teams use to manage orders and accounts.',
    background:
      'I build AI into business software and use coding agents in my own work. We can start with your first AI workflow or dig into agent permissions, MCP integrations and deployment.',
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
        'You’ll get a one-page action plan with our findings, your next step and a way to test it. We may try a prototype during the hour. Building a finished system would be a separate, optional project.',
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
    payment: 'Payment',
    confirmed: 'confirmed',
    paymentError: 'Payment error',
    bookingError: 'Booking error',
    helpBooking: 'Need help with your booking?',
    pending: 'We’re waiting for Stripe to confirm your payment.',
    received: 'Your booking link is being prepared.',
    bookingReady:
      'Request a time on Cal.com. You can invite one colleague. Once I approve your request, Cal.com will email the invitation.',
    bookWorkshop: 'Choose a workshop time',
    bookingReview:
      'Your payment went through, but we couldn’t prepare your booking link. Email me to arrange a time.',
    bookingLost:
      'We couldn’t verify your payment in this browser. If you’ve already paid, email me before trying again.',
    bookingRefunded:
      'Your payment was refunded. If you already booked a time, contact me about your appointment.',
    bookingReference: 'Booking support reference',
    bookingSupport: 'Email Rudolfs',
    unavailable: 'Checkout is currently unavailable. Please try again later.',
  },
  lv: {
    title: 'MI konsultācija',
    headline: 'Izmantojiet MI',
    highlight: 'savā darbā.',
    lead: 'Privāta MI konsultācija · 60 minūtes tiešsaistē',
    artIndex: 'Uzdevums → izmēģinājums',
    artCaption: 'Rīcības plāns vienā lappusē.',
    description:
      'Nāciet ar ideju vai uzdevumu, ko vēlaties atvieglot. Kopā izpētīsim MI iespējas, izmēģināsim risinājumu un vienosimies par nākamo soli.',
    experience:
      'Izvēlieties sev pazīstamu uzdevumu. Noskaidrosim, kādiem datiem MI rīks var piekļūt un kad vajadzīgs jūsu apstiprinājums.',
    skills:
      'Programmēšanas prasmes nav nepieciešamas. Ja jau programmējat, varam iedziļināties arī tehniskajās detaļās.',
    discount: 'Reģionālā atlaide',
    sampleIntro:
      'Apskatiet, kā no ikdienas jautājuma nonākt līdz praktiskam izmēģinājumam un konkrētam lēmumam.',
    outcome: 'Ko iegūsiet',
    plans: [
      {
        label: 'MI asistents',
        starter:
          'Vai MI asistents var atbildēt uz jautājumiem, izmantojot mūsu dokumentus?',
        image: 'assistant',
        sample: 'Atbilde ar atsauci',
        request:
          '“Atbildes ir dokumentos, bet kolēģi uzdod vienus un tos pašus jautājumus.”',
        fields: [
          ['Jautājums', 'Vai var atdot preci ar atlaidi?'],
          ['Avots', 'Noteikumu 2. punkts'],
          ['Atbilde', 'Jā, 14 dienu laikā.'],
        ],
        goal: 'Uzdosim asistentam biežākos jautājumus un salīdzināsim atbildes ar atrasto dokumenta fragmentu.',
        test: 'Kad atbildei var uzticēties un kad jājautā kolēģim?',
        result:
          'Pārbaudītu piemēru un dokumentu atlases un atjaunošanas plānu.',
      },
      {
        label: 'Biznesa rīks',
        starter:
          'Vai darbu ar izklājlapām varētu aizstāt ar nelielu biznesa rīku?',
        image: 'tool',
        sample: 'Cenu kalkulators',
        request:
          '“Kopējot cenu tabulu katram piedāvājumam, regulāri sabojājam formulas.”',
        fields: [
          ['Daudzums', '50 klades'],
          ['Vienības cena', '8 €'],
          ['Kopā', '400 € bez PVN'],
        ],
        goal: 'Ar MI palīdzību izmēģināsim vienu cenu aprēķina formulu kalkulatorā un salīdzināsim rezultātu ar iepriekšēju piedāvājumu.',
        test: 'Vai vajadzīgs īpašs rīks vai pietiks ar aizsargātu tabulu?',
        result:
          'Kalkulatora skici vai prototipu un pārbaudāmo nosacījumu sarakstu.',
      },
      {
        label: 'Klientu ziņas',
        starter:
          'Vai MI var palīdzēt sašķirot klientu pieprasījumus un sagatavot atbilžu melnrakstus?',
        image: 'requests',
        sample: 'Pieprasījuma kopsavilkums',
        request:
          '“Daudz laika veltām e-pastiem un trūkstošo detaļu precizēšanai.”',
        fields: [
          ['Pasūtījums', '50 klades ar apdruku'],
          ['Piedāvājums', 'Līdz piektdienai'],
          ['Jāpajautā', 'Vai varat atsūtīt maketu?'],
        ],
        goal: 'Lūgsim MI apkopot anonimizēta e-pasta saturu, atrast trūkstošo informāciju un sagatavot atbildes melnrakstu.',
        test: 'Ko var uzticēt MI un kas jāpārbauda pirms nosūtīšanas?',
        result: 'Izmēģinātu darba gaitu un melnrakstu pārbaudes sarakstu.',
      },
      {
        label: 'Vietnes un lietotnes',
        starter:
          'Vai MI var palīdzēt atjaunināt manu vietni vai izveidot nelielu lietotni?',
        image: 'website',
        sample: 'Izmaiņas vietnē',
        request: '“Ikreiz, kad mainās darba laiks, jāzvana programmētājam.”',
        fields: [
          ['Uzdevums', 'Piektdienās slēgt plkst. 16'],
          ['Lapas', 'Kontakti un rezervācijas'],
          ['Pārbaude', 'Abu lapu priekšskatījums'],
        ],
        goal: 'Lūgsim MI aģentam atrast darba laiku vietnes kodā un sagatavot labojumu. Kopā pārbaudīsim izmaiņas.',
        test: 'Kādas piekļuves tiesības vajag aģentam un ko varat droši mainīt patstāvīgi?',
        result: 'Izmaiņu pārbaudes plānu un, ja iespējams, labojuma piemēru.',
      },
    ],
    format: '60 minūtes tiešsaistē · Piedalieties viens vai kopā ar kolēģi',
    paymentNote: 'Vienreizējs maksājums · Privāta darbnīca',
    buy: 'Apmaksāt un rezervēt darbnīcu',
    openingCheckout: 'Atver maksājumu lapu…',
    ask: 'Uzdot jautājumu par darbnīcu',
    talk: 'Parunāsim',
    examples: 'Ko varam paveikt?',
    topics: [
      [
        'MI kā asistents',
        'Salīdziniet piegādātāju piedāvājumus, apkopojiet pārskatu vai sagatavojiet atbildi klientam.',
      ],
      [
        'MI un jūsu rīki',
        'Atļaujiet MI meklēt informāciju atlasītos failos vai apkopot pasūtījumus no e-pastiem.',
      ],
      [
        'MI kā aģents',
        'Uzticiet aģentam vairākus soļus, piemēram, vietnes labošanu un priekšskatījuma sagatavošanu.',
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
    payment: 'Maksājums',
    confirmed: 'apstiprināts',
    paymentError: 'Maksājuma kļūda',
    bookingError: 'Rezervācijas kļūda',
    helpBooking: 'Vajadzīga palīdzība ar rezervāciju?',
    pending: 'Gaidām maksājuma apstiprinājumu no Stripe.',
    received: 'Tiek sagatavota rezervācijas saite.',
    bookingReady:
      'Izvēlieties laiku vietnē Cal.com. Varat uzaicināt vienu kolēģi. Kad apstiprināšu rezervāciju, Cal.com nosūtīs ielūgumu e-pastā.',
    bookWorkshop: 'Izvēlēties laiku',
    bookingReview:
      'Maksājums ir saņemts, bet neizdevās sagatavot rezervācijas saiti. Rakstiet man e-pastā, lai vienotos par laiku.',
    bookingLost:
      'Šajā pārlūkā neizdevās pārbaudīt maksājumu. Ja jau samaksājāt, rakstiet man, pirms mēģināt vēlreiz.',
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
