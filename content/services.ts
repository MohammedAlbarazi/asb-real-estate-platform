import type { LocalizedText } from "./types";

/** Keys map to the inline SVGs in components/ui/Icon.tsx. */
export type ServiceIcon =
  | "megaphone"
  | "handshake"
  | "development"
  | "chart"
  | "scale"
  | "building"
  | "gavel"
  | "file";

export type Service = {
  id: string;
  icon: ServiceIcon;
  title: LocalizedText;
  /** Card-length blurb, used in grids. */
  summary: LocalizedText;
  /** The company's full description, used on the services page. */
  detail: LocalizedText;
  /** Shown on the homepage grid. */
  featured?: boolean;
  /** The core offering — rendered as a wider, accented card. */
  emphasis?: boolean;
};

/**
 * REAL CONTENT — supplied by the company. Arabic is theirs verbatim; the
 * English is a translation of it and should be reviewed by them before launch.
 *
 * Order is deliberate: التسويق العقاري leads because it is the company's core
 * strength. Do not re-sort this array.
 */
export const services: Service[] = [
  {
    id: "marketing",
    icon: "megaphone",
    featured: true,
    emphasis: true,
    title: { ar: "التسويق العقاري", en: "Real Estate Marketing" },
    summary: {
      ar: "خطة تسويقية مصممة خصيصاً لكل عميل، بأحدث أدوات التسويق الإلكتروني.",
      en: "A marketing plan built specifically for each client, using the latest digital marketing tools.",
    },
    detail: {
      ar: "إن المنتج العقاري هو محور اهتمامنا، لذا نوظّف أحدث أدوات التسويق الإلكتروني لإقناع العميل بشراء قطعة العقار أو الدخول بعدد من الأسهم كمستثمر بمشروع عقاري، حيث يحرص خبراء التسويق العقاري لدينا دائماً على وضع خطة تسويقية مصممة خصيصاً حسب رغبة كل عميل.",
      en: "The property itself is the centre of our attention, so we deploy the latest digital marketing tools to help clients decide on buying a property or entering a development as a shareholding investor. Our real estate marketing specialists always build a marketing plan designed specifically around each client's requirements.",
    },
  },
  {
    id: "sales-leasing",
    icon: "handshake",
    featured: true,
    title: { ar: "البيع والتأجير", en: "Sales and Leasing" },
    summary: {
      ar: "تخطيط لبيع وتأجير العقارات السكنية والتجارية، مدعوماً بأكبر قاعدة عملاء في المملكة.",
      en: "Planning the sale and lease of residential and commercial property, backed by the largest client base in the Kingdom.",
    },
    detail: {
      ar: "نقدّم أفضل طرق التخطيط لبيع وتأجير كافة أنواع العقارات السكنية والتجارية. كل ما عليك هو إخبارنا بتفاصيل العقار المطلوب بيعه أو شراؤه أو تأجيره، ونحن سنقوم بعملية بحث وافية لإيجاد أنسب أسعار العقارات التي تتناسب مع ميزانيتك. وتملك المجموعة أكبر قاعدة عملاء عقارات في المملكة.",
      en: "We provide the best approaches to planning the sale and lease of every type of residential and commercial property. Simply tell us the details of the property you want to sell, buy, or lease, and we will carry out a thorough search to find the property prices that best suit your budget. The group holds the largest real estate client base in the Kingdom.",
    },
  },
  {
    id: "development",
    icon: "development",
    featured: true,
    title: { ar: "التطوير العقاري", en: "Real Estate Development" },
    summary: {
      ar: "تطوير وبناء المشاريع السكنية والتجارية وفق دراسات جدوى ومراحل تنفيذ مدروسة.",
      en: "Developing and building residential and commercial projects on carefully studied plans and delivery stages.",
    },
    detail: {
      ar: "في ظل التوسع الذي تشهده المملكة، نقوم بتطوير وبناء المشاريع العقارية وفق خطط مدروسة بعناية، بما يسهم في تطوير ومواكبة السوق العقاري بالمملكة. نطوّر مختلف أنواع المشاريع السكنية والتجارية وفق أسس علمية تتضمن أبحاثاً ودراسات أولية لتقييم جدوى المشاريع ومراحل تنفيذها، انتهاءً بتسليم الوحدات إلى العملاء.",
      en: "Amid the expansion the Kingdom is witnessing, we develop and build property projects on carefully considered plans that help advance and keep pace with the Saudi property market. We develop residential and commercial projects of all kinds on a rigorous basis — including research and preliminary studies to assess project feasibility and delivery stages, through to handing units over to clients.",
    },
  },
  {
    id: "investment",
    icon: "chart",
    featured: true,
    title: { ar: "الاستثمار العقاري", en: "Property Investment" },
    summary: {
      ar: "مشورة فنية وقانونية وحلول استثمارية شاملة، طويلة أو قصيرة الأجل، أياً كان رأس مالك.",
      en: "Technical and legal advice and complete investment solutions, long or short term, whatever your capital.",
    },
    detail: {
      ar: "أياً ما كان حجم رأس مالك، فإننا نوفّر لك المشورة الفنية والقانونية التي تتناسب مع مشروعك، ونقدّم أفضل الحلول الاستثمارية الشاملة على الإطلاق، بعد دراسة سوق المنافسين جيداً، سواء كنت ترغب باستثمار طويل الأجل أو قصير الأجل.",
      en: "Whatever the size of your capital, we provide the technical and legal advice suited to your project and offer comprehensive investment solutions, after studying the competitive market closely — whether you are looking at a long-term or a short-term investment.",
    },
  },
  {
    id: "valuation",
    icon: "scale",
    featured: true,
    title: { ar: "التثمين العقاري", en: "Property Valuation" },
    summary: {
      ar: "تقدير موضوعي لقيمة العقار للاقتراض أو الاستثمار أو تحديد أنصبة الورثة.",
      en: "Objective property valuation for lending, investment decisions, or determining inheritance shares.",
    },
    detail: {
      ar: "مع مجموعة عبدالله سليمان البلوي العقارية ستتمتع بالعديد من مميزات التثمين العقاري، مثل: تحديد أعلى قيمة للاقتراض من البنوك بضمان أملاكك العقارية، ومساعدتك على اتخاذ القرارات الاستثمارية السليمة، والتقدير الأمثل لقيمة عقار مستغل بالفعل بمشروع ما، أو لهدف تحديد أنصبة الورثة بالتركة العقارية، وتقديم الاستشارات العقارية بكل ما يخص تقدير قيمة العقار والحصول على كل البيانات والمعلومات المتعلقة به باستخدام أحدث الأساليب.",
      en: "With Abdullah Sulaiman Al-Balawi Real Estate Group you gain the full benefits of professional valuation: establishing the maximum borrowing value against your property as collateral, supporting sound investment decisions, accurately valuing a property already in use within a project, or determining inheritance shares in a property estate — along with advisory on everything relating to property value, using the most current methods.",
    },
  },
  {
    id: "property-management",
    icon: "building",
    title: { ar: "إدارة وتشغيل الأملاك", en: "Property Management and Operation" },
    summary: {
      ar: "إدارة الإيرادات والأقساط والرسوم، مع الصيانة والتصميم الداخلي وتنفيذه.",
      en: "Managing revenues, instalments, and fees, with maintenance, interior design, and its execution.",
    },
    detail: {
      ar: "تقوم المجموعة بتقديم خدمة إدارة الأملاك، من التحكم بجميع الأمور المالية من إيرادات وأقساط ورسوم وأجور، وتشغيلها بتقديم جميع أعمال الصيانة، بالإضافة إلى عمل التصاميم الداخلية للعقار وتنفيذها على أرض الواقع. ويتم تحديد إمكانية الخدمات وآلية تنفيذها حسب مميزات ومساحة العقار، أياً ما كان نوعه.",
      en: "The group provides property management covering all financial matters — revenues, instalments, fees, and rents — alongside operation through full maintenance works, as well as producing interior designs for the property and executing them on site. The scope of services and how they are delivered is set according to the features and size of the property, whatever its type.",
    },
  },
  {
    id: "auctions",
    icon: "gavel",
    title: { ar: "تنظيم المزادات", en: "Auction Management" },
    summary: {
      ar: "تنظيم المزادات العامة والخاصة لمختلف أنواع العقارات وفق أعلى معايير الجودة.",
      en: "Organising public and private auctions across property types, to the highest standards.",
    },
    detail: {
      ar: "من واقع خبرتنا الطويلة في المجال العقاري، أصبح بالإمكان تنظيم كافة أنواع المزادات لمختلف أنواع العقارات وفق أعلى معايير الجودة، بما يحقق الفائدة لجميع الأطراف. كذلك نقدّم الاستشارات الفنية اللازمة لإتمام عمليات البيع والشراء بأحدث الأساليب المتاحة.",
      en: "Drawing on our long experience in the property sector, we are able to organise auctions of every kind across property types to the highest standards of quality, in a way that serves all parties. We also provide the technical advice needed to complete sale and purchase transactions using the most current methods available.",
    },
  },
  {
    id: "feasibility",
    icon: "file",
    title: { ar: "دراسات الجدوى", en: "Feasibility Studies" },
    summary: {
      ar: "دراسات شاملة للجوانب التسويقية والمالية والقانونية والاقتصادية والفنية والهندسية.",
      en: "Comprehensive studies across marketing, financial, legal, economic, technical, and engineering dimensions.",
    },
    detail: {
      ar: "مع مجموعة عبدالله سليمان البلوي ستحقق التخصيص الأمثل للموارد الاقتصادية المتاحة لديك، وستتخذ أفضل القرارات السليمة بشأن مشروعك العقاري، بالإضافة إلى تحديد حجم الفرص الاستثمارية ومعدل نجاح المشروع، وذلك بعمل دراسات جدوى شاملة لجميع الجوانب التسويقية والمالية والقانونية والاقتصادية والفنية والهندسية.",
      en: "With Abdullah Sulaiman Al-Balawi Group you will achieve the best allocation of the economic resources available to you and make sound decisions about your property project, as well as sizing the investment opportunity and the project's likelihood of success — through comprehensive feasibility studies covering marketing, financial, legal, economic, technical, and engineering dimensions.",
    },
  },
];

/**
 * Five on the homepage: the emphasised card spans two columns, so five cards
 * fill exactly two clean rows of three.
 */
export const featuredServices = services.filter((service) => service.featured);
