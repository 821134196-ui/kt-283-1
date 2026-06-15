import { ButtonHTMLAttributes, forwardRef } from 'react';
import { cn } from '@/lib/utils';

type ButtonVariant = 'primary' | 'secondary' | 'danger' | 'ghost';
type ButtonSize = 'sm' | 'md' | 'lg';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  isGlowing?: boolean;
}

const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = 'primary', size = 'md', isGlowing = false, disabled, children, ...props }, ref) => {
    const baseStyles = 'relative font-semibold rounded-lg transition-all duration-300 transform active:scale-95 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gothic-900';
    
    const variants: Record<ButtonVariant, string> = {
      primary: 'bg-neon-500 text-gothic-950 hover:bg-neon-400 focus:ring-neon-500/50 hover:shadow-neon-green',
      secondary: 'bg-gothic-700 text-white border-2 border-gothic-500 hover:border-neon-500 hover:text-neon-400 focus:ring-gothic-500/50',
      danger: 'bg-blood-500 text-white hover:bg-blood-400 focus:ring-blood-500/50 hover:shadow-neon-red',
      ghost: 'bg-transparent text-gray-300 hover:text-neon-400 hover:bg-gothic-800/50 focus:ring-gothic-500/30',
    };

    const sizes: Record<ButtonSize, string> = {
      sm: 'px-4 py-2 text-sm',
      md: 'px-6 py-3 text-base',
      lg: 'px-8 py-4 text-lg',
    };

    const disabledStyles = 'opacity-50 cursor-not-allowed hover:transform-none hover:shadow-none';

    const glowingStyles = isGlowing ? 'animate-pulse-slow' : '';

    return (
      <button
        ref={ref}
        className={cn(
          baseStyles,
          variants[variant],
          sizes[size],
          glowingStyles,
          disabled ? disabledStyles : '',
          className
        )}
        disabled={disabled}
        {...props}
      >
        {children}
      </button>
    );
  }
);

Button.displayName = 'Button';

export default Button;
