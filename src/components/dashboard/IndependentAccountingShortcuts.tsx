import { Link } from "react-router-dom";
import { BookOpen, FileText, BarChart3, Building2 } from "lucide-react";
import { WORKSPACE_SCREENS } from "@/lib/independentAccounting";
import { useLanguage } from "@/contexts/LanguageContext";

export const workspaceScreenIcons = { accounts: BookOpen, ledger: BookOpen, journals: FileText, "trial-balance": BarChart3 };

export default function IndependentAccountingShortcuts({ workspaceKey, name }: { workspaceKey: string; name: string }) {
  const { t } = useLanguage();
  return <section className="home-shortcuts" data-group="accounting">
    <div className="mb-6 text-center">
      <h2 className="mb-2 flex items-center justify-center gap-2 text-2xl font-bold"><Building2 className="home-section-icon h-7 w-7" />{t(name)}</h2>
      <p className="text-sm text-muted-foreground">حسابات وقيود مستقلة — لا ترتبط ببيانات المحاسبة الحالية</p>
    </div>
    <div className="grid grid-cols-2 gap-5 lg:grid-cols-4">
      {WORKSPACE_SCREENS.map(screen => {
        const Icon = workspaceScreenIcons[screen.key];
        return <Link key={screen.key} to={`/independent-accounting/${workspaceKey}/${screen.key}`} className="home-shortcut-card flex min-h-48 flex-col items-center justify-center gap-4 px-4 py-6 text-center">
          <span className="home-shortcut-icon"><Icon className="h-14 w-14" /></span>
          <span className="text-base font-bold">{t(screen.title)}</span>
        </Link>;
      })}
    </div>
  </section>;
}