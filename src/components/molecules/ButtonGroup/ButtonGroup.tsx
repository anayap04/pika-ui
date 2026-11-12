import { spacing } from '../../../tokens';
import React from 'react';

type AccessibleGroupName =
  | { 'aria-label': string; 'aria-labelledby'?: never }
  | { 'aria-label'?: never; 'aria-labelledby': string };

export type ButtonGroupProps = Omit<
  React.HTMLAttributes<HTMLDivElement>,
  'aria-label' | 'aria-labelledby' | 'role'
> &
  AccessibleGroupName & {
    orientation?: 'vertical' | 'horizontal';
    gap?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
    children: React.ReactNode;
  };

const gapStyles = {
  xs: spacing.xs,
  sm: spacing.sm,
  md: spacing.md,
  lg: spacing.lg,
  xl: spacing.xl,
};

export const ButtonGroup: React.FC<ButtonGroupProps> = ({
  orientation = 'horizontal',
  gap = 'sm',
  children,
  style,
  ...props
}) => {
  return (
    <div
      {...props}
      role="group"
      style={{
        display: 'flex',
        flexDirection: orientation === 'horizontal' ? 'row' : 'column',
        gap: gapStyles[gap],
        flexWrap: orientation === 'horizontal' ? 'wrap' : 'nowrap',
        ...style,
      }}
    >
      {children}
    </div>
  );
};
