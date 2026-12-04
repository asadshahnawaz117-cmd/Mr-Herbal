import {
  CATALOG_PRODUCTS,
  ProductItem,
  SectionPageId,
  searchSiteItems,
} from '../data/catalog';

export type AssistantLanguage =
  | 'urdu'
  | 'roman'
  | 'english'
  | 'punjabi'
  | 'hindi'
  | 'arabic';

export type SymptomKey =
  | 'emergency'
  | 'joint_pain'
  | 'gut_piles'
  | 'vitality'
  | 'immunity_cough'
  | 'headache_sleep'
  | 'skin_hair'
  | 'fever'
  | 'diarrhea_vomit'
  | 'allergy'
  | 'acid_reflux'
  | 'tooth_pain'
  | 'serious_clinical'
  | 'general';

export interface DoctorConsultState {
  symptomKey: SymptomKey | null;
  followUpCount: number;
  notes: string[];
}

export interface DispensaryRecommendation {
  isEmergency?: boolean;
  medicineName: string;
  spelledOut: string;
  purpose: string;
  dosageNote: string;
  safetyWarning: string;
  dispensaryNote: string;
}

export interface AssistantLangConfig {
  id: AssistantLanguage;
  label: string;
  nativeLabel: string;
  recogLang: string;
  ttsLang: string;
  selectedConfirmationSpeech: string;
  noSpeechRetryText: string;
  showNowLabel: string;
  askAgainLabel: string;
  typePlaceholder: string;
}

export const ASSISTANT_LANG_CONFIGS: Record<AssistantLanguage, AssistantLangConfig> = {
  urdu: {
    id: 'urdu',
    label: 'Urdu',
    nativeLabel: 'اردو',
    recogLang: 'ur-PK',
    ttsLang: 'ur-PK',
    selectedConfirmationSpeech:
      'جی بالکل، اب میں آپ سے اردو میں بات کروں گا۔ السلام علیکم، بتائیں آج آپ کی طبیعت کیسی ہے اور آپ کو کون سی بیماری یا تکلیف ہے؟',
    noSpeechRetryText: 'آواز صاف سنائی نہیں دی، دوبارہ بولیں۔',
    showNowLabel: 'دوائیاں سامنے نکالیں',
    askAgainLabel: 'مزید بات کریں',
    typePlaceholder: 'اپنی بیماری یا دوائی بولیں یا لکھیں...',
  },
  roman: {
    id: 'roman',
    label: 'Roman Urdu',
    nativeLabel: 'رومن اردو',
    recogLang: 'ur-PK',
    ttsLang: 'en-US',
    selectedConfirmationSpeech:
      'Bilkul theek, ab main aap se Roman Urdu mein baat karun ga. Batayein aap ko kya bimari ya takleef hai, taake main sahi dawai bata sakoon.',
    noSpeechRetryText: 'Awaaz saaf nahi aai, dubara bolein.',
    showNowLabel: 'Dawaiyan Samne Nikalein',
    askAgainLabel: 'Mazeed Baat Karein',
    typePlaceholder: 'Apni bimari ya dawai bolein ya likhein...',
  },
  english: {
    id: 'english',
    label: 'English',
    nativeLabel: 'English',
    recogLang: 'en-US',
    ttsLang: 'en-US',
    selectedConfirmationSpeech:
      'Great, I will speak with you in English now. Please tell me your symptoms or illness carefully so I can guide you safely.',
    noSpeechRetryText: 'I could not hear clearly, please speak again.',
    showNowLabel: 'Show Medicines Now',
    askAgainLabel: 'Keep Talking',
    typePlaceholder: 'Speak or type your symptoms or medicine...',
  },
  punjabi: {
    id: 'punjabi',
    label: 'Punjabi',
    nativeLabel: 'پنجابی / ਪੰਜਾਬੀ',
    recogLang: 'pa-IN',
    ttsLang: 'ur-PK',
    selectedConfirmationSpeech:
      'Changa ji, hun main tuhade naal Punjabi vich gall karanga. Dasso tuhanu ki bimari ya takleef hai?',
    noSpeechRetryText: 'Awaaz saaf nahi aai, dobara bolo.',
    showNowLabel: 'Dawaiyan Samne Kaddo',
    askAgainLabel: 'Hor Gall Karo',
    typePlaceholder: 'Bolo ya ethe likho...',
  },
  hindi: {
    id: 'hindi',
    label: 'Hindi',
    nativeLabel: 'हिन्दी',
    recogLang: 'hi-IN',
    ttsLang: 'hi-IN',
    selectedConfirmationSpeech:
      'ठीक है, अब मैं आपसे हिंदी में बात करूँगा। बताइए आपको क्या बीमारी या स्वास्थ्य समस्या है?',
    noSpeechRetryText: 'आवाज़ साफ़ नहीं सुनाई दी, कृपया दोबारा बोलें।',
    showNowLabel: 'दवाइयाँ सामने दिखाएं',
    askAgainLabel: 'और बात करें',
    typePlaceholder: 'बोलें या यहाँ लिखें...',
  },
  arabic: {
    id: 'arabic',
    label: 'Arabic',
    nativeLabel: 'العربية',
    recogLang: 'ar-SA',
    ttsLang: 'ar-SA',
    selectedConfirmationSpeech:
      'حسناً، سأتحدث معك باللغة العربية الآن. أخبرني ما هي الأعراض أو المشكلة الصحية التي تشعر بها؟',
    noSpeechRetryText: 'لم أسمع صوتك بوضوح، يرجى التحدث مرة أخرى.',
    showNowLabel: 'اعرض الأدوية الآن',
    askAgainLabel: 'واصل المحادثة',
    typePlaceholder: 'تحدث أو اكتب هنا...',
  },
};

export const ASSISTANT_GREETING_SPEECH =
  'Hello sir, I can help you. Bolen, kaun si dawai, oil, ya masla search karna hai?';

export function spellLetters(word: string): string {
  return word
    .toUpperCase()
    .split('')
    .map((ch) => (ch === ' ' ? '  /  ' : ch))
    .join(' - ');
}

export function detectSpokenLanguage(transcript: string): AssistantLanguage | null {
  const clean = transcript.toLowerCase().trim();
  if (!clean) return null;

  if (clean.includes('roman')) return 'roman';
  if (/(urdu|اردو|urdo|pakistani)/.test(clean)) return 'urdu';
  if (/(english|inglish|angrezi|انگريزي|انگریزی|अंग्रेजी)/.test(clean)) return 'english';
  if (/(punjabi|panjabi|پنجابی|ਪੰਜਾਬੀ)/.test(clean)) return 'punjabi';
  if (/(hindi|hindustani|ہندی|हिन्दी|हिंदी)/.test(clean)) return 'hindi';
  if (/(arabic|arbi|arabi|عربي|العربية|عربی)/.test(clean)) return 'arabic';

  if (/[\u0900-\u097F]/.test(clean)) return 'hindi';
  if (/[\u0A00-\u0A7F]/.test(clean)) return 'punjabi';
  if (/[\u0600-\u06FF]/.test(clean)) return 'urdu';

  return null;
}

export function isHelloGreeting(transcript: string): boolean {
  const clean = transcript.toLowerCase().trim();
  return (
    /^(hello|hi|hey|helo|hlo|salam|assalam|assalamu|assalam-o-alaikum|alaikum|adaab|namaste|kaise ho|kya haal|how are you|good morning|good evening|kya hal|سلام|السلام|ہیلو|हेलो|नमस्ते|مرحبا|أهلا)/.test(
      clean
    ) && clean.split(/\s+/).length <= 6
  );
}

interface PageMatcher {
  keywords: string[];
  pageId: SectionPageId;
  title: string;
}

