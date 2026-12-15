import React, { useId, useRef, useState } from 'react';
import { accessibility, fontFamilies, fontSizes, spacing, theme, transitions } from '../../../tokens';

export interface TabItem {
  id: string;
  label: string;
  content: React.ReactNode;
  disabled?: boolean;
}

type TabListName =
  | { 'aria-label': string; 'aria-labelledby'?: never }
  | { 'aria-label'?: never; 'aria-labelledby': string };

export type TabsProps = TabListName & {
  items: TabItem[];
  defaultValue?: string;
  onValueChange?: (id: string) => void;
};

export const Tabs: React.FC<TabsProps> = ({ items, defaultValue, onValueChange, ...name }) => {
  const id = useId();
  const [selected, setSelected] = useState(defaultValue);
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const activeIndex = items.findIndex((item) => item.id === selected && !item.disabled);
  const selectedIndex = activeIndex < 0 ? items.findIndex((item) => !item.disabled) : activeIndex;

  const select = (index: number) => {
    const item = items[index];
    if (!item || item.disabled) return;
    if (index !== selectedIndex) {
      setSelected(item.id);
      onValueChange?.(item.id);
    }
  };

  const onKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>, index: number) => {
    const enabled = items.map((item, i) => item.disabled ? -1 : i).filter((i) => i >= 0);
    const position = enabled.indexOf(index);
    let next: number;
    switch (event.key) {
      case 'ArrowRight': next = enabled[(position + 1) % enabled.length]; break;
      case 'ArrowLeft': next = enabled[(position - 1 + enabled.length) % enabled.length]; break;
      case 'Home': next = enabled[0]; break;
      case 'End': next = enabled[enabled.length - 1]; break;
      default: return;
    }
    event.preventDefault();
    refs.current[next]?.focus();
    select(next);
  };

  return (
    <div>
      <div role="tablist" {...name} style={{ display: 'flex', flexWrap: 'wrap', gap: spacing.sm }}>
        {items.map((item, index) => (
          <button
            key={item.id}
            ref={(element) => { refs.current[index] = element; }}
            type="button"
            role="tab"
            id={`${id}-tab-${index}`}
            aria-controls={`${id}-panel-${index}`}
            aria-selected={index === selectedIndex}
            tabIndex={index === selectedIndex ? 0 : -1}
            disabled={item.disabled}
            onClick={() => select(index)}
            onKeyDown={(event) => onKeyDown(event, index)}
            style={{
              minWidth: accessibility.tapTargetMin,
              minHeight: accessibility.tapTargetMin,
              padding: `${spacing.sm} ${spacing.md}`,
              fontFamily: fontFamilies.body,
              fontSize: fontSizes.md,
              color: index === selectedIndex ? theme.primaryForeground : theme.foreground,
              background: index === selectedIndex ? theme.primaryStrong : theme.background,
              border: `2px solid ${theme.border}`,
              textDecoration: index === selectedIndex ? 'underline' : 'none',
              cursor: item.disabled ? 'not-allowed' : 'pointer',
              transition: `color ${transitions.fast}, background-color ${transitions.fast}`,
            }}
          >
            {item.label}
          </button>
        ))}
      </div>
      {items.map((item, index) => (
        <div
          key={item.id}
          role="tabpanel"
          id={`${id}-panel-${index}`}
          aria-labelledby={`${id}-tab-${index}`}
          hidden={index !== selectedIndex}
          tabIndex={0}
          style={{ padding: `${spacing.md} 0`, color: theme.foreground }}
        >
          {item.content}
        </div>
      ))}
    </div>
  );
};
