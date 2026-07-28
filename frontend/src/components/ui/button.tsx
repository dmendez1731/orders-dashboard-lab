import { Button as ButtonPrimitive } from "@base-ui/react/button"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

const buttonVariants = cva(
  "inline-flex shrink-0 items-center justify-center gap-2 rounded-full border border-transparent text-sm font-medium tracking-[0.00625em] whitespace-nowrap transition-[background-color,box-shadow,filter] outline-none select-none focus-visible:ring-2 focus-visible:ring-primary/30 disabled:pointer-events-none disabled:opacity-38 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default:
          "bg-primary text-primary-foreground shadow-[var(--md-sys-elevation-1)] hover:brightness-110 active:brightness-95 active:shadow-none",
        secondary:
          "bg-secondary text-secondary-foreground hover:brightness-95",
        outline:
          "border-outline bg-transparent text-primary hover:bg-primary/8 active:bg-primary/12",
        ghost: "text-primary hover:bg-primary/8 active:bg-primary/12",
        destructive:
          "bg-destructive text-destructive-foreground shadow-[var(--md-sys-elevation-1)] hover:brightness-105",
        link: "rounded-sm text-primary underline-offset-4 hover:underline",
      },
      size: {
        default: "h-10 min-w-16 px-6",
        sm: "h-9 min-w-12 px-4 text-xs tracking-[0.03125em]",
        lg: "h-12 min-w-20 px-8",
        icon: "size-10",
        "icon-sm": "size-9",
        "icon-lg": "size-12",
        xs: "h-8 px-3 text-xs",
        "icon-xs": "size-8",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

function Button({
  className,
  variant = "default",
  size = "default",
  ...props
}: ButtonPrimitive.Props & VariantProps<typeof buttonVariants>) {
  return (
    <ButtonPrimitive
      data-slot="button"
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  )
}

export { Button, buttonVariants }
