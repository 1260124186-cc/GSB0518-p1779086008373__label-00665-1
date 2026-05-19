import clsx from 'clsx';
import { twMerge } from 'tailwind-merge';

export const Button = ({ children, className, variant = 'primary', ...props }) => {
  const baseStyles = "px-6 py-3 rounded-full font-bold transition-all duration-300 transform active:scale-95 shadow-lg border-2";
  
  const variants = {
    primary: "bg-cny-gold text-cny-red border-cny-gold hover:bg-yellow-300 hover:shadow-yellow-500/50",
    secondary: "bg-white/10 backdrop-blur-sm text-white border-white/30 hover:bg-white/20",
    danger: "bg-cny-dark text-white border-cny-dark hover:bg-red-900",
  };

  return (
    <button 
      className={twMerge(baseStyles, variants[variant], className)}
      {...props}
    >
      {children}
    </button>
  );
};
