import { cn } from "@gorth-com/primitive/cores/cn";
import { Spinner } from "@gorth-com/primitive/pattern/spinner";

export function LoadingScreen({ className }: { className?: string }) {
  return (
    <div aria-label="Đang tải" role="status" className={cn("fixed inset-0 grid place-items-center", className)}>
      <Spinner aria-hidden="true" size={32} variant="infinite" />
    </div>
  );
}