const VOICE_PAGE_MATCHERS: PageMatcher[] = [
  {
    keywords: ['hikmat journal', 'blog', 'article', 'journal', 'بلاگ', 'مضامین', 'ब्लॉग', 'المدونة'],
    pageId: 'blog',
    title: 'Hikmat Journal (Blog)',
  },
  {
    keywords: ['contact', 'rabta', 'helpline', 'support', 'رابطہ', 'سंपर्क', 'اتصل'],
    pageId: 'contact',
    title: 'Contact Us',
  },
  {
    keywords: ['about', 'karar matab', 'ہمارے بارے', 'हमारे बारे'],
    pageId: 'about',
    title: 'About Us',
  },
  {
    keywords: ['policy', 'policies', 'terms', 'privacy', 'shipping', 'پالیسی', 'नीतियों', 'سياسة'],
    pageId: 'policies',
    title: 'Our Policies',
  },
  {
    keywords: ['track', 'parcel', 'order status', 'receipt', 'ٹریک', 'آرڈر', 'ट्रैक', 'تتبع'],
    pageId: 'track',
    title: 'Track Order Status',
  },
  {
    keywords: ['basket', 'custom basket', 'pick any 3', 'ٹوکری', 'बास्केट', 'سلة'],
    pageId: 'custom-baskets',
    title: 'Custom Herbal Baskets',
  },
  {
    keywords: ['today deal', "today's deal", 'combo deal', 'آفر', 'डील', 'عروض'],
    pageId: 'todays-deals',
    title: "Today's Deals",
  },
  {
    keywords: ['bundle', 'بنڈل', 'बंडल'],
    pageId: 'bundle-deals',
    title: 'Bundle Deals',
  },
  {
    keywords: ['superdeal', 'super deal', '50%', 'سپر ڈیل'],
    pageId: 'super-deals',
    title: 'SuperDeals',
  },
  {
    keywords: ['bulk', 'jari booti', 'bootiyan', 'raw herb', 'جڑی بوٹی', 'जड़ी बूटी', 'أعشاب'],
    pageId: 'bulk-herbs',
    title: 'Bulk Saver Herbs Hub',
  },
  {
    keywords: ['refill', 'buy again', 'monthly', 'ماہانہ', 'रिफिल'],
    pageId: 'monthly-refills',
    title: 'Buy Again / Monthly Refills',
  },
  {
    keywords: ['consult', 'hakeem', 'appointment', 'tabib', 'حکیم', 'مشورہ', 'हकीम', 'حكيم'],
    pageId: 'hakeem-consult',
    title: 'Book Hakeem Consultation',
  },
  {
    keywords: ['categories', 'category', 'health category', 'کیٹیگری', 'श्रेणियां', 'الفئات'],
    pageId: 'categories',
    title: 'Shop by Health Category',
  },
  {
    keywords: ['upcoming', 'coming soon', 'جلد', 'آنے والی', 'आने वाले'],
    pageId: 'upcoming',
    title: 'Upcoming Formulations',
  },
  {
    keywords: ['bestseller', 'bestsellers', 'flash', 'مشہور'],
    pageId: 'bestsellers',
    title: 'Bestselling Herbal Products',
  },
  {
    keywords: ['home page', 'storefront', 'main page', 'ہوم', 'صفحہ اول', 'होम', 'الرئيسية'],
    pageId: 'home',
    title: 'Home Storefront',
  },
];

function hasEmergencyRedFlag(lower: string): boolean {
  return /(chest pain|heart attack|seenay mein dard|seene me dard|dil ka dard|saans band|saans phool|cant breathe|can't breathe|cannot breathe|unconscious|behosh|fainting|falij|paralysis|stroke|seizure|daura|heavy bleeding|khoon beh|khoon ki ulti|blood vomit|blood in stool|poison|zeher|سینے میں درد|دل کا درد|سانس بند|بے ہوش|فالج|خون کی الٹی|सीने में दर्द|दिल का दर्द|सांस फूलना|बेहोश)/.test(
    lower
  );
}

function detectSymptomKey(lower: string): SymptomKey | null {
  // Priority 0: Emergency check always comes first!
  if (hasEmergencyRedFlag(lower)) {
    return 'emergency';
  }

  // Priority 1: Serious Clinical Conditions requiring Doctor / Lab Tests / Clinical Dispensary (NEVER guess or push herbal oil!)
  if (
    /(typhoid|malaria|dengue|sugar|diabetes|blood pressure|high bp|low bp|hypertension|asthma|dama|jaundice|yarkan|piliya|hepatitis|kidney stone|gurde|pathri|uti|peshab mein jalan|infection|pneumonia|tb|tuberculosis|appendicitis|ٹائیفائیڈ|ملیریا|ڈینگی|شوگر|بلڈ پریشر|دمہ|یرقان|گردے|پتھری|انفیکشن|टाइफाइड|मलेरिया|शुगर|बीपी|दमा|पीलिया|पथरी)/.test(
      lower
    )
  ) {
    return 'serious_clinical';
  }

  // Priority 2: Specific Non-Store OTC / Dispensary Needs
  if (
    /(bukhar|fever|temperature|tap|malaria nahi|badan dard|body pain|flu fever|بخار|تیز بخار|बुखार)/.test(
      lower
    )
  ) {
    return 'fever';
  }
  if (
    /(diarrhea|loose motion|dast|pait kharab|pechish|ulti|qai|vomit|vomiting|dehydration|دست|الٹی|قے|اسہال|दस्त|उल्टी)/.test(
      lower
    )
  ) {
    return 'diarrhea_vomit';
  }
  if (
    /(allergy|chheenk|sneezing|runny nose|naak beh|hives|khujli|rash|الرجی|چھینک|ناک بہنا|एलर्जी|छींक)/.test(
      lower
    )
  ) {
    return 'allergy';
  }
  if (
    /(tezabiyat|acidity|heartburn|seenay ki jalan|seene ki jalan|ulcer|acid reflux|تیزابیت|سینے کی جلن|एसिडिटी|सीने में जलन)/.test(
      lower
    )
  ) {
    return 'acid_reflux';
  }
  if (/(tooth|dant|daant|toothache|masooray|دانت|مسوڑھے|दांत दर्द)/.test(lower)) {
    return 'tooth_pain';
  }

  // Priority 3: Genuine Karar Matab Unani Categories
  if (
    /(pain|dard|joint|joints|knee|knees|ghutn|godi|joro|joron|kamar|back|muscle|sujan|swelling|درد|جوڑ|گھٹن|کمر|سوجن|दर्द|जोड़|घुटने|कमर|ألم|المفاصل|الركب)/.test(
      lower
    )
  ) {
    return 'joint_pain';
  }
  if (
    /(piles|bawaseer|bawasir|pet|pait|gas|qabz|constipation|stomach|digest|liver|meda|maida|hazma|بواسیر|پیٹ|قبض|گیس|معدہ|جگر|बवासीर|पेट|कब्ज|गैस|البواسير|المعدة|الإمساك)/.test(
      lower
    )
  ) {
    return 'gut_piles';
  }
  if (
    /(stamina|taqat|quwat|mardana|weakness|kamzori|thakawat|fatigue|energy|vitality|طاقت|کمزوری|مردانہ|تھکاوٹ|ताकत|कमजोरी|थकान|طاقة|ضعف)/.test(
      lower
    )
  ) {
    return 'vitality';
  }
  if (
    /(immunity|cough|cold|flu|khansi|khang|nazla|zukam|throat|gala|balgham|کھانسی|نزلہ|گلا|بلغم|खांसी|जुकाम|गला|مناعة|سعال)/.test(
      lower
    )
  ) {
    return 'immunity_cough';
  }
  if (
    /(headache|sar dard|sir dard|sleep|neend|insomnia|stress|tension|chakkar|سر درد|نیند|چکر|ٹینشن|सिरदर्द|नींद|चक्कर|صداع|نوم)/.test(
      lower
    )
  ) {
    return 'headache_sleep';
  }
  if (
    /(skin|kharish|daag|pimple|acne|hair|baal|balo|dandruff|khushki|خارش|بال|جلد|خشکی|त्वचा|बाल|खुजली|شعر|جلد)/.test(
      lower
    )
  ) {
    return 'skin_hair';
  }
  if (
    /(masla|masail|problem|takleef|bimari|beemar|tabiyat|sick|ill|issue|doctor|dr |hakeem|dawa|dawai|remedy|مسئلہ|تکلیف|بیماری|طبیعت|समस्या|परेशानी|बीमारी|مشكلة|أشعر)/.test(
      lower
    )
  ) {
    return 'general';
  }
  return null;
}

