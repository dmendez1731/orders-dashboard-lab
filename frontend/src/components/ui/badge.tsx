import { mergeProps } from "@base-ui/react/merge-props"
import { useRender } from "@base-ui/react/use-render"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

const badgeVariants = cva(
  "inline-flex h-8 w-fit shrink-0 items-center justify-center gap-1 rounded-sm border border-transparent px-3 text-xs font-medium tracking-[0.03125em] whitespace-nowrap capitalize [&>svg]:size-3.5",
  {
    variants: {
      variant: {
        default:
          "bg-[var(--md-sys-color-primary-container)] text-[var(--md-sys-color-on-primary-container)]",
        secondary: "bg-secondary text-secondary-foreground",
        tertiary: "bg-accent text-accent-foreground",
        destructive:
          "bg-[var(--md-sys-color-error-container)] text-[var(--md-sys-color-on-error-container)]",
        outline: "border-outline text-foreground",
        ghost: "bg-transparent text-muted-foreground",
        link: "text-primary underline-offset-4 hover:underline",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
)

function Badge({
  className,
  variant = "default",
  render,
  ...props
}: useRender.ComponentProps<"span"> & VariantProps<typeof badgeVariants>) {
  return useRender({
    defaultTagName: "span",
    props: mergeProps<"span">(
      {
        className: cn(badgeVariants({ variant }), className),
      },
      props
    ),
    render,
    state: {
      slot: "badge",
      variant,
    },
  })
}

export { Badge, badgeVariants }
