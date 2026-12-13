import { useEffect, useMemo, useState } from "react";
import { NavLink, useLocation } from "react-router-dom";
import {
  BarChart3,
  BookOpen,
  Boxes,
  Building2,
  Calculator,
  ChevronDown,
  ClipboardList,
  ClipboardCheck,
  CheckCircle2,
  Contact,
  Factory,
  Fuel,
  FileCheck2,
  FileImage,
  FileSpreadsheet,
  FileText,
  Gauge,
  Home,
  Layers,
  Landmark,
  LayoutGrid,
  Package,
  PanelRightClose,
  PanelRightOpen,
  Receipt,
  Settings,
  ShieldCheck,
  ShoppingCart,
  Truck,
  User,
  Users,
  Wallet,
  Wrench,
  type LucideIcon,
} from "lucide-react";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  SidebarRail,
  useSidebar,
} from "@/components/ui/sidebar";
import { usePermissions } from "@/contexts/PermissionsContext";
import { useLanguage } from "@/contexts/LanguageContext";
import plaqueAsset from "@/assets/manager-plaque-gold-trimmed.png.asset.json";
import { cn } from "@/lib/utils";
import wizerLogo from "@/assets/wizer-logo.png.asset.json";

export type NavigationChild = {
  title: string;
  path: string;
  icon?: LucideIcon;
};

export type NavigationGroup = {
  key: string;
  title: string;
  icon: LucideIcon;
  module: string | null;
  children: NavigationChild[];
  // مجموعة تُعرض كصف واحد في نفس المستوى (بدون قائمة فرعية)
  standalonePath?: string;
  // مجموعة تُعرض كصف واحد يفتح رابطًا خارجيًا في تبويب جديد
  standaloneHref?: string;
};