const FOLLOW_UP_QUESTIONS: Record<Exclude<SymptomKey, 'emergency'>, Record<AssistantLanguage, string>> = {
  joint_pain: {
    urdu: 'سمجھ گیا، آپ کو جوڑوں یا کمر میں درد ہے۔ ڈاکٹر کے طور پر بتائیں: یہ درد کتنے عرصے سے ہے؟ کیا ساتھ میں سوجن یا صبح اٹھتے وقت اکڑاؤ بھی ہوتا ہے؟',
    roman:
      'Samajh gaya, aap ko joron ya pathon mein dard hai. Doctor ke taur par batayein: yeh dard kitne dino se hai, aur kya wahan sujan ya subah akrao bhi hota hai?',
    english:
      'I understand you have joint or body pain. Let me ask like a doctor: how long have you had this pain, and is there swelling or morning stiffness?',
    punjabi:
      'Samajh gaya, tuhanu godiyan ya jorhan vich dard hai. Dasso eh dard kinne dinaan ton hai te ki naal sojan ya akrao vi hunda hai?',
    hindi:
      'समझ गया, आपको जोड़ों या कमर में दर्द है। बताइए: यह दर्द कितने दिनों से है, और क्या सूजन या सुबह जकड़न भी होती है?',
    arabic:
      'فهمت أنك تعاني من ألم في المفاصل أو الجسم. أخبرني: منذ متى بدأ الألم، وهل يوجد تورم أو تيبس؟',
  },
  gut_piles: {
    urdu: 'سمجھ گیا، آپ کو معدہ، قبض یا بواسیر کا مسئلہ ہے۔ حفاظت کے لیے بتائیں: یہ تکلیف کتنے دنوں سے ہے اور کیا پاخانے میں خون، شدید درد یا بخار تو نہیں؟',
    roman:
      'Samajh gaya, aap ko maide, qabz ya bawaseer ka masla hai. Pehle safety ke liye batayein: yeh takleef kitne dino se hai, aur kya khoon, tez dard ya bukhar to nahi aata?',
    english:
      'I understand you have stomach, constipation, or piles symptoms. For safety, please tell me how long this has lasted and whether there is any bleeding, fever, or sharp pain?',
    punjabi:
      'Samajh gaya, tuhanu pait, qabz ya bawaseer di takleef hai. Dasso eh kinne dinaan ton hai te ki khoon ya tez bukhar te nahi aanda?',
    hindi:
      'समझ गया, आपको पेट, कब्ज़ या बवासीर की समस्या है। सुरक्षा के लिए बताएं: यह कितने दिनों से है और क्या खून, तेज़ दर्द या बुखार तो नहीं है?',
    arabic:
      'فهمت أنك تعاني من مشاكل المعدة أو البواسير. أخبرني للسلامة: منذ متى بدأت وهل يوجد نزيف أو ألم شديد أو حرارة؟',
  },
  vitality: {
    urdu: 'ٹھیک ہے، آپ جسمانی کمزوری یا تھکاوٹ محسوس کر رہے ہیں۔ بتائیں: کیا ساتھ میں نیند کی کمی، بھوک کم لگنا، یا چکر آتے ہیں اور یہ کتنے عرصے سے ہے؟',
    roman:
      'Theek hai, aap jismani kamzori ya thakawat mehsoos kar rahe hain. Batayein: kya is ke saath neend ki kami, bhook kam lagna ya chakkar aate hain, aur yeh kitne arsay se hai?',
    english:
      'I see you are feeling weakness or fatigue. Please tell me how long this has lasted and if you also have poor sleep, low appetite, or dizziness?',
    punjabi:
      'Changa, tusi kamzori ya thakawat mehsoos kar rahe ho. Dasso ki neend ghat aandi hai, bhukh nahi lagdi ya chakkar aande han?',
    hindi:
      'ठीक है, आप शारीरिक कमज़ोरी या थकान महसूस कर रहे हैं। बताइए: क्या नींद की कमी, कम भूख या चक्कर भी आते हैं, और यह कितने समय से है?',
    arabic:
      'أفهم أنك تشعر بضعف وتعب. هل يصاحب ذلك قلة نوم أو ضعف شهية أو دوخة، ومنذ متى بدأ ذلك؟',
  },
  immunity_cough: {
    urdu: 'سمجھ گیا، آپ کو کھانسی یا نزلہ ہے۔ بتائیں: کھانسی خشک ہے یا بلغم آتا ہے، کیا تیز بخار یا سانس پھولنا تو نہیں ہے اور یہ کتنے دنوں سے ہے؟',
    roman:
      'Samajh gaya, aap ko khansi ya nazla hai. Batayein: kya khansi khushk hai ya balgham ke saath, kya tez bukhar ya saans ki takleef to nahi hai, aur kitne dino se hai?',
    english:
      'I understand you have cough or cold symptoms. Is the cough dry or with phlegm, is there high fever or breathing trouble, and how many days has it lasted?',
    punjabi:
      'Samajh gaya, tuhanu khang ya zukam hai. Dasso khang sukki hai ya balgham aandi hai, ki tez bukhar ya saah phullan di takleef te nahi?',
    hindi:
      'समझ गया, आपको खांसी या ज़ुकाम है। बताइए: खांसी सूखी है या बलगम वाली, क्या तेज़ बुखार या सांस फूलने की समस्या तो नहीं है?',
    arabic:
      'فهمت أنك تعاني من سعال أو زكام. هل السعال جاف أم ببلغم، وهل توجد حرارة عالية أو ضيق نفس؟',
  },
  headache_sleep: {
    urdu: 'ٹھیک ہے، سر درد یا نیند کی کمی کی شکایت ہے۔ بتائیں: کیا سر درد ذہنی تھکان سے ہے یا ساتھ میں قے، چکر یا نظر دھندلانا بھی ہوتا ہے؟',
    roman:
      'Theek hai, sir dard ya neend ki kami ki shikayat hai. Batayein: kya yeh sirf thakan ya gas se hai, ya saath mein tez ulti, chakkar ya aankhon ke aage andhera aata hai?',
    english:
      'I see you are having headaches or poor sleep. Is it from fatigue or tension, or do you also get vomiting, dizziness, or blurred vision?',
    punjabi:
      'Changa, sir dard ya neend na aan da masla hai. Dasso ki eh thakan naal hai ya naal ulti, chakkar ya tez dard hunda hai?',
    hindi:
      'ठीक है, सिरदर्द या अनिद्रा की शिकायत है। बताइए: क्या यह थकान से है या साथ में उल्टी, चक्कर या धुंधला दिखना भी होता है?',
    arabic:
      'أفهم أنك تعاني من صداع أو قلة نوم. هل هو بسبب الإجهاد أم يصاحبه قيء أو دوار أو تشوش في الرؤية؟',
  },
  skin_hair: {
    urdu: 'سمجھ گیا، جلد یا بالوں کا مسئلہ ہے۔ بتائیں: کیا صرف خشکی اور بال گرنا ہے یا جلد پر دانے، پیپ یا شدید الرجی بھی ہے؟',
    roman:
      'Samajh gaya, jild ya baalon ka masla hai. Batayein: kya sirf khushki aur baal gir rahe hain ya jism par danay, sujan ya tez kharish bhi hai?',
    english:
      'I understand you have a skin or hair issue. Is it mainly dryness/hair fall, or are there rashes, pus, or severe itching?',
    punjabi:
      'Samajh gaya, jild ya baalan da masla hai. Dasso ki sirf khushki te baal jhar rahe han ya danay te tez kharish vi hai?',
    hindi:
      'समझ गया, त्वचा या बालों की समस्या है। बताइए: क्या केवल रूखापन और बाल झड़ना है या त्वचा पर दाने और तेज़ खुजली भी है?',
    arabic:
      'فهمت أن لديك مشكلة في البشرة أو الشعر. هل هي جفاف وتساقط فقط أم يوجد طفح جلدي أو حكة شديدة؟',
  },
  fever: {
    urdu: 'سمجھ گیا، آپ کو بخار ہے۔ صحیح دوائی بتانے کے لیے پہلے بتائیں: بخار کتنا تیز ہے (کتنے ڈگری)، کتنے دنوں سے ہے، اور کیا سردی لگنا یا جسم پر دانے تو نہیں؟',
    roman:
      'Samajh gaya, aap ko bukhar hai. Sahi aur mehfooz dawai batane ke liye batayein: bukhar kitna tez hai, kitne dino se hai, aur kya thand lag kar bukhar aata hai ya ulti/kamzori hai?',
    english:
      'I understand you have a fever. Before recommending safe dispensary medicine, please tell me: how high is the temperature, how many days has it lasted, and are there chills or body rash?',
    punjabi:
      'Samajh gaya, tuhanu bukhar hai. Sahi dawai dassan ton pehle daso bukhar kinna tez hai, kinne dinaan ton hai te ki thand lag ke aanda hai?',
    hindi:
      'समझ गया, आपको बुखार है। सही दवा बताने से पहले बताएं: बुखार कितना तेज़ है, कितने दिनों से है, और क्या ठंड लगकर बुखार आता है?',
    arabic:
      'فهمت أن لديك حرارة. قبل التوصية بالدواء المناسب أخبرني: كم درجة الحرارة، ومنذ كم يوم، وهل توجد قشعريرة؟',
  },
  diarrhea_vomit: {
    urdu: 'سمجھ گیا، آپ کو دست یا الٹی کی شکایت ہے۔ حفاظت کے لیے بتائیں: کتنے گھنٹوں یا دنوں سے ہے، کیا پیشاب کم تو نہیں ہوا، اور کیا دست میں خون تو نہیں آرہا؟',
    roman:
      'Samajh gaya, aap ko dast (loose motion) ya ulti ki shikayat hai. Batayein: yeh kitne ghanto ya dino se hai, kya peshab sahi aa raha hai, aur kya khoon ya tez dard to nahi?',
    english:
      'I see you have diarrhea or vomiting. Please tell me how many hours/days this has been happening, whether you can keep fluids down, and if there is blood or severe cramps?',
    punjabi:
      'Samajh gaya, tuhanu dast ya ulti di takleef hai. Dasso kinne ghanteyan ton hai te ki pani piya jaanda hai ya khoon te nahi aanda?',
    hindi:
      'समझ गया, आपको दस्त या उल्टी की समस्या है। बताइए: यह कितने घंटों या दिनों से है, क्या पानी पच रहा है और कहीं खून तो नहीं आ रहा?',
    arabic:
      'فهمت أن لديك إسهالاً أو قيئاً. أخبرني منذ متى بدأ، وهل تستطيع شرب السوائل، وهل يوجد دم أو ألم شديد؟',
  },
  allergy: {
    urdu: 'سمجھ گیا، آپ کو الرجی، چھینک یا خارش ہے۔ بتائیں: کیا سانس لینے میں دشواری یا ہونٹوں/آنکھوں پر سوجن تو نہیں ہے؟ اور یہ کس چیز سے شروع ہوئی؟',
    roman:
      'Samajh gaya, aap ko allergy, chheenk ya kharish hai. Sab se pehle batayein: kya saans lene mein rukawat ya chehre par sujan to nahi hai? Aur yeh kab shuru hui?',
    english:
      'I understand you have allergy or sneezing symptoms. First confirm: is there any facial swelling or trouble breathing, and when did it start?',
    punjabi:
      'Samajh gaya, tuhanu allergy ya kharish hai. Pehle daso ki saah lain vich mushkil ya mooh te sojan te nahi hai?',
    hindi:
      'समझ गया, आपको एलर्जी या खुजली है। पहले बताएं: क्या सांस लेने में परेशानी या चेहरे पर सूजन तो नहीं है, और यह कब शुरू हुई?',
    arabic:
      'فهمت أن لديك حساسية أو عطساً. تأكد أولاً: هل يوجد تورم في الوجه أو صعوبة في التنفس، ومتى بدأت؟',
  },
  acid_reflux: {
    urdu: 'سمجھ گیا، آپ کو سینے میں جلن یا تیزابیت ہے۔ بتائیں: کیا یہ کھانے کے فوراً بعد ہوتی ہے، اور کہیں بائیں بازو میں درد یا سانس کی تنگی تو نہیں؟',
    roman:
      'Samajh gaya, aap ko maide ki tezabiyat ya seenay mein jalan hai. Mehfooz rehne ke liye batayein: kya yeh khane ke baad hoti hai, aur kahin baen baazu mein dard ya saans phoolna to nahi?',
    english:
      'I understand you have acidity or heartburn. Please confirm: does it happen after meals, and are you free of left-arm pain or shortness of breath?',
    punjabi:
      'Samajh gaya, tuhanu maide di jalan ya tezabiyat hai. Dasso ki eh rotti ton baad hundi hai te ki saah phullan ya baazu vich dard te nahi?',
    hindi:
      'समझ गया, आपको एसिडिटी या सीने में जलन है। बताइए: क्या यह खाने के बाद होती है और कहीं बाएं हाथ में दर्द या सांस फूलना तो नहीं?',
    arabic:
      'فهمت أن لديك حموضة أو حرقة في المعدة. هل تحدث بعد الأكل، وهل أنت خالٍ من ألم الذراع أو ضيق النفس؟',
  },
  tooth_pain: {
    urdu: 'سمجھ گیا، آپ کو دانت میں درد ہے۔ بتائیں: کیا دانت یا گال پر سوجن اور بخار بھی ہے، اور کیا آپ کو معدے کے السر یا گردے کا کوئی مسئلہ تو نہیں؟',
    roman:
      'Samajh gaya, aap ko dant mein dard hai. Sahi dawai batane ke liye batayein: kya gaal par sujan ya bukhar bhi hai, aur kya aap ko maide ka ulcer ya gurde ka masla to nahi?',
    english:
      'I understand you have a toothache. Let me ask: do you have cheek swelling or fever, and do you have any stomach ulcer or kidney condition?',
    punjabi:
      'Samajh gaya, tuhanu dand vich dard hai. Dasso ki gall te sojan ya bukhar vi hai, te ki maide ya gurde di koi takleef te nahi?',
    hindi:
      'समझ गया, आपको दांत में दर्द है। बताइए: क्या गाल पर सूजन या बुखार भी है, और क्या आपको पेट के अल्सर या गुर्दे की कोई समस्या तो नहीं?',
    arabic:
      'فهمت أن لديك ألم في الأسنان. هل يوجد تورم في الخد أو حرارة، وهل لديك قرحة في المعدة أو مشكلة في الكلى؟',
  },
  serious_clinical: {
    urdu: 'یہ سنجیدہ طبی علامات ہو سکتی ہیں جن کے لیے غلط دوائی نقصان دہ ہو سکتی ہے۔ براہِ کرم بتائیں: آپ کو ڈاکٹر نے پہلے کون سا ٹیسٹ یا بیماری بتائی ہے، عمر کیا ہے اور اس وقت کیا علامات ہیں؟',
    roman:
      'Yeh sanjeeda bimari hai jis mein galat dawai nuksan kar sakti hai! Meharbani kar ke batayein: aap ko kon se test ya alamat hain (jaise tez bukhar, BP kitna hai, ya sugar kitni hai) aur mareez ki umar kya hai?',
    english:
      'This sounds like a clinical condition where guessing medicine could be unsafe. Please tell me what exact diagnosis or test readings you have, the patient’s age, and current symptoms?',
    punjabi:
      'Eh sanjeeda masla hai jis vich galat dawai nuksan kar sakdi hai. Dasso mareez di umar ki hai, ki report/test hoiya hai te hun ki alamat han?',
    hindi:
      'यह गंभीर चिकित्सकीय स्थिति हो सकती है जहाँ गलत दवा नुकसान कर सकती है। बताइए: मरीज़ की उम्र क्या है और डॉक्टर या जांच में क्या लक्षण आए हैं?',
    arabic:
      'قد تكون هذه حالة طبية تستدعي الحذر الشديد وعدم تخمين الدواء. أخبرني ما هي النتائج أو الفحوصات السابقة وما هي الأعراض الحالية؟',
  },
  general: {
    urdu: 'جی ضرور، میں توجہ سے سن رہا ہوں۔ صحیح اور محفوظ دوائی بتانے کے لیے تفصیل سے بتائیں: آپ کو جسم کے کس حصے میں تکلیف ہے — جیسے بخار، دست، الرجی، معدہ، جوڑوں کا درد یا کھانسی — اور یہ کتنے دنوں سے ہے؟',
    roman:
      'Jee zaroor, main poori tawajjo se sun raha hoon. Sahi aur mehfooz dawai batane ke liye batayein: aap ko kis qism ki bimari ya takleef hai (jaise bukhar, dast, allergy, maida, joron ka dard ya khansi) aur yeh kitne dino se hai?',
    english:
      'I am listening carefully. To avoid recommending anything unsafe, please tell me clearly what illness or symptom you have (fever, stomach, diarrhea, allergy, cough, or pain) and for how long?',
    punjabi:
      'Hanji zaroor, main dhyan naal sun reha haan. Sahi dawai dassan layi daso tuhanu ki bimari ya takleef hai te kinne dinaan ton hai?',
    hindi:
      'जी बिल्कुल, मैं ध्यान से सुन रहा हूँ। सही और सुरक्षित दवा बताने के लिए बताएं: आपको क्या बीमारी या तकलीफ़ है और कितने दिनों से है?',
    arabic:
      'أنا أستمع إليك باهتمام. حتى لا أنصح بدواء غير مناسب، أخبرني بوضوح ما هو المرض أو الأعراض التي تشعر بها ومنذ متى؟',
  },
};

