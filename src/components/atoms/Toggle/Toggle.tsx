import { theme, spacing, accessibility, fontFamilies, fontWeights, transitions } from '../../../tokens';
import React, { useId } from 'react';

export interface ToggleProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'type' | 'size' | 'role' | 'aria-checked'> {
  label?: string;
  size?: 'sm' | 'md';
}

const sizeStyles = {
  sm: {
    width: '40px',
    height: '24px',
    toggleWidth: '20px',
    toggleHeight: '20px',
  },
  md: {
    width: '56px',
    height: '32px',
    toggleWidth: '28px',
    toggleHeight: '28px',
  },
};

export const Toggle: React.FC<ToggleProps> = ({
  label,
  size = 'md',
  id,
  disabled,
  checked,
  style,
  'aria-label': ariaLabel,
  'aria-labelledby': ariaLabelledBy,
  ...props
}) => {
  const generatedId = useId();
  const toggleId = id || generatedId;
  const sizeConfig = sizeStyles[size];
  const normalizedLabel = typeof label === 'string' ? label.trim() : '';
  const hasLabel = normalizedLabel.length > 0;
  const Wrapper = hasLabel ? 'label' : 'div';

  return (
    <Wrapper
      {...(hasLabel ? { htmlFor: toggleId } : {})}
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: spacing.md,
        cursor: disabled ? 'not-allowed' : 'pointer',
        ...style,
      }}
    >
      <div
        style={{
          position: 'relative',
          display: 'inline-block',
          minHeight: accessibility.tapTargetMin,
          minWidth: '56px',
        }}
      >
        <input
          {...props}
          id={toggleId}
          type="checkbox"
          disabled={disabled}
          checked={checked}
          role="switch"
          aria-label={hasLabel ? normalizedLabel : ariaLabel}
          aria-labelledby={hasLabel ? undefined : ariaLabelledBy}
          aria-checked={checked}
          className="pk-toggle-input"
          style={{
            position: 'absolute',
            opacity: 0,
            inset: 0,
            width: '100%',
            height: '100%',
            margin: 0,
            zIndex: 1,
            cursor: disabled ? 'not-allowed' : 'pointer',
          }}
        />
        <span
          className="pk-toggle-track"
          style={{
            position: 'relative',
            display: 'inline-block',
            width: sizeConfig.width,
            height: sizeConfig.height,
            backgroundColor: theme.switchBackground,
            border: `2px solid ${theme.border}`,
            // Documented radius exception: a square switch reads as a checkbox.
            borderRadius: '12px',
            opacity: disabled ? 0.6 : 1,
            transition: transitions.fast,
          }}
        >
          <span
            className="pk-toggle-thumb"
            style={{
              position: 'absolute',
              top: '2px',
              left: '2px',
              width: sizeConfig.toggleWidth,
              height: sizeConfig.toggleHeight,
              display: 'block',
              backgroundColor: theme.card,
              borderRadius: '10px', // paired exception with the 12px track
              transition: transitions.fast,
              border: `1px solid ${theme.border}`,
            }}
          />
        </span>
      </div>
      {hasLabel && (
        <span
          style={{
            fontFamily: fontFamilies.body,
            fontSize: '14px',
            fontWeight: fontWeights.normal,
            color: theme.foreground,
            opacity: disabled ? 0.6 : 1,
            userSelect: 'none',
          }}
        >
          {normalizedLabel}
        </span>
      )}
    </Wrapper>
  );
};
