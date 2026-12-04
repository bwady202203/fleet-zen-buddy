import { useState, type FormEvent, type ReactNode } from "react";
import { ShieldAlert, KeyRound, PhoneCall, Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

import { CONFIRMATION_CODE_HINT, isOmarCustodyCodeValid } from "@/lib/confirmationCodes";
export { OMAR_CUSTODY_VIEW_CODE } from "@/lib/confirmationCodes";

/**
 * Professional access-denied screen used for Omar's custody views.
 * The correct code unlocks the protected view; anything else keeps the
 * warning visible and points the visitor to the manager.
 */
export function OmarCustodyDeniedScreen({
  onUnlocked,
  className,
  compact = false,
}: {
  onUnlocked: () => void;
  className?: string;
  compact?: boolean;
}) {
  const [code, setCode] = useState("");
  const [error, setError] = useState(false);
  const [shake, setShake] = useState(0);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (isOmarCustodyCodeValid(code)) {
      onUnlocked();
      return;
    }
    setError(true);
    setShake((s) => s + 1);
    setCode("");
  };

  return (
    <div className={cn("w-full", className)}>
      <div className="relative overflow-hidden rounded-2xl border border-border bg-card shadow-xl">
        <div className="h-1.5 w-full bg-gradient-to-l from-destructive via-destructive/50 to-transparent" />

        <div className={cn("px-6 text-center", compact ? "py-6" : "py-9 sm:px-10")}>
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-destructive/10 ring-1 ring-destructive/30">
            <ShieldAlert className="h-8 w-8 text-destructive" aria-hidden="true" />
          </div>

          <h2 className="mt-5 text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
            لا تملك الوصول
          </h2>
          <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-muted-foreground">
            هذه الشاشة مخصصة لعرض <span className="font-bold text-foreground">عهدة عمر</span> وهي
            محمية برمز تحقق.
            <br />
            <span className="font-bold text-foreground">تواصل مع المدير</span> للحصول على رمز
            الوصول.
          </p>

          <form onSubmit={submit} key={shake} className={cn("mt-7 space-y-3 text-right", shake > 0 && "custody-shake")}>
            <Label htmlFor="omar-custody-code" className="flex items-center gap-2 text-sm font-bold">
              <Lock className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
              رمز التحقق
            </Label>
            <Input
              id="omar-custody-code"
              type="password"
              inputMode="numeric"
              autoComplete="off"
              aria-describedby="omar-custody-code-hint"
              autoFocus
              dir="ltr"
              placeholder="••••••"
              value={code}
              onChange={(e) => {
                setCode(e.target.value);
                if (error) setError(false);
              }}
              className={cn(
                "h-12 text-center text-lg font-bold tracking-[0.45em]",
                error && "border-destructive focus-visible:ring-destructive",
              )}
            />
            <p id="omar-custody-code-hint" className="text-sm text-muted-foreground">
              تلميح: {CONFIRMATION_CODE_HINT}
            </p>

            {error && (
              <p className="text-sm font-bold text-destructive">رمز غير صحيح — تواصل مع المدير</p>
            )}

            <Button type="submit" className="h-11 w-full gap-2 text-base font-bold">
              <KeyRound className="h-4 w-4" aria-hidden="true" />
              دخول
            </Button>
          </form>

          <div className="mt-7 flex items-center gap-3 rounded-xl bg-muted/70 px-4 py-3 text-right">
            <PhoneCall className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
            <p className="text-xs leading-5 text-muted-foreground">
              لا تعرف الرمز؟ الوصول إلى عهدة عمر يتم بإذن المدير مباشرة.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

/** Full-screen gate: renders children only after the code is entered. */
export function OmarCustodyGate({ children }: { children: ReactNode }) {
  const [unlocked, setUnlocked] = useState(false);
  if (unlocked) return <>{children}</>;
  return (
    <div dir="rtl" className="flex min-h-[70vh] items-center justify-center p-4">
      <OmarCustodyDeniedScreen className="max-w-md" onUnlocked={() => setUnlocked(true)} />
    </div>
  );
}

/** Dialog gate used inside ledger-style screens. */
export function OmarCustodyCodeDialog({
  open,
  onOpenChange,
  onUnlocked,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onUnlocked: () => void;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md" dir="rtl">
        <DialogHeader>
          <DialogTitle className="sr-only">لا تملك الوصول إلى عهدة عمر</DialogTitle>
        </DialogHeader>
        <OmarCustodyDeniedScreen
          compact
          onUnlocked={() => {
            onUnlocked();
            onOpenChange(false);
          }}
        />
      </DialogContent>
    </Dialog>
  );
}
