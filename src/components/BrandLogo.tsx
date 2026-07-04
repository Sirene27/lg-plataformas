import React from 'react';
import { cn } from '@/lib/utils';
import { APP_BRAND } from '@/config/brand';

interface BrandLogoProps {
  size?: 'sm' | 'md' | 'lg';
  showText?: boolean;
  className?: string;
}

const sizes = {
  sm: { img: 'h-10', title: 'text-sm' },
  md: { img: 'h-14', title: 'text-base' },
  lg: { img: 'h-20', title: 'text-lg' },
};

const BrandLogo: React.FC<BrandLogoProps> = ({ size = 'md', showText = true, className }) => {
  const s = sizes[size];
  return (
    <div className={cn('flex flex-col items-center gap-4', className)}>
      <img
        src={APP_BRAND.logoSrc}
        alt={APP_BRAND.shortName}
        className={cn(s.img, 'w-auto object-contain')}
      />
      {showText && (
        <p className={cn('font-semibold text-foreground text-center tracking-wide', s.title)}>
          {APP_BRAND.name}
        </p>
      )}
    </div>
  );
};

export default BrandLogo;