export const navigationGroups: NavigationGroup[] = [
  {
    key: "home",
    title: "الرئيسية",
    icon: Home,
    module: null,
    children: [{ title: "لوحة النظام", path: "/", icon: LayoutGrid }],
  },
  {
    key: "payroll-app",
    title: "برنامج الرواتب",
    icon: FileSpreadsheet,
    module: null,
    children: [],
    standalonePath: "/hr/payroll-app",
  },
  {
    key: "group-app",
    title: "برنامج المجمعة",
    icon: Layers,
    module: null,
    children: [],
    standalonePath: "/accounting/group-app",
  },
  {
    key: "samman",
    title: "برنامج الصمان",
    icon: Truck,
    module: "accounting",
    children: [
      { title: "شحنة جديدة", path: "/samman/new" },
      { title: "عرض الشحنات", path: "/samman/shipments" },
      { title: "اعتماد شحنة", path: "/samman/approval", icon: CheckCircle2 },
      { title: "الشحنات المعتمدة", path: "/samman/approved-shipments", icon: ClipboardCheck },
      { title: "حمولة نقل", path: "/samman/transport-register", icon: Truck },
      { title: "سجل الحمولات", path: "/samman/transport-register?tab=loads", icon: ClipboardList },
      { title: "السائقين", path: "/samman/data?tab=driver" },
      { title: "السريال نمبر", path: "/samman/data?tab=serial" },
      { title: "الإضافات", path: "/samman/data?tab=supplier", icon: Layers },
      { title: "إعدادات الديزل", path: "/samman/diesel-settings", icon: Fuel },
    ],
  },
  {
    key: "accounting",
    title: "المحاسبة",
    icon: Calculator,
    module: "accounting",
    children: [
      { title: "نظرة عامة", path: "/accounting", icon: LayoutGrid },
      { title: "شجرة الحسابات", path: "/accounting/chart-of-accounts", icon: BookOpen },
      { title: "دفتر الأستاذ", path: "/accounting/ledger", icon: BookOpen },

      { title: "القيود اليومية", path: "/accounting/journal-entries", icon: FileText },
      { title: "قيود ذكية", path: "/accounting/smart-journal", icon: Calculator },
      { title: "قيد بمستند", path: "/accounting/journal-document-entry", icon: FileCheck2 },
      { title: "أرشيف الفواتير والمستندات", path: "/documents-archive", icon: FileText },
      { title: "تقارير القيود", path: "/accounting/journal-entries-reports", icon: BarChart3 },
      { title: "طلبات التحويل", path: "/accounting/transfer-requests", icon: Landmark },
      { title: "أرشيف التحويلات", path: "/accounting/transfer-requests-archive", icon: ClipboardList },
      { title: "أرصدة الحسابات الهامة", path: "/accounting/important-balances", icon: Gauge },
      { title: "أرصدة المستوى الرابع", path: "/accounting/level4-balances", icon: BarChart3 },
      { title: "استيراد كشف بنكي", path: "/accounting/bank-statement", icon: FileSpreadsheet },
      { title: "قيود بنك الرياض الذكية", path: "/accounting/riyadh-bank-smart", icon: Landmark },
      { title: "سندات صرف بنك الرياض", path: "/accounting/riyadh-bank-payment", icon: Receipt },
      { title: "الإيداعات البنكية", path: "/accounting/bank-deposits", icon: Landmark },
      { title: "قيد سريع عهدة عمر", path: "/accounting/omar-custody-quick", icon: Wallet },
      { title: "تقرير زيارات الموقع", path: "/reports/site-visits", icon: Gauge },
    ],
  },
  {
    key: "trade-invoices",
    title: "فواتير الشراء والبيع",
    icon: ShoppingCart,
    module: "accounting",
    children: [
      { title: "طلبات الشراء", path: "/accounting/purchase-order", icon: ShoppingCart },
      { title: "فاتورة مبيعات", path: "/accounting/sales-invoice", icon: Receipt },
      { title: "فاتورة مشتريات", path: "/accounting/purchase-invoice", icon: Receipt },
      { title: "مرتجع مبيعات", path: "/accounting/sales-return", icon: FileText },
      { title: "مرتجع مشتريات", path: "/accounting/purchase-return", icon: FileText },
    ],
  },

  {
    key: "closing",
    title: "القوائم الختامية",
    icon: FileSpreadsheet,
    module: "accounting",
    children: [
      { title: "ميزان المراجعة", path: "/accounting/trial-balance", icon: BarChart3 },
      { title: "ميزان المراجعة الجديد", path: "/accounting/trial-balance-new", icon: BarChart3 },
      { title: "الميزانية العمومية", path: "/accounting/balance-sheet", icon: FileSpreadsheet },
      { title: "قائمة الدخل", path: "/accounting/income-statement", icon: BarChart3 },
    ],
  },
  {
    key: "vouchers",
    title: "السندات",
    icon: Receipt,
    module: "vouchers",
    children: [
      { title: "واجهة السندات", path: "/vouchers", icon: LayoutGrid },
      { title: "سندات الصرف", path: "/accounting/payment-vouchers", icon: Receipt },
      { title: "سندات القبض", path: "/accounting/collection-receipts", icon: Wallet },
      { title: "سند صرف بنكي", path: "/accounting/bank-payment-voucher", icon: Receipt },
      { title: "سند قبض بنكي", path: "/accounting/bank-collection-receipt", icon: Wallet },
      { title: "مطابقة البنوك", path: "/accounting/bank-reconciliation", icon: Landmark },
      { title: "مصروفات العهد", path: "/custody/expenses", icon: FileText },
      { title: "قيد سريع عهدة عمر", path: "/accounting/omar-custody-quick", icon: Wallet },
    ],
  },
  {
    key: "hr",
    title: "الموارد البشرية",
    icon: Users,
    module: "hr",
    children: [
      { title: "نظرة عامة", path: "/hr", icon: LayoutGrid },
      { title: "بيانات الموظفين", path: "/hr/employees", icon: Users },
      { title: "إضافة موظفين بالجملة", path: "/hr/bulk-employees", icon: Users },
      { title: "كشف الرواتب", path: "/hr/payroll", icon: FileSpreadsheet },
      { title: "سندات السلف", path: "/hr/advances", icon: Wallet },
      { title: "سندات الإضافي", path: "/hr/additions", icon: Receipt },
      { title: "سندات الخصم", path: "/hr/deductions", icon: Receipt },
      { title: "كشوف الرواتب الخارجية", path: "/hr/external-payroll-sheets", icon: FileSpreadsheet },
      { title: "الحضور والانصراف", path: "/hr/attendance", icon: Gauge },
      { title: "الإجازات", path: "/hr/leaves", icon: FileText },
    ],
  },
  {
    key: "fleet",
    title: "إدارة الأسطول",
    icon: Truck,
    module: "fleet",
    children: [
      { title: "لوحة الأسطول", path: "/fleet", icon: LayoutGrid },
      { title: "السيارات", path: "/fleet/vehicles", icon: Truck },
      { title: "إضافة سيارات بالجملة", path: "/bulk-vehicles", icon: Truck },
      { title: "تعديل السيارات", path: "/edit-vehicles", icon: Wrench },
      { title: "أمر صيانة جديد", path: "/new-maintenance-order", icon: Wrench },
      { title: "سجل أوامر الصيانة", path: "/maintenance-orders-report", icon: ClipboardList },
      { title: "تكاليف الصيانة", path: "/maintenance-costs", icon: BarChart3 },
      { title: "قطع الغيار", path: "/spare-parts", icon: Package },
      { title: "إضافة قطع غيار بالجملة", path: "/bulk-spare-parts", icon: Package },
      { title: "تنبيهات نقص المخزون", path: "/low-stock-alerts", icon: Gauge },
      { title: "المشتريات", path: "/purchases", icon: ShoppingCart },
      { title: "نقطة بيع المشتريات", path: "/purchases/pos", icon: ShoppingCart },
      { title: "سجل الأسعار", path: "/price-history", icon: BarChart3 },
      { title: "فواتير المشتريات", path: "/maintenance-purchase-invoices", icon: Receipt },
      { title: "تقرير الصيانة", path: "/reports", icon: FileText },
      { title: "تقرير التكاليف", path: "/vehicle-cost-report", icon: BarChart3 },
      { title: "تقرير الكيلومترات", path: "/vehicle-mileage", icon: Gauge },
      { title: "حركة المخزون", path: "/stock-movement", icon: Boxes },
    ],
  },
  {
    key: "loads",
    title: "إدارة الحمولات",
    icon: Package,
    module: "loads",
    children: [
      { title: "سجل الشحنات", path: "/loads/list", icon: ClipboardList },
      { title: "تقرير عدد الشحنات", path: "/loads/count-report", icon: ClipboardList },
      { title: "نظرة عامة", path: "/loads", icon: LayoutGrid },
      { title: "تسجيل الحمولات", path: "/loads/register", icon: Package },
      { title: "تسجيل الحمولات المميز", path: "/loads/premium-register", icon: Package },
      { title: "تقرير الحمولات المميز", path: "/loads/premium-report", icon: BarChart3 },
      { title: "إعدادات التكاليف", path: "/loads/cost-settings", icon: BarChart3 },
      { title: "التقرير العام للتكاليف", path: "/loads/general-cost-report", icon: BarChart3 },
      { title: "استهلاك الديزل", path: "/loads/diesel", icon: BarChart3 },
      { title: "السجل المتقدم", path: "/loads/advanced-list", icon: ClipboardList },
      { title: "السجل المبسط", path: "/loads/simple-list", icon: ClipboardList },
      { title: "السائقون", path: "/loads/drivers", icon: Users },
      { title: "الشركات", path: "/loads/companies", icon: Building2 },
      { title: "الموردون", path: "/loads/suppliers", icon: Building2 },
      { title: "أنواع الحمولات", path: "/loads/load-types", icon: Boxes },
      { title: "الفواتير", path: "/loads/invoices", icon: Receipt },
      { title: "سندات القبض", path: "/loads/receipts", icon: Wallet },
      { title: "سندات التوصيل", path: "/loads/delivery-receipts", icon: FileText },
      { title: "كشف حساب عميل", path: "/loads/customer-statement", icon: FileSpreadsheet },
      { title: "التقارير", path: "/loads/reports", icon: BarChart3 },
      { title: "التقارير اليومية", path: "/loads/daily-reports", icon: FileText },
      { title: "ملخص شحنات السائقين", path: "/loads/driver-loads-summary", icon: Truck },
      { title: "تقرير مستحقات السائقين", path: "/loads/drivers-payment-report", icon: Wallet },
      { title: "تقرير العمولات", path: "/loads/commissions-report", icon: FileText },
    ],
  },
  {
    key: "custody",
    title: "إدارة العهد",
    icon: Wallet,
    module: "custody",
    children: [
      { title: "نظرة عامة", path: "/custody", icon: LayoutGrid },
      { title: "المندوبون", path: "/custody/representatives", icon: Users },
      { title: "سند تحويل عهدة", path: "/custody/transfers", icon: FileText },
      { title: "مصروفات العهد", path: "/custody/expenses", icon: Receipt },
      { title: "العهد المستلمة", path: "/custody/records", icon: ClipboardList },
      { title: "تصفية العهد", path: "/custody/filter", icon: FileSpreadsheet },
      { title: "كشف مجمع", path: "/custody/combined-statement", icon: FileSpreadsheet },
      { title: "قيود اليومية", path: "/custody/journal", icon: BookOpen },
      { title: "قيود ذكية", path: "/custody/smart-journal", icon: Calculator },
    ],
  },
  {
    key: "zatca",
    title: "الفوترة الإلكترونية",
    icon: ShieldCheck,
    module: "accounting",
    children: [
      { title: "نظرة عامة", path: "/zatca", icon: LayoutGrid },
      { title: "الفواتير المعتمدة", path: "/zatca/invoices", icon: FileCheck2 },
      { title: "الإرسال للهيئة", path: "/zatca/submission", icon: ShieldCheck },
      { title: "محرك الامتثال", path: "/zatca/compliance", icon: ClipboardList },
      { title: "ملفات XML", path: "/zatca/xml", icon: FileText },
      { title: "الشهادات الرقمية", path: "/zatca/certificates", icon: FileText },
      { title: "سجل التدقيق", path: "/zatca/audit-log", icon: ClipboardList },
      { title: "المساعد الذكي", path: "/zatca/ai-assistant", icon: Calculator },
      { title: "إعدادات الفوترة", path: "/zatca/settings", icon: Settings },
      { title: "التقارير الضريبية", path: "/zatca/reports", icon: BarChart3 },
    ],
  },
  {
    key: "admin",
    title: "الإدارية",
    icon: LayoutGrid,
    module: null,
    children: [
      { title: "الروابط وبطاقات التشغيل", path: "/admin-panel", icon: LayoutGrid },
      { title: "داتا", path: "/data", icon: Layers },
      { title: "داتا مستندات", path: "/data-documents", icon: FileImage },
    ],
  },
  {
    key: "projects",
    title: "المشاريع",
    icon: Building2,
    module: "accounting",
    children: [
      { title: "مراكز التكلفة", path: "/accounting/cost-centers", icon: Boxes },
      { title: "الفروع", path: "/accounting/branches", icon: Building2 },
      { title: "المشاريع", path: "/accounting/projects", icon: ClipboardList },
      { title: "تقرير حساب", path: "/account-report", icon: FileSpreadsheet },
      { title: "المعلمات", path: "/hr/auto-journal", icon: FileSpreadsheet },
      { title: "التقارير", path: "/reports", icon: BarChart3 },
    ],
  },
  {
    key: "crusher",
    title: "برنامج الكسارة",
    icon: Factory,
    module: "accounting",
    children: [],
    standalonePath: "/accounting/crusher",
  },
  {
    key: "crusher-pro",
    title: "برنامج كسارة مطور",
    icon: Factory,
    module: "accounting",
    children: [],
    standalonePath: "/accounting/crusher-pro",
  },
  {
    key: "crusher-shipments",
    title: "عرض الشحنات",
    icon: ClipboardList,
    module: "accounting",
    children: [],
    standalonePath: "/accounting/crusher-shipments",
  },
  {
    key: "crusher-data",
    title: "بيانات الكسارة",
    icon: Users,
    module: "accounting",
    children: [
      { title: "السائقين", path: "/accounting/crusher-data?tab=driver" },
      { title: "السريال نمبر", path: "/accounting/crusher-data?tab=serial" },
      { title: "الشركات", path: "/accounting/crusher-data?tab=company" },
      { title: "الموردين", path: "/accounting/crusher-data?tab=supplier" },
    ],
  },
  {
    key: "hr-portal",
    title: "الموارد البشرية",
    icon: User,
    module: null,
    children: [],
    standalonePath: "/hr/portal",
  },
  {
    key: "special-invoices",
    title: "الفواتير الخاصة",
    icon: Receipt,
    module: null,
    children: [],
    standalonePath: "/accounting/special-invoices",
  },
  {
    key: "settings",
    title: "الإعدادات",
    icon: Settings,
    module: null,
    children: [
      { title: "مركز الإعدادات", path: "/settings-hub", icon: Settings },
      { title: "إدارة المستخدمين", path: "/users", icon: Users },
      { title: "إدارة المنشآت", path: "/organizations", icon: Building2 },
    ],
  },
];