function buildEmergencyResult(lang: AssistantLanguage): ConversationalTurnResult {
  const emergencyTexts: Record<AssistantLanguage, { msg: string; dispensary: DispensaryRecommendation }> = {
    urdu: {
      msg: 'خبردار! یہ علامات (سینے میں درد، سانس بند ہونا، بے ہوشی یا خون بہنا) ہنگامی حالت ہو سکتی ہیں۔ گھر پر کوئی دوائی نہ لیں — فوراً قریبی اسپتال کی ایمرجنسی یا 1122 پر جائیں!',
      dispensary: {
        isEmergency: true,
        medicineName: 'IMMEDIATE HOSPITAL EMERGENCY (1122 / ER)',
        spelledOut: 'E - M - E - R - G - E - N - C - Y   H - O - S - P - I - T - A - L',
        purpose: 'Emergency medical care required immediately',
        dosageNote: 'Ghar par koi bhi herbal ya medical goli khud se na khayein.',
        safetyWarning: 'Foran qareebi Hospital ki Emergency mein jayein ya 1122 / Ambulance bulayein.',
        dispensaryNote: 'Yeh halat dispensary ke bajaye fori Hospital Emergency checkup mangti hai.',
      },
    },
    roman: {
      msg: 'KHABARDAR! Seenay mein dard, saans band hona, behoshi ya khoon aana EMERGENCY halat ho sakti hai. Ghar par koi dawai khud se na lein — FORAN qareebi Hospital ki Emergency ya MBBS Doctor ke paas jayein (ya 1122 call karein)!',
      dispensary: {
        isEmergency: true,
        medicineName: 'HOSPITAL EMERGENCY / MBBS DOCTOR',
        spelledOut: 'E - M - E - R - G - E - N - C - Y   H - O - S - P - I - T - A - L',
        purpose: 'Urgent Emergency Evaluation',
        dosageNote: 'Koi bhi goli ya herbal dawai ghar par khud se istemal na karein.',
        safetyWarning: 'Foran qareebi Hospital Emergency mein jayein ya 1122 par rabta karein.',
        dispensaryNote: 'Jaan ki hifazat ke liye doctor checkup fori zaroori hai.',
      },
    },
    english: {
      msg: 'URGENT SAFETY WARNING! Chest pain, trouble breathing, fainting, stroke signs, or heavy bleeding require IMMEDIATE HOSPITAL EMERGENCY care. Do NOT take home remedies — go to the nearest Emergency Room or call emergency services now!',
      dispensary: {
        isEmergency: true,
        medicineName: 'NEAREST HOSPITAL EMERGENCY ROOM',
        spelledOut: 'E - M - E - R - G - E - N - C - Y   R - O - O - M',
        purpose: 'Life-safety emergency care required immediately',
        dosageNote: 'Do not self-medicate at home.',
        safetyWarning: 'Seek immediate in-person emergency medical care right now.',
        dispensaryNote: 'Do not rely on online advice or pharmacy OTC pills for emergency symptoms.',
      },
    },
    punjabi: {
      msg: 'KHABARDAR! Seene vich dard, saah rukna, behoshi ya khoon aana EMERGENCY halat hai. Ghar koi dawai na khavo — FORAN qareebi Hospital Emergency vich jao ya 1122 te call karo!',
      dispensary: {
        isEmergency: true,
        medicineName: 'HOSPITAL EMERGENCY (1122)',
        spelledOut: 'E - M - E - R - G - E - N - C - Y   H - O - S - P - I - T - A - L',
        purpose: 'Fori Hospital Emergency Checkup',
        dosageNote: 'Ghar koi dawai aap na lavo.',
        safetyWarning: 'Foran Hospital Emergency jao.',
        dispensaryNote: 'Sahi ilaj sirf Emergency Hospital vich hi mumkin hai.',
      },
    },
    hindi: {
      msg: 'चेतावनी! सीने में दर्द, सांस फूलना, बेहोशी या अत्यधिक रक्तस्राव आपातकालीन स्थिति हो सकती है। घर पर कोई दवा न लें — तुरंत नज़दीकी अस्पताल की इमरजेंसी में जाएं!',
      dispensary: {
        isEmergency: true,
        medicineName: 'HOSPITAL EMERGENCY',
        spelledOut: 'E - M - E - R - G - E - N - C - Y   H - O - S - P - I - T - A - L',
        purpose: 'आपातकालीन चिकित्सा आवश्यक',
        dosageNote: 'स्वयं कोई दवा न लें।',
        safetyWarning: 'तुरंत अस्पताल इमरजेंसी जाएं।',
        dispensaryNote: 'आपात स्थिति में नज़दीकी अस्पताल ही सुरक्षित विकल्प है।',
      },
    },
    arabic: {
      msg: 'تحذير عاجل! ألم الصدر أو ضيق التنفس أو الإغماء أو النزيف الشديد حالة طارئة. لا تتناول أي دواء في المنزل — توجه فوراً إلى طوارئ أقرب مستشفى!',
      dispensary: {
        isEmergency: true,
        medicineName: 'HOSPITAL EMERGENCY',
        spelledOut: 'E - M - E - R - G - E - N - C - Y',
        purpose: 'رعاية طبية طارئة فورية',
        dosageNote: 'لا تتناول أي دواء منزلي.',
        safetyWarning: 'توجه فوراً للطوارئ.',
        dispensaryNote: 'هذه الأعراض تتطلب فحصاً طبياً فورياً في المستشفى.',
      },
    },
  };

  const chosen = emergencyTexts[lang];
  return {
    action: 'dispensary_referral',
    assistantReplyText: chosen.msg,
    assistantReplySpeech: chosen.msg,
    updatedConsultState: { symptomKey: 'emergency', followUpCount: 2, notes: [] },
    finalQuery: '',
    matchedPage: null,
    matchedProducts: [],
    dispensaryRecommendation: chosen.dispensary,
  };
}

