import { Toaster as Sonner, type ToasterProps } from "sonner"
import type { CSSProperties } from "react"
import {
  CircleCheckIcon,
  InfoIcon,
  TriangleAlertIcon,
  OctagonXIcon,
  Loader2Icon,
} from "lucide-react"

function Toaster(props: ToasterProps) {
  return (
    <Sonner
      theme="light"
      position="bottom-center"
      className="toaster group"
      icons={{
        success: <CircleCheckIcon className="size-4" />,
        info: <InfoIcon className="size-4" />,
        warning: <TriangleAlertIcon className="size-4" />,
        error: <OctagonXIcon className="size-4" />,
        loading: <Loader2Icon className="size-4 animate-spin" />,
      }}
      style={
        {
          "--normal-bg": "var(--md-sys-color-inverse-surface)",
          "--normal-text": "var(--md-sys-color-inverse-on-surface)",
          "--normal-border": "transparent",
          "--border-radius": "var(--md-sys-shape-corner-extra-small)",
          "--success-bg": "var(--md-sys-color-inverse-surface)",
          "--error-bg": "var(--md-sys-color-error-container)",
          "--error-text": "var(--md-sys-color-on-error-container)",
        } as CSSProperties
      }
      toastOptions={{
        classNames: {
          toast:
            "rounded-sm border-0 px-4 py-3 text-sm shadow-[var(--md-sys-elevation-2)]",
        },
      }}
      {...props}
    />
  )
}

export { Toaster }
