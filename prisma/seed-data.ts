/**
 * Sample content for `npm run db:seed`.
 *
 * ⚠️  DEMO content to make the site look complete during development. The articles are
 * fictional and tagged "sample". Delete them (Admin → Articles) before launch.
 */

const p = (...parts: string[]) => parts.map((t) => `<p dir="auto">${t}</p>`).join('')
const h2 = (t: string) => `<h2 dir="auto">${t}</h2>`
const quote = (t: string) => `<blockquote><p dir="auto">${t}</p></blockquote>`

export const categories = [
  { name: 'Local', slug: 'local', color: '#12308A', sortOrder: 1, description: 'News from Kalpitiya and the Puttalam District.' },
  { name: 'Sri Lanka', slug: 'sri-lanka', color: '#0B6E4F', sortOrder: 2, description: 'News from across Sri Lanka.' },
  { name: 'World', slug: 'world', color: '#1F4E8C', sortOrder: 3, description: 'International news.' },
  { name: 'Sports', slug: 'sports', color: '#B4410E', sortOrder: 4, description: 'Cricket, football and local sport.' },
  { name: 'Politics', slug: 'politics', color: '#7A1F2B', sortOrder: 5, description: 'Local and national politics.' },
  { name: 'Entertainment', slug: 'entertainment', color: '#7B2CA0', sortOrder: 6, description: 'Film, music, arts and culture.' },
  { name: 'Business', slug: 'business', color: '#8A5A00', sortOrder: 7, description: 'Fisheries, farming, markets and the economy.' },
]

export const pages = [
  {
    title: 'About us',
    slug: 'about',
    sortOrder: 1,
    content:
      h2('Who we are') +
      p(
        'Oor TV (ஊர் TV) is an independent media outlet based in Kalpitiya, Sri Lanka. We report local news, stories and videos from Kalpitiya, the Puttalam District and beyond.',
        'Our reporters publish in the language our community speaks — Tamil, Sinhala and English — on this website and on Facebook, YouTube, Instagram and TikTok.',
      ) +
      h2('Our promise') +
      p('Accurate, fair and fast reporting that puts the people of our area first. If we get something wrong, we correct it openly.') +
      p('Have a news tip? <a href="/contact">Contact us</a>.'),
  },
  {
    title: 'Advertise with us',
    slug: 'advertise',
    sortOrder: 2,
    content:
      p(
        'Reach thousands of readers and viewers in Kalpitiya, Puttalam and the Sri Lankan Tamil-speaking community worldwide.',
        'We offer website banners, sponsored videos on YouTube and Facebook, and social media promotions.',
      ) + p('To receive our rate card, <a href="/contact?type=advertising">send us a message</a>.'),
  },
  {
    title: 'Privacy policy',
    slug: 'privacy-policy',
    sortOrder: 3,
    content:
      p('This policy explains what information Oor TV collects when you use this website and how it is used.') +
      h2('Information we collect') +
      p(
        'When you send a message through the contact form, we store your name, email address, phone number (if given) and your message so that we can reply.',
        'We count page views anonymously to show our most-read stories. We do not sell personal information.',
      ) +
      h2('Advertising and cookies') +
      p('If advertising is enabled, Google AdSense may use cookies to show relevant ads. You can manage this in your Google ad settings.') +
      h2('Contact') +
      p('Questions about this policy? <a href="/contact">Contact us</a>.'),
  },
]

export const authors = [
  {
    key: 'desk',
    name: 'Oor TV News Desk',
    slug: 'news-desk',
    email: 'newsdesk@oortv.local',
    role: 'EDITOR' as const,
    designation: 'Editorial team',
    bio: 'The Oor TV news desk brings you local, national and international news from Kalpitiya.',
    initials: 'OT',
    color: '#0B1F4D',
  },
  {
    key: 'reporter',
    name: 'Kalpitiya Correspondent',
    slug: 'kalpitiya-correspondent',
    email: 'reporter@oortv.local',
    role: 'REPORTER' as const,
    designation: 'Field reporter, Kalpitiya',
    bio: 'Reports on people, fishing, education and sport in Kalpitiya and the surrounding villages.',
    initials: 'KC',
    color: '#12308A',
  },
]

