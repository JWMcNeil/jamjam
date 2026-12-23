import { cn } from '@/utilities/ui'
import { Slot } from '@radix-ui/react-slot'
import { type VariantProps, cva } from 'class-variance-authority'
import Link from 'next/link'
import * as React from 'react'

const shellClass =
  'group relative inline-flex cursor-pointer items-center justify-center gap-x-2 whitespace-nowrap rounded-sm font-mono font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:pointer-events-none disabled:opacity-50'

/** Keeps a finger-sized (44px) touch area around the slimmer boxed buttons. */
const hitArea = 'after:absolute after:inset-x-0 after:top-1/2 after:h-11 after:-translate-y-1/2'

const primary = cn('btn-lit-primary', hitArea)
const secondary = cn('btn-lit-secondary', hitArea)

// Variant names match the appearance values already stored in the CMS, so no migration is needed.
const buttonVariants = cva(shellClass, {
  defaultVariants: {
    size: 'default',
    variant: 'default',
  },
  variants: {
    size: {
      clear: '',
      default: 'h-8 px-3 text-[13px]',
      icon: 'size-8 shrink-0 p-0',
      lg: 'h-[2.375rem] px-4 text-sm',
      sm: 'h-7 px-2.5 text-xs',
    },
    variant: {
      default: primary,
      destructive:
        'border border-destructive/40 bg-destructive/10 text-destructive hover:bg-destructive/20',
      ghost: 'border border-transparent bg-transparent text-text-heading hover:bg-card',
      link: 'h-auto justify-start bg-transparent p-0 font-normal text-primary underline-offset-4',
      miniOutline: cn(secondary, 'h-7 px-2 text-xs'),
      outline: secondary,
      secondary,
      white: primary,
    },
  },
})

/** A text arrow that nudges on hover. Boxed buttons carry no arrow; text links can. */
function ButtonContent({ children, showArrow }: { children: React.ReactNode; showArrow: boolean }) {
  return (
    <>
      {children}
      {showArrow ? (
        <span
          aria-hidden
          className="inline-block transition-transform duration-200 ease-out motion-safe:group-hover:translate-x-0.5"
        >
          -&gt;
        </span>
      ) : null}
    </>
  )
}

type NextLinkProps = React.ComponentProps<typeof Link>

type SharedButtonProps = VariantProps<typeof buttonVariants> & {
  className?: string
  showArrow?: boolean
}

type ButtonNativeProps = SharedButtonProps &
  Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, 'className'> & {
    href?: undefined
    asChild?: false
    ref?: React.Ref<HTMLButtonElement>
  }

type ButtonSlotProps = SharedButtonProps &
  Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, 'className'> & {
    href?: undefined
    asChild: true
    children: React.ReactElement
    ref?: React.Ref<HTMLElement>
  }

type ButtonLinkProps = SharedButtonProps &
  Omit<NextLinkProps, 'className' | 'children'> & {
    href: NextLinkProps['href']
    asChild?: never
    children?: React.ReactNode
    ref?: React.Ref<HTMLAnchorElement | null>
  }

export type ButtonProps = ButtonNativeProps | ButtonSlotProps | ButtonLinkProps

const Button: React.FC<ButtonProps> = (props) => {
  const { children, className, showArrow = false, size, variant } = props

  if ('asChild' in props && props.asChild) {
    const {
      asChild: _asChild,
      className: _cl,
      ref,
      showArrow: _sa,
      size: _si,
      variant: _va,
      ...slotRest
    } = props as ButtonSlotProps
    return (
      <Slot
        className={cn(buttonVariants({ size, variant }), className)}
        data-lit
        ref={ref as React.Ref<HTMLElement>}
        {...slotRest}
      />
    )
  }

  if ('href' in props && props.href != null) {
    const {
      href,
      ref,
      className: _cn,
      showArrow: _sa,
      size: _s,
      variant: _v,
      children: _linkChild,
      ...linkRest
    } = props as ButtonLinkProps
    return (
      <Link
        ref={ref}
        href={href}
        className={cn(buttonVariants({ size, variant }), className)}
        data-lit
        {...linkRest}
      >
        <ButtonContent showArrow={showArrow}>{children}</ButtonContent>
      </Link>
    )
  }

  const { type, ref, ...rest } = props as ButtonNativeProps

  return (
    <button
      className={cn(buttonVariants({ size, variant }), className)}
      data-lit
      ref={ref}
      type={type ?? 'button'}
      {...rest}
    >
      <ButtonContent showArrow={showArrow}>{children}</ButtonContent>
    </button>
  )
}

export { Button, buttonVariants }