function getDispensaryReferral(
  symptomKey: 'fever' | 'diarrhea_vomit' | 'allergy' | 'acid_reflux' | 'tooth_pain' | 'serious_clinical',
  lang: AssistantLanguage,
  userNotes: string
): ConversationalTurnResult {
  const lower = userNotes.toLowerCase();

  // Check if during follow-up the patient revealed any dangerous symptom!
  if (hasEmergencyRedFlag(lower) || /(blood|khoon|103|104|3 din se|4 din|5 din|7 din|week|ulcer|kidney|gurde|pregnancy|pregnant)/.test(lower)) {
    if (hasEmergencyRedFlag(lower)) {
      return buildEmergencyResult(lang);
    }
  }

  let medicineName = 'Paracetamol 500mg';
  let spelledOut = spellLetters('Paracetamol');
  let purpose = 'Fever & body pain relief';
  let dosageNote = 'Khane ke baad 1 tablet pani se (24 ghante mein max 3-4 goliyan).';
  let safetyWarning = 'Agar bukhar 102°F se tez ho ya 3 din se zyada rahe to MBBS Doctor aur khoon ka test zaroor karwayein.';

  if (symptomKey === 'diarrhea_vomit') {
    medicineName = 'ORS (Oral Rehydration Salts)';
    spelledOut = spellLetters('ORS');
    purpose = 'Pani aur namkiyat ki kami (Dehydration) poori karne ke liye';
    dosageNote = '1 sachet ko 1 litre saaf uble hue thande pani mein ghol kar thoda thoda piyein.';
    safetyWarning = 'Agar dast mein khoon aaye, tez bukhar ho, ya pani bilkul na ruke to foran Doctor / Hospital jayein.';
  } else if (symptomKey === 'allergy') {
    medicineName = 'Cetirizine 10mg';
    spelledOut = spellLetters('Cetirizine');
    purpose = 'Allergy, chheenk aur kharish ke liye';
    dosageNote = 'Raat sone se pehle 1 tablet pani se (is se neend aa sakti hai, driving na karein).';
    safetyWarning = 'Agar chehre/honton par sujan ya saans lene mein takleef ho to foran Hospital Emergency jayein.';
  } else if (symptomKey === 'acid_reflux') {
    medicineName = 'Omeprazole 20mg';
    spelledOut = spellLetters('Omeprazole');
    purpose = 'Maide ki tezabiyat aur seenay ki jalan ke liye';
    dosageNote = 'Subah nashte se 30 minute pehle 1 capsule saade pani se.';
    safetyWarning = 'Agar seenay ka dard baazu ya peeth tak jaye ya black stool aaye to foran doctor ko dikhayein.';
  } else if (symptomKey === 'tooth_pain') {
    const hasUlcerOrKidney = /(ulcer|maide|stomach|kidney|gurde|asthma|दमा|गुर्दे)/.test(lower);
    if (hasUlcerOrKidney) {
      medicineName = 'Paracetamol 500mg';
      spelledOut = spellLetters('Paracetamol');
      dosageNote = 'Khane ke baad 1 tablet (maide/gurde ki hifazat ke liye Ibuprofen ki jagah Paracetamol mehfooz hai).';
    } else {
      medicineName = 'Ibuprofen 400mg';
      spelledOut = spellLetters('Ibuprofen');
      dosageNote = 'Khane ke baad 1 tablet pani se (khali pait bilkul na khayein).';
    }
    purpose = 'Dant ke dard aur sujan mein aarzi aaram ke liye';
    safetyWarning = 'Agar gaal par sujan ya bukhar ho to foran Dentist (Dant ke Doctor) se checkup karwayein.';
  } else if (symptomKey === 'serious_clinical') {
    medicineName = 'MBBS Doctor & Lab Test Checkup (Pharmacist Verified)';
    spelledOut = 'B - P   /   S - U - G - A - R   /   C - B - C   T - E - S - T';
    purpose = 'Typhoid, Malaria, Sugar, BP, Asthma ya Infection ka mehfooz ilaj';
    dosageNote = 'Bina lab test aur MBBS doctor ki parchi ke khud se antibiotic, sugar ya BP ki goli lena jaan ke liye khatarnaak ho sakta hai.';
    safetyWarning = 'Apne qareebi Doctor ya Government Dispensary mein ja kar test aur sahi parchi banwa kar medical store se dawai lein.';
  }

  const dispensaryNote =
    lang === 'english'
      ? 'This medicine is NOT sold in Karar Matab herbal store. Show this exact name and spelling at your nearest licensed pharmacy/dispensary.'
      : 'Yeh dawai Karar Matab store mein maujood nahi hai. Yeh naam aur spelling apne qareebi medical dispensary ya doctor ko dikha kar le sakte hain.';

  const speechByLang: Record<AssistantLanguage, string> = {
    urdu:
      symptomKey === 'serious_clinical'
        ? `یہ دوائی ہمارے اسٹور میں موجود نہیں ہے۔ غلط دوائی خطرناک ہو سکتی ہے، اس لیے قریبی ڈسپنسری یا ایم بی بی ایس ڈاکٹر سے ${medicineName} کا چیک اپ کروا کر ہی دوائی لیں۔`
        : `یہ دوائی ہمارے اسٹور میں موجود نہیں ہے۔ اس کا صحیح نام ${medicineName} ہے اور اسپیلنگ یہ ہے: ${spelledOut.replace(/-/g, ', ')}۔ آپ یہ نام لکھ کر اپنے قریبی میڈیکل ڈسپنسری سے لے سکتے ہیں۔`,
    roman:
      symptomKey === 'serious_clinical'
        ? `Yeh dawai Karar Matab store mein nahi hai. Sugar, BP, typhoid ya infection mein andaze se dawai lena jaan ke liye khatarnaak ho sakta hai! Qareebi dispensary ya MBBS Doctor ko dikha kar ${medicineName} ke mutabiq sahi dawai lein.`
        : `Yeh dawai hamare store mein maujood nahi hai. Is ka sahi naam ${medicineName} hai, aur is ki spelling likh lein: ${spelledOut.replace(/-/g, ', ')}. Aap yeh naam apne qareebi medical dispensary par dikha kar le sakte hain.`,
    english:
      symptomKey === 'serious_clinical'
        ? `This clinical condition is not treated by our herbal store. Guessing antibiotics or blood pressure/sugar pills can be dangerous — please visit your nearest licensed doctor or dispensary for proper testing first.`
        : `This medicine is not available in our herbal store. The exact verified OTC name is ${medicineName}, spelled ${spelledOut.replace(/-/g, ', ')}. Please confirm with the pharmacist at your nearest dispensary.`,
    punjabi:
      symptomKey === 'serious_clinical'
        ? `Eh dawai saade store vich nahi hai. Bina test te doctor ton andaze naal dawai lena khatarnak hai — qareebi dispensary ya doctor ton checkup karvao.`
        : `Eh dawai saade store vich nahi hai. Is da sahi naam ${medicineName} hai te spelling likh lavo: ${spelledOut.replace(/-/g, ', ')}. Tusi qareebi dispensary ton le sakde ho.`,
    hindi:
      symptomKey === 'serious_clinical'
        ? `यह दवा हमारे स्टोर में नहीं है। बिना जांच और डॉक्टर की सलाह के ऐसी बीमारियों की दवा लेना खतरनाक हो सकता है — नज़दीकी डिस्पेंसरी या डॉक्टर को दिखाएं।`
        : `यह दवा हमारे स्टोर में उपलब्ध नहीं है। इसका सही नाम ${medicineName} है और स्पेलिंग है: ${spelledOut.replace(/-/g, ', ')}। आप यह नाम लिखकर नज़दीकी डिस्पेंसरी से ले सकते हैं।`,
    arabic:
      symptomKey === 'serious_clinical'
        ? `هذا الدواء غير متوفر في متجرنا. يرجى عدم تخمين الدواء ومراجعة الطبيب أو المستوصف القريب لإجراء الفحص اللازم.`
        : `هذا الدواء غير متوفر في متجرنا العشبي. اسمه الصحيح هو ${medicineName} والتهجئة هي ${spelledOut.replace(/-/g, ' ')}. يمكنك إظهار هذا الاسم للصيدلية القريبة.`,
  };

  return {
    action: 'dispensary_referral',
    assistantReplyText: speechByLang[lang],
    assistantReplySpeech: speechByLang[lang],
    updatedConsultState: {
      symptomKey,
      followUpCount: 2,
      notes: [userNotes],
    },
    finalQuery: '',
    matchedPage: null,
    matchedProducts: [],
    dispensaryRecommendation: {
      isEmergency: false,
      medicineName,
      spelledOut,
      purpose,
      dosageNote,
      safetyWarning,
      dispensaryNote,
    },
  };
}

