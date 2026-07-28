import { useRef, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { UploadIcon } from "lucide-react";
import { queryKeys, uploadOrders } from "@/api/client";
import { cn } from "@/lib/utils";

export function UploadOrders() {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: uploadOrders,
    onSuccess: async (result) => {
      await queryClient.invalidateQueries({ queryKey: queryKeys.orders.all });
      await queryClient.invalidateQueries({ queryKey: queryKeys.trends });
      toast.success(`Uploaded ${result.inserted} orders`);
      if (inputRef.current) inputRef.current.value = "";
    },
    onError: (error: Error) => {
      toast.error(error.message || "Upload failed");
      if (inputRef.current) inputRef.current.value = "";
    },
  });

  function upload(file: File | null | undefined) {
    if (!file) return;
    mutation.mutate(file);
  }

  return (
    <div
      role="button"
      tabIndex={0}
      aria-label="Import spreadsheet"
      aria-busy={mutation.isPending}
      onClick={() => {
        if (!mutation.isPending) inputRef.current?.click();
      }}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          if (!mutation.isPending) inputRef.current?.click();
        }
      }}
      onDragEnter={(event) => {
        event.preventDefault();
        setIsDragging(true);
      }}
      onDragOver={(event) => {
        event.preventDefault();
        setIsDragging(true);
      }}
      onDragLeave={(event) => {
        event.preventDefault();
        if (event.currentTarget.contains(event.relatedTarget as Node)) return;
        setIsDragging(false);
      }}
      onDrop={(event) => {
        event.preventDefault();
        setIsDragging(false);
        upload(event.dataTransfer.files?.[0]);
      }}
      className={cn(
        "flex cursor-pointer items-center gap-3 rounded-2xl border-2 border-dashed px-4 py-3 transition-colors",
        isDragging
          ? "border-primary bg-[var(--md-sys-color-primary-container)]/40"
          : "border-outline-variant/70 bg-surface-container-lowest/80 hover:border-primary/50",
        mutation.isPending && "pointer-events-none opacity-70",
      )}
    >
      <input
        ref={inputRef}
        type="file"
        className="sr-only"
        disabled={mutation.isPending}
        onChange={(event) => upload(event.target.files?.[0])}
      />

      <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-secondary text-secondary-foreground">
        <UploadIcon className="size-4" aria-hidden />
      </div>
      <div className="min-w-0">
        <p className="truncate text-sm font-medium text-foreground">
          {mutation.isPending ? "Uploading…" : "Import spreadsheet"}
        </p>
        <p className="truncate text-xs text-muted-foreground">
          Drop a file here, or click to browse
        </p>
      </div>
    </div>
  );
}
