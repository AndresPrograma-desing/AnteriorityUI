import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import styles from './index.module.css';
import {
  SEGMENTED_SIZES,
  DEFAULT_SIZE,
  DEFAULT_FULL_WIDTH,
  DEFAULT_DISABLED,
  RIPPLE_DIAMETER_MULTIPLIER,
  MAX_ACTIVE_RIPPLES,
} from './constants';
import {
  normalizeSize,
  normalizeOptions,
  renderOptionIcon,
  findNextEnabledIndex,
} from './utils';

const useIsomorphicLayoutEffect =
  typeof window !== 'undefined' ? useLayoutEffect : useEffect;

const SIZE_CLASS = {
  small: styles.sizeSmall,
  medium: styles.sizeMedium,
  large: styles.sizeLarge,
};

function SegmentedControl({
  options = [],
  value,
  defaultValue,
  onChange,
  size = DEFAULT_SIZE,
  fullWidth = DEFAULT_FULL_WIDTH,
  disabled = DEFAULT_DISABLED,
  ariaLabel,
  bgColor,
  borderColor,
  activeBgColor,
  activeBorderColor,
  textColor,
  hoverTextColor,
  activeTextColor,
  rippleColor,
  className = '',
  style,
  ...props
}) {
  const normalizedOptions = normalizeOptions(options);
  const resolvedSize = normalizeSize(size);
  const isControlled = value !== undefined;

  const firstEnabled = normalizedOptions.find((opt) => !opt.disabled);
  const [internalValue, setInternalValue] = useState(
    defaultValue !== undefined ? defaultValue : firstEnabled?.value
  );

  const selectedValue = isControlled ? value : internalValue;
  const activeIndex = normalizedOptions.findIndex((opt) => opt.value === selectedValue);
  const optionsSignature = normalizedOptions
    .map((opt) => `${String(opt.value)}:${typeof opt.label === 'string' || typeof opt.label === 'number' ? opt.label : ''}`)
    .join('|');

  const trackRef = useRef(null);
  const buttonRefs = useRef([]);
  const rippleIdRef = useRef(0);

  const [indicator, setIndicator] = useState({
    left: 0,
    top: 0,
    width: 0,
    height: 0,
    ready: false,
    animated: false,
  });
  const [ripples, setRipples] = useState([]);

  const measureIndicator = useCallback((shouldAnimate = false) => {
    const activeBtn = buttonRefs.current[activeIndex];
    if (!activeBtn) {
      setIndicator((prev) => (prev.ready ? { ...prev, ready: false } : prev));
      return;
    }

    const next = {
      left: activeBtn.offsetLeft,
      top: activeBtn.offsetTop,
      width: activeBtn.offsetWidth,
      height: activeBtn.offsetHeight,
    };

    if (!next.width || !next.height) return;

    setIndicator((prev) => ({
      ...next,
      ready: true,
      animated: prev.ready ? shouldAnimate : false,
    }));
  }, [activeIndex]);

  useIsomorphicLayoutEffect(() => {
    measureIndicator(true);
  }, [measureIndicator, resolvedSize, fullWidth, optionsSignature]);

  useEffect(() => {
    if (!trackRef.current || typeof ResizeObserver === 'undefined') return undefined;
    const observer = new ResizeObserver(() => measureIndicator(false));
    observer.observe(trackRef.current);
    return () => observer.disconnect();
  }, [measureIndicator]);

  const spawnRipple = (optionValue, buttonEl, clientX, clientY) => {
    if (!buttonEl) return;
    if (
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }
    const rect = buttonEl.getBoundingClientRect();
    const x = clientX !== undefined ? clientX - rect.left : rect.width / 2;
    const y = clientY !== undefined ? clientY - rect.top : rect.height / 2;
    const diameter = Math.max(rect.width, rect.height) * RIPPLE_DIAMETER_MULTIPLIER;
    const id = ++rippleIdRef.current;
    setRipples((prev) => [
      ...prev.slice(-(MAX_ACTIVE_RIPPLES - 1)),
      { id, optionValue, x, y, diameter },
    ]);
  };

  const removeRipple = (id) => {
    setRipples((prev) => prev.filter((item) => item.id !== id));
  };

  const selectOption = (option, index, event) => {
    if (disabled || option.disabled) return;
    const btn = buttonRefs.current[index];
    const hasPointerCoords =
      event && typeof event.clientX === 'number' && (event.clientX !== 0 || event.clientY !== 0);
    spawnRipple(
      option.value,
      btn,
      hasPointerCoords ? event.clientX : undefined,
      hasPointerCoords ? event.clientY : undefined
    );
    if (!isControlled) setInternalValue(option.value);
    if (option.value !== selectedValue) {
      onChange?.(option.value, option);
    }
  };

  const handleKeyDown = (e, index) => {
    if (disabled) return;
    let nextIndex = -1;
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
      nextIndex = findNextEnabledIndex(normalizedOptions, index, 1);
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
      nextIndex = findNextEnabledIndex(normalizedOptions, index, -1);
    } else if (e.key === 'Home') {
      nextIndex = normalizedOptions.findIndex((opt) => !opt.disabled);
    } else if (e.key === 'End') {
      for (let i = normalizedOptions.length - 1; i >= 0; i -= 1) {
        if (!normalizedOptions[i].disabled) {
          nextIndex = i;
          break;
        }
      }
    }
    if (nextIndex !== -1) {
      e.preventDefault();
      selectOption(normalizedOptions[nextIndex], nextIndex);
      buttonRefs.current[nextIndex]?.focus();
    }
  };

  const colorVars = {
    ...(bgColor ? { '--segmented-bg': bgColor } : {}),
    ...(borderColor ? { '--segmented-border': borderColor } : {}),
    ...(activeBgColor ? { '--segmented-active-bg': activeBgColor } : {}),
    ...(activeBorderColor ? { '--segmented-active-border': activeBorderColor } : {}),
    ...(textColor ? { '--segmented-text': textColor } : {}),
    ...(hoverTextColor ? { '--segmented-hover-text': hoverTextColor } : {}),
    ...(activeTextColor ? { '--segmented-active-text': activeTextColor } : {}),
    ...(rippleColor ? { '--segmented-ripple-color': rippleColor } : {}),
    ...style,
  };

  const trackClasses = [
    styles.track,
    SIZE_CLASS[resolvedSize],
    fullWidth ? styles.fullWidth : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div
      ref={trackRef}
      role="radiogroup"
      aria-label={ariaLabel}
      aria-disabled={disabled || undefined}
      className={trackClasses}
      style={Object.keys(colorVars).length > 0 ? colorVars : undefined}
      {...props}
    >
      <span
        aria-hidden="true"
        className={[
          styles.indicator,
          indicator.ready ? styles.indicatorVisible : '',
          indicator.animated ? styles.indicatorAnimated : '',
        ]
          .filter(Boolean)
          .join(' ')}
        style={{
          width: `${indicator.width}px`,
          height: `${indicator.height}px`,
          transform: `translate3d(${indicator.left}px, ${indicator.top}px, 0)`,
        }}
      />
      {normalizedOptions.map((option, index) => {
        const isActive = option.value === selectedValue;
        const isOptionDisabled = disabled || Boolean(option.disabled);
        const iconNode = renderOptionIcon(option.icon, resolvedSize);
        const optionRipples = ripples.filter((r) => r.optionValue === option.value);

        return (
          <button
            key={String(option.value)}
            ref={(el) => { buttonRefs.current[index] = el; }}
            type="button"
            role="radio"
            aria-checked={isActive}
            tabIndex={isActive ? 0 : -1}
            disabled={isOptionDisabled}
            className={[
              styles.option,
              isActive ? styles.optionActive : '',
              isActive && !indicator.ready ? styles.optionActiveFallback : '',
            ]
              .filter(Boolean)
              .join(' ')}
            onClick={(e) => selectOption(option, index, e)}
            onKeyDown={(e) => handleKeyDown(e, index)}
          >
            {optionRipples.map((r) => (
              <span
                key={r.id}
                aria-hidden="true"
                className={styles.ripple}
                style={{
                  left: `${r.x}px`,
                  top: `${r.y}px`,
                  width: `${r.diameter}px`,
                  height: `${r.diameter}px`,
                }}
                onAnimationEnd={() => removeRipple(r.id)}
              />
            ))}
            <span className={styles.optionContent}>
              {iconNode && <span className={styles.icon}>{iconNode}</span>}
              <span>{option.label}</span>
            </span>
          </button>
        );
      })}
    </div>
  );
}

SegmentedControl.SIZES = SEGMENTED_SIZES;

export { SEGMENTED_SIZES as SIZES };
export default SegmentedControl;
