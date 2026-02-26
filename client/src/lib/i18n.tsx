import { createContext, useContext, useEffect, useState, ReactNode } from "react";

export type Language = "en" | "ar";

const translations = {
  en: {
    // Nav
    explore: "Explore",
    search: "Search",
    commissions: "Commissions",
    profile: "Profile",
    artist: "Artist",
    collector: "Collector",

    // Auth page
    authHeadline: "Discover & Commission\nAmazing Art",
    authHeadlineHighlight: "Amazing Art",
    authSubtitle: "Join a vibrant community of artists and collectors. Showcase your portfolio, discover new talent, and request custom artworks.",
    continueWithReplit: "Continue with Replit",
    authTerms: "By continuing, you agree to our Terms of Service and Privacy Policy.",

    // Explore
    exploreSubtitle: "Discover the latest artworks from the community.",
    noArtworksYet: "No artworks yet",
    beFirstToShare: "Be the first to share your creativity!",

    // Search
    findArtists: "Find Artists",
    searchByName: "Search by name...",
    noArtistsFound: "No artists found matching",
    digitalArtist: "Digital Artist",

    // Profile
    visualArtist: "Visual Artist",
    artCollector: "Art Collector",
    startsAt: "Starts at",
    followers: "Followers",
    following: "Following",
    works: "Works",
    editProfile: "Edit Profile",
    logout: "Logout",
    follow: "Follow",
    editProfileTitle: "Edit Profile",
    firstName: "First Name",
    lastName: "Last Name",
    profileImageUrl: "Profile Image URL",
    bio: "Bio",
    iAmAnArtist: "I am an Artist (allow commissions)",
    minCommissionBudget: "Minimum Commission Budget ($)",
    saveChanges: "Save Changes",
    profileUpdated: "Profile updated!",
    portfolio: "Portfolio",
    collection: "Collection",
    nothingToShowYet: "Nothing to show yet",
    uploadArtworks: "Upload artworks to build your portfolio.",
    featuredArtists: "Featured Artists",
    digitalCreator: "Digital creator available for work.",
    language: "Language",

    // Commissions
    commissionsSubtitle: "Manage your requests and chat.",
    received: "Received",
    sent: "Sent",
    noCommissionsFound: "No commissions found",
    selectACommission: "Select a commission",
    viewDetailsAndChat: "View details and chat.",
    backToList: "Back to list",
    description: "Description",
    moodboard: "Moodboard",
    actions: "Actions",
    accept: "Accept",
    decline: "Decline",
    markCompleted: "Mark Completed",
    with: "with",
    typeAMessage: "Type a message...",
    startConversation: "Start the conversation...",
    client: "Client",

    // Status badges
    statusPending: "Pending",
    statusAccepted: "Accepted",
    statusCompleted: "Completed",
    statusRejected: "Rejected",

    // PostCard
    professionalArtist: "Professional Artist",
    comments: "Comments",
    noCommentsYet: "No thoughts yet. Be the first!",
    shareYourThoughts: "Share your thoughts...",

    // CreatePostDialog
    postArtwork: "Post Artwork",
    shareYourWork: "Share your work",
    uploadMasterpiece: "Upload your latest masterpiece to the gallery. Art can be found in everything. It's a cool logo, digital piece, or a photo of a plant...",
    imageUrl: "Image URL",
    descriptionLabel: "Description",
    tellUsAbout: "Tell us about this piece...",
    publishing: "Publishing...",
    publish: "Publish",
    communityGuidelines: "Community Guidelines",
    noAiGenerated: "No AI generated images. We stand firmly on that.",
    noNsfw: "NSFW Art is prohibited. We try to create a safe space for everyone.",
    artworkPublished: "Artwork published!",
    postIsNowLive: "Your post is now live.",
    failedToPublish: "Failed to publish",
    descriptionRequired: "Description is required",
    mustBeValidUrl: "Must be a valid URL",

    // RequestCommissionDialog
    requestCommission: "Request Commission",
    commissionArtist: "Commission",
    artistMinimum: "Artist minimum:",
    describeWhatYouLike: "Describe what you'd like them to create.",
    projectTitle: "Project Title",
    projectTitlePlaceholder: "e.g. Fantasy Character Portrait",
    budget: "Budget ($)",
    moodboardImages: "Moodboard Images (comma-separated URLs)",
    details: "Details",
    describeStyle: "Describe the style, colors, reference material...",
    sending: "Sending...",
    sendRequest: "Send Request",
    requestSent: "Request sent!",
    commissionRequestSentTo: "Commission request sent to",
    failedToSend: "Failed to send",
    titleRequired: "Title is required",
    provideMoreDetails: "Please provide more details",
    budgetMinimum: "Budget must be at least $5",

    // File upload
    uploadImage: "Upload Image",
    clickToUpload: "Click to upload or drag & drop",
    imageFormats: "PNG, JPG, WEBP up to 10MB",
    changeImage: "Change image",
    uploadMoodboard: "Upload Moodboard Images",
    addMoreImages: "Add more images",
    imageRequired: "Please select an image",
    moodboardOptional: "Moodboard (optional)",

    // Not found
    pageNotFound: "404 Page Not Found",
    pageNotFoundHint: "Did you forget to add the page to the router?",
  },
  ar: {
    // Nav
    explore: "استكشاف",
    search: "بحث",
    commissions: "الطلبات",
    profile: "الملف الشخصي",
    artist: "فنان",
    collector: "هاوٍ",

    // Auth page
    authHeadline: "اكتشف وتعاقد على\nفن رائع",
    authHeadlineHighlight: "فن رائع",
    authSubtitle: "انضم إلى مجتمع نابض بالحياة من الفنانين والهواة. اعرض معرضك، اكتشف مواهب جديدة، واطلب أعمالاً فنية مخصصة.",
    continueWithReplit: "المتابعة مع Replit",
    authTerms: "بالمتابعة، أنت توافق على شروط الخدمة وسياسة الخصوصية.",

    // Explore
    exploreSubtitle: "اكتشف أحدث الأعمال الفنية من المجتمع.",
    noArtworksYet: "لا توجد أعمال فنية بعد",
    beFirstToShare: "كن أول من يشارك إبداعه!",

    // Search
    findArtists: "البحث عن فنانين",
    searchByName: "ابحث بالاسم...",
    noArtistsFound: "لم يتم العثور على فنانين مطابقين لـ",
    digitalArtist: "فنان رقمي",

    // Profile
    visualArtist: "فنان بصري",
    artCollector: "هاوٍ للفن",
    startsAt: "يبدأ من",
    followers: "المتابعون",
    following: "يتابع",
    works: "الأعمال",
    editProfile: "تعديل الملف",
    logout: "تسجيل خروج",
    follow: "متابعة",
    editProfileTitle: "تعديل الملف الشخصي",
    firstName: "الاسم الأول",
    lastName: "اسم العائلة",
    profileImageUrl: "رابط صورة الملف الشخصي",
    bio: "نبذة",
    iAmAnArtist: "أنا فنان (السماح بطلبات التعاقد)",
    minCommissionBudget: "الحد الأدنى لميزانية التعاقد ($)",
    saveChanges: "حفظ التغييرات",
    profileUpdated: "تم تحديث الملف الشخصي!",
    portfolio: "معرض الأعمال",
    collection: "المجموعة",
    nothingToShowYet: "لا يوجد شيء لعرضه بعد",
    uploadArtworks: "ارفع أعمالاً فنية لبناء معرضك.",
    featuredArtists: "فنانون مميزون",
    digitalCreator: "منشئ محتوى رقمي متاح للعمل.",
    language: "اللغة",

    // Commissions
    commissionsSubtitle: "إدارة طلباتك والمحادثات.",
    received: "المستلمة",
    sent: "المرسلة",
    noCommissionsFound: "لا توجد طلبات",
    selectACommission: "اختر طلباً",
    viewDetailsAndChat: "عرض التفاصيل والمحادثة.",
    backToList: "العودة للقائمة",
    description: "الوصف",
    moodboard: "لوحة الإلهام",
    actions: "الإجراءات",
    accept: "قبول",
    decline: "رفض",
    markCompleted: "وضع علامة مكتمل",
    with: "مع",
    typeAMessage: "اكتب رسالة...",
    startConversation: "ابدأ المحادثة...",
    client: "عميل",

    // Status badges
    statusPending: "قيد الانتظار",
    statusAccepted: "مقبول",
    statusCompleted: "مكتمل",
    statusRejected: "مرفوض",

    // PostCard
    professionalArtist: "فنان محترف",
    comments: "التعليقات",
    noCommentsYet: "لا تعليقات بعد. كن أول من يعلق!",
    shareYourThoughts: "شارك أفكارك...",

    // CreatePostDialog
    postArtwork: "نشر عمل فني",
    shareYourWork: "شارك عملك",
    uploadMasterpiece: "ارفع تحفتك الفنية الأخيرة إلى المعرض. الفن موجود في كل شيء. سواء كان شعاراً رائعاً، أو عملاً رقمياً، أو صورة لنبتة...",
    imageUrl: "رابط الصورة",
    descriptionLabel: "الوصف",
    tellUsAbout: "أخبرنا عن هذا العمل...",
    publishing: "جارٍ النشر...",
    publish: "نشر",
    communityGuidelines: "إرشادات المجتمع",
    noAiGenerated: "لا يُسمح بالصور المولدة بالذكاء الاصطناعي. نحن نقف بحزم في ذلك.",
    noNsfw: "يُحظر الفن غير اللائق (NSFW). نحن نحاول خلق مساحة آمنة للجميع.",
    artworkPublished: "تم نشر العمل الفني!",
    postIsNowLive: "منشورك الآن مرئي للجميع.",
    failedToPublish: "فشل النشر",
    descriptionRequired: "الوصف مطلوب",
    mustBeValidUrl: "يجب أن يكون رابطاً صالحاً",

    // RequestCommissionDialog
    requestCommission: "طلب تعاقد",
    commissionArtist: "تعاقد مع",
    artistMinimum: "الحد الأدنى للفنان:",
    describeWhatYouLike: "صف ما تريد منهم إنشاءه.",
    projectTitle: "عنوان المشروع",
    projectTitlePlaceholder: "مثال: بورتريه شخصية خيالية",
    budget: "الميزانية ($)",
    moodboardImages: "صور لوحة الإلهام (روابط مفصولة بفاصلة)",
    details: "التفاصيل",
    describeStyle: "صف الأسلوب والألوان والمواد المرجعية...",
    sending: "جارٍ الإرسال...",
    sendRequest: "إرسال الطلب",
    requestSent: "تم إرسال الطلب!",
    commissionRequestSentTo: "تم إرسال طلب التعاقد إلى",
    failedToSend: "فشل الإرسال",
    titleRequired: "العنوان مطلوب",
    provideMoreDetails: "يرجى تقديم مزيد من التفاصيل",
    budgetMinimum: "يجب أن تكون الميزانية على الأقل $5",

    // File upload
    uploadImage: "رفع صورة",
    clickToUpload: "انقر للرفع أو اسحب وأفلت",
    imageFormats: "PNG، JPG، WEBP حتى 10MB",
    changeImage: "تغيير الصورة",
    uploadMoodboard: "رفع صور لوحة الإلهام",
    addMoreImages: "إضافة المزيد من الصور",
    imageRequired: "يرجى اختيار صورة",
    moodboardOptional: "لوحة الإلهام (اختياري)",

    // Not found
    pageNotFound: "404 الصفحة غير موجودة",
    pageNotFoundHint: "هل نسيت إضافة الصفحة إلى الموجّه؟",
  },
} as const;

export type TranslationKey = keyof typeof translations.en;

interface LanguageContextValue {
  lang: Language;
  setLang: (lang: Language) => void;
  t: (key: TranslationKey) => string;
  isRtl: boolean;
}

const LanguageContext = createContext<LanguageContextValue | null>(null);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Language>(() => {
    return (localStorage.getItem("fanan-lang") as Language) || "en";
  });

  const isRtl = lang === "ar";

  const setLang = (newLang: Language) => {
    setLangState(newLang);
    localStorage.setItem("fanan-lang", newLang);
  };

  useEffect(() => {
    const html = document.documentElement;
    html.lang = lang;
    html.dir = isRtl ? "rtl" : "ltr";
    if (isRtl) {
      document.body.style.fontFamily = "'Noto Sans Arabic', 'TheYearOfHandicrafts', 'DM Sans', sans-serif";
    } else {
      document.body.style.fontFamily = "";
    }
  }, [lang, isRtl]);

  const t = (key: TranslationKey): string => {
    return translations[lang][key] as string;
  };

  return (
    <LanguageContext.Provider value={{ lang, setLang, t, isRtl }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error("useLanguage must be used within LanguageProvider");
  return ctx;
}
