import type { Dictionary } from "./ar";

/**
 * English copy. The company has no registered English name, so the Arabic
 * wordmark stays on this side too — only a descriptive tagline is translated.
 * DEMO CONTENT: replace once the real text arrives.
 */
export const en: Dictionary = {
  brand: {
    name: "مجموعة عبدالله سليمان البلوي العقارية",
    short: "مجموعة عبدالله سليمان البلوي العقارية",
    // The company has no English name, so the Arabic wordmark stays on /en too.
    nameLine1: "مجموعة عبدالله سليمان البلوي",
    nameLine2: "العقارية",
    tagline: "Over 30 years in the property market",
  },

  nav: {
    home: "Home",
    about: "About",
    services: "Services",
    properties: "Our Properties",
    projects: "Projects",
    buy: "Request a Property",
    sell: "List Your Property",
    contact: "Contact",
    menu: "Menu",
    close: "Close",
  },

  actions: {
    requestProperty: "Request a Property",
    listProperty: "List Your Property",
    viewAll: "View all",
    viewServices: "Explore our services",
    contactUs: "Contact us",
    whatsapp: "WhatsApp",
    call: "Call",
    send: "Submit request",
    sending: "Sending…",
    backHome: "Back to home",
  },

  home: {
    hero: {
      eyebrow: "Over 30 years of experience — Jeddah",
      title: "We market your property the way it deserves",
      subtitle:
        "One of the leading real estate companies in the Kingdom, with the largest client base and services spanning marketing, valuation, and feasibility studies.",
    },
    stats: {
      title: "Our track record in numbers",
    },
    services: {
      eyebrow: "Services",
      title: "We cover property end to end",
      subtitle:
        "From real estate marketing, sales, and leasing through to development, investment, valuation, property management, auctions, and feasibility studies.",
    },
    projects: {
      eyebrow: "Our work",
      title: "Projects we have worked on",
      subtitle:
        "A selection of projects we marketed in partnership with developers and owners across Jeddah.",
    },
    whyUs: {
      eyebrow: "Why us",
      title: "Why us?",
      items: [
        {
          title: "Confidentiality",
          body: "Complete confidentiality over every detail of our clients' projects, and protection of their data and personal information — handled by specialists trained to current professional standards.",
        },
        {
          title: "Creative thinking",
          body: "Developing new project concepts so your commercial name stands apart in the market, after assessing the property's market value as the basis for developing it or establishing investment projects on it.",
        },
        {
          title: "Integrity",
          body: "With Abdullah Sulaiman Al-Balawi Real Estate Group you receive an independent opinion, based on a detailed feasibility study and economic analysis of the property market in the area where you intend to sell, buy, or lease.",
        },
      ],
    },
    partners: {
      eyebrow: "Partners",
      title: "Companies that have worked with us",
      subtitle: "Companies whose projects we have marketed — a selection of them.",
    },
    cta: {
      title: "Have a property you want marketed properly?",
      subtitle:
        "Send us the details and we'll get back to you as soon as possible to discuss the right plan.",
    },
  },

  about: {
    eyebrow: "About us",
    title: "Abdullah Sulaiman Al-Balawi Real Estate Group",
    lead: "Abdullah Sulaiman Al-Balawi Group is one of the leading companies in the real estate sector, based in Jeddah, with over 30 years of experience.",
    body: [
      "It holds the largest property portfolio in the Kingdom and the largest client base, and exists to make searching for property — to buy, sell, or lease — straightforward.",
      "The group provides marketing, investment, and property valuation services to the highest standard, alongside detailed feasibility studies for investment projects that put you on the first step towards building your brand.",
      "The group also sources the finest villas, apartments, palaces, and buildings to suit every requirement.",
    ],

    visionTitle: "Our vision",
    vision:
      "To be the first choice for everyone seeking property solutions in the Kingdom, and to spread real estate awareness through Saudi society in order to raise it to the highest standards.",

    missionTitle: "Our mission",
    mission:
      "To achieve the maximum investment return from the sale and purchase of our clients' properties, and to reach their target audience by making the most suitable decisions, grounded in the most reliable information and data.",

    goalsTitle: "Our goals",
    goals: [
      "Valuing property assets with full objectivity, based on available market information.",
      "Developing the real estate market in the Kingdom of Saudi Arabia.",
      "Securing the best possible marketing of our clients' properties.",
      "Expanding our client base.",
      "Setting real estate marketing plans and providing the best property advisory.",
      "Organising public and private auctions.",
    ],

    valuesTitle: "Our values",
    values: [
      {
        title: "Professionalism",
        body: "Our valuation and marketing specialists work from the full set of factors: the type, location, and size of the property, the standard of living in its area, the quality of internal and external finishes, supply and demand conditions, and the intended use of the property after purchase.",
      },
      {
        title: "Excellence",
        body: "A commitment to the highest standards of quality in delivering investment, marketing, and valuation services — following regulation and conducting economic studies and analyses of the property market.",
      },
      {
        title: "Dedication",
        body: "Honesty, professionalism, and working in a spirit of teamwork are the foremost priorities of Abdullah Sulaiman Al-Balawi Real Estate Group.",
      },
    ],

    teamTitle: "Our team",
    team: "Abdullah Sulaiman Al-Balawi Group selects its employees and associates for a high standard of education, experience, and training in the property field. They are versed in the legislation governing the real estate market and familiar with all laws on leasing, ownership, and transfer of title. They also understand the mechanics of the property market and its asset classes, and follow local and global economic conditions, supply and demand rates, and any changes affecting the property market as they arise.",
  },

  services: {
    eyebrow: "Services",
    title: "Full-service real estate",
    subtitle:
      "The property itself is the centre of our attention — we begin with real estate marketing and extend to everything a property needs after it.",
    coreBadge: "Our core service",
    ctaTitle: "Didn't find the service you need?",
    ctaBody:
      "Get in touch and tell us your situation — the property market is wider than any list of services.",
  },

  properties: {
    eyebrow: "Our properties",
    title: "Properties for sale",
    subtitle:
      "A selection of properties available right now. Message us on WhatsApp about any of them.",
    featuredEyebrow: "Our properties",
    featuredTitle: "Properties",
    featuredSubtitle: "We strive to bring you the best offers.",
    featuredCta: "View property page",
    featuredViewAll: "View all properties",
    featuredImageAlt: "Image {number} of {title}",
    /** Stands in for the title in prose when a listing has none yet. */
    thisProperty: "this property",
    empty: "No properties listed at the moment.",
    perSqm: "SAR per m²",
    sar: "SAR",
    areaLabel: "Area",
    sqm: "m²",
    typeLabel: "Property type",
    cityLabel: "City",
    locationLabel: "Location",
    viewDetails: "View details",
    imageAlt: "Listing for {title}",
    whatsappCta: "Enquire on WhatsApp",
    /** {title} and {url} come from the property record, never from the request. */
    whatsappMessage: "Hello, I'd like to enquire about {title}\n{url}",
    falLabel: "FAL licence no.",
    previous: "Previous",
    next: "Next",
    pageOf: "Page {page} of {total}",
  },

  projects: {
    eyebrow: "Our work",
    title: "Projects we have worked on",
    subtitle:
      "A selection of projects we marketed. Names and imagery here are for demonstration.",
    filterLabel: "Filter by type",
    all: "All",
    partnerPrefix: "In partnership with",
    empty: "No projects in this category yet.",
  },

  contact: {
    eyebrow: "Contact",
    title: "We're glad to help",
    subtitle:
      "Reach us directly, or send your request through the relevant form and we'll reply as soon as possible.",
    phoneLabel: "Phone",
    phoneAltLabel: "Second line",
    whatsappLabel: "WhatsApp",
    emailLabel: "Email",
    addressLabel: "Address",
    hoursLabel: "Working hours",
    quickTitle: "Looking for something specific?",
    buyCard: {
      title: "Looking for a property?",
      body: "Tell us what you're after and we'll shortlist the options that fit.",
    },
    sellCard: {
      title: "Have a property to sell?",
      body: "Send us the details and we'll be in touch to discuss a marketing plan.",
    },
  },

  buy: {
    eyebrow: "Property request",
    title: "Request a Property",
    subtitle:
      "Fill in the details below and we'll come back to you with options that suit your requirements and budget.",
    formTitle: "Request details",
    fields: {
      name: "Full name",
      phone: "Mobile number",
      email: "Email",
      propertyType: "Property type",
      deedType: "Deed type",
      city: "City",
      district: "Preferred district",
      budget: "Budget",
      area: "Required area (m²)",
      contactPref: "Preferred contact method",
      notes: "Additional details",
    },
    placeholders: {
      name: "Your full name",
      phone: "05XXXXXXXX",
      email: "name@example.com",
      district: "e.g. Al-Shati, North Obhur, Al-Rawdah",
      area: "e.g. 600",
      notes: "Anything that helps us find the right property for you",
    },
  },

  sell: {
    eyebrow: "List a property",
    title: "List Your Property",
    subtitle:
      "Send us your property details and we'll be in touch to discuss the marketing plan and next steps.",
    formTitle: "Property details",
    documentsNote:
      "Documents such as the title deed (صك) are requested when we contact you — not now. You may attach photos of the property if you wish.",
    fields: {
      name: "Full name",
      phone: "Mobile number",
      submitterRole: "You are the",
      propertyType: "Property type",
      deedType: "Deed type",
      city: "City",
      district: "District",
      area: "Area (m²)",
      propertyAge: "Property age",
      price: "Asking price (SAR)",
      negotiable: "Price is negotiable",
      description: "Property description",
      files: "Photos or documents (optional)",
    },
    placeholders: {
      name: "Your full name",
      phone: "05XXXXXXXX",
      district: "e.g. North Obhur",
      area: "e.g. 750",
      price: "e.g. 2500000",
      description: "A short description of the property and its key features",
    },
    upload: {
      prompt: "Drag files here, or click to browse",
      hint: "JPG or PNG images, or PDF — up to 8 files, 10MB each",
      remove: "Remove",
      selected: "Selected files",
      full: "Maximum number of files reached",
      uploading: "Uploading…",
      errorType: "Unsupported file type",
      errorTooLarge: "File is larger than 10MB",
      errorTooMany: "Too many uploads. Please try again later.",
      errorGeneric: "Couldn't upload this file. Please try again.",
    },
  },

  form: {
    required: "Required",
    optional: "Optional",
    selectPlaceholder: "Select…",
    successTitle: "Your request has been received",
    successBody: "We'll be in touch as soon as possible.",
    successAgain: "Submit another request",
    errorTitle: "Couldn't send your request",
    rateLimited:
      "We've had several requests from this device. Please try again later, or reach us directly on WhatsApp.",
    challengeFailed:
      "We couldn't verify that you're not a bot. Please try again, or reach us on WhatsApp.",
    challengeLoading: "Checking the security connection…",
    challengeError:
      "The security check couldn't load. Check your connection and try again.",
    challengeRetry: "Try again",
    errorBody:
      "Something went wrong. Please try again, or reach us on WhatsApp.",
    validation: {
      nameRequired: "Please enter your name",
      nameShort: "That name is too short",
      phoneRequired: "Please enter your mobile number",
      phoneInvalid: "Not a valid Saudi mobile number (e.g. 0512345678)",
      emailInvalid: "Not a valid email address",
      selectRequired: "Please make a selection",
      districtRequired: "Please enter the district",
      areaRequired: "Please enter the area",
      areaInvalid: "Not a valid area",
      priceRequired: "Please enter the asking price",
      priceInvalid: "Not a valid price",
      fileTooLarge: "File is larger than 10MB",
      fileType: "Unsupported file type",
      tooManyFiles: "Maximum of 8 files",
      fileMissing: "One of your attachments expired. Please attach it again.",
    },
  },

  options: {
    propertyType: {
      LAND: "Land",
      VILLA: "Villa",
      APARTMENT: "Apartment",
      BUILDING: "Building",
      COMMERCIAL: "Commercial",
      REST_HOUSE: "Rest house",
      OTHER: "Other",
    },
    deedType: {
      RESIDENTIAL: "Residential",
      COMMERCIAL: "Commercial",
    },
    budget: {
      UNDER_500K: "Under SAR 500,000",
      "500K_1M": "SAR 500,000 – 1M",
      "1M_3M": "SAR 1M – 3M",
      "3M_5M": "SAR 3M – 5M",
      OVER_5M: "Over SAR 5M",
    },
    contactPref: {
      CALL: "Phone call",
      WHATSAPP: "WhatsApp",
      EMAIL: "Email",
    },
    submitterRole: {
      OWNER: "Owner",
      LEGAL_AGENT: "Legal agent",
      BROKER: "Broker",
    },
    propertyAge: {
      UNDER_CONSTRUCTION: "Under construction",
      NEW: "New",
      ONE_TO_FIVE: "1 – 5 years",
      OVER_FIVE: "Over 5 years",
    },
    city: {
      JEDDAH: "Jeddah",
      MAKKAH: "Makkah",
      TAIF: "Taif",
      RIYADH: "Riyadh",
      DAMMAM: "Dammam",
      MADINAH: "Madinah",
      OTHER: "Other city",
    },
    projectCategory: {
      LAND: "Land",
      VILLA: "Villas",
      BUILDING: "Buildings",
      COMMERCIAL: "Commercial",
      DEVELOPMENT: "Developments",
    },
    status: {
      NEW: "New",
      IN_REVIEW: "In review",
      CONTACTED: "Contacted",
      CLOSED: "Closed",
    },
  },

  footer: {
    about:
      "One of the leading companies in the real estate sector, based in Jeddah, with over 30 years of experience. Marketing, investment, and property valuation, plus detailed feasibility studies for investment projects.",
    linksTitle: "Quick links",
    contactTitle: "Contact",
    viewOnMap: "View location on the map",
    rights: "All rights reserved",
  },

  notFound: {
    title: "Page not found",
    body: "The link you opened is incorrect, or the page has moved.",
  },

  meta: {
    home: {
      title: "Abdullah Sulaiman Al-Balawi Real Estate Group | Jeddah",
      description:
        "One of the leading real estate companies in Jeddah, with over 30 years of experience — marketing, investment, valuation, and feasibility studies.",
    },
    about: {
      title: "About us",
      description: "Learn about Abdullah Sulaiman Al-Balawi Real Estate Group.",
    },
    services: {
      title: "Services",
      description:
        "Marketing, sales and leasing, development, investment, valuation, property management, auctions, and feasibility studies.",
    },
    properties: {
      title: "Our Properties",
      description: "Properties for sale in Jeddah and Makkah.",
    },
    projects: {
      title: "Projects",
      description: "Property projects we have marketed.",
    },
    buy: {
      title: "Request a Property",
      description: "Send your request and we'll shortlist the right property.",
    },
    sell: {
      title: "List Your Property",
      description: "Send us your property details and we'll market it.",
    },
    contact: {
      title: "Contact",
      description: "How to reach the group.",
    },
  },
};
