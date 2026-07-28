import * as React from "react"
import { Input as InputPrimitive } from "@base-ui/react/input"

import { cn } from "@/lib/utils"

function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  const isFile = type === "file"

  return (
    <InputPrimitive
      type={type}
      data-slot="input"
      className={cn(
        "w-full min-w-0 rounded-sm border border-outline bg-surface-container-lowest text-base text-foreground transition-[border-color,box-shadow] outline-none placeholder:text-muted-foreground focus-visible:border-2 focus-visible:border-primary disabled:cursor-not-allowed disabled:opacity-38 aria-invalid:border-destructive md:text-sm",
        isFile
          ? "h-12 px-3 py-2 file:mr-3 file:inline-flex file:h-8 file:cursor-pointer file:items-center file:rounded-full file:border-0 file:bg-secondary file:px-4 file:text-xs file:font-medium file:tracking-wide file:text-secondary-foreground hover:file:brightness-95"
          : "h-14 px-4 focus-visible:px-[15px]",
        className
      )}
      {...props}
    />
  )
}

export { Input }
