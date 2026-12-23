import type { ProjectCategory } from "@/lib/options";
import type { LocalizedText } from "./types";

export type Project = {
  id: string;
  category: ProjectCategory;
  title: LocalizedText;
  district: LocalizedText;
  year: number;
  /** Fabricated partner name — see the warning below. */
  partner: LocalizedText;
  /** Qualitative only. The company asked for no unit counts or figures. */
  blurb: LocalizedText;
  /**
   * Leave undefined to render the designed placeholder panel.
   * When real photography arrives, drop the file into
   * public/images/projects/ and set e.g. image: "/images/projects/project-01.jpg".
   */
  image?: string;
};

/**
 * ⚠️ ENTIRELY FABRICATED DEMO DATA.
 * Project names, districts, years, and partner companies are invented for the
 * showcase. None of these partner names refer to a real Jeddah developer.
 * Replace this array with the company's real projects before any public use.
 */
export const projects: Project[] = [
  {
    id: "project-01",
    category: "DEVELOPMENT",
    title: { ar: "مشروع واجهة الشاطئ السكني", en: "Al-Shati Waterfront Residences" },
    district: { ar: "حي الشاطئ", en: "Al-Shati District" },
    year: 2024,
    partner: { ar: "شركة الأفق للتطوير العقاري", en: "Al-Ufuq Development Co." },
    blurb: {
      ar: "تولّينا تسويق المشروع من مرحلة الإطلاق حتى اكتمال بيع الوحدات.",
      en: "We handled marketing for the project from launch through to full sell-out.",
    },
  },
  {
    id: "project-02",
    category: "VILLA",
    title: { ar: "فلل أبحر الشمالية", en: "North Obhur Villas" },
    district: { ar: "أبحر الشمالية", en: "North Obhur" },
    year: 2024,
    partner: { ar: "شركة مرسى الشمال العقارية", en: "Marsa Al-Shamal Real Estate" },
    blurb: {
      ar: "أنجزنا تسويق مجموعة الفلل وعرضها على المشترين المهتمين بالمنطقة.",
      en: "We delivered the marketing for this villa collection and presented it to buyers focused on the area.",
    },
  },
  {
    id: "project-03",
    category: "LAND",
    title: { ar: "أراضي مخطط الريان", en: "Al-Rayyan Plots" },
    district: { ar: "شمال جدة", en: "North Jeddah" },
    year: 2023,
    partner: { ar: "مجموعة البيان العمرانية", en: "Al-Bayan Urban Group" },
    blurb: {
      ar: "سوّقنا أراضي المخطط ووفّرنا للمشترين قراءة واضحة للموقع.",
      en: "We marketed the plots and gave buyers a clear read on the location.",
    },
  },
  {
    id: "project-04",
    category: "BUILDING",
    title: { ar: "عمارة الروضة الاستثمارية", en: "Al-Rawdah Investment Building" },
    district: { ar: "حي الروضة", en: "Al-Rawdah District" },
    year: 2023,
    partner: { ar: "شركة رواسي جدة", en: "Rawasi Jeddah Co." },
    blurb: {
      ar: "أشرفنا على تسويق العمارة وعرضها على المستثمرين المهتمين بالدخل التأجيري.",
      en: "We ran the marketing for the building and presented it to investors focused on rental income.",
    },
  },
  {
    id: "project-05",
    category: "COMMERCIAL",
    title: { ar: "معارض طريق الملك", en: "King Road Showrooms" },
    district: { ar: "حي الحمراء", en: "Al-Hamra District" },
    year: 2022,
    partner: { ar: "شركة صهيل للاستثمار العقاري", en: "Sahil Real Estate Investment" },
    blurb: {
      ar: "تولّينا تسويق المعارض التجارية وربطها بالأنشطة المناسبة لموقعها.",
      en: "We marketed the retail units and matched them to businesses suited to the location.",
    },
  },
  {
    id: "project-06",
    category: "VILLA",
    title: { ar: "دوبلكسات حي الصفا", en: "Al-Safa Duplexes" },
    district: { ar: "حي الصفا", en: "Al-Safa District" },
    year: 2022,
    partner: { ar: "شركة نماء الساحل", en: "Namaa Al-Sahel Co." },
    blurb: {
      ar: "سوّقنا الدوبلكسات وأدرنا عرضها حتى إتمام الصفقات.",
      en: "We marketed the duplexes and managed their presentation through to closing.",
    },
  },
  {
    id: "project-07",
    category: "DEVELOPMENT",
    title: { ar: "مجمع ذهبان السكني", en: "Dhahban Residential Compound" },
    district: { ar: "ذهبان", en: "Dhahban" },
    year: 2021,
    partner: { ar: "مجموعة تلال الغربية", en: "Telal Al-Gharbiya Group" },
    blurb: {
      ar: "أنجزنا الحملة التسويقية للمجمع بالتعاون مع فريق المطوّر.",
      en: "We delivered the marketing campaign for the compound alongside the developer's team.",
    },
  },
  {
    id: "project-08",
    category: "LAND",
    title: { ar: "أراضي البساتين التجارية", en: "Al-Basateen Commercial Land" },
    district: { ar: "حي البساتين", en: "Al-Basateen District" },
    year: 2021,
    partner: { ar: "شركة إرث للتطوير", en: "Erth Development Co." },
    blurb: {
      ar: "سوّقنا الأراضي التجارية وعرضناها على مستثمرين يبحثون عن مواقع حيوية.",
      en: "We marketed the commercial land to investors looking for prime locations.",
    },
  },
  {
    id: "project-09",
    category: "BUILDING",
    title: { ar: "عمائر حي السلامة", en: "Al-Salamah Buildings" },
    district: { ar: "حي السلامة", en: "Al-Salamah District" },
    year: 2020,
    partner: { ar: "شركة معالم الغرب العقارية", en: "Maalem Al-Gharb Real Estate" },
    blurb: {
      ar: "تولّينا تسويق العمائر السكنية وإدارة العروض حتى إغلاق الملف.",
      en: "We marketed the residential buildings and managed offers through to close.",
    },
  },
];

export const featuredProjects = projects.slice(0, 6);