function getHerbalPrescription(
  symptomKey: 'joint_pain' | 'gut_piles' | 'vitality' | 'immunity_cough' | 'headache_sleep' | 'skin_hair',
  lang: AssistantLanguage,
  userNotes: string
): {
  query: string;
  explanation: string;
} {
  const notesLower = userNotes.toLowerCase();
  const hasSwelling = /(sujan|swelling|warm|waram|سوجن|सूजन)/.test(notesLower);
  const hasGasAcidity = /(gas|acidity|tezab|jalan|گیس|جلن|تیزاب|गैस|जलन)/.test(notesLower);
  const hasDryCough = /(khushk|dry|sukki|خشک|सूखी)/.test(notesLower);

  switch (symptomKey) {
    case 'joint_pain':
      return {
        query: 'Joint & Pain Relief',
        explanation: {
          urdu: `آپ کی علامات${hasSwelling ? ' (سوجن اور درد)' : ''} کے مطابق جوڑوں کی خشکی اور ورم ہے۔ اس کے لیے **روغنی پین ریلیف آئل** دن میں دو بار مالش کریں اور **حبِ سرنجاں گولڈ** کھانے کے بعد لیں۔ اب دوائیاں سامنے نکال رہا ہوں۔`,
          roman: `Aap ki alamat${hasSwelling ? ' (sujan aur dard)' : ''} ke mutabiq joron mein waram aur khushki hai. Is ke liye **Roghani Pain Relief Oil** subah-shaam malish karein aur **Hab-e-Suranjan Gold Tabs** khane ke baad lein. Thandi cheezon se parhez karein, ab dawaiyan samne nikaal raha hoon.`,
          english: `Based on your symptoms${hasSwelling ? ' (including swelling)' : ''}, I recommend **Roghani Pain Relief Oil** (massage twice daily) alongside **Hab-e-Suranjan Gold Tabs** after meals. Bringing them up now.`,
          punjabi: `Tuhadi takleef${hasSwelling ? ' (sojan te dard)' : ''} layi **Roghani Pain Relief Oil** di malish karo te **Hab-e-Suranjan Gold Tabs** roti ton baad lavo. Hun dawaiyan samne kadh reha haan.`,
          hindi: `आपके लक्षणों${hasSwelling ? ' (सूजन व दर्द)' : ''} के अनुसार **रोगनी पेन रिलीफ ऑयल** की दिन में दो बार मालिश करें और **हब-ए-सुरंजान गोल्ड टैब्स** लें। अभी दवाइयाँ सामने ला रहा हूँ।`,
          arabic: `بناءً على أعراضك، أنصحك بـ **زيت روغاني لتخفيف الألم** مع **حب سورنجان الذهبي** بعد الطعام. سأعرضها الآن.`,
        }[lang],
      };

    case 'gut_piles':
      return {
        query: 'Piles & Gut Care',
        explanation: {
          urdu: `آپ کے بیان کے مطابق معدہ کی حرارت${hasGasAcidity ? ' اور تیزابیت/جلن' : '، قبض یا بواسیر'} کا مسئلہ ہے۔ اس کے لیے **قرص بواسیر کیریس** اور **جوارش جالینوس** استعمال کریں، مرچ مصالحے سے پرہیز رکھیں۔ دوائیاں سامنے لا رہا ہوں۔`,
          roman: `Aap ki alamat${hasGasAcidity ? ' (gas aur tezabiyat)' : ''} ke mutabiq maide ki hararat aur hazmay ki kami hai. Is ke liye **Qurs Bawaseer Kires**, **Jawarish Jalinoos**, aur **Organic Ispaghol** behtareen hain — tali hui cheezon se parhez karein. Ab dawaiyan samne nikaal raha hoon.`,
          english: `For your digestion${hasGasAcidity ? ' and acidity' : ''} symptoms, I recommend **Qurs Bawaseer Kires**, **Jawarish Jalinoos Stomach Care**, and **Organic Ispaghol** while avoiding spicy fried foods. Showing them now.`,
          punjabi: `Tuhade pait te hazmay layi **Qurs Bawaseer Kires**, **Jawarish Jalinoos** te **Ispaghol** sab ton vadiya han. Hun dawaiyan kadh reha haan.`,
          hindi: `आपके लक्षणों के अनुसार **कुर्स बवासीर**, **जवारिश जालीनूस** और **इसपगोल** लाभकारी रहेगा, मिर्च-मसाले से परहेज़ करें। अभी दवाइयाँ दिखा रहा हूँ।`,
          arabic: `بناءً على أعراض المعدة، أنصحك بـ **جوارش جالينوس** و**قرص بواسير** و**الإسبغول** مع تجنب الأطعمة الحارة.`,
        }[lang],
      };

    case 'vitality':
      return {
        query: "Men's Vitality",
        explanation: {
          urdu: 'آپ کی علامات کے مطابق اعصابی اور جسمانی کمزوری ہے۔ صبح خالی پیٹ نیم گرم دودھ کے ساتھ **معجونِ آرد خرما** یا **لبوب کبیر شاہی** ایک چمچ استعمال کریں۔ دوائیاں سامنے نکال رہا ہوں۔',
          roman:
            'Aap ki alamat ke mutabiq jismani aur aasabi kamzori hai. Is ke liye **Majoon-e-Arad Khurma** ya **Labub Kabeer Shahi** subah khali pait neem garam doodh ke saath 1 chamach lein. Ab dawaiyan samne nikaal raha hoon.',
          english:
            'For fatigue and low stamina, take 1 teaspoon of **Majoon-e-Arad Khurma** or **Labub Kabeer Shahi** every morning with warm milk. Pulling up these remedies now.',
          punjabi:
            'Tuhadi kamzori door karan layi **Majoon-e-Arad Khurma** ya **Labub Kabeer Shahi** subah garam dudh naal 1 chamach lavo. Hun dawaiyan samne kadh reha haan.',
          hindi:
            'शारीरिक कमज़ोरी और थकान के लिए सुबह गुनगुने दूध के साथ **माजून-ए-आर्द खुरमा** या **लबूब कबीर शाही** 1 चम्मच लें। अभी दवाइयाँ सामने ला रहा हूँ।',
          arabic:
            'لتقوية الجسم وعلاج الإرهاق، أنصحك بتناول ملعقة من **معجون أرد خرما** أو **لبوب كبير شاهي** صباحاً مع حليب دافئ.',
        }[lang],
      };

    case 'immunity_cough':
      return {
        query: 'Immunity & Stamina',
        explanation: {
          urdu: `آپ کی${hasDryCough ? ' خشک کھانسی اور' : ''} نزلہ و کمزور مدافعت کے لیے **خمیرہ مروارید اسپیشل** اور **خالص شہد و ہربل پیسٹ** نیم گرم پانی کے ساتھ لیں۔`,
          roman: `Aap ki${hasDryCough ? ' khushk khansi aur' : ''} nazla wa immunity ke liye **Khamira Marwareed Special** aur **Pure Honey & Herbal Paste** lein — thande pani se parhez karein. Ab dawaiyan samne la raha hoon.`,
          english: `For your${hasDryCough ? ' dry' : ''} cough and immunity support, take **Khamira Marwareed Special** and **Pure Honey & Herbal Paste**, and avoid cold drinks. Bringing them up now.`,
          punjabi: `Tuhadi${hasDryCough ? ' sukki' : ''} khang te taqat layi **Khamira Marwareed Special** te **Pure Honey Herbal Paste** lavo. Hun dawaiyan samne kadh reha haan.`,
          hindi: `आपकी${hasDryCough ? ' सूखी' : ''} खांसी और रोग प्रतिरोधक क्षमता के लिए **खमीरा मरवारीद स्पेशल** और **शुद्ध शहद हर्बल पेस्ट** लें।`,
          arabic: `لعلاج السعال وتقوية المناعة، أنصحك بـ **خميرة مرواريد** و**معجون العسل والأعشاب النقي**.`,
        }[lang],
      };

    case 'headache_sleep':
      return {
        query: 'Roghan',
        explanation: {
          urdu: 'سر درد اور بے خوابی کے لیے سونے سے پہلے **روغنِ کاہو و بنفشہ** یا **روغنِ بادام شیریں** سر پر ہلکی مالش کریں۔ دوائیاں سامنے نکال رہا ہوں۔',
          roman:
            'Sir dard aur neend ki kami ke liye sone se pehle **Roghan Kahu & Banafsha Night Oil** aur **Roghan Badam Shireen** sir par malish karein. Ab yeh oils samne nikaal raha hoon.',
          english:
            'For headaches and better restful sleep, massage **Roghan Kahu & Banafsha Night Oil** onto the scalp before bed and use **Roghan Badam Shireen**. Showing them now.',
          punjabi:
            'Sir dard te neend na aan layi **Roghan Kahu & Banafsha Oil** te **Roghan Badam Shireen** sir te malish karo. Hun eh oils samne kadh reha haan.',
          hindi:
            'सिरदर्द और अनिद्रा के लिए सोने से पहले **रोगन काहू व बनफ़शा नाइट ऑयल** और **रोगन बादाम शीरीं** की मालिश करें।',
          arabic:
            'للصداع والأرق، أنصحك بتدليك الرأس بـ **زيت كاهو وبنفسج الليلي** و**زيت اللوز الحلو** قبل النوم.',
        }[lang],
      };

    case 'skin_hair':
      return {
        query: 'Pure Raw Herbs',
        explanation: {
          urdu: 'جلد کی صفائی اور بالوں کی مضبوطی کے لیے **کلونجی بلیک سیڈ**، **مورنگا** اور **روغنِ کلونجی** بہترین قدرتی علاج ہیں۔ متعلقہ دوائیاں سامنے نکال رہا ہوں۔',
          roman:
            'Jild ki safai aur baalon ki mazbooti ke liye **Roghan Kalonji Virgin Oil**, **Moringa & Senna Pack**, aur **Haldi & Triphala** behtareen hain. Ab yeh remedies samne nikaal raha hoon.',
          english:
            'For skin purification and hair nourishment, I recommend **Roghan Kalonji Virgin Oil**, **Moringa Pack**, and **Haldi & Triphala**. Bringing them up now.',
          punjabi:
            'Jild te baalan di tandrusti layi **Roghan Kalonji Oil**, **Moringa** te **Haldi Triphala** vadiya han. Hun samne kadh reha haan.',
          hindi:
            'त्वचा और बालों की मज़बूती के लिए **रोगन कलौंजी ऑयल**, **मोरिंगा पैक** और **हल्दी त्रिफला** उत्तम हैं।',
          arabic:
            'لنقاء البشرة وتقوية الشعر، أنصحك بـ **زيت الحبة السوداء البكر** و**أعشاب المورينجا**.',
        }[lang],
      };
  }
}