const isPathActive = (pathname: string, path: string) => {
  if (path === "/") return pathname === "/";
  if (["/accounting", "/vouchers", "/hr", "/fleet", "/loads", "/custody", "/zatca"].includes(path)) {
    return pathname === path;
  }
  return pathname === path || pathname.startsWith(`${path}/`);
};

// ألوان مميزة لكل مجموعة في القائمة الجانبية
type GroupColor = {
  iconBox: string; // خلفية مربع الأيقونة ولونها
  hover: string; // خلفية ونص عند المرور
  active: string; // خلفية ونص وشريط الحالة النشطة
};

const groupColors: Record<string, GroupColor> = {
  home: {
    iconBox: "bg-blue-100 text-blue-600",
    hover: "hover:bg-blue-50",
    active: "bg-blue-50/80 text-blue-900 border-blue-600",
  },
  accounting: {
    iconBox: "bg-emerald-100 text-emerald-600",
    hover: "hover:bg-emerald-50",
    active: "bg-emerald-50/80 text-emerald-900 border-emerald-600",
  },
  "trade-invoices": {
    iconBox: "bg-amber-100 text-amber-600",
    hover: "hover:bg-amber-50",
    active: "bg-amber-50/80 text-amber-900 border-amber-600",
  },
  closing: {
    iconBox: "bg-purple-100 text-purple-600",
    hover: "hover:bg-purple-50",
    active: "bg-purple-50/80 text-purple-900 border-purple-600",
  },
  vouchers: {
    iconBox: "bg-teal-100 text-teal-600",
    hover: "hover:bg-teal-50",
    active: "bg-teal-50/80 text-teal-900 border-teal-600",
  },
  hr: {
    iconBox: "bg-rose-100 text-rose-600",
    hover: "hover:bg-rose-50",
    active: "bg-rose-50/80 text-rose-900 border-rose-600",
  },
  fleet: {
    iconBox: "bg-cyan-100 text-cyan-600",
    hover: "hover:bg-cyan-50",
    active: "bg-cyan-50/80 text-cyan-900 border-cyan-600",
  },
  loads: {
    iconBox: "bg-orange-100 text-orange-600",
    hover: "hover:bg-orange-50",
    active: "bg-orange-50/80 text-orange-900 border-orange-600",
  },
  custody: {
    iconBox: "bg-sky-100 text-sky-600",
    hover: "hover:bg-sky-50",
    active: "bg-sky-50/80 text-sky-900 border-sky-600",
  },
  zatca: {
    iconBox: "bg-teal-100 text-teal-600",
    hover: "hover:bg-teal-50",
    active: "bg-teal-50/80 text-teal-900 border-teal-600",
  },
  admin: {
    iconBox: "bg-indigo-100 text-indigo-600",
    hover: "hover:bg-indigo-50",
    active: "bg-indigo-50/80 text-indigo-900 border-indigo-600",
  },
  projects: {
    iconBox: "bg-indigo-100 text-indigo-600",
    hover: "hover:bg-indigo-50",
    active: "bg-indigo-50/80 text-indigo-900 border-indigo-600",
  },
  "crusher-shipments": { iconBox: "bg-gradient-to-br from-sky-400 to-cyan-600 text-white", hover: "hover:bg-sky-50", active: "bg-sky-50/80 text-sky-900 border-sky-600" },
  samman: { iconBox: "bg-gradient-to-br from-yellow-500 to-amber-700 text-white", hover: "hover:bg-yellow-50", active: "bg-yellow-50/80 text-yellow-900 border-yellow-600" },
  "crusher-data": { iconBox: "bg-gradient-to-br from-cyan-500 to-teal-600 text-white", hover: "hover:bg-cyan-50", active: "bg-cyan-50/80 text-cyan-900 border-cyan-600" },
  "crusher-pro": {
    iconBox: "bg-gradient-to-br from-sky-500 to-blue-700 text-white",
    hover: "hover:bg-sky-50",
    active: "bg-sky-50/80 text-sky-900 border-sky-600",
  },
  crusher: {
    iconBox: "bg-gradient-to-br from-amber-500 to-orange-700 text-white",
    hover: "hover:bg-amber-50",
    active: "bg-amber-50/80 text-amber-900 border-amber-600",
  },
"hr-portal": {
    iconBox: "bg-gradient-to-br from-rose-600 to-rose-700 text-white",
    hover: "hover:bg-rose-50",
    active: "bg-rose-50/80 text-rose-900 border-rose-600",
  },
"group-app": {
    iconBox: "bg-gradient-to-br from-indigo-600 to-violet-700 text-white",
    hover: "hover:bg-indigo-50",
    active: "bg-indigo-50/80 text-indigo-900 border-indigo-600",
  },
  "special-invoices": {
    iconBox: "bg-gradient-to-br from-emerald-600 to-teal-700 text-white",
    hover: "hover:bg-emerald-50",
    active: "bg-emerald-50/80 text-emerald-900 border-emerald-600",
  },
  "data-cards": {
    iconBox: "bg-gradient-to-br from-slate-600 to-slate-800 text-white",
    hover: "hover:bg-slate-50",
    active: "bg-slate-50/80 text-slate-900 border-slate-600",
  },
  reports: {
    iconBox: "bg-gradient-to-br from-sky-600 to-cyan-700 text-white",
    hover: "hover:bg-sky-50",
    active: "bg-sky-50/80 text-sky-900 border-sky-600",
  },
  "data-documents": {
    iconBox: "bg-primary text-primary-foreground",
    hover: "hover:bg-accent",
    active: "bg-accent text-accent-foreground border-primary",
  },
  settings: {
    iconBox: "bg-slate-200 text-slate-600",
    hover: "hover:bg-slate-100",
    active: "bg-slate-100 text-slate-900 border-slate-500",
  },
};

const defaultGroupColor: GroupColor = {
  iconBox: "bg-muted text-muted-foreground",
  hover: "hover:bg-muted/60",
  active: "bg-muted text-foreground border-primary",
};

interface SystemNavigationSidebarProps {
  onExportFleet: () => void;
}

export function SystemNavigationSidebar({ onExportFleet }: SystemNavigationSidebarProps) {
  const location = useLocation();
  const { hasPermission, isSammanOnly } = usePermissions();
  const { t } = useLanguage();
  const { state, setOpen, setOpenMobile, isMobile, toggleSidebar } = useSidebar();
  // على الجوال تُعرض القائمة كورقة بعرض كامل دائمًا، ولا تنطبق عليها حالة الطي الخاصة بسطح المكتب
  const collapsed = !isMobile && state === "collapsed";

  // المجموعات المعروضة في القائمة الجانبية: الأسطول والمحاسبة والحمولات تُعرض كتبويبات في الشاشة الرئيسية
  const hiddenGroupKeys = ["fleet", "accounting", "loads", "hr", "group-app"];
  const visibleGroups = useMemo(
    () => navigationGroups.filter((group) => {
      // حساب مخصص لبرنامج الصمان: لا تظهر له أي مجموعة أخرى
      if (isSammanOnly) return group.key === "samman";
      if (hiddenGroupKeys.includes(group.key)) return false;
      // برنامج الصمان والكسارة انتقلت إلى تبويب «برنامج الصمان» في الرئيسية
      if (["samman", "crusher", "crusher-pro"].includes(group.key)) return false;
      return !group.module || hasPermission(group.module, "view");
    }),
    [hasPermission, isSammanOnly],
  );

  const activeGroupKeys = useMemo(
    () => visibleGroups.filter((group) => group.children.some((child) => isPathActive(location.pathname, child.path))).map((group) => group.key),
    [location.pathname, visibleGroups],
  );
  const [openGroups, setOpenGroups] = useState<string[]>(activeGroupKeys);

  useEffect(() => {
    if (activeGroupKeys.length === 0) return;
    setOpenGroups((current) => Array.from(new Set([...current, ...activeGroupKeys])));
  }, [location.pathname]);

  const toggleGroup = (key: string) => {
    if (collapsed && !isMobile) setOpen(true);
    setOpenGroups((current) => current.includes(key) ? current.filter((item) => item !== key) : [...current, key]);
  };

  const closeMobile = () => {
    if (isMobile) setOpenMobile(false);
  };

  return (
    <Sidebar side="right" collapsible="icon" className="print:hidden">
      <SidebarHeader className={cn("gap-1 p-3 pb-0", collapsed && "items-center")}>
        <NavLink to="/" onClick={closeMobile} className="flex h-12 items-center gap-3 overflow-hidden rounded-md px-1">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-primary">
            <img src={wizerLogo.url} alt="ويزر" className="h-7 w-7 object-contain" />
          </span>
          {!collapsed && (
            <span className="min-w-0">
              <span className="block truncate text-base font-bold">{t("نظام الإدارة المتكامل")}</span>
              <span className="block truncate text-sm text-muted-foreground">{t("القائمة السريعة")}</span>
            </span>
          )}
        </NavLink>
        <button
          type="button"
          onClick={toggleSidebar}
          title={collapsed ? "إظهار القائمة الجانبية (Ctrl+B)" : "طي القائمة الجانبية (Ctrl+B)"}
          aria-label={collapsed ? "إظهار القائمة الجانبية" : "طي القائمة الجانبية"}
          className={cn(
            "flex shrink-0 items-center gap-2 rounded-xl border border-sidebar-border bg-muted/40 text-muted-foreground transition-colors hover:bg-accent hover:text-foreground",
            collapsed ? "h-9 w-9 justify-center" : "h-9 w-full justify-start px-3 text-[13px] font-bold",
          )}
        >
          {collapsed ? <PanelRightOpen className="h-4 w-4" /> : <PanelRightClose className="h-4 w-4" />}
          {!collapsed && <span>{t("طي القائمة")}</span>}
        </button>
        {/* لوحة «صُنِعَ بِإِتْقَان»: داخل الشريط فوق أيقونة الرئيسية، بمحاذاة عمود الأيقونات */}
        <div dir="ltr" className={cn("pointer-events-none -mt-1 flex w-full items-end justify-end", collapsed && "hidden")}>
          <img
            src={plaqueAsset.url}
            alt="صُنِعَ بِإِتْقَان — عُمَر خَضِر ٢٠٢٦"
            className="h-[130px] w-full max-w-none shrink-0 select-none object-contain"
          />
        </div>
      </SidebarHeader>

      <SidebarContent className="py-0">
        <SidebarGroup className="px-2 pb-2 pt-0">
          <SidebarGroupContent>
            <SidebarMenu className="gap-1.5">
              {visibleGroups.map((group) => {
                const GroupIcon = group.icon;
                const groupActive = activeGroupKeys.includes(group.key);
                const groupOpen = openGroups.includes(group.key);
                const colors = groupColors[group.key] ?? defaultGroupColor;

                // مجموعات تُعرض كصف واحد في نفس المستوى (بدون قائمة فرعية)
                if (group.standalonePath || group.standaloneHref) {
                  const standaloneActive = group.standalonePath
                    ? isPathActive(location.pathname, group.standalonePath)
                    : false;
                  const standaloneInner = (
                    <>
                      <span
                        className={cn(
                          "flex h-11 w-11 shrink-0 items-center justify-center rounded-xl shadow-sm transition-transform duration-300 group-hover/nav:scale-110 group-hover/nav:rotate-3",
                          colors.iconBox,
                        )}
                      >
                        <GroupIcon className="h-6 w-6" />
                      </span>
                      {!collapsed && (
                        <span className="flex-1 text-right text-[15px] font-bold tracking-wide">{t(group.title)}</span>
                      )}
                    </>
                  );
                  return (
                    <SidebarMenuItem key={group.key}>
                      <SidebarMenuButton
                        asChild
                        size="lg"
                        isActive={false}
                        tooltip={{ children: t(group.title), side: "left" }}
                        className={cn(
                          "group/nav h-14 cursor-pointer justify-start gap-3 rounded-2xl border-r-4 border-transparent bg-transparent transition-all duration-300 active:scale-95",
                          colors.hover,
                          standaloneActive && colors.active,
                        )}
                      >
                        {group.standaloneHref ? (
                          <a href={group.standaloneHref} target="_blank" rel="noopener noreferrer" onClick={closeMobile}>
                            {standaloneInner}
                          </a>
                        ) : (
                          <NavLink to={group.standalonePath ?? "#"} onClick={closeMobile}>
                            {standaloneInner}
                          </NavLink>
                        )}
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  );
                }

                return (
                  <Collapsible key={group.key} open={groupOpen && !collapsed} onOpenChange={() => toggleGroup(group.key)} asChild>
                    <SidebarMenuItem>
                      <CollapsibleTrigger asChild>
                        <SidebarMenuButton
                          size="lg"
                          isActive={false}
                          tooltip={{ children: t(group.title), side: "left" }}
                          className={cn(
                            "group/nav h-14 cursor-pointer justify-start gap-3 rounded-2xl border-r-4 border-transparent bg-transparent transition-all duration-300 active:scale-95",
                            colors.hover,
                            groupActive && colors.active,
                          )}
                        >
                          <span
                            className={cn(
                              "flex h-11 w-11 shrink-0 items-center justify-center rounded-xl shadow-sm transition-transform duration-300 group-hover/nav:scale-110 group-hover/nav:rotate-3",
                              colors.iconBox,
                            )}
                          >
                            <GroupIcon className="h-6 w-6" />
                          </span>
                          {!collapsed && <span className="flex-1 text-right text-[15px] font-bold tracking-wide">{t(group.title)}</span>}
                          {!collapsed && (
                            <ChevronDown className={cn("h-4 w-4 transition-transform", groupOpen && "rotate-180")} />
                          )}
                        </SidebarMenuButton>
                      </CollapsibleTrigger>

                      <CollapsibleContent>
                        <SidebarMenuSub className="mr-4 ml-0 border-r border-l-0 pr-3 pl-0">
                          {group.children.map((child) => {
                            const ChildIcon = child.icon;
                            const active = child.path.startsWith("/samman/transport-register")
                              ? location.pathname === "/samman/transport-register" && (new URLSearchParams(location.search).get("tab") || "register") === (new URLSearchParams(child.path.split("?")[1]).get("tab") || "register")
                              : isPathActive(location.pathname, child.path);
                            return (
                              <SidebarMenuSubItem key={`${group.key}-${child.path}-${child.title}`}>
                                <SidebarMenuSubButton asChild isActive={active} className={cn("h-10 transition-colors", colors.hover)}>
                                  <NavLink to={child.path} onClick={closeMobile}>
                                    {ChildIcon && <ChildIcon className="h-5 w-5" />}
                                    <span className="text-sm font-semibold">{t(child.title)}</span>
                                  </NavLink>
                                </SidebarMenuSubButton>
                              </SidebarMenuSubItem>
                            );
                          })}
                          {group.key === "fleet" && (
                            <SidebarMenuSubItem>
                              <SidebarMenuSubButton
                                asChild
                                className="h-9 cursor-pointer text-primary"
                              >
                                <button type="button" onClick={onExportFleet}>
                                  <FileSpreadsheet className="h-4 w-4" />
                                  <span>{t("تصدير المركبات Excel")}</span>
                                </button>
                              </SidebarMenuSubButton>
                            </SidebarMenuSubItem>
                          )}
                        </SidebarMenuSub>
                      </CollapsibleContent>
                    </SidebarMenuItem>
                  </Collapsible>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="border-t border-sidebar-border p-3">
        <div className={cn("text-xs text-muted-foreground", collapsed ? "text-center" : "px-2")}>
          {collapsed ? "ويزر" : "ويزر • نظام الإدارة المتكامل"}
        </div>
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  );
}