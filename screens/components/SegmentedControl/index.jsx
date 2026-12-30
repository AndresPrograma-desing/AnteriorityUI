import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { MoreHorizontal, Pin, PinOff } from 'lucide-react';
import styles from './index.module.css';
import ScrollBar from '../ScrollBar';
import OptionContextMenu from './components/OptionContextMenu';
import OverflowOptionsMenu from './components/OverflowOptionsMenu';
import { parseShortcut } from '../../../common/hooks/useKeyboardShortcut';
import {
  SEGMENTED_SIZES,
  SEGMENTED_OVERFLOW_MODES,
  VALID_OVERFLOW_MODES,
  DEFAULT_SIZE,
  DEFAULT_FULL_WIDTH,
  DEFAULT_DISABLED,
  DEFAULT_OVERFLOW_MODE,
  DEFAULT_OVERFLOW_LABEL,
  DEFAULT_PINNABLE,
  DEFAULT_MOVE_PINNED_TO_START,
  DEFAULT_SHOW_PIN_INDICATOR,
  DEFAULT_ENABLE_PIN_SHORTCUT,
  DEFAULT_PIN_LABEL,
  DEFAULT_UNPIN_LABEL,
  DEFAULT_PIN_SHORTCUT,
  RIPPLE_DIAMETER_MULTIPLIER,
  MAX_ACTIVE_RIPPLES,
} from './constants';
import {
  normalizeSize,
  normalizeOptions,
  renderOptionBadge,
  renderOptionIcon,
  renderPinIcon,
  orderOptionsWithPins,
  findNextEnabledIndex,
} from './utils';
import { extractUiConfigEnvelope, isPlainObject } from '../../../common/ui-config/index';

const useIsomorphicLayoutEffect =
  typeof window !== 'undefined' ? useLayoutEffect : useEffect;

const SIZE_CLASS = {
  small: styles.sizeSmall,
  medium: styles.sizeMedium,
  large: styles.sizeLarge,
};

const VIEWPORT_EDGE_PADDING = 12;

function findWidthConstrainingAncestor(node) {
  let current = node?.parentElement || null;
  while (current && current !== document.body && current !== document.documentElement) {
    const display = window.getComputedStyle(current).display;
    if (!display.startsWith('inline')) {
      return current;
    }
    current = current.parentElement;
  }
  return current;
}

