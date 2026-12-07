import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { usePermissions } from "@/contexts/PermissionsContext";
import { getSammanReturnPath } from "@/lib/sammanNavigation";

export default function SammanReturnLink() {
  const { isSammanOnly } = usePermissions();
  return (
    <Button asChild variant="ghost" size="icon">
      <Link to={getSammanReturnPath(isSammanOnly)} aria-label="الرجوع إلى برنامج الصمان" title="الرجوع إلى برنامج الصمان">
        <ArrowRight className="h-6 w-6" />
      </Link>
    </Button>
  );
}