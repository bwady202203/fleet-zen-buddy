import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Calculator, ClipboardCheck, CheckCircle2, Contact, Fuel, Users, Package, Truck, LogOut, Sparkles, Wallet, FileText, DollarSign, TrendingUp, BarChart3, PieChart, Activity, Shield, ShieldCheck, Receipt, Crown, Lock, Hash, Building2, Layers } from "lucide-react";
import { Link, useSearchParams } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { usePermissions } from "@/contexts/PermissionsContext";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { TabBurst } from "@/components/ui/tab-burst";
import { StatsCard } from "@/components/StatsCard";
import DashboardOverview from "@/components/dashboard/DashboardOverview";
import FavoriteShortcuts from "@/components/dashboard/FavoriteShortcuts";
import GroupShortcuts from "@/components/dashboard/GroupShortcuts";
import CustodyRequestDialog from "@/components/CustodyRequestDialog";
import SammanDashboard from "@/components/dashboard/SammanDashboard";
import { lazy, Suspense, useEffect, useState } from "react";

const GroupApp = lazy(() => import("@/pages/accounting/GroupApp"));
const Notebook = lazy(() => import("@/components/dashboard/Notebook"));
const CrusherData = lazy(() => import("@/pages/accounting/CrusherData"));

const Dashboard = () => {
  const { signOut, user, userRole } = useAuth();
  const { hasPermission, isSammanOnly } = usePermissions();
  const [searchParams, setSearchParams] = useSearchParams();
  const activeTab = searchParams.get("tab") || "overview";
  useEffect(() => {
    if (activeTab === "accounting") window.scrollTo(0, 0);
  }, [activeTab]);
  const [custodyRequestOpen, setCustodyRequestOpen] = useState(false);
  const handleTabChange = (value: string) => {
    if (value === "overview") {
      searchParams.delete("tab");
      setSearchParams(searchParams, { replace: true });
    } else {
      setSearchParams({ tab: value }, { replace: true });
    }
  };
  
  const allModules = [
    {
      title: "المحاسبة المالية",
      description: "إدارة الحسابات والتقارير المالية",
      icon: Calculator,
      color: "from-blue-500 to-blue-600",
      link: "/accounting",
      features: ["القيود اليومية", "دفتر الأستاذ", "الميزانية العمومية", "قائمة الدخل"],
      module: "accounting"
    },
    {
      title: "السندات",
      description: "سندات الصرف البنكية ومصروفات العهد",
      icon: Receipt,
      color: "from-rose-500 to-pink-600",
      link: "/vouchers",
      features: ["سند صرف بنك الرياض", "سند صرف بنك الراجحي", "مصروفات العهد"],
      module: "vouchers"
    },
    {
      title: "الموارد البشرية",
      description: "إدارة الموظفين والرواتب",
      icon: Users,
      color: "from-green-500 to-green-600",
      link: "/hr",
      features: ["بيانات الموظفين", "الرواتب", "الحضور والانصراف", "الإجازات"],
      module: "hr"
    },
    {
      title: "إدارة الأسطول",
      description: "إدارة المركبات والصيانة",
      icon: Truck,
      color: "from-purple-500 to-purple-600",
      link: "/fleet",
      features: ["بيانات المركبات", "الصيانة", "الكيلومترات", "قطع الغيار"],
      module: "fleet"
    },
    {
      title: "إدارة الحمولات",
      description: "تتبع الشحنات والحمولات",
      icon: Package,
      color: "from-orange-500 to-orange-600",
      link: "/loads",
      features: ["تسجيل الحمولات", "تتبع الشحنات", "التقارير", "الفواتير"],
      module: "loads"
    },
    {
      title: "إدارة العهد",
      description: "إدارة عهد المندوبين والسندات",
      icon: Wallet,
      color: "from-teal-500 to-teal-600",
      link: "/custody",
      features: ["المندوبين", "سندات التحويل", "العهد المستلمة", "القيود اليومية"],
      module: "custody"
    },
    {
      title: "فواتير الزكاة المعتمدة",
      description: "الفوترة الإلكترونية والربط مع هيئة الزكاة (ZATCA)",
      icon: ShieldCheck,
      color: "from-indigo-500 to-indigo-600",
      link: "/zatca",
      features: ["فواتير معتمدة بـ QR", "الربط مع الهيئة", "الشهادات الرقمية", "تقارير VAT"],
      module: "accounting"
    }
  ];

  // تصفية الأقسام حسب الصلاحيات
  const modules = allModules.filter(module => hasPermission(module.module, 'view'));

  // حساب مخصص لبرنامج الصمان: تُعرض لوحة الصمان فقط
  if (isSammanOnly) return <SammanDashboard />;

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-primary/5" dir="rtl">
      <main className="container mx-auto px-4 py-12">
        <div className="relative mb-8 text-center">
          <h1 className="text-4xl font-bold mb-2 bg-gradient-to-r from-primary via-primary/80 to-primary/60 bg-clip-text text-transparent">
            نظام الإدارة المتكامل
          </h1>
          <p className="text-muted-foreground">استخدم القائمة الجانبية على اليمين للوصول إلى جميع الشاشات</p>
        </div>

        
        <Tabs value={activeTab} onValueChange={handleTabChange} className="w-full home-tabs" dir="rtl">
          <div className="mx-auto mb-3 flex w-full max-w-5xl items-center gap-3">
            <Button
              onClick={() => setCustodyRequestOpen(true)}
              className="shrink-0 gap-2 bg-teal-600 hover:bg-teal-700 text-white shadow-md"
            >
              <Wallet className="h-4 w-4" />
              طلب عهدة
            </Button>
            <TabsList className="flex h-auto w-full flex-wrap justify-center gap-1.5 overflow-visible">
            <TabsTrigger value="notebook" className="home-tab-notebook flex-1 gap-2"><span className="tab-ring" aria-hidden="true" /><TabBurst /><FileText className="h-4 w-4" />المفكرة</TabsTrigger>
            <TabsTrigger value="overview" className="flex-1 data-[state=inactive]:bg-blue-100 data-[state=inactive]:text-blue-900 data-[state=inactive]:hover:bg-blue-200 dark:data-[state=inactive]:bg-blue-950/60 dark:data-[state=inactive]:text-blue-200 data-[state=active]:bg-blue-600 data-[state=active]:text-white data-[state=active]:shadow-blue-300/60"><span className="tab-ring" aria-hidden="true" />
                <TabBurst />نظرة سريعة</TabsTrigger>
            <TabsTrigger value="accounting" className="flex-1 data-[state=inactive]:bg-emerald-100 data-[state=inactive]:text-emerald-900 data-[state=inactive]:hover:bg-emerald-200 dark:data-[state=inactive]:bg-emerald-950/60 dark:data-[state=inactive]:text-emerald-200 data-[state=active]:bg-emerald-600 data-[state=active]:text-white data-[state=active]:shadow-emerald-300/60"><span className="tab-ring" aria-hidden="true" />
                <TabBurst />المحاسبة</TabsTrigger>
            <TabsTrigger value="loads" className="flex-1 data-[state=inactive]:bg-orange-100 data-[state=inactive]:text-orange-900 data-[state=inactive]:hover:bg-orange-200 dark:data-[state=inactive]:bg-orange-950/60 dark:data-[state=inactive]:text-orange-200 data-[state=active]:bg-orange-600 data-[state=active]:text-white data-[state=active]:shadow-orange-300/60"><span className="tab-ring" aria-hidden="true" />
                <TabBurst />إدارة الحمولات</TabsTrigger>
            <TabsTrigger value="fleet" className="flex-1 data-[state=inactive]:bg-cyan-100 data-[state=inactive]:text-cyan-900 data-[state=inactive]:hover:bg-cyan-200 dark:data-[state=inactive]:bg-cyan-950/60 dark:data-[state=inactive]:text-cyan-200 data-[state=active]:bg-cyan-600 data-[state=active]:text-white data-[state=active]:shadow-cyan-300/60"><span className="tab-ring" aria-hidden="true" />
                <TabBurst />الأسطول</TabsTrigger>
            <TabsTrigger value="hr" className="flex-1 data-[state=inactive]:bg-rose-100 data-[state=inactive]:text-rose-900 data-[state=inactive]:hover:bg-rose-200 dark:data-[state=inactive]:bg-rose-950/60 dark:data-[state=inactive]:text-rose-200 data-[state=active]:bg-rose-600 data-[state=active]:text-white data-[state=active]:shadow-rose-300/60"><span className="tab-ring" aria-hidden="true" />
                <TabBurst />الموارد البشرية</TabsTrigger>
            <TabsTrigger value="favorites" className="flex-1 data-[state=inactive]:bg-amber-100 data-[state=inactive]:text-amber-900 data-[state=inactive]:hover:bg-amber-200 dark:data-[state=inactive]:bg-amber-950/60 dark:data-[state=inactive]:text-amber-200 data-[state=active]:bg-amber-500 data-[state=active]:text-white data-[state=active]:shadow-amber-300/60"><span className="tab-ring" aria-hidden="true" />
                <TabBurst />المفضلة</TabsTrigger>
            <TabsTrigger value="samman" className="flex-1 data-[state=inactive]:bg-violet-100 data-[state=inactive]:text-violet-900 data-[state=inactive]:hover:bg-violet-200 dark:data-[state=inactive]:bg-violet-950/60 dark:data-[state=inactive]:text-violet-200 data-[state=active]:bg-violet-600 data-[state=active]:text-white data-[state=active]:shadow-violet-300/60"><span className="tab-ring" aria-hidden="true" />
                <TabBurst />برنامج الصمان</TabsTrigger>
            <TabsTrigger value="statistics" className="flex-1 data-[state=inactive]:bg-indigo-100 data-[state=inactive]:text-indigo-900 data-[state=inactive]:hover:bg-indigo-200 dark:data-[state=inactive]:bg-indigo-950/60 dark:data-[state=inactive]:text-indigo-200 data-[state=active]:bg-indigo-600 data-[state=active]:text-white data-[state=active]:shadow-indigo-300/60"><span className="tab-ring" aria-hidden="true" />
                <TabBurst />الإحصائيات</TabsTrigger>
            </TabsList>
          </div>

          {/* الصف الثاني: تبويبات إضافية */}
          <div className="mx-auto mb-8 flex w-full max-w-5xl justify-center">
            <TabsList className="inline-flex h-auto flex-wrap gap-1.5 items-center justify-center border border-border/60 overflow-visible">
              <TabsTrigger
                value="crusherData"
                className="px-8 data-[state=inactive]:bg-teal-100 data-[state=inactive]:text-teal-900 data-[state=inactive]:hover:bg-teal-200 dark:data-[state=inactive]:bg-teal-950/60 dark:data-[state=inactive]:text-teal-200 data-[state=active]:bg-teal-600 data-[state=active]:text-white data-[state=active]:shadow-teal-300/60"
              >
                <span className="tab-ring" aria-hidden="true" />
                <TabBurst />
                بيانات الكسارة
              </TabsTrigger>
              <TabsTrigger value="groupApp" className="home-tab-group-app gap-2 px-8">
                <span className="tab-ring" aria-hidden="true" />
                <TabBurst />
                <Layers className="h-4 w-4" />
                برنامج المجمعة
              </TabsTrigger>
              <TabsTrigger value="clients" className="gap-2 px-8">
                <span className="tab-ring" aria-hidden="true" />
                <TabBurst />
                <Contact className="h-4 w-4" />
                العملاء
              </TabsTrigger>
            </TabsList>
          </div>

          <TabsContent value="overview" dir="rtl">
            <DashboardOverview />
          </TabsContent>

          <TabsContent value="notebook" dir="rtl">
            <Suspense fallback={<div className="h-56 animate-pulse bg-muted" />}>
              <Notebook />
            </Suspense>
          </TabsContent>

          <TabsContent value="accounting" dir="rtl">
            <GroupShortcuts
              groupKey="accounting"
              title="المحاسبة المالية"
              description="جميع شاشات الحسابات والقيود والتقارير المالية"
              iconBox="bg-emerald-100 text-emerald-600"
              hover="hover:border-emerald-200 hover:shadow-emerald-100"
              titleIcon="text-emerald-600"
            />
          </TabsContent>

          <TabsContent value="loads" dir="rtl">
            <GroupShortcuts
              groupKey="loads"
              title="إدارة الحمولات"
              description="جميع شاشات الحمولات والشحنات والتقارير"
              iconBox="bg-orange-100 text-orange-600"
              hover="hover:border-orange-200 hover:shadow-orange-100"
              titleIcon="text-orange-600"
            />
          </TabsContent>

          <TabsContent value="fleet" dir="rtl">
            <GroupShortcuts
              groupKey="fleet"
              title="إدارة الأسطول"
              description="جميع شاشات الأسطول والصيانة وقطع الغيار"
              iconBox="bg-cyan-100 text-cyan-600"
              hover="hover:border-cyan-200"
              titleIcon="text-cyan-600"
              variant="plain"
              iconColor="text-cyan-500"
            />

          </TabsContent>

          <TabsContent value="hr" dir="rtl">
            <GroupShortcuts
              groupKey="hr"
              title="الموارد البشرية"
              description="جميع شاشات الموظفين والرواتب والسلف والحضور"
              iconBox="bg-rose-100 text-rose-600"
              hover="hover:border-rose-200 hover:shadow-rose-100"
              titleIcon="text-rose-600"
            />
          </TabsContent>

          <TabsContent value="favorites" dir="rtl">
            <FavoriteShortcuts />
          </TabsContent>

          <TabsContent value="samman" dir="rtl" className="samman-theme">
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
              {[
                { title: "شحنة جديدة", path: "/samman/new" },
                { title: "اعتماد شحنة", path: "/samman/approval", icon: CheckCircle2 },
                { title: "الشحنات المعتمدة", path: "/samman/approved-shipments", icon: ClipboardCheck },
                { title: "عرض الشحنات", path: "/samman/shipments" },
                { title: "السائقين", path: "/samman/data?tab=driver" },
                { title: "السريال نمبر", path: "/samman/data?tab=serial" },
                { title: "الشركات", path: "/samman/data?tab=company" },
                { title: "الموردين", path: "/samman/data?tab=supplier" },
                { title: "العملاء", path: "/samman/data?tab=client", icon: Contact },
                { title: "إعدادات الديزل", path: "/samman/diesel-settings", icon: Fuel },
                { title: "برنامج كسارة مطور", path: "/accounting/crusher-pro" },
                { title: "برنامج الكسارة", path: "/accounting/crusher" },
              ].map((item) => (
                <Link key={item.path} to={item.path}>
                  <Card className="samman-home-card h-full transition-all motion-safe:hover:-translate-y-1 hover:border-primary/40 hover:shadow-lg">
                    <CardContent className="flex flex-col items-center gap-3 p-6 text-center">
                      <div className="samman-home-icon rounded-lg p-3">
                        {item.icon ? <item.icon className="h-7 w-7" /> : <Truck className="h-7 w-7" />}
                      </div>
                      <span className="font-semibold">{item.title}</span>
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="groupApp" dir="rtl">
            <Suspense fallback={<div className="group-app-workspace bg-muted animate-pulse" />}>
              <GroupApp embedded />
            </Suspense>
          </TabsContent>

          <TabsContent value="clients" dir="rtl">
            <Suspense fallback={<div className="h-56 animate-pulse bg-muted" />}>
              <CrusherData embeddedClients />
            </Suspense>
          </TabsContent>

          <TabsContent value="crusherData" dir="rtl">
            <div className="mb-4 text-center">
              <h2 className="text-2xl font-bold mb-1">بيانات الكسارة</h2>
              <p className="text-muted-foreground text-sm">السائقين • السريال نمبر • الشركات • الموردين</p>
            </div>
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
              {[
                { title: "السائقين", path: "/accounting/crusher-data?tab=driver", icon: Users },
                { title: "السريال نمبر", path: "/accounting/crusher-data?tab=serial", icon: Hash },
                { title: "الشركات", path: "/accounting/crusher-data?tab=company", icon: Building2 },
                { title: "الموردين", path: "/accounting/crusher-data?tab=supplier", icon: Truck },
              ].map((item) => (
                <Link key={item.path} to={item.path}>
                  <Card className="h-full transition-all hover:-translate-y-1 hover:border-primary/40 hover:shadow-lg">
                    <CardContent className="flex flex-col items-center gap-3 p-6 text-center">
                      <div className="rounded-xl bg-cyan-100 p-3 text-cyan-700">
                        <item.icon className="h-7 w-7" />
                      </div>
                      <span className="font-semibold">{item.title}</span>
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="modules" dir="rtl">
            <div className="hidden">
              {modules.map((module) => (
                <Link key={module.title} to={module.link}>{module.title}</Link>
              ))}
            </div>


          </TabsContent>


        <TabsContent value="statistics" dir="rtl">
          <div className="mb-8 text-center">
            <h2 className="text-3xl font-bold mb-2">إحصائيات شاملة للنظام</h2>
            <p className="text-muted-foreground">نظرة عامة على جميع الأنظمة</p>
          </div>

          <div className="space-y-8">
            {/* Accounting Statistics */}
            <div>
              <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
                <Calculator className="h-5 w-5 text-blue-600" />
                إحصائيات المحاسبة
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <StatsCard
                  title="إجمالي الإيرادات"
                  value="0"
                  icon={DollarSign}
                  description="إيرادات هذا الشهر"
                />
                <StatsCard
                  title="المصروفات"
                  value="0"
                  icon={TrendingUp}
                  description="مصروفات هذا الشهر"
                />
                <StatsCard
                  title="صافي الربح"
                  value="0"
                  icon={BarChart3}
                  description="الربح الصافي"
                />
                <StatsCard
                  title="عدد القيود"
                  value="0"
                  icon={FileText}
                  description="قيود يومية"
                />
              </div>
            </div>

            {/* HR Statistics */}
            <div>
              <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
                <Users className="h-5 w-5 text-green-600" />
                إحصائيات الموارد البشرية
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <StatsCard
                  title="إجمالي الموظفين"
                  value="0"
                  icon={Users}
                  description="موظفين نشطين"
                />
                <StatsCard
                  title="الرواتب الشهرية"
                  value="0"
                  icon={DollarSign}
                  description="إجمالي الرواتب"
                />
                <StatsCard
                  title="السلف"
                  value="0"
                  icon={TrendingUp}
                  description="سلف مستحقة"
                />
                <StatsCard
                  title="الإجازات"
                  value="0"
                  icon={Activity}
                  description="إجازات هذا الشهر"
                />
              </div>
            </div>

            {/* Fleet Statistics */}
            <div>
              <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
                <Truck className="h-5 w-5 text-purple-600" />
                إحصائيات الأسطول
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <StatsCard
                  title="إجمالي المركبات"
                  value="0"
                  icon={Truck}
                  description="مركبات نشطة"
                />
                <StatsCard
                  title="قيد الصيانة"
                  value="0"
                  icon={Activity}
                  description="تحت الصيانة"
                />
                <StatsCard
                  title="تكلفة الصيانة"
                  value="0"
                  icon={DollarSign}
                  description="هذا الشهر"
                />
                <StatsCard
                  title="قطع الغيار"
                  value="0"
                  icon={Package}
                  description="مخزون متوفر"
                />
              </div>
            </div>

            {/* Loads Statistics */}
            <div>
              <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
                <Package className="h-5 w-5 text-orange-600" />
                إحصائيات الحمولات
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <StatsCard
                  title="إجمالي الحمولات"
                  value="0"
                  icon={Package}
                  description="حمولات هذا الشهر"
                />
                <StatsCard
                  title="تحت التوصيل"
                  value="0"
                  icon={Truck}
                  description="قيد التوصيل"
                />
                <StatsCard
                  title="الإيرادات"
                  value="0"
                  icon={DollarSign}
                  description="من الحمولات"
                />
                <StatsCard
                  title="العملاء"
                  value="0"
                  icon={Users}
                  description="عملاء نشطين"
                />
              </div>
            </div>

            {/* Custody Statistics */}
            <div>
              <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
                <Wallet className="h-5 w-5 text-teal-600" />
                إحصائيات العهد
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <StatsCard
                  title="المندوبين"
                  value="0"
                  icon={Users}
                  description="مندوبين نشطين"
                />
                <StatsCard
                  title="العهد المستلمة"
                  value="0"
                  icon={DollarSign}
                  description="إجمالي العهد"
                />
                <StatsCard
                  title="التحويلات"
                  value="0"
                  icon={TrendingUp}
                  description="هذا الشهر"
                />
                <StatsCard
                  title="المصروفات"
                  value="0"
                  icon={FileText}
                  description="مصروفات العهد"
                />
              </div>
            </div>
          </div>
        </TabsContent>
      </Tabs>

      <CustodyRequestDialog open={custodyRequestOpen} onOpenChange={setCustodyRequestOpen} />
    </main>
  </div>
);
};

export default Dashboard;
