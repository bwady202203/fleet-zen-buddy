import { Link } from "react-router-dom";
import { LayoutGrid } from "lucide-react";
import { fleetIconByTitle } from "@/components/dashboard/FleetIcons";
import { navigationGroups } from "@/components/SystemNavigationSidebar";
import { usePermissions } from "@/contexts/PermissionsContext";
import { useLanguage } from "@/contexts/LanguageContext";

type GroupShortcutsProps = {
  groupKey: string;
  title: string;
  description: string;
  // لون مميز للتبويب (خلفية الأيقونة، التحويم، حدود البطاقة)
  iconBox: string; // مثال: "bg-orange-100 text-orange-600"
  hover: string; // مثال: "hover:border-orange-200 hover:shadow-orange-100"
  titleIcon: string; // مثال: "text-orange-600"
  // نمط البطاقات: "boxed" (افتراضي) أو "plain" (أيقونة كبيرة بدون مربع خلفية)
  variant?: "boxed" | "plain";
  iconColor?: string; // مثال: "text-cyan-500" (يستخدم مع plain)
};

// مربعات شاشات أي مجموعة تنقلات في الشاشة الرئيسية (الأسطول، المحاسبة، الحمولات...)
const GroupShortcuts = ({ groupKey, title, description }: GroupShortcutsProps) => {

  const { hasPermission } = usePermissions();
  const { t } = useLanguage();
  const group = navigationGroups.find((g) => g.key === groupKey);

  if (!group || (group.module && !hasPermission(group.module, "view"))) {
    return (
      <div className="rounded-2xl border border-dashed p-10 text-center text-muted-foreground">
        لا تملك صلاحية عرض هذا القسم
      </div>
    );
  }

  return (
    <div className="home-shortcuts" data-group={groupKey}>
      <div className="mb-6 text-center">
        <h2 className="mb-1 flex items-center justify-center gap-2 text-2xl font-bold">
          <group.icon className="home-section-icon h-7 w-7" />
          {t(title)}
        </h2>
        <p className="text-sm text-muted-foreground">{t(description)}</p>
      </div>

      <div className="grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-4">
        {group.children.map((child) => {
          const CustomIcon = groupKey === "fleet" ? fleetIconByTitle[child.title] : undefined;
          const ChildIcon = child.icon ?? LayoutGrid;
          const Icon = CustomIcon ?? ChildIcon;
          return (
            <Link
              key={child.path}
              to={child.path}
              className="home-shortcut-card group flex min-h-48 flex-col items-center justify-center gap-4 px-4 py-6 text-center"
            >
              <span className="home-shortcut-icon">
                <Icon className="h-14 w-14" />
              </span>
              <span className="text-base font-bold leading-relaxed text-foreground">{t(child.title)}</span>
            </Link>
          );
        })}
      </div>

    </div>
  );
};

export default GroupShortcuts;
