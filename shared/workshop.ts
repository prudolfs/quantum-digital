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
      'I’m Rudolfs Pukitis, a full-stack developer with over 15 years of experience. I first experimented with machine learning around 2015 while studying at Riga Technical University. In mid-2024 I started using Cursor on real projects. In 2025 I helped build an AI-powered mobile accounting app for a client.',
    background:
      'One question I ask is “How will you check the result?” In my Finance Document Assistant, you can trace an answer back to the invoice. In Service Operations Copilot, you can review a suggested reply before sending it.',
    developerExample:
      'If you write code, we can review your MCP integrations and decide which actions an agent should ask you to approve.',
    faqTitle: 'Before you book',
    questions: [
      [
        'Which AI tool should I use?',
        'For an occasional reply, you might just paste an anonymized message into Grok or the Claude desktop app. If you handle dozens a day, we can weigh the time saved by connecting your inbox against the access you’d need to grant. For code, we can compare the Codex app with terminal tools like Claude Code, Codex CLI or Pi. If you want to run an agent on your own server, we can look at what it takes to maintain Hermes Agent.',
      ],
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
        'Cal.com requires at least 24 hours’ notice. You can book after payment, so I recommend checking dates in chat before you pay. Try asking “What times are open next Thursday?” The chat shows current availability in your time zone without reserving a spot.',
        'Check availability in chat',
      ],
      [
        'How do I book a time?',
        'Booking opens after you pay by card. Follow the private Cal.com link on the payment confirmation page, choose a time and briefly describe your goal. Once I approve your request, Cal.com emails you a calendar invitation. We can meet in English or Latvian.',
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
    emailSent:
      'We’ve also sent this link to your checkout email. You can use either copy to request a time once.',
    emailFailed:
      'We couldn’t confirm email delivery. Save this private link before leaving if you want to book later.',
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
    artIndex: 'Viens uzdevums → viens izmēģinājums',
    artCaption: 'Saņemsiet rīcības plānu vienā lappusē.',
    description:
      'Pastāstiet par problēmu, ideju vai darbu, ko vēlaties uzlabot. Kopā izpētīsim mūsdienu MI rīku iespējas, izmēģināsim praktiskus risinājumus un vienosimies par nākamo soli.',
    experience:
      'Izvēlieties sev pazīstamu uzdevumu. Noskaidrosim, cik daudz palīdzības jums vajag, kādai informācijai MI rīks var piekļūt un kuros posmos vēlaties apstiprināt tā paveikto.',
    skills:
      'Programmēšanas prasmes nav nepieciešamas. Ja jau programmējat, varam iedziļināties arī tehniskajās detaļās.',
    discount: 'Reģionālā atlaide',
    sampleIntro:
      'Šie piemēri parāda, kā ar MI pārbaudīt ideju vai meklēt risinājumu ikdienas problēmai un izlemt, ko darīt tālāk.',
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
          ['Jautājums', 'Vai varu atgriezt preci, ko iegādājos ar atlaidi?'],
          ['Avots', 'Preču atgriešanas noteikumu 2. punkts'],
          ['Atbilde', 'Jā, 14 dienu laikā.'],
        ],
        goal: 'Iedosim MI asistentam preču atgriešanas noteikumus un uzdosim dažus klientu biežākos jautājumus. Katru atbildi salīdzināsim ar asistenta atrasto noteikumu fragmentu.',
        test: 'Kurām atbildēm var uzticēties? Kad asistentam jālūdz cilvēka palīdzība?',
        result:
          'Pārbaudītu piemēru un plānu, kā atlasīt dokumentus un uzturēt tos aktuālus.',
      },
      {
        label: 'Biznesa rīks',
        starter:
          'Vai darbam, ko šobrīd veicam izklājlapā, varētu izveidot nelielu rīku?',
        image: 'tool',
        sample: 'Piedāvājuma kalkulators',
        request:
          '“Katram piedāvājumam kopējam vienu un to pašu izklājlapu. Formulas bieži pārstāj darboties.”',
        fields: [
          ['Daudzums', '50 klades'],
          ['Vienības cena', '8 €'],
          ['Piedāvājuma projekts', '400 € pirms nodokļiem'],
        ],
        goal: 'Izvēlēsimies vienu cenas aprēķina principu un ar MI palīdzību izveidosim nelielu kalkulatoru. Rezultātu salīdzināsim ar agrāku piedāvājumu.',
        test: 'Vai īpaši izstrādāts rīks ietaupītu laiku, vai pietiktu ar aizsargātu izklājlapu?',
        result:
          'Kalkulatora prototipu vai skici un sarakstu ar aprēķina nosacījumiem, kas jāpārbauda, pirms komanda sāk to lietot.',
      },
      {
        label: 'Klientu pieprasījumi',
        starter:
          'Vai MI var palīdzēt sašķirot klientu pieprasījumus un sagatavot atbilžu melnrakstus pārskatīšanai?',
        image: 'requests',
        sample: 'Pieprasījums pārskatīšanai',
        request:
          '“Stundām lasām klientu pieprasījumus un rakstām atbildes, lai noskaidrotu trūkstošo informāciju.”',
        fields: [
          ['Pieprasījums', '50 klades ar apdruku'],
          ['Piedāvājuma termiņš', 'Piektdiena'],
          ['Jautājums klientam', 'Vai varat atsūtīt maketu?'],
        ],
        goal: 'Lūgsim MI no anonimizēta e-pasta atlasīt pasūtījuma datus, norādīt, kādas informācijas trūkst, un sagatavot atbildes melnrakstu jūsu apstiprināšanai.',
        test: 'Kādus datus MI spēj uzticami apkopot? Kas cilvēkam jāpārbauda pirms atbildes nosūtīšanas?',
        result:
          'Pārbaudītu darba gaitu un kontrolsarakstu e-pasta melnrakstu pārskatīšanai.',
      },
      {
        label: 'Vietnes un lietotnes',
        starter:
          'Vai MI var palīdzēt atjaunināt manu vietni vai izveidot nelielu lietotni?',
        image: 'website',
        sample: 'Vietnes labojums pārbaudei',
        request: '“Ikreiz, kad mainās darba laiks, jāzvana programmētājam.”',
        fields: [
          ['Uzdevums', 'Piektdienās slēgt plkst. 16'],
          ['Skartās lapas', 'Kontakti un rezervācijas'],
          ['Pirms publicēšanas', 'Pārbaudīt abu lapu priekšskatījumus'],
        ],
        goal: 'Saviem vārdiem aprakstīsim vajadzīgās izmaiņas un lūgsim programmēšanas aģentam atrast darba laiku vietnes kodā un sagatavot labojumu. Kopā pārbaudīsim izmaiņas.',
        test: 'Kādas piekļuves tiesības vajag aģentam un ko varat droši mainīt patstāvīgi?',
        result:
          'Atkārtoti izmantojamu pārbaudes plānu un, ja iespējams, labojuma piemēru, ko varēsiet apskatīt pirms publicēšanas.',
      },
    ],
    format: '60 minūtes tiešsaistē · Piedalieties viens vai kopā ar kolēģi',
    paymentNote: 'Vienreizējs maksājums · Privāta konsultācija',
    buy: 'Apmaksāt un rezervēt konsultāciju',
    openingCheckout: 'Tiek atvērta maksājumu lapa…',
    ask: 'Jautāt par MI konsultāciju',
    talk: 'Parunāsim',
    examples: 'Pie kā varam strādāt?',
    topics: [
      [
        'MI kā asistents',
        'Balstoties uz jūsu sniegto informāciju, MI var salīdzināt piegādātāju cenu piedāvājumus, sagatavot pārskata kopsavilkumu vai uzrakstīt e-pasta melnrakstu klientam.',
      ],
      [
        'MI un jūsu darba rīki',
        'Atļaujiet MI meklēt informāciju atlasītos failos vai sagatavot pārskatu par pasūtījumiem, izmantojot datus no jūsu e-pastiem.',
      ],
      [
        'MI kā aģents',
        'Lūdziet aģentam izplānot un veikt vairākas darbības, piemēram, atjaunināt vietni un sagatavot priekšskatījumu, lai jūs varētu pārbaudīt izmaiņas.',
      ],
    ],
    stages: [
      [
        'Izpēte',
        'Pastāstiet par savu uzdevumu vai ideju. Izpētīsim, ko var paveikt ar esošajiem rīkiem un ko dotu jauns MI rīks.',
      ],
      [
        'Plāns',
        'Izplānosim darbu, izvērtēsim izmaksas, ieguvumus un trūkumus. Izvēlēsimies vienkāršāko izmēģinājumu, kas palīdzēs atbildēt uz jūsu jautājumu.',
      ],
      [
        'Izmēģinājums',
        'Kopā izmēģināsim vienu piemēru. Redzēsiet, kas darbojas, kas vēl jāpārbauda un ko darīt tālāk.',
      ],
    ],
    process: 'Ko paveiksim stundas laikā',
    takeaway: 'Kas varētu mainīties jūsu darbā?',
    examplePlan: 'Konsultācijas plānu piemēri',
    firstStep: 'Ko varam izmēģināt',
    check: 'Par ko jāizlemj',
    exploreTopics: 'Iepazīstiet MI konsultāciju',
    footerLead: 'Ar ko sākt',
    footerHeading: 'Ko jūs vēlētos',
    footerHighlight: 'paveikt?',
    footerBody:
      'Pastāstiet par ideju, uzņēmuma izaicinājumu vai kaut ko, ko vēlaties uzlabot. Kopā izpētīsim MI iespējas un izvēlēsimies piemērotāko nākamo soli.',
    footerAction: 'Pārrunāt savu ideju',
    help: 'Ar ko jūs strādāsiet',
    services: 'Ko varu palīdzēt izveidot (angliski)',
    work: 'Darbu izlase (angliski)',
    helpBody:
      'Esmu Rūdolfs Puķītis. Vairāk nekā 15 gadus izstrādāju gan lietotāju saskarnes, gan servera puses programmatūru. Ap 2015. gadu, studējot Rīgas Tehniskajā universitātē, sāku eksperimentēt ar mašīnmācīšanos. Kopš 2024. gada vidus izstrādē izmantoju MI. Sāku ar Cursor, bet 2025. gadā klientam palīdzēju izveidot mobilo grāmatvedības lietotni ar MI funkcijām.',
    background:
      'Viens no maniem pirmajiem jautājumiem ir “Kā jūs pārbaudīsiet rezultātu?” Manā projektā Finance Document Assistant varat atvērt rēķinu, uz kuru balstīta atbilde. Savukārt lietotnē Service Operations Copilot pirms nosūtīšanas varat pārskatīt MI sagatavoto atbildi.',
    developerExample:
      'Ja programmējat, varam pārskatīt jūsu MCP integrācijas un izlemt, kurām darbībām aģentam jālūdz jūsu apstiprinājums.',
    faqTitle: 'Pirms rezervācijas',
    questions: [
      [
        'Kuru MI rīku izvēlēties?',
        'Ja palīdzību atbildes sagatavošanā vajag tikai reizēm, var pietikt ar anonimizētas ziņas ievietošanu Grok čatā vai Claude datora lietotnē. Ja dienā saņemat desmitiem ziņu, izvērtēsim, vai laika ietaupījums attaisno piekļuvi e-pastam. Programmēšanai varam salīdzināt Codex datora lietotni ar komandrindas rīkiem Claude Code, Codex CLI un Pi. Ja vēlaties darbināt aģentu savā serverī, apspriedīsim, ko prasītu Hermes Agent uzturēšana.',
      ],
      [
        'Ko sagatavot konsultācijai?',
        'Izvēlieties vienu reālu problēmu vai ideju, ko vēlaties izpētīt. Pietiks ar īsu aprakstu. Var noderēt arī anonimizēts e-pasts, tabula vai skice.',
      ],
      [
        'Vai jāprot programmēt?',
        'Nē. Varam kopā izpētīt darba gaitu un salīdzināt rīkus. Ja jau programmējat, varam apspriest sistēmas arhitektūru vai izmēģināt programmēšanas aģentu kādā jūsu projekta daļā.',
      ],
      [
        'Ko iegūšu konsultācijā?',
        'Saņemsiet rīcības plānu vienā lappusē ar mūsu secinājumiem, nākamo soli un ieteikumu, kā pārbaudīt rezultātu. Stundas laikā varam arī izmēģināt prototipu. Ja vēlēsieties izstrādāt gatavu sistēmu, tas būs atsevišķs projekts.',
      ],
      [
        'Vai varu piedalīties kopā ar kolēģi?',
        'Jā. Cena ir par vienu uzņēmumu. Rezervējot laiku, varat uzaicināt vienu kolēģi. Kopā strādāsim pie viena mērķa.',
      ],
      [
        'Kad varam tikties?',
        'Vietnē Cal.com konsultācija jāpiesaka vismaz 24 stundas iepriekš. Tā kā laiku varēsiet rezervēt tikai pēc apmaksas, iesaku vispirms pajautāt čatā, piemēram, “Kādi laiki ir brīvi nākamajā ceturtdienā?” Čatā redzēsiet brīvos laikus savā laika joslā. Sarakste čatā laiku nerezervē.',
        'Pārbaudīt brīvos laikus čatā',
      ],
      [
        'Kā rezervēt laiku?',
        'Laiku varēsiet rezervēt pēc apmaksas ar karti. Maksājuma apstiprinājuma lapā atveriet privāto Cal.com saiti, izvēlieties laiku un īsi aprakstiet savu mērķi. Kad apstiprināšu pieteikumu, Cal.com nosūtīs kalendāra ielūgumu e-pastā. Konsultācija var notikt latviešu vai angļu valodā.',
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
      'Piesakiet vēlamo konsultācijas laiku vietnē Cal.com. Varat uzaicināt vienu kolēģi. Kad apstiprināšu jūsu pieteikumu, Cal.com nosūtīs ielūgumu e-pastā.',
    emailSent:
      'Šo pašu saiti nosūtījām arī uz maksājuma laikā norādīto e-pasta adresi. Ar to var pieteikt laiku tikai vienreiz.',
    emailFailed:
      'Neizdevās pārliecināties, vai e-pasts ir nosūtīts. Ja vēlaties pieteikt laiku vēlāk, pirms lapas aizvēršanas saglabājiet privāto saiti.',
    bookWorkshop: 'Izvēlēties konsultācijas laiku',
    bookingReview:
      'Maksājums ir saņemts, bet neizdevās sagatavot rezervācijas saiti. Rakstiet man e-pastā, lai vienotos par laiku.',
    bookingLost:
      'Šajā pārlūkā neizdevās pārbaudīt maksājumu. Ja jau samaksājāt, pirms atkārtota mēģinājuma rakstiet man e-pastā.',
    bookingRefunded:
      'Maksājums ir atmaksāts. Ja jau rezervējāt konsultācijas laiku, sazinieties ar mani par rezervāciju.',
    bookingReference: 'Rezervācijas atsauces kods',
    bookingSupport: 'Rakstīt Rūdolfam',
    unavailable: 'Apmaksa pašlaik nav pieejama. Lūdzu, mēģiniet vēlāk.',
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