export interface ConversationalTurnResult {
  action:
    | 'ask_doctor_followup'
    | 'reply_greeting'
    | 'prescribe_and_search'
    | 'dispensary_referral'
    | 'open_page';
  assistantReplyText: string;
  assistantReplySpeech: string;
  updatedConsultState: DoctorConsultState;
  finalQuery: string;
  matchedPage: PageMatcher | null;
  matchedProducts: ProductItem[];
  dispensaryRecommendation?: DispensaryRecommendation;
}

function extractDirectSearchPhrase(raw: string): string {
  const stopWords = new Set([
    'mujhe',
    'mujhko',
    'mujay',
    'meri',
    'mera',
    'mere',
    'ap',
    'aap',
    'yar',
    'bhai',
    'sir',
    'please',
    'plz',
    'chahiye',
    'chaie',
    'chaye',
    'dikhao',
    'dikha',
    'dikhayein',
    'nikalo',
    'nakal',
    'nikal',
    'nikaal',
    'batao',
    'bata',
    'search',
    'find',
    'show',
    'open',
    'give',
    'want',
    'need',
    'for',
    'the',
    'all',
    'saray',
    'sare',
    'tamam',
    'sab',
    'ka',
    'ki',
    'ke',
    'ko',
    'se',
    'mein',
    'me',
    'hai',
    'hain',
    'ho',
    'karo',
    'do',
    'da',
    'de',
    'den',
    'walay',
    'wala',
    'wali',
    'waliyan',
    'dawai',
    'dawaiyan',
    'dava',
    'davia',
    'medicine',
    'medicines',
    'product',
    'products',
    'item',
    'items',
    'مجھے',
    'دکھائیں',
    'نکالیں',
    'چاہیے',
    'بتائیں',
    'تمام',
    'سب',
    'کا',
    'کی',
    'کے',
  ]);

  const words = raw
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s-]/gu, ' ')
    .split(/\s+/)
    .filter(Boolean);

  const meaningful = words.filter((w) => !stopWords.has(w) && w.length >= 2);
  return meaningful.join(' ').trim();
}

