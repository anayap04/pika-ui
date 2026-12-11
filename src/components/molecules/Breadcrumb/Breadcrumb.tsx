import React from 'react';
import { accessibility, fontFamilies, glyphs, spacing, theme } from '../../../tokens';

export interface BreadcrumbItem {
  label: string;
  href: string;
}

export interface BreadcrumbProps extends Omit<React.HTMLAttributes<HTMLElement>, 'children'> {
  items: BreadcrumbItem[];
  current: string;
}

export const Breadcrumb: React.FC<BreadcrumbProps> = ({
  items,
  current,
  'aria-label': ariaLabel = 'Breadcrumb',
  style,
  ...props
}) => (
  <nav {...props} aria-label={ariaLabel} style={style}>
    <ol style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: spacing.sm, listStyle: 'none', margin: 0, padding: 0, fontFamily: fontFamilies.body }}>
      {items.map((item, index) => (
        <li key={`${item.href}-${index}`} style={{ display: 'flex', alignItems: 'center', gap: spacing.sm }}>
          <a href={item.href} style={{ color: theme.secondaryStrong, display: 'inline-flex', alignItems: 'center', minHeight: accessibility.tapTargetMin, textDecoration: 'underline' }}>
            {item.label}
          </a>
          <span aria-hidden="true" style={{ color: theme.foreground }}>{glyphs.arrow}</span>
        </li>
      ))}
      <li aria-current="page" style={{ color: theme.foreground }}>{current}</li>
    </ol>
  </nav>
);