function SegmentedControl({
  options: optionsProp,
  value,
  defaultValue,
  onChange,
  size: sizeProp,
  fullWidth: fullWidthProp,
  disabled: disabledProp,
  ariaLabel: ariaLabelProp,
  overflowMode: overflowModeProp,
  overflowIcon = MoreHorizontal,
  overflowLabel = DEFAULT_OVERFLOW_LABEL,
  overflowIconColor,
  overflowButtonProps,
  overflowPopoverProps,
  overflowItemButtonProps,
  overflowScrollBarProps,
  scrollBarProps,
  pinnable = DEFAULT_PINNABLE,
  pinnedValues,
  defaultPinnedValues,
  onPinChange,
  maxPinned,
  movePinnedToStart = DEFAULT_MOVE_PINNED_TO_START,
  showPinIndicator = DEFAULT_SHOW_PIN_INDICATOR,
  enablePinShortcut = DEFAULT_ENABLE_PIN_SHORTCUT,
  pinLabel = DEFAULT_PIN_LABEL,
  unpinLabel = DEFAULT_UNPIN_LABEL,
  pinShortcut = DEFAULT_PIN_SHORTCUT,
  pinShortcutLabel,
  pinIcon = Pin,
  unpinIcon = PinOff,
  optionActions,
  contextMenuProps,
  menuButtonProps,
  menuZIndex,
  badgeVariant,
  badgeAccentColor,
  badgeBgColor,
  badgeTextColor,
  badgeBorderColor,
  badgeIconColor,
  badgeProps,
  uiConfig,
  config,
  bgColor: bgColorProp,
  borderColor: borderColorProp,
  activeBgColor: activeBgColorProp,
  activeBorderColor: activeBorderColorProp,
  textColor: textColorProp,
  hoverTextColor: hoverTextColorProp,
  activeTextColor: activeTextColorProp,
  rippleColor,
  pinColor,
  menuBgColor,
  menuBorderColor,
  menuTextColor,
  menuMutedColor,
  menuHoverBgColor,
  menuDividerColor,
  menuShortcutBgColor,
  menuShortcutTextColor,
  menuDangerColor,
  menuDangerBgColor,
  className = '',
  style,
  ...props
}) {
  const uiRaw = uiConfig ?? config;
  const uiEnvelope = useMemo(() => extractUiConfigEnvelope(uiRaw), [uiRaw]);
  const uiObj = isPlainObject(uiRaw) ? uiRaw : {};
  const options = optionsProp ?? (Array.isArray(uiObj.options) ? uiObj.options : []);
  const size = sizeProp ?? uiObj.size ?? DEFAULT_SIZE;
  const fullWidth = fullWidthProp ?? uiObj.fullWidth ?? DEFAULT_FULL_WIDTH;
  const disabled = disabledProp ?? uiObj.disabled ?? DEFAULT_DISABLED;
  const ariaLabel = ariaLabelProp ?? uiObj.ariaLabel;
  const overflowMode = overflowModeProp ?? uiObj.overflowMode ?? DEFAULT_OVERFLOW_MODE;
  const bgColor = bgColorProp ?? uiEnvelope.colors?.bgColor;
  const borderColor = borderColorProp ?? uiEnvelope.colors?.borderColor;
  const activeBgColor = activeBgColorProp ?? uiEnvelope.colors?.activeBgColor;
  const activeBorderColor = activeBorderColorProp ?? uiEnvelope.colors?.activeBorderColor;
  const textColor = textColorProp ?? uiEnvelope.colors?.textColor;
  const hoverTextColor = hoverTextColorProp ?? uiEnvelope.colors?.hoverTextColor;
  const activeTextColor = activeTextColorProp ?? uiEnvelope.colors?.activeTextColor ?? uiEnvelope.colors?.accentColor;

  const badgeDefaults = useMemo(
    () => ({
      badgeVariant: badgeVariant ?? uiObj.badgeVariant,
      badgeAccentColor: badgeAccentColor ?? activeTextColor,
      badgeBgColor: badgeBgColor ?? uiEnvelope.colors?.badgeBgColor,
      badgeTextColor: badgeTextColor ?? uiEnvelope.colors?.badgeTextColor,
      badgeBorderColor: badgeBorderColor ?? uiEnvelope.colors?.badgeBorderColor,
      badgeIconColor: badgeIconColor ?? uiEnvelope.colors?.badgeIconColor,
      badgeProps,
    }),
    [
      badgeVariant,
      uiObj.badgeVariant,
      badgeAccentColor,
      activeTextColor,
      badgeBgColor,
      badgeTextColor,
      badgeBorderColor,
      badgeIconColor,
      uiEnvelope.colors,
      badgeProps,
    ]
  );

  const rawNormalizedOptions = useMemo(() => normalizeOptions(options), [options]);
  const resolvedSize = normalizeSize(size);
  const resolvedOverflowMode = VALID_OVERFLOW_MODES.includes(overflowMode)
    ? overflowMode
    : DEFAULT_OVERFLOW_MODE;
  const isMenuOverflow = resolvedOverflowMode === SEGMENTED_OVERFLOW_MODES.MENU;
  const isScrollOverflow = resolvedOverflowMode === SEGMENTED_OVERFLOW_MODES.SCROLL;

  const isControlled = value !== undefined;
  const isPinnedControlled = pinnedValues !== undefined;

  const firstEnabled = rawNormalizedOptions.find((opt) => !opt.disabled);
  const [internalValue, setInternalValue] = useState(
    defaultValue !== undefined ? defaultValue : firstEnabled?.value
  );

  const [internalPinnedValues, setInternalPinnedValues] = useState(() => {
    if (Array.isArray(defaultPinnedValues)) return defaultPinnedValues;
    return rawNormalizedOptions.filter((opt) => opt.pinned).map((opt) => opt.value);
  });

  const activePinnedValues = useMemo(() => {
    const source = isPinnedControlled ? pinnedValues : internalPinnedValues;
    return Array.isArray(source) ? source : [];
  }, [isPinnedControlled, pinnedValues, internalPinnedValues]);

  const pinnedSet = useMemo(() => new Set(activePinnedValues), [activePinnedValues]);

  const normalizedOptions = useMemo(
    () =>
      pinnable
        ? orderOptionsWithPins(rawNormalizedOptions, activePinnedValues, movePinnedToStart)
        : rawNormalizedOptions,
    [pinnable, rawNormalizedOptions, activePinnedValues, movePinnedToStart]
  );

  const selectedValue = isControlled ? value : internalValue;
  const optionsSignature = normalizedOptions
    .map(
      (opt) =>
        `${String(opt.value)}:${typeof opt.label === 'string' || typeof opt.label === 'number' ? opt.label : ''}:${
          pinnedSet.has(opt.value) ? '1' : '0'
        }`
    )
    .join('|');

  const rootRef = useRef(null);
  const trackRef = useRef(null);
  const scrollAreaRef = useRef(null);
  const measureTrackRef = useRef(null);
  const measureMoreRef = useRef(null);
  const overflowButtonRef = useRef(null);
  const buttonRefs = useRef([]);
  const rippleIdRef = useRef(0);

  const [visibleCount, setVisibleCount] = useState(normalizedOptions.length);
  const [hasHorizontalScroll, setHasHorizontalScroll] = useState(false);
  const [indicator, setIndicator] = useState({
    left: 0,
    top: 0,
    width: 0,
    height: 0,
    ready: false,
    animated: false,
  });
  const [ripples, setRipples] = useState([]);
  const [contextMenu, setContextMenu] = useState({
    open: false,
    optionValue: null,
    anchorEl: null,
  });

  const effectiveVisibleCount = isMenuOverflow
    ? Math.max(1, Math.min(visibleCount, normalizedOptions.length))
    : normalizedOptions.length;

  const visibleOptions = useMemo(
    () => normalizedOptions.slice(0, effectiveVisibleCount),
    [normalizedOptions, effectiveVisibleCount]
  );
  const overflowOptions = useMemo(
    () => (isMenuOverflow ? normalizedOptions.slice(effectiveVisibleCount) : []),
    [isMenuOverflow, normalizedOptions, effectiveVisibleCount]
  );

  const visibleActiveIndex = visibleOptions.findIndex((opt) => opt.value === selectedValue);
  const isActiveInOverflow =
    isMenuOverflow &&
    overflowOptions.length > 0 &&
    overflowOptions.some((opt) => opt.value === selectedValue);

  buttonRefs.current.length = visibleOptions.length;

  const closeContextMenu = useCallback(() => {
    setContextMenu((prev) => (prev.open ? { open: false, optionValue: null, anchorEl: null } : prev));
  }, []);

  const computeOverflow = useCallback(() => {
    if (!isMenuOverflow) {
      setVisibleCount(normalizedOptions.length);
      return;
    }

    const rootEl = rootRef.current;
    const measureEl = measureTrackRef.current;
    if (!rootEl || !measureEl || normalizedOptions.length <= 1) {
      setVisibleCount(normalizedOptions.length);
      return;
    }

    const rootRect = rootEl.getBoundingClientRect();
    const vw = document.documentElement.clientWidth || window.innerWidth;
    const viewportMax = Math.max(0, vw - rootRect.left - VIEWPORT_EDGE_PADDING);

    const container = findWidthConstrainingAncestor(rootEl);
    let containerMax = viewportMax;
    if (container) {
      const cStyle = window.getComputedStyle(container);
      const padLeft = parseFloat(cStyle.paddingLeft) || 0;
      const padRight = parseFloat(cStyle.paddingRight) || 0;
      const innerWidth = container.clientWidth - padLeft - padRight;
      if (innerWidth > 0) containerMax = innerWidth;
    }

    const availableWidth = Math.min(containerMax, viewportMax);
    if (availableWidth <= 0) return;

    const mStyle = window.getComputedStyle(measureEl);
    const trackChrome =
      (parseFloat(mStyle.paddingLeft) || 0) +
      (parseFloat(mStyle.paddingRight) || 0) +
      (parseFloat(mStyle.borderLeftWidth) || 0) +
      (parseFloat(mStyle.borderRightWidth) || 0);
    const gap = parseFloat(mStyle.columnGap || mStyle.gap) || 4;

    const optionEls = Array.from(measureEl.children).slice(0, normalizedOptions.length);
    const widths = optionEls.map((el) => el.getBoundingClientRect().width);
    if (widths.length === 0 || widths.some((w) => w <= 0)) return;

    const totalAll =
      trackChrome +
      widths.reduce((sum, w) => sum + w, 0) +
      gap * Math.max(0, widths.length - 1);

    if (totalAll <= availableWidth + 0.5) {
      setVisibleCount((prev) => (prev === normalizedOptions.length ? prev : normalizedOptions.length));
      return;
    }

    const moreWidth = measureMoreRef.current?.getBoundingClientRect().width || 36;
    let used = trackChrome + moreWidth;
    let count = 0;

    for (let i = 0; i < widths.length; i += 1) {
      const nextUsed = used + widths[i] + gap;
      if (nextUsed <= availableWidth + 0.5 || i === 0) {
        used = nextUsed;
        count = i + 1;
      } else {
        break;
      }
    }

    setVisibleCount((prev) => (prev === count ? prev : count));
  }, [isMenuOverflow, normalizedOptions.length]);

  useIsomorphicLayoutEffect(() => {
    computeOverflow();
  }, [computeOverflow, resolvedSize, fullWidth, optionsSignature, showPinIndicator]);

  useEffect(() => {
    if (!isMenuOverflow || !rootRef.current || typeof window === 'undefined') return undefined;
    const container = findWidthConstrainingAncestor(rootRef.current);
    const handleResize = () => computeOverflow();
    window.addEventListener('resize', handleResize);

    let observer;
    if (typeof ResizeObserver !== 'undefined' && container) {
      observer = new ResizeObserver(handleResize);
      observer.observe(container);
    }

    return () => {
      window.removeEventListener('resize', handleResize);
      observer?.disconnect();
    };
  }, [isMenuOverflow, computeOverflow]);

  const measureIndicator = useCallback((shouldAnimate = false) => {
    const trackEl = trackRef.current;
    const targetBtn = isActiveInOverflow
      ? overflowButtonRef.current
      : buttonRefs.current[visibleActiveIndex];

    if (!trackEl || !targetBtn) {
      setIndicator((prev) => (prev.ready ? { ...prev, ready: false } : prev));
      return;
    }

    const trackRect = trackEl.getBoundingClientRect();
    const btnRect = targetBtn.getBoundingClientRect();
    if (!btnRect.width || !btnRect.height) return;

    const tStyle = window.getComputedStyle(trackEl);
    const borderLeft = parseFloat(tStyle.borderLeftWidth) || 0;
    const borderTop = parseFloat(tStyle.borderTopWidth) || 0;

    const next = {
      left: btnRect.left - trackRect.left - borderLeft,
      top: btnRect.top - trackRect.top - borderTop,
      width: btnRect.width,
      height: btnRect.height,
    };

    setIndicator((prev) => ({
      ...next,
      ready: true,
      animated: prev.ready ? shouldAnimate : false,
    }));
  }, [visibleActiveIndex, isActiveInOverflow]);

  useIsomorphicLayoutEffect(() => {
    measureIndicator(true);
  }, [measureIndicator, resolvedSize, fullWidth, optionsSignature, effectiveVisibleCount, isActiveInOverflow]);

  useEffect(() => {
    if (!trackRef.current || typeof ResizeObserver === 'undefined') return undefined;
    const observer = new ResizeObserver(() => measureIndicator(false));
    observer.observe(trackRef.current);
    return () => observer.disconnect();
  }, [measureIndicator]);

  // En modo scroll, detecta si realmente hay desborde horizontal para reservar espacio debajo
  // de la pista y que la barra del ScrollBar nunca se superponga a las opciones.
  useEffect(() => {
    if (!isScrollOverflow) {
      setHasHorizontalScroll(false);
      return undefined;
    }

    const syncScrollOverflow = () => {
      const el = scrollAreaRef.current;
      if (!el) return;
      const overflowing = el.scrollWidth > el.clientWidth + 1;
      setHasHorizontalScroll((prev) => (prev === overflowing ? prev : overflowing));
    };

    syncScrollOverflow();

    if (typeof ResizeObserver === 'undefined') {
      window.addEventListener('resize', syncScrollOverflow);
      return () => window.removeEventListener('resize', syncScrollOverflow);
    }

    const observer = new ResizeObserver(syncScrollOverflow);
    if (scrollAreaRef.current) observer.observe(scrollAreaRef.current);
    if (trackRef.current) observer.observe(trackRef.current);
    return () => observer.disconnect();
  }, [isScrollOverflow, optionsSignature, resolvedSize, fullWidth]);

  // En modo scroll, desplaza suavemente la opción activa a la vista al seleccionarla.
  useEffect(() => {
    if (!isScrollOverflow || visibleActiveIndex < 0) return;
    const activeBtn = buttonRefs.current[visibleActiveIndex];
    activeBtn?.scrollIntoView?.({ behavior: 'smooth', inline: 'nearest', block: 'nearest' });
  }, [isScrollOverflow, visibleActiveIndex]);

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
    const btn = typeof index === 'number' ? buttonRefs.current[index] : null;
    if (btn) {
      const hasPointerCoords =
        event && typeof event.clientX === 'number' && (event.clientX !== 0 || event.clientY !== 0);
      spawnRipple(
        option.value,
        btn,
        hasPointerCoords ? event.clientX : undefined,
        hasPointerCoords ? event.clientY : undefined
      );
    }
    if (!isControlled) setInternalValue(option.value);
    if (option.value !== selectedValue) {
      onChange?.(option.value, option);
    }
  };

  const canPinOption = (option) => {
    if (!pinnable || disabled || !option || option.disabled || option.pinnable === false) return false;
    return true;
  };

  const togglePinOption = useCallback(
    (option) => {
      if (!pinnable || disabled || !option || option.disabled || option.pinnable === false) return;
      const isCurrentlyPinned = pinnedSet.has(option.value);
      let nextPinned;

      if (isCurrentlyPinned) {
        nextPinned = activePinnedValues.filter((val) => val !== option.value);
      } else if (typeof maxPinned === 'number' && maxPinned > 0 && activePinnedValues.length >= maxPinned) {
        if (maxPinned === 1) {
          nextPinned = [option.value];
        } else {
          return;
        }
      } else {
        nextPinned = [...activePinnedValues, option.value];
      }

      if (!isPinnedControlled) {
        setInternalPinnedValues(nextPinned);
      }
      onPinChange?.(nextPinned, option, !isCurrentlyPinned);
    },
    [pinnable, disabled, pinnedSet, activePinnedValues, maxPinned, isPinnedControlled, onPinChange]
  );

  const hasContextMenuFeature = Boolean(pinnable || optionActions);

  const openContextMenuForOption = (option, anchorEl) => {
    if (!hasContextMenuFeature || disabled || option.disabled || !anchorEl) return;
    setContextMenu({
      open: true,
      optionValue: option.value,
      anchorEl,
    });
  };

  const handleContextMenu = (event, option, index) => {
    if (!hasContextMenuFeature || disabled || option.disabled) return;
    event.preventDefault();
    openContextMenuForOption(option, buttonRefs.current[index] || event.currentTarget);
  };

  const handleOverflowOptionContextMenu = (event, option) => {
    if (!hasContextMenuFeature || disabled || option.disabled) return;
    openContextMenuForOption(option, overflowButtonRef.current || trackRef.current);
  };

  const parsedPinShortcut = useMemo(
    () => (enablePinShortcut && pinShortcut ? parseShortcut(pinShortcut) : null),
    [enablePinShortcut, pinShortcut]
  );

  const handleKeyDown = (e, index) => {
    if (disabled) return;
    const currentOption = visibleOptions[index];

    if (
      !contextMenu.open &&
      pinnable &&
      parsedPinShortcut &&
      canPinOption(currentOption) &&
      e.key?.toLowerCase() === parsedPinShortcut.key.toLowerCase() &&
      Boolean(e.ctrlKey || e.metaKey) === parsedPinShortcut.ctrlOrMeta &&
      e.shiftKey === parsedPinShortcut.shift &&
      e.altKey === parsedPinShortcut.alt
    ) {
      e.preventDefault();
      togglePinOption(currentOption);
      return;
    }

    if (hasContextMenuFeature && (e.key === 'ContextMenu' || (e.shiftKey && e.key === 'F10'))) {
      e.preventDefault();
      openContextMenuForOption(currentOption, buttonRefs.current[index]);
      return;
    }

    let nextIndex = -1;
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
      nextIndex = findNextEnabledIndex(visibleOptions, index, 1);
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
      nextIndex = findNextEnabledIndex(visibleOptions, index, -1);
    } else if (e.key === 'Home') {
      nextIndex = visibleOptions.findIndex((opt) => !opt.disabled);
    } else if (e.key === 'End') {
      for (let i = visibleOptions.length - 1; i >= 0; i -= 1) {
        if (!visibleOptions[i].disabled) {
          nextIndex = i;
          break;
        }
      }
    }
    if (nextIndex !== -1) {
      e.preventDefault();
      selectOption(visibleOptions[nextIndex], nextIndex);
      buttonRefs.current[nextIndex]?.focus();
    }
  };

  const activeMenuOption = contextMenu.open
    ? normalizedOptions.find((opt) => opt.value === contextMenu.optionValue) || null
    : null;

  const menuItems = useMemo(() => {
    if (!activeMenuOption) return [];
    const isPinned = pinnedSet.has(activeMenuOption.value);
    const isActive = activeMenuOption.value === selectedValue;
    const items = [];

    if (canPinOption(activeMenuOption)) {
      const pinLimitReached =
        !isPinned &&
        typeof maxPinned === 'number' &&
        maxPinned > 1 &&
        activePinnedValues.length >= maxPinned;

      items.push({
        id: '__pin__',
        label: isPinned ? unpinLabel : pinLabel,
        icon: isPinned ? unpinIcon : pinIcon,
        shortcut: enablePinShortcut ? pinShortcut : undefined,
        shortcutLabel: enablePinShortcut ? pinShortcutLabel : undefined,
        disabled: pinLimitReached,
        onClick: () => togglePinOption(activeMenuOption),
      });
    }

    const extraActions =
      typeof optionActions === 'function'
        ? optionActions(activeMenuOption, {
            isPinned,
            isActive,
            togglePin: () => togglePinOption(activeMenuOption),
            closeMenu: closeContextMenu,
          })
        : Array.isArray(optionActions)
          ? optionActions
          : [];

    if (Array.isArray(extraActions) && extraActions.length > 0) {
      extraActions.forEach((action, idx) => {
        if (!action) return;
        items.push({
          ...action,
          dividerBefore: action.dividerBefore ?? (idx === 0 && items.length > 0),
          onClick: (event) =>
            action.onClick?.(activeMenuOption, {
              event,
              isPinned,
              isActive,
              togglePin: () => togglePinOption(activeMenuOption),
              closeMenu: closeContextMenu,
            }),
        });
      });
    }

    return items;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    activeMenuOption,
    pinnedSet,
    selectedValue,
    maxPinned,
    activePinnedValues.length,
    pinLabel,
    unpinLabel,
    pinIcon,
    unpinIcon,
    pinShortcut,
    pinShortcutLabel,
    enablePinShortcut,
    optionActions,
    togglePinOption,
    closeContextMenu,
  ]);

  const menuTitle =
    activeMenuOption && (typeof activeMenuOption.label === 'string' || typeof activeMenuOption.label === 'number')
      ? String(activeMenuOption.label)
      : undefined;

  const colorVars = {
    ...(bgColor ? { '--segmented-bg': bgColor } : {}),
    ...(borderColor ? { '--segmented-border': borderColor } : {}),
    ...(activeBgColor ? { '--segmented-active-bg': activeBgColor } : {}),
    ...(activeBorderColor ? { '--segmented-active-border': activeBorderColor } : {}),
    ...(textColor ? { '--segmented-text': textColor } : {}),
    ...(hoverTextColor ? { '--segmented-hover-text': hoverTextColor } : {}),
    ...(activeTextColor ? { '--segmented-active-text': activeTextColor } : {}),
    ...(rippleColor ? { '--segmented-ripple-color': rippleColor } : {}),
    ...(pinColor ? { '--segmented-pin-color': pinColor } : {}),
    ...style,
  };

  const trackClasses = [
    styles.track,
    SIZE_CLASS[resolvedSize],
    fullWidth ? styles.fullWidth : '',
    isMenuOverflow ? styles.trackMenuMode : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  const trackElement = (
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
      {visibleOptions.map((option, index) => {
        const isActive = option.value === selectedValue;
        const isPinned = pinnable && pinnedSet.has(option.value);
        const isContextOpen = contextMenu.open && contextMenu.optionValue === option.value;
        const isOptionDisabled = disabled || Boolean(option.disabled);
        const iconNode = renderOptionIcon(option.icon, resolvedSize);
        const pinNode = isPinned && showPinIndicator ? renderPinIcon(pinIcon, resolvedSize) : null;
        const optionRipples = ripples.filter((r) => r.optionValue === option.value);

        return (
          <button
            key={String(option.value)}
            ref={(el) => { buttonRefs.current[index] = el; }}
            type="button"
            role="radio"
            aria-checked={isActive}
            data-pinned={isPinned ? 'true' : undefined}
            tabIndex={isActive || (isActiveInOverflow && index === 0) ? 0 : -1}
            disabled={isOptionDisabled}
            className={[
              styles.option,
              isActive ? styles.optionActive : '',
              isActive && !indicator.ready ? styles.optionActiveFallback : '',
              isContextOpen ? styles.optionContextOpen : '',
            ]
              .filter(Boolean)
              .join(' ')}
            onClick={(e) => selectOption(option, index, e)}
            onContextMenu={(e) => handleContextMenu(e, option, index)}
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
              {renderOptionBadge(option, badgeDefaults)}
              {pinNode && <span className={styles.pinBadge}>{pinNode}</span>}
            </span>
          </button>
        );
      })}

      {isMenuOverflow && overflowOptions.length > 0 && (
        <OverflowOptionsMenu
          options={overflowOptions}
          selectedValue={selectedValue}
          pinnedSet={pinnedSet}
          showPinIndicator={showPinIndicator}
          pinIcon={pinIcon}
          size={resolvedSize}
          disabled={disabled}
          isActiveInOverflow={isActiveInOverflow}
          onSelectOption={(opt, event) => selectOption(opt, null, event)}
          onOptionContextMenu={hasContextMenuFeature ? handleOverflowOptionContextMenu : undefined}
          overflowIcon={overflowIcon}
          overflowLabel={overflowLabel}
          triggerRef={overflowButtonRef}
          triggerClassName={`${styles.option} ${styles.overflowButton} ${isActiveInOverflow ? styles.optionActive : ''}`.trim()}
          buttonProps={overflowButtonProps}
          popoverProps={overflowPopoverProps}
          itemButtonProps={overflowItemButtonProps}
          scrollBarProps={overflowScrollBarProps}
          menuBgColor={menuBgColor ?? bgColor}
          menuBorderColor={menuBorderColor ?? borderColor}
          menuTextColor={menuTextColor ?? hoverTextColor}
          menuMutedColor={menuMutedColor ?? textColor}
          menuHoverBgColor={menuHoverBgColor ?? activeBgColor}
          triggerTextColor={textColor}
          triggerHoverTextColor={hoverTextColor}
          overflowIconColor={overflowIconColor}
          activeTextColor={activeTextColor}
          pinColor={pinColor ?? activeTextColor}
          badgeDefaults={badgeDefaults}
          zIndex={menuZIndex}
        />
      )}
    </div>
  );

  return (
    <>
      <div
        ref={rootRef}
        className={`${styles.root} ${fullWidth ? styles.rootFullWidth : ''}`.trim()}
      >
        {isMenuOverflow && (
          <div className={styles.measureContainer} aria-hidden="true">
            <div
              ref={measureTrackRef}
              className={`${styles.measureTrack} ${SIZE_CLASS[resolvedSize]}`}
            >
              {normalizedOptions.map((option) => {
                const isPinned = pinnable && pinnedSet.has(option.value);
                const iconNode = renderOptionIcon(option.icon, resolvedSize);
                const pinNode = isPinned && showPinIndicator ? renderPinIcon(pinIcon, resolvedSize) : null;
                return (
                  <span key={String(option.value)} className={styles.option}>
                    <span className={styles.optionContent}>
                      {iconNode && <span className={styles.icon}>{iconNode}</span>}
                      <span>{option.label}</span>
                      {renderOptionBadge(option, badgeDefaults)}
                      {pinNode && <span className={styles.pinBadge}>{pinNode}</span>}
                    </span>
                  </span>
                );
              })}
              <span ref={measureMoreRef} className={`${styles.option} ${styles.overflowButton}`}>
                {renderOptionIcon(overflowIcon, resolvedSize)}
              </span>
            </div>
          </div>
        )}

        {isScrollOverflow ? (
          <ScrollBar
            horizontal
            vertical={false}
            {...scrollBarProps}
            scrollAreaRef={(node) => {
              scrollAreaRef.current = node;
              if (typeof scrollBarProps?.scrollAreaRef === 'function') {
                scrollBarProps.scrollAreaRef(node);
              } else if (scrollBarProps?.scrollAreaRef) {
                scrollBarProps.scrollAreaRef.current = node;
              }
            }}
            className={`${styles.scrollRoot} ${fullWidth ? styles.scrollRootFullWidth : ''} ${scrollBarProps?.className || ''}`.trim()}
            contentClassName={`${hasHorizontalScroll ? styles.scrollContentOverflowing : ''} ${scrollBarProps?.contentClassName || ''}`.trim()}
          >
            {trackElement}
          </ScrollBar>
        ) : (
          trackElement
        )}
      </div>

      {hasContextMenuFeature && menuItems.length > 0 && (
        <OptionContextMenu
          open={Boolean(contextMenu.open && activeMenuOption)}
          anchorEl={contextMenu.anchorEl}
          boundaryEl={trackRef.current}
          title={menuTitle}
          items={menuItems}
          onClose={closeContextMenu}
          popoverProps={contextMenuProps}
          buttonProps={menuButtonProps}
          menuBgColor={menuBgColor ?? bgColor}
          menuBorderColor={menuBorderColor ?? borderColor}
          menuTextColor={menuTextColor ?? hoverTextColor}
          menuMutedColor={menuMutedColor ?? textColor}
          menuHoverBgColor={menuHoverBgColor ?? activeBgColor}
          menuDividerColor={menuDividerColor ?? borderColor}
          menuShortcutBgColor={menuShortcutBgColor}
          menuShortcutTextColor={menuShortcutTextColor}
          menuDangerColor={menuDangerColor}
          menuDangerBgColor={menuDangerBgColor}
          pinColor={pinColor ?? activeTextColor}
          zIndex={menuZIndex}
        />
      )}
    </>
  );
}

SegmentedControl.SIZES = SEGMENTED_SIZES;
SegmentedControl.OVERFLOW_MODES = SEGMENTED_OVERFLOW_MODES;

export { SEGMENTED_SIZES as SIZES, SEGMENTED_OVERFLOW_MODES as OVERFLOW_MODES };
export default SegmentedControl;
