// @refresh reset
import {
  createContext,
  useContext,
  useEffect,
  useState,
  ReactNode,
} from "react";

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
    authSubtitle:
      "Join a vibrant community of artists and collectors. Showcase your portfolio, discover new talent, and request custom artworks.",
    continueWithReplit: "Get Started",
    authTerms:
      "By continuing, you agree to our Terms of Service and Privacy Policy.",

    // Explore
    exploreSubtitle: "Discover the latest artworks from the community.",
    noArtworksYet: "No artworks yet",
    beFirstToShare: "Be the first to share your creativity!",
    forYou: "For You",
    trending: "Trending",
    newCreators: "New Creators",
    recommended: "Recommended",
    noPostsFollowing: "No posts from people you follow",
    followArtistsToSee:
      "Follow artists on their profiles to see their work here.",
    loading: "Loading...",
    loadMore: "Load more",

    // Search
    findArtists: "Find Artists",
    searchByName: "Search by name...",
    noArtistsFound: "No artists found matching",
    noUsersFound: "No users found matching",
    artistsOnly: "Artists Only",
    allUsers: "All Users",
    viewProfile: "View Profile",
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
    profileImageHint: "Recommended: 800×800 px · 1:1 ratio (square)",
    headerImageUrl: "Header Image URL",
    headerImageHint: "Recommended: 1500×500 px · 3:1 ratio (landscape)",
    bio: "Bio",
    iAmAnArtist: "I am an Artist (allow commissions)",
    minCommissionBudget: "Minimum Commission Budget (SAR)",
    saveChanges: "Save Changes",
    profileUpdated: "Profile updated!",
    failedToUpdate: "Failed to update profile",
    loginRequired: "You must be logged in to perform this action.",
    verifyPhone: "Verify Your Phone",
    verifyPhoneDesc:
      "To enable commissions, we need to verify your phone number.",
    phoneNumberLabel: "Phone Number",
    phonePlaceholder: "+966XXXXXXXXX",
    sendOtpWhatsapp: "Send Code via SMS",
    enterOtpCode: "Enter the 6-digit code sent to your phone",
    otpSentToWhatsapp: "Code sent! Check your SMS messages.",
    verifyCode: "Verify Code",
    invalidOtp: "Invalid or expired code. Please try again.",
    phoneVerifiedSuccess: "Phone verified! Saving your profile...",
    resendCode: "Resend code",
    phoneVerifiedBadge: "Verified",
    portfolio: "Portfolio",
    collection: "Collection",
    nothingToShowYet: "Nothing to show yet",
    uploadArtworks: "Upload artworks to build your portfolio.",
    featuredArtists: "Featured Artists",
    digitalCreator: "Digital creator available for work.",
    language: "Language",
    settings: "Settings",

    // Commissions list
    commissionsSubtitle: "Manage your requests and chat.",
    readTerms: "Make sure to read our Terms of Service & Privacy policy",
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
    statusAccepted: "In Progress",
    statusCompleted: "Delivered",
    statusRejected: "Declined",

    // PostCard
    professionalArtist: "Professional Artist",
    comments: "Comments",
    noCommentsYet: "No thoughts yet. Be the first!",
    shareYourThoughts: "Share your thoughts...",

    // CreatePostDialog
    postArtwork: "Post Artwork",
    shareYourWork: "Share your work",
    uploadMasterpiece:
      "Upload your latest masterpiece to the gallery. Art can be found in everything. It's a cool logo, digital piece, or a photo of a plant...",
    imageUrl: "Image URL",
    descriptionLabel: "Description",
    tellUsAbout: "Tell us about this piece...",
    publishing: "Publishing...",
    publish: "Publish",
    communityGuidelines: "Community Guidelines",
    noAiGenerated: "No AI generated images. We stand firmly on that.",
    noNsfw:
      "NSFW Art is prohibited. We try to create a safe space for everyone.",
    artworkPublished: "Artwork published!",
    postIsNowLive: "Your post is now live.",
    failedToPublish: "Failed to publish",
    descriptionRequired: "Description is required",
    mustBeValidUrl: "Must be a valid URL",

    // RequestCommissionDialog
    requestCommission: "Request Commission",
    commissionArtist: "Commission",
    artistMinimum: "Artist minimum:",
    describeWhatYouLike:
      "Fill in the details and the artist will review your request.",
    projectTitle: "Project Title",
    projectTitlePlaceholder: "e.g. Fantasy Character Portrait",
    budget: "Budget",
    moodboardImages: "Moodboard Images",
    details: "Additional Notes",
    describeStyle: "Describe the style, colors, reference material...",
    sending: "Sending...",
    sendRequest: "Send Request",
    requestSent: "Request sent!",
    commissionRequestSentTo: "Commission request sent to",
    failedToSend: "Failed to send",
    titleRequired: "Title is required",
    provideMoreDetails: "Please provide more details (min 10 chars)",
    budgetMinimum: "Budget must be at least 5 SAR",

    // Commission form — new fields
    commissionType: "Art Type",
    typeIllustration: "Illustration",
    typePortrait: "Portrait",
    typeLogo: "Logo / Branding",
    typePattern: "Pattern / Textile",
    typeOther: "Other",
    deadline: "Deadline (optional)",
    usageRights: "Usage Rights",
    usagePersonal: "Personal",
    usageCommercial: "Commercial",
    revisionsLabel: "Number of Revisions",
    typeLabel: "Type",
    revisionsRow: "Revisions",
    revisionsUsedLabel: "Used",
    revisionUnit: "revision(s)",
    payment: "Payment",
    amountDue: "Amount due",
    delivery: "Delivery",
    awaitingApprovalBadge: "Awaiting approval",
    acceptRequired: "Pending acceptance",

    // File upload
    uploadImage: "Upload Image",
    clickToUpload: "Click to upload or drag & drop",
    imageFormats: "PNG, JPG, WEBP up to 10MB",
    changeImage: "Change image",
    uploadMoodboard: "Upload Moodboard Images",
    addMoreImages: "Add more images",
    imageRequired: "Please select an image",
    moodboardOptional: "Moodboard (optional)",
    moodboardTooltip:
      "A collection of images, colors, or references that capture the style and mood you're going for.",
    adjustImage: "Adjust Image",
    dragToReposition: "Drag to reposition · Scroll or use slider to zoom",
    apply: "Apply",
    cancel: "Cancel",
    noUsersYet: "No users yet",
    magnumOpus: "Magnum Opus",
    magnumOpusSubtitle: "Pinned masterpiece",
    pinAsMagnumOpus: "Pin as Magnum Opus",
    unpinMagnumOpus: "Unpin",

    // Commission workflow
    contract: "Contract",
    progressTracker: "Progress",
    stageSketch: "Sketch",
    stageLineart: "Lineart",
    stageColor: "Color",
    stageFinal: "Final",
    payNow: "I've Sent the Payment",
    paySubtitle:
      "Pay the artist directly using their payment info below, then confirm here.",
    paymentReleased: "Complete",
    paymentInEscrow: "Confirmed",
    paymentUnpaid: "Awaiting Payment",
    deliverWork: "Upload Final Delivery",
    deliveryUploaded: "Delivery Uploaded",
    approveDelivery: "Approve Delivery",
    requestRevision: "Request Revision",
    revisionsLeft: "revision(s) left",
    noRevisionsLeft: "No revisions remaining",
    deliveryApproved: "Delivery Approved",
    deliveryApprovedDesc: "Commission complete.",
    downloadDelivery: "Download Full Quality",
    downloadFailed: "Download failed. Please try again.",
    revisionRequested: "Revision requested",
    revisionRequestedDesc: "The artist has been notified.",
    quotedPrice: "Quoted Price",
    usageLabel: "Usage",
    deadlineLabel: "Due",
    deadlineInPast: "Deadline cannot be in the past",
    waitingForPayment:
      "Share your payment info in your profile so clients can pay you directly.",
    paymentSecured:
      "Client has confirmed payment. Verify you received the amount before starting work.",
    uploadDelivery: "Upload your final work to deliver it to the client.",
    awaitingApproval:
      "Awaiting client approval. They have 72 hours to approve or request a revision.",
    paymentReleasedArtist:
      "Commission complete! Don't forget to send your 10% platform fee to Fanan.",
    paymentInfoLabel: "How clients should pay you",
    paymentInfoPlaceholder:
      "e.g. STC Pay: 05XXXXXXXX / Bank transfer: IBAN SA…",
    paymentInfoHint:
      "This is shown to clients when they need to pay you for a commission.",
    handleLabel: "Handle",
    editPaymentInfo: "Edit payment info →",
    iSentPayment: "I've Sent the Payment",
    paymentConfirmDisclaimer:
      "By confirming, you acknowledge you have sent the full amount directly to the artist.",
    artistPaymentDetails: "Artist Payment Details",
    noPaymentInfoYet:
      "The artist hasn't added payment details yet. Message them via the chat to coordinate.",
    copyToClipboard: "Copy",
    copied: "Copied!",
    paymentConfirmedClient:
      "Payment confirmed. The artist has been notified and will begin work shortly.",
    paymentVerifyReceived:
      "Client confirmed payment — verify you received the full amount before starting work.",
    platformFeeTitle: "Platform Fee Due",
    platformFeeNotice:
      "Please send the recommended percentage of your earnings to Fanan via STC Bank, Alinma, or Alrajhi.",
    platformFeeNumber: "Fanan's number",
    platformFeeCopy: "Copy number",
    platformFeeCopied: "Copied!",
    commissionCompleteArtist:
      "Commission complete! Send your 10% platform fee to Fanan if you haven't already.",

    // Not found
    pageNotFound: "404 Page Not Found",
    pageNotFoundHint: "Did you forget to add the page to the router?",

    // Terms & Privacy
    termsAndPrivacy: "Terms of Service & Privacy Policy",
    lastUpdated: "Last Updated",
    c2cModuleTitle: "Direct C2C Workflow",
    c2cModuleDesc:
      "Fanan operates as a pure Customer-to-Customer (C2C) workflow tracker. We do not process payments, provide escrow services, or hold your funds. All financial transactions occur directly between the client and the artist using their preferred methods.",
    howItWorks: "How it works:",
    step1PayDirect:
      "Client sends payment directly to the artist's provided account.",
    step2Confirm: "Client confirms the payment has been sent on Fanan.",
    step3WorkBegins: "Artist verifies receipt and begins the creative process.",
    platformFeeTitleTerms: "Platform Fee (10%)",
    feeExplanation:
      "Artists are required to contribute a 10% platform fee to Fanan upon the successful completion of each commission.",
    feeReasoning:
      "These fees are essential for the platform's continuity, covering server costs, and funding future features that benefit our creative community. Since we do not automatically deduct the percentage, we rely on the honesty and support of our artists to keep the platform running and evolving. If an artist is unable to pay the amount immediately, they may, when able, give it as sadaqah for the sake of Allah, with our platform in mind.",
    feeSupportNote:
      "By contributing your fee, you are directly supporting the home of independent art in the region.",
    privacyNoticeTitle: "Privacy & Data",
    privacyDesc:
      "We value your privacy. Fanan only collects necessary information (email, profile details) to facilitate the commission process and community interactions.",
    dataUsage:
      "Your payment information is only displayed to clients you are actively working with. We never sell your data to third parties.",

    // AI Policy
    aiPolicyTitle: "AI & Generated Content Policy",
    aiPolicyRules: [
      "AI-generated images are strictly prohibited as commission deliverables. Any artwork submitted as a final or draft deliverable must be primarily created by human hands. This includes work produced by tools like Midjourney, DALL-E, Stable Diffusion, Adobe Firefly, or equivalent generative AI image tools.",
      "Artists may use AI as a supporting tool in their workflow (e.g. for color palette suggestions, reference gathering, upscaling resolution, removing backgrounds, or noise reduction) provided the original creative work, composition, and artistic execution are human-made.",
      "Artists must not use AI to generate a base image and then paint or draw over it minimally to claim it as original. The primary creative output must be demonstrably human in origin.",
      "If a client specifically requests an AI-assisted artwork and both parties agree in writing through the platform's commission brief, this is permitted as a clearly labeled exception. The listing and deliverable must both be tagged as 'AI-Assisted' so the client is fully informed.",
      "Fanan reserves the right to review any submitted work for AI generation using detection tools. Artists found in violation may have their account suspended and active commissions refunded to the client.",
      "Profile photos, portfolio images, and any media used to represent the artist on the platform must be authentic. AI-generated profile pictures or portfolio samples that misrepresent the artist's actual style or skill are prohibited.",
      "Clients may not request AI-generated content through the platform as a workaround to the above. Commission requests that explicitly ask for AI-only output will be rejected.",
    ],

    // Footer
    reachUs: "Reach Us",
    allRightsReserved: "All rights reserved.",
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
    authSubtitle:
      "انضم إلى مجتمع نابض بالحياة من الفنانين والهواة. اعرض معرضك، اكتشف مواهب جديدة، واطلب أعمالاً فنية مخصصة.",
    continueWithReplit: "ابدأ الآن",
    authTerms: "بالمتابعة، أنت توافق على شروط الخدمة وسياسة الخصوصية.",

    // Explore
    exploreSubtitle: "اكتشف أحدث الأعمال الفنية من المجتمع.",
    noArtworksYet: "لا توجد أعمال فنية بعد",
    beFirstToShare: "كن أول من يشارك إبداعه!",
    forYou: "لك",
    trending: "شائع",
    newCreators: "مبدعون جدد",
    recommended: "مقترح",
    noPostsFollowing: "لا توجد منشورات من أشخاص تتابعهم",
    followArtistsToSee: "تابع الفنانين في ملفاتهم الشخصية لرؤية أعمالهم هنا.",
    loading: "جاري التحميل...",
    loadMore: "تحميل المزيد",

    // Search
    findArtists: "البحث عن فنانين",
    searchByName: "ابحث بالاسم...",
    noArtistsFound: "لم يتم العثور على فنانين مطابقين لـ",
    noUsersFound: "لم يتم العثور على مستخدمين مطابقين لـ",
    artistsOnly: "الفنانون فقط",
    allUsers: "جميع المستخدمين",
    viewProfile: "عرض الملف الشخصي",
    digitalArtist: "فنان رقمي",

    // Profile
    visualArtist: "فنان بصري",
    artCollector: "هاوٍ للفن",
    startsAt: "يبدأ من",
    followers: "المتابعون",
    following: "دائرتك",
    works: "الأعمال",
    editProfile: "تعديل الملف",
    logout: "تسجيل خروج",
    follow: "متابعة",
    editProfileTitle: "تعديل الملف الشخصي",
    firstName: "الاسم الأول",
    lastName: "اسم العائلة",
    profileImageUrl: "رابط صورة الملف الشخصي",
    profileImageHint: "يُنصح: 800×800 بكسل · نسبة 1:1 (مربع)",
    headerImageUrl: "رابط صورة الغلاف",
    headerImageHint: "يُنصح: 1500×500 بكسل · نسبة 3:1 (أفقي)",
    bio: "نبذة",
    iAmAnArtist: "أنا فنان (السماح بطلبات التعاقد)",
    minCommissionBudget: "الحد الأدنى لميزانية التعاقد (ريال سعودي)",
    saveChanges: "حفظ التغييرات",
    profileUpdated: "تم تحديث الملف الشخصي!",
    failedToUpdate: "فشل تحديث الملف الشخصي",
    loginRequired: "يجب تسجيل الدخول للقيام بهذا الإجراء.",
    verifyPhone: "تحقق من رقم هاتفك",
    verifyPhoneDesc: "لتفعيل خدمة التعاقد، نحتاج إلى التحقق من رقم هاتفك.",
    phoneNumberLabel: "رقم الهاتف",
    phonePlaceholder: "+966XXXXXXXXX",
    sendOtpWhatsapp: "إرسال الرمز عبر الرسائل",
    enterOtpCode: "أدخل الرمز المكوّن من 6 أرقام الذي أُرسل إلى هاتفك",
    otpSentToWhatsapp: "تم إرسال الرمز! تحقق من رسائلك.",
    verifyCode: "تحقق من الرمز",
    invalidOtp: "رمز غير صالح أو منتهي الصلاحية. يرجى المحاولة مرة أخرى.",
    phoneVerifiedSuccess: "تم التحقق من الهاتف! جارٍ حفظ ملفك...",
    resendCode: "إعادة إرسال الرمز",
    phoneVerifiedBadge: "موثّق",
    portfolio: "معرض الأعمال",
    collection: "المجموعة",
    nothingToShowYet: "لا يوجد شيء لعرضه بعد",
    uploadArtworks: "ارفع أعمالاً فنية لبناء معرضك.",
    featuredArtists: "فنانون مميزون",
    digitalCreator: "منشئ محتوى رقمي متاح للعمل.",
    language: "اللغة",
    settings: "الإعدادات",

    // Commissions list
    commissionsSubtitle: "إدارة طلباتك والمحادثات.",
    readTerms: "يرجى التأكد من قراءة سياسة الخصوصية وشروط الخدمة الخاصة بنا.",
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
    statusAccepted: "جارٍ التنفيذ",
    statusCompleted: "تم التسليم",
    statusRejected: "مرفوض",

    // PostCard
    professionalArtist: "فنان محترف",
    comments: "التعليقات",
    noCommentsYet: "لا تعليقات بعد. كن أول من يعلق!",
    shareYourThoughts: "شارك أفكارك...",

    // CreatePostDialog
    postArtwork: "نشر عمل فني",
    shareYourWork: "شارك عملك",
    uploadMasterpiece:
      "ارفع تحفتك الفنية الأخيرة إلى المعرض. الفن موجود في كل شيء. سواء كان شعاراً رائعاً، أو عملاً رقمياً، أو صورة لنبتة...",
    imageUrl: "رابط الصورة",
    descriptionLabel: "الوصف",
    tellUsAbout: "أخبرنا عن هذا العمل...",
    publishing: "جارٍ النشر...",
    publish: "نشر",
    communityGuidelines: "إرشادات المجتمع",
    noAiGenerated:
      "لا يُسمح بالصور المولدة بالذكاء الاصطناعي. نحن نقف بحزم في ذلك.",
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
    describeWhatYouLike: "أدخل التفاصيل وسيراجع الفنان طلبك.",
    projectTitle: "عنوان المشروع",
    projectTitlePlaceholder: "مثال: بورتريه شخصية خيالية",
    budget: "الميزانية",
    moodboardImages: "صور لوحة الإلهام",
    details: "ملاحظات إضافية",
    describeStyle: "صف الأسلوب والألوان والمواد المرجعية...",
    sending: "جارٍ الإرسال...",
    sendRequest: "إرسال الطلب",
    requestSent: "تم إرسال الطلب!",
    commissionRequestSentTo: "تم إرسال طلب التعاقد إلى",
    failedToSend: "فشل الإرسال",
    titleRequired: "العنوان مطلوب",
    provideMoreDetails: "يرجى تقديم مزيد من التفاصيل (10 أحرف على الأقل)",
    budgetMinimum: "يجب أن تكون الميزانية على الأقل ٥ ريال",

    // Commission form — new fields
    commissionType: "نوع العمل",
    typeIllustration: "رسم توضيحي",
    typePortrait: "بورتريه",
    typeLogo: "شعار / هوية بصرية",
    typePattern: "نقوش / نسيج",
    typeOther: "أخرى",
    deadline: "الموعد النهائي (اختياري)",
    usageRights: "حقوق الاستخدام",
    usagePersonal: "شخصي",
    usageCommercial: "تجاري",
    revisionsLabel: "عدد التعديلات",
    typeLabel: "النوع",
    revisionsRow: "التعديلات",
    revisionsUsedLabel: "المُستخدمة",
    revisionUnit: "تعديل",
    payment: "الدفع",
    amountDue: "المبلغ المستحق",
    delivery: "التسليم",
    awaitingApprovalBadge: "في انتظار الموافقة",
    acceptRequired: "في انتظار القبول",

    // File upload
    uploadImage: "رفع صورة",
    clickToUpload: "انقر للرفع أو اسحب وأفلت",
    imageFormats: "PNG، JPG، WEBP حتى 10MB",
    changeImage: "تغيير الصورة",
    uploadMoodboard: "رفع صور لوحة الإلهام",
    addMoreImages: "إضافة المزيد من الصور",
    imageRequired: "يرجى اختيار صورة",
    moodboardOptional: "لوحة الإلهام (اختياري)",
    moodboardTooltip:
      "مجموعة من الصور والألوان والمراجع التي تعبّر عن الأسلوب والمزاج الذي تريده.",
    adjustImage: "ضبط الصورة",
    dragToReposition: "اسحب لإعادة التموضع · مرر أو استخدم الشريط للتكبير",
    apply: "تطبيق",
    cancel: "إلغاء",
    noUsersYet: "لا يوجد مستخدمون بعد",
    magnumOpus: "التحفة الفنية",
    magnumOpusSubtitle: "العمل المُثبَّت",
    pinAsMagnumOpus: "تثبيت كتحفة فنية",
    unpinMagnumOpus: "إلغاء التثبيت",

    // Commission workflow
    contract: "العقد",
    progressTracker: "التقدم",
    stageSketch: "رسم أولي",
    stageLineart: "الخطوط",
    stageColor: "التلوين",
    stageFinal: "النهائي",
    payNow: "أرسلت المبلغ",
    paySubtitle: "ادفع للفنان مباشرة عبر تفاصيل الدفع أدناه، ثم أكد هنا.",
    paymentReleased: "مكتمل",
    paymentInEscrow: "مؤكد",
    paymentUnpaid: "في انتظار الدفع",
    deliverWork: "رفع التسليم النهائي",
    deliveryUploaded: "تم رفع التسليم",
    approveDelivery: "قبول التسليم",
    requestRevision: "طلب تعديل",
    revisionsLeft: "تعديل(ات) متبقية",
    noRevisionsLeft: "لا توجد تعديلات متبقية",
    deliveryApproved: "تمت الموافقة على التسليم",
    deliveryApprovedDesc: "اكتمل الطلب.",
    downloadDelivery: "تحميل بجودة كاملة",
    downloadFailed: "فشل التحميل. يرجى المحاولة مرة أخرى.",
    revisionRequested: "تم طلب التعديل",
    revisionRequestedDesc: "تم إخطار الفنان.",
    quotedPrice: "السعر المُعروض",
    usageLabel: "الاستخدام",
    deadlineLabel: "الموعد",
    deadlineInPast: "الموعد النهائي لا يمكن أن يكون في الماضي",
    waitingForPayment:
      "أضف تفاصيل الدفع في ملفك الشخصي حتى يتمكن العملاء من الدفع لك مباشرة.",
    paymentSecured:
      "أكد العميل الدفع. تحقق من استلامك للمبلغ كاملاً قبل البدء في العمل.",
    uploadDelivery: "ارفع عملك النهائي لتسليمه للعميل.",
    awaitingApproval:
      "في انتظار موافقة العميل. لديه 72 ساعة للموافقة أو طلب تعديل.",
    paymentReleasedArtist:
      "اكتمل الطلب! لا تنسَ إرسال رسوم المنصة 10% إلى فنان.",
    paymentInfoLabel: "طريقة استلام المدفوعات",
    paymentInfoPlaceholder: "مثال: STC Pay: 05XXXXXXXX / آيبان: SA…",
    paymentInfoHint: "يُعرض هذا للعملاء عند الحاجة إلى الدفع لك.",
    handleLabel: "معرف الحساب",
    editPaymentInfo: "تعديل تفاصيل الدفع ←",
    iSentPayment: "أرسلت المبلغ",
    paymentConfirmDisclaimer:
      "بالتأكيد، تُقرّ بأنك أرسلت المبلغ كاملاً مباشرة إلى الفنان.",
    artistPaymentDetails: "تفاصيل دفع الفنان",
    noPaymentInfoYet:
      "لم يضف الفنان تفاصيل الدفع بعد. راسله عبر المحادثة للتنسيق.",
    copyToClipboard: "نسخ",
    copied: "تم النسخ!",
    paymentConfirmedClient:
      "تم تأكيد الدفع. تم إخطار الفنان وسيبدأ العمل قريباً.",
    paymentVerifyReceived:
      "أكد العميل الدفع — تحقق من استلامك للمبلغ كاملاً قبل البدء.",
    platformFeeTitle: "رسوم المنصة المستحقة",
    platformFeeNotice:
      "يرجى إرسال نسبة فنان المتوقعة من مبلغ عملك عبر بنك اس تي سي أو الانماء أو الراجحي",
    platformFeeNumber: "رقم فنان",
    platformFeeCopy: "نسخ الرقم",
    platformFeeCopied: "تم النسخ!",
    commissionCompleteArtist:
      "اكتمل الطلب! أرسل رسوم المنصة إلى فنان إن لم تكن قد فعلت ذلك.",

    // Not found
    pageNotFound: "404 الصفحة غير موجودة",
    pageNotFoundHint: "هل نسيت إضافة الصفحة إلى الموجّه؟",

    // Terms & Privacy
    termsAndPrivacy: "شروط الخدمة وسياسة الخصوصية",
    lastUpdated: "آخر تحديث",
    c2cModuleTitle: "نظام التعامل المباشر (C2C)",
    c2cModuleDesc:
      "حاليًا، يعمل فنان كمنصة لتنظيم سير العمل بين العميل والفنان مباشرة. نحن ندير المشروع فقط؛ لا نقوم بمعالجة المدفوعات، ولا نقدم خدمات ضمان، ولا نقوم باحتجاز أموالكم. جميع التعاملات المالية تتم مباشرة بين العميل والفنان عبر الوسائل التي يفضلونها. لكن ولضمان حقوق مستخدمينا، نطبق اجراءات صارمة عند اكتشاف وجود تلاعب. خطتنا القادمة هي التحول لنموذج يضمن حق المستخدم والفنان لاحقًا عند ضمان حصولنا على شروط استخدام بوابات الدفع.",
    howItWorks: "كيف يعمل النظام:",
    step1PayDirect: "يرسل العميل المبلغ مباشرة إلى حساب الفنان المزود.",
    step2Confirm: "يؤكد العميل إرسال المبلغ عبر منصة فنان.",
    step3WorkBegins: "يتحقق الفنان من الاستلام ويبدأ في العملية الإبداعية.",
    platformFeeTitleTerms: "رسوم المنصة (10%)",
    feeExplanation:
      "يلتزم الفنانون بدفع رسوم منصة قدرها 10% لفنان عند الانتهاء بنجاح من كل طلب.",
    feeReasoning:
      "هذه الرسوم حيوية لاستمرار المنصة، وتغطية تكاليف الخوادم، وتمويل الميزات المستقبلية التي تفيد مجتمعنا الإبداعي. وبما أننا لا نخصم النسبة تلقائيًا، فنحن نعتمد على أمانة ودعم فنانينا لإبقاء المنصة مستمرة ومتطورة. وإن كان الفنان غير قادر على دفع المبلغ فورًا، فيجوز له أن يتصدق بها في سبيل الله لاحقًا، مع وضع المنصة في الاعتبار.",
    feeSupportNote:
      "من خلال دفع الرسوم، أنت تدعم بشكل مباشر بيت الفن المستقل في المنطقة.",
    privacyNoticeTitle: "الخصوصية والبيانات",
    privacyDesc:
      "نحن نقدر خصوصيتك. يجمع فنان فقط المعلومات الضرورية (البريد الإلكتروني، تفاصيل الملف الشخصي) لتسهيل عملية التعاقد والتفاعل المجتمعي.",
    dataUsage:
      "تظهر معلومات الدفع الخاصة بك فقط للعملاء الذين تعمل معهم حالياً. نحن لا نبيع بياناتك أبداً لأطراف ثالثة.",

    // AI Policy
    aiPolicyTitle: "سياسة الذكاء الاصطناعي والمحتوى المولد",
    aiPolicyRules: [
      "يُحظر تماماً استخدام الصور المولدة بالذكاء الاصطناعي كمنتج نهائي للطلبات. يجب أن يكون أي عمل فني يتم تسليمه كنسخة نهائية أو مسودة نتاج عمل بشري في المقام الأول. يشمل ذلك الأعمال المنتجة بواسطة أدوات مثل Midjourney أو DALL-E أو Stable Diffusion أو Adobe Firefly أو أي أدوات توليدية مماثلة.",
      "يمكن للفنانين استخدام الذكاء الاصطناعي كأداة مساعدة في سير عملهم (مثل اقتراحات لوحة الألوان، أو جمع المراجع، أو تحسين الدقة، أو إزالة الخلفيات، أو تقليل الضجيج) بشرط أن يكون العمل الإبداعي الأصلي والتكوين والتنفيذ الفني من صنع البشر.",
      "لا يجوز للفنانين استخدام الذكاء الاصطناعي لتوليد صورة أساسية ثم الرسم فوقها بشكل طفيف للادعاء بأنها عمل أصلي. يجب أن يكون الناتج الإبداعي الأساسي بشري المصدر بشكل واضح.",
      "إذا طلب العميل تحديداً عملاً فنياً بمساعدة الذكاء الاصطناعي ووافق الطرفان كتابياً من خلال تفاصيل الطلب على المنصة، فسيُسمح بذلك كاستثناء محدد بوضوح. يجب تمييز العمل والمنتج النهائي بملصق 'بمساعدة الذكاء الاصطناعي' لضمان علم العميل التام.",
      "يحتفظ فنان بالحق في مراجعة أي عمل مقدم للكشف عن استخدام الذكاء الاصطناعي باستخدام أدوات الكشف. الفنانون الذين يتبين مخالفتهم قد يتعرضون لتعليق حساباتهم واسترداد العميل لمبالغ الطلبات النشطة.",
      "يجب أن تكون صور الملف الشخصي وصور معرض الأعمال وأي وسائط تستخدم لتمثيل الفنان على المنصة أصلية. يُحظر استخدام صور ملف شخصي أو نماذج أعمال مولدة بالذكاء الاصطناعي تضلل المتابعين بشأن أسلوب الفنان الفعلي أو مهارته.",
      "لا يجوز للعملاء طلب محتوى مولد بالذكاء الاصطناعي عبر المنصة كطريقة للالتفاف على القواعد المذكورة أعلاه. سيتم رفض طلبات التعاقد التي تطلب صراحةً نتاجاً يعتمد كلياً على الذكاء الاصطناعي.",
    ],

    // Footer
    reachUs: "تواصل معنا",
    allRightsReserved: "جميع الحقوق محفوظة.",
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
      document.body.style.fontFamily =
        "'Noto Sans Arabic', 'TheYearOfHandicrafts', 'DM Sans', sans-serif";
    } else {
      document.body.style.fontFamily = "";
    }
    // Update SEO or other side effects if needed when language changes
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