export function processConversationalTurn(
  rawText: string,
  lang: AssistantLanguage,
  consultState: DoctorConsultState,
  productPool: ProductItem[] = CATALOG_PRODUCTS
): ConversationalTurnResult {
  const clean = rawText.trim();
  const lower = clean.toLowerCase();

  // 0. Immediate Emergency Safety Triage (HIGHEST PRIORITY!)
  if (hasEmergencyRedFlag(lower)) {
    return buildEmergencyResult(lang);
  }

  // 1. Hello / Greeting / Small talk -> greet back cleanly
  if (isHelloGreeting(clean)) {
    return {
      action: 'reply_greeting',
      assistantReplyText:
        'Hello sir! Assalam-o-Alaikum! Bolen aap ko kaun si dawai, oil, jari booti, ya kis bimari ka ilaj chahiye?',
      assistantReplySpeech:
        'Hello sir! Bolen aap ko kaun si dawai, oil, ya maslay ka ilaj chahiye?',
      updatedConsultState: consultState,
      finalQuery: '',
      matchedPage: null,
      matchedProducts: [],
    };
  }

  // 2. Page navigation intent
  const matchedPage =
    VOICE_PAGE_MATCHERS.find((p) => p.keywords.some((kw) => lower.includes(kw.toLowerCase()))) ||
    null;

  if (matchedPage) {
    return {
      action: 'open_page',
      assistantReplyText: `"${matchedPage.title}" page samne nikaal raha hoon...`,
      assistantReplySpeech: `Opening ${matchedPage.title}`,
      updatedConsultState: consultState,
      finalQuery: '',
      matchedPage,
      matchedProducts: [],
    };
  }

  // 3. Explicit "All Medicines"
  if (
    /(tamam|sab |all |sari |saray ).*(davia|dawai|medicine|remedy|product|cheez)|(تمام|سب).*(دوا|دوائیاں)|(सभी दवा)|(جميع الأدوية)/.test(
      lower
    ) ||
    /^(dawaiyan|tamam dawaiyan|all medicines|all remedies|tamam davia|sab davia)$/.test(lower)
  ) {
    return {
      action: 'prescribe_and_search',
      assistantReplyText:
        'Karar Matab ki tamam dawaiyan aur oils samne nikaal raha hoon...',
      assistantReplySpeech: 'Showing all Karar Matab medicines now.',
      updatedConsultState: consultState,
      finalQuery: '',
      matchedPage: null,
      matchedProducts: productPool.slice(0, 6),
    };
  }

  // 4. Direct Product / Oil / Herb / Category Extraction FIRST! ("jis dava ka ya oil ka bolo wo nikal de")
  const strippedQuery = extractDirectSearchPhrase(clean);
  const directCandidates = [clean, strippedQuery].filter((q) => q.length >= 2);
  for (const candidate of directCandidates) {
    const directProducts = searchSiteItems(candidate, productPool)
      .filter((e): e is Extract<typeof e, { kind: 'product' }> => e.kind === 'product')
      .map((e) => e.product);

    if (directProducts.length > 0) {
      const topNames = directProducts
        .slice(0, 2)
        .map((p) => p.name)
        .join(', ');
      return {
        action: 'prescribe_and_search',
        assistantReplyText: `"${candidate}" ke liye ${directProducts.length} dawaiyan (${topNames}) samne nikaal raha hoon.`,
        assistantReplySpeech: `Showing ${topNames} for ${candidate}.`,
        updatedConsultState: { ...consultState, notes: [...consultState.notes, clean] },
        finalQuery: candidate,
        matchedPage: null,
        matchedProducts: directProducts.slice(0, 4),
      };
    }
  }

  // 5. Symptom / Doctor Safety Consultation flow (when speaking an illness/problem instead of a medicine/oil name)
  const detectedSymptom = detectSymptomKey(lower);
  const newNotes = [...consultState.notes, clean];
  const combinedNotes = newNotes.join(' ');

  if (consultState.followUpCount === 0 && detectedSymptom && detectedSymptom !== 'emergency') {
    const followUpQ = FOLLOW_UP_QUESTIONS[detectedSymptom][lang];
    return {
      action: 'ask_doctor_followup',
      assistantReplyText: followUpQ,
      assistantReplySpeech: followUpQ,
      updatedConsultState: {
        symptomKey: detectedSymptom,
        followUpCount: 1,
        notes: newNotes,
      },
      finalQuery: '',
      matchedPage: null,
      matchedProducts: [],
    };
  }

  if (consultState.followUpCount >= 1 && consultState.symptomKey) {
    const resolvedSymptom =
      detectedSymptom && detectedSymptom !== 'general'
        ? detectedSymptom
        : consultState.symptomKey;

    if (resolvedSymptom === 'emergency') {
      return buildEmergencyResult(lang);
    }

    if (
      /(khoon|blood|103|104|behosh|ulcer|saans|pregnant)/.test(lower) &&
      (resolvedSymptom === 'gut_piles' ||
        resolvedSymptom === 'immunity_cough' ||
        resolvedSymptom === 'fever' ||
        resolvedSymptom === 'diarrhea_vomit')
    ) {
      return getDispensaryReferral('serious_clinical', lang, combinedNotes);
    }

    if (
      resolvedSymptom === 'fever' ||
      resolvedSymptom === 'diarrhea_vomit' ||
      resolvedSymptom === 'allergy' ||
      resolvedSymptom === 'acid_reflux' ||
      resolvedSymptom === 'tooth_pain' ||
      resolvedSymptom === 'serious_clinical'
    ) {
      return getDispensaryReferral(resolvedSymptom, lang, combinedNotes);
    }

    if (resolvedSymptom !== 'general') {
      const rx = getHerbalPrescription(resolvedSymptom, lang, combinedNotes);
      const rxProducts = rx.query
        ? searchSiteItems(rx.query, productPool)
            .filter((e): e is Extract<typeof e, { kind: 'product' }> => e.kind === 'product')
            .map((e) => e.product)
        : productPool;

      return {
        action: 'prescribe_and_search',
        assistantReplyText: rx.explanation,
        assistantReplySpeech: rx.explanation,
        updatedConsultState: {
          symptomKey: resolvedSymptom,
          followUpCount: consultState.followUpCount + 1,
          notes: newNotes,
        },
        finalQuery: rx.query,
        matchedPage: null,
        matchedProducts: rxProducts.slice(0, 4),
      };
    }

    return getDispensaryReferral('serious_clinical', lang, combinedNotes);
  }

  // 6. Token-by-token product search inside longer speech
  const tokens = lower
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .split(/\s+/)
    .filter((w) => w.length >= 3);

  for (const w of tokens) {
    const hits = searchSiteItems(w, productPool)
      .filter((e): e is Extract<typeof e, { kind: 'product' }> => e.kind === 'product')
      .map((e) => e.product);
    if (hits.length > 0) {
      const topNames = hits
        .slice(0, 2)
        .map((p) => p.name)
        .join(', ');
      const tokenMsg: Record<AssistantLanguage, string> = {
        urdu: `آپ کی بات سے "${w}" کے متعلق ${topNames} ملا ہے۔ 4 سیکنڈ میں سامنے نکال رہا ہوں۔`,
        roman: `Aap ki baat se "${w}" ke mutaliq ${topNames} mila hai. 4 second mein samne nikaal raha hoon.`,
        english: `Found ${topNames} matching "${w}". Showing them in 4 seconds.`,
        punjabi: `"${w}" de mutabiq ${topNames} mil gaya hai. 4 second vich samne kadh reha haan.`,
        hindi: `आपकी बात के अनुसार "${w}" से संबंधित ${topNames} मिला है। 4 सेकंड में दिखा रहा हूँ।`,
        arabic: `وجدت ${topNames} بخصوص "${w}". سأعرضه خلال 4 ثوانٍ.`,
      };
      return {
        action: 'prescribe_and_search',
        assistantReplyText: tokenMsg[lang],
        assistantReplySpeech: tokenMsg[lang],
        updatedConsultState: { ...consultState, notes: newNotes },
        finalQuery: w,
        matchedPage: null,
        matchedProducts: hits.slice(0, 4),
      };
    }
  }

  // 7. Unknown complaint -> Ask doctor clarifying question instead of blindly picking a wrong drug!
  const clarifyReply = FOLLOW_UP_QUESTIONS.general[lang];
  return {
    action: 'ask_doctor_followup',
    assistantReplyText: clarifyReply,
    assistantReplySpeech: clarifyReply,
    updatedConsultState: {
      symptomKey: 'general',
      followUpCount: 1,
      notes: newNotes,
    },
    finalQuery: '',
    matchedPage: null,
    matchedProducts: [],
  };
}
