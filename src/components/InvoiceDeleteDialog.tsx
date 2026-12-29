import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { CONFIRMATION_CODE_HINT, isDeletionConfirmationCodeValid } from "@/lib/confirmationCodes";

interface InvoiceDeleteDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  invoiceNumber?: string;
  onConfirm: (password: string) => Promise<void>;
}

export function InvoiceDeleteDialog({ open, onOpenChange, invoiceNumber, onConfirm }: InvoiceDeleteDialogProps) {
  const [securityCode, setSecurityCode] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  useEffect(() => {
    if (open) { setSecurityCode(""); setPassword(""); setError(""); }
  }, [open]);

  const submit = async () => {
    const value = password.trim();
    const code = securityCode.trim();
    if (!code || !value || pending) { if (!code || !value) setError("أدخل كود الأمان وكلمة مرور تسجيل الدخول"); return; }
    if (!isDeletionConfirmationCodeValid(code)) { setError("كود الأمان غير صحيح"); return; }
    setPending(true); setError("");
    try {
      await onConfirm(value);
      setSecurityCode(""); setPassword("");
      onOpenChange(false);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "تعذر حذف الفاتورة");
    } finally { setPending(false); }
  };

  return (
    <AlertDialog open={open} onOpenChange={(next) => { if (!pending) onOpenChange(next); }}>
      <AlertDialogContent dir="rtl">
        <AlertDialogHeader>
          <AlertDialogTitle className="text-right">تأكيد حذف الفاتورة</AlertDialogTitle>
          <AlertDialogDescription className="text-right">
            {invoiceNumber ? `سيتم حذف الفاتورة رقم ${invoiceNumber} نهائيًا.` : "سيتم حذف هذه الفاتورة نهائيًا."}
            {" "}أدخل كود الأمان وكلمة مرور تسجيل الدخول للمتابعة.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <div className="space-y-4 py-2">
          <div>
            <Label htmlFor="invoice-delete-security-code" className="mb-2 block text-right">كود الأمان</Label>
            <Input
              id="invoice-delete-security-code"
              type="password"
              value={securityCode}
              onChange={(event) => { setSecurityCode(event.target.value); setError(""); }}
              onKeyDown={(event) => {
                if (event.key === "Enter") { event.preventDefault(); event.stopPropagation(); void submit(); }
              }}
              inputMode="numeric"
              autoComplete="off"
              aria-describedby="invoice-delete-security-hint"
              disabled={pending}
              className="text-center tracking-widest"
              dir="ltr"
            />
            <p id="invoice-delete-security-hint" className="mt-2 text-right text-sm text-muted-foreground">تلميح: {CONFIRMATION_CODE_HINT}</p>
          </div>
          <div>
          <Label htmlFor="invoice-delete-password" className="mb-2 block text-right">كلمة مرور تسجيل الدخول</Label>
          <Input
            id="invoice-delete-password"
            type="password"
            value={password}
            onChange={(event) => { setPassword(event.target.value); setError(""); }}
            onKeyDown={(event) => {
              if (event.key === "Enter") { event.preventDefault(); event.stopPropagation(); void submit(); }
            }}
            autoComplete="current-password"
            autoFocus
            disabled={pending}
            className="text-left"
            dir="ltr"
          />
          </div>
          {error && <p role="alert" className="mt-2 text-right text-sm text-destructive">{error}</p>}
        </div>
        <AlertDialogFooter className="flex-row-reverse gap-2">
          <AlertDialogCancel disabled={pending}>إلغاء</AlertDialogCancel>
          <AlertDialogAction
            disabled={pending || !securityCode.trim() || !password.trim()}
            onClick={(event) => { event.preventDefault(); void submit(); }}
            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
          >
            {pending && <Loader2 className="ml-2 h-4 w-4 animate-spin" />}
            تأكيد حذف الفاتورة
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