/** Blender Foundation open movies — placeholders so thumbnails and the player work. Replace with Oor TV videos. */
export const PLACEHOLDER_YOUTUBE = {
  a: 'https://www.youtube.com/watch?v=aqz-KE-bpKQ',
  b: 'https://www.youtube.com/watch?v=eRsGyueVLvQ',
  c: 'https://www.youtube.com/watch?v=R6MlUcmOul8',
  d: 'https://www.youtube.com/watch?v=WhWc3b3KhnY',
}

export const videos = [
  { title: 'கல்பிட்டி கடலோரக் காலைப் பொழுது — ஊர் TV வ்லாக்', url: PLACEHOLDER_YOUTUBE.a, category: 'local', hoursAgo: 3 },
  { title: 'A day with Kalpitiya fishermen', url: PLACEHOLDER_YOUTUBE.b, category: 'local', hoursAgo: 20 },
  { title: 'டொல்பின் பார்வையிடும் சுற்றுலா — கல்பிட்டி', url: PLACEHOLDER_YOUTUBE.c, category: null, hoursAgo: 40 },
  { title: 'Weekly market walk — colours of Kalpitiya', url: PLACEHOLDER_YOUTUBE.d, category: 'business', hoursAgo: 70 },
]

export type SeedArticle = {
  title: string
  excerpt: string
  category: string
  author: 'desk' | 'reporter'
  tags: string[]
  hoursAgo: number
  isBreaking?: boolean
  isFeatured?: boolean
  youtubeUrl?: string
  content: string
}

export const articles: SeedArticle[] = [
  {
    title: 'கல்பிட்டி கடற்கரையில் பாரிய தூய்மைப்படுத்தும் பணி: நூற்றுக்கணக்கான இளைஞர்கள் பங்கேற்பு',
    excerpt: 'கடல் வளத்தைப் பாதுகாக்கும் நோக்கில் கல்பிட்டி கடற்கரையில் இன்று காலை நடைபெற்ற தூய்மைப்படுத்தும் பணியில் மாணவர்கள், இளைஞர் கழகங்கள் மற்றும் மீனவ சமூகத்தினர் பெருமளவில் கலந்துகொண்டனர்.',
    category: 'local',
    author: 'reporter',
    tags: ['கல்பிட்டி', 'சுற்றுச்சூழல்', 'sample'],
    hoursAgo: 1,
    isBreaking: true,
    isFeatured: true,
    content:
      p(
        '<strong>கல்பிட்டி:</strong> கடல் வளத்தையும் கரையோரச் சூழலையும் பாதுகாக்கும் நோக்கில் கல்பிட்டி கடற்கரையில் இன்று காலை பாரிய தூய்மைப்படுத்தும் பணி முன்னெடுக்கப்பட்டது. பாடசாலை மாணவர்கள், இளைஞர் கழகங்கள், மீனவ சங்கங்கள் மற்றும் பொதுமக்கள் என நூற்றுக்கணக்கானோர் இதில் பங்கேற்றனர்.',
        'காலை 6.30 மணிக்கு ஆரம்பமான இப்பணியில் பிளாஸ்டிக் போத்தல்கள், பழைய மீன்பிடி வலைகள் மற்றும் பொலித்தீன் கழிவுகள் உள்ளிட்ட பெருமளவான கழிவுகள் சேகரிக்கப்பட்டன.',
      ) +
      h2('மாதந்தோறும் தொடரும் திட்டம்') +
      p('இந்தத் தூய்மைப் பணி இனி மாதந்தோறும் முதலாவது ஞாயிற்றுக்கிழமை நடைபெறும் என ஏற்பாட்டாளர்கள் தெரிவித்தனர்.') +
      quote('“எங்கள் கடல் எங்கள் வாழ்வாதாரம். அதைச் சுத்தமாக வைத்திருப்பது எங்கள் ஒவ்வொருவரின் கடமை.” — உள்ளூர் மீனவர் ஒருவர்'),
  },
  {
    title: 'Road repairs on the Kalpitiya main road: drivers asked to use alternative routes',
    excerpt: 'Traffic will be limited to one lane on parts of the main road while repair work continues over the coming days.',
    category: 'local',
    author: 'desk',
    tags: ['Kalpitiya', 'traffic', 'sample'],
    hoursAgo: 2,
    isBreaking: true,
    content: p(
      'Repair work has started on sections of the Kalpitiya main road, and traffic has been reduced to a single lane in some places.',
      'Drivers are advised to plan their journeys ahead, especially during school hours and the morning and evening rush, and to follow instructions from traffic police.',
      'Oor TV will publish updates as soon as more information becomes available.',
    ),
  },
  {
    title: 'கல்பிட்டியில் டொல்பின் பார்வையிடும் சுற்றுலாப் பருவம் ஆரம்பம்: விடுதிகள் நிரம்புகின்றன',
    excerpt: 'கடல் அமைதியடைந்துள்ள நிலையில் டொல்பின் கூட்டங்களைக் காண உள்நாட்டு மற்றும் வெளிநாட்டுச் சுற்றுலாப் பயணிகள் கல்பிட்டிக்கு வரத் தொடங்கியுள்ளனர்.',
    category: 'local',
    author: 'reporter',
    tags: ['சுற்றுலா', 'டொல்பின்', 'sample'],
    hoursAgo: 5,
    isFeatured: true,
    content:
      p(
        'பருவக்காற்று மாற்றத்துடன் கடல் அமைதியடைந்துள்ளதால், கல்பிட்டி கடலில் டொல்பின் பார்வையிடும் சுற்றுலாப் பருவம் ஆரம்பமாகியுள்ளது.',
        'இதனால் உள்ளூர் விடுதிகள், படகு உரிமையாளர்கள் மற்றும் சிறு வணிகர்களின் வருமானம் அதிகரித்துள்ளது. எனினும் டொல்பின்களுக்கு இடையூறு ஏற்படாத வகையில் பொறுப்பான சுற்றுலா முறைகளைப் பின்பற்ற வேண்டும் என சுற்றுச்சூழல் ஆர்வலர்கள் வலியுறுத்துகின்றனர்.',
      ) +
      h2('பயணிகளுக்கான அறிவுரைகள்') +
      p('அனுமதிபெற்ற படகுகளை மட்டும் பயன்படுத்துங்கள், உயிர்காப்பு அங்கிகளை அணியுங்கள், கடலில் கழிவுகளை வீச வேண்டாம்.'),
  },
  {
    title: 'நாடு முழுவதும் பருவமழை தீவிரம்: கரையோர மக்களுக்கு முன்னெச்சரிக்கை',
    excerpt: 'அடுத்த சில நாட்களில் பல மாகாணங்களில் கனமழை பெய்யக்கூடும் என்பதால், மீனவர்களும் கரையோர மக்களும் அவதானமாக இருக்குமாறு கேட்டுக்கொள்ளப்பட்டுள்ளனர்.',
    category: 'sri-lanka',
    author: 'desk',
    tags: ['வானிலை', 'மழை', 'sample'],
    hoursAgo: 7,
    isFeatured: true,
    content: p(
      'நாட்டின் பல பகுதிகளிலும் பருவமழை தீவிரமடைந்துள்ளதால், கரையோரப் பிரதேசங்களில் வசிப்பவர்கள் அவதானமாக இருக்குமாறு அறிவுறுத்தப்பட்டுள்ளது.',
      'அவசர நிலைமைகளின்போது பிரதேச செயலகம் மற்றும் அனர்த்த முகாமைத்துவ அதிகாரிகளுடன் தொடர்புகொள்ளுமாறு பொதுமக்கள் கேட்டுக்கொள்ளப்பட்டுள்ளனர்.',
      'வானிலை தொடர்பான அதிகாரப்பூர்வ அறிவிப்புகளை மட்டும் நம்புமாறும் கேட்டுக்கொள்கிறோம்.',
    ),
  },
  {
    title: 'Digital learning programme to reach more village schools',
    excerpt: 'Computer labs, internet access and teacher training are planned for rural schools, education officials say.',
    category: 'sri-lanka',
    author: 'desk',
    tags: ['education', 'technology', 'sample'],
    hoursAgo: 11,
    content: p(
      'A digital learning programme is being expanded so that pupils in village schools can learn with modern technology. Plans include computer labs, smart classrooms and training for teachers.',
      'Parents in the Puttalam District welcomed the news, saying it would give their children the same chances as pupils in the cities.',
    ),
  },
  {
    title: 'காலநிலை மாற்றம்: கடல் மட்ட உயர்வு குறித்து சர்வதேச ஆய்வாளர்கள் எச்சரிக்கை',
    excerpt: 'தீவு நாடுகளும் கரையோரச் சமூகங்களும் கடல் மட்ட உயர்வால் அதிக பாதிப்புகளை எதிர்கொள்ளக்கூடும் என ஆய்வாளர்கள் சுட்டிக்காட்டுகின்றனர்.',
    category: 'world',
    author: 'desk',
    tags: ['காலநிலை', 'உலகம்', 'sample'],
    hoursAgo: 14,
    content: p(
      'உலக வெப்பநிலை தொடர்ந்து அதிகரித்து வருவதால் கடல் மட்டம் உயர்வடைந்து வருவதாகவும், இது தீவு நாடுகளுக்கும் கரையோரச் சமூகங்களுக்கும் பெரும் சவாலாக அமையும் எனவும் சர்வதேச ஆய்வாளர்கள் எச்சரித்துள்ளனர்.',
      'கண்டல் தாவரங்களைப் பாதுகாத்தல் போன்ற இயற்கை சார்ந்த தீர்வுகள் முக்கியம் எனவும் அவர்கள் வலியுறுத்துகின்றனர்.',
    ),
  },
  {
    title: 'மாவட்ட மட்ட கிரிக்கெட் சுற்றுப்போட்டி: கல்பிட்டி அணி அரையிறுதிக்குத் தகுதி',
    excerpt: 'பரபரப்பான இறுதி ஓவரில் வெற்றியைப் பெற்ற கல்பிட்டி இளைஞர் அணி அரையிறுதிக்குத் தகுதி பெற்றது.',
    category: 'sports',
    author: 'reporter',
    tags: ['கிரிக்கெட்', 'கல்பிட்டி', 'sample'],
    hoursAgo: 9,
    isFeatured: true,
    content: p(
      'புத்தளம் மாவட்ட மட்ட கிரிக்கெட் சுற்றுப்போட்டியின் காலிறுதிப் போட்டியில் கல்பிட்டி இளைஞர் அணி பரபரப்பான இறுதி ஓவரில் வெற்றியைப் பெற்று அரையிறுதிக்குத் தகுதி பெற்றது.',
      'அரையிறுதிப் போட்டி அடுத்த வார இறுதியில் நடைபெறவுள்ளது. நேரடி அப்டேட்டுகளுக்கு ஊர் TV சமூக ஊடகப் பக்கங்களைப் பின்தொடருங்கள்.',
    ),
  },
  {
    title: 'Kitesurfing season brings visitors from around the world to Kalpitiya',
    excerpt: 'Steady winds and a calm lagoon make Kalpitiya one of the best kitesurfing spots in Asia.',
    category: 'sports',
    author: 'reporter',
    tags: ['kitesurfing', 'tourism', 'sample'],
    hoursAgo: 18,
    content: p(
      'With steady winds and a calm lagoon, Kalpitiya is a favourite destination for kitesurfers. This season, riders from many countries have arrived to train.',
      'Local young people work as instructors and guides, and many are calling for more training facilities for local athletes.',
    ),
  },
  {
    title: 'பிரதேச சபைக் கூட்டம்: குடிநீர் விநியோகத் திட்டம் குறித்து விரிவான விவாதம்',
    excerpt: 'கல்பிட்டி பிரதேசத்தின் பல கிராமங்களுக்குச் சுத்தமான குடிநீர் வழங்கும் திட்டம் குறித்துப் பிரதேச சபைக் கூட்டத்தில் கலந்துரையாடப்பட்டது.',
    category: 'politics',
    author: 'desk',
    tags: ['பிரதேச சபை', 'குடிநீர்', 'sample'],
    hoursAgo: 22,
    content: p(
      'கல்பிட்டி பிரதேச சபையின் மாதாந்தக் கூட்டத்தில், பிரதேசத்தின் பல கிராமங்களுக்குச் சுத்தமான குடிநீர் வழங்கும் திட்டம் குறித்து விரிவாகக் கலந்துரையாடப்பட்டது.',
      'கோடை காலங்களில் குடிநீர்த் தட்டுப்பாட்டை எதிர்கொள்ளும் கிராமங்களுக்கு முன்னுரிமை அளிக்கப்பட வேண்டும் என உறுப்பினர்கள் வலியுறுத்தினர்.',
    ),
  },
  {
    title: 'உள்ளூர் இளைஞர்கள் உருவாக்கிய குறும்படம் சமூக ஊடகங்களில் பெரும் வரவேற்பு',
    excerpt: 'கல்பிட்டி மீனவக் குடும்பம் ஒன்றின் வாழ்க்கையைச் சித்தரிக்கும் குறும்படம் ஆயிரக்கணக்கான பார்வைகளைப் பெற்றுள்ளது.',
    category: 'entertainment',
    author: 'reporter',
    tags: ['குறும்படம்', 'கலை', 'sample'],
    hoursAgo: 28,
    content: p(
      'கல்பிட்டியைச் சேர்ந்த இளைஞர் குழுவொன்று கைத்தொலைபேசிகளைக் கொண்டே படம்பிடித்து உருவாக்கிய குறும்படம் சமூக ஊடகங்களில் பெரும் வரவேற்பைப் பெற்றுள்ளது.',
      'மீனவக் குடும்பம் ஒன்றின் அன்றாட வாழ்க்கைப் போராட்டங்களையும் நம்பிக்கையையும் எளிமையாகச் சித்தரிக்கும் இப்படம், உள்ளூர் கலைஞர்களின் திறமைக்குச் சான்றாக அமைந்துள்ளது.',
    ),
  },
  {
    title: 'கருவாடு ஏற்றுமதிக்குப் புதிய சந்தை வாய்ப்புகள்: மீனவ சமூகம் நம்பிக்கை',
    excerpt: 'தரமான உலர் மீன் உற்பத்திக்கான பயிற்சிகளும் புதிய ஏற்றுமதி வாய்ப்புகளும் உள்ளூர் உற்பத்தியாளர்களுக்கு நம்பிக்கை அளிக்கின்றன.',
    category: 'business',
    author: 'desk',
    tags: ['மீன்பிடி', 'ஏற்றுமதி', 'sample'],
    hoursAgo: 33,
    content:
      p(
        'கல்பிட்டி பிரதேசத்தின் முக்கிய வருமான மூலங்களில் ஒன்றான கருவாடு உற்பத்திக்குப் புதிய ஏற்றுமதிச் சந்தை வாய்ப்புகள் உருவாகி வருவதாக உற்பத்தியாளர்கள் தெரிவிக்கின்றனர்.',
      ) +
      h2('பெண்களுக்கு வேலைவாய்ப்பு') +
      p('இத்துறையில் அதிகளவான பெண்கள் ஈடுபட்டுள்ளதால், குடும்பப் பொருளாதாரத்தை மேம்படுத்துவதில் இது முக்கிய பங்காற்றுகிறது.'),
  },
  {
    title: 'Oor TV vlog: a boat trip to the islands of the Kalpitiya lagoon',
    excerpt: 'Join the Oor TV team on an early-morning boat trip to the small islands of the Kalpitiya lagoon — with video.',
    category: 'local',
    author: 'reporter',
    tags: ['vlog', 'travel', 'sample'],
    hoursAgo: 46,
    youtubeUrl: PLACEHOLDER_YOUTUBE.a,
    content:
      p('The small islands scattered across the Kalpitiya lagoon are a hidden treasure. The Oor TV team set off by boat at sunrise to visit them.') +
      `<div data-youtube-video=""><iframe src="https://www.youtube-nocookie.com/embed/R6MlUcmOul8" width="640" height="360" allowfullscreen="true" frameborder="0" loading="lazy"></iframe></div>` +
      p('Subscribe to our YouTube channel for more videos!'),
  },
]
