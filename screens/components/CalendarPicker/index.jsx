import React, { useState, useEffect, useLayoutEffect, useRef, useCallback, useMemo } from 'react';
import { createPortal } from 'react-dom';
import { format, isSameDay, isBefore, setMonth, setYear } from 'date-fns';
import { CalendarDays } from 'lucide-react';
import styles from './index.module.css';
import TextField from '../Material-UI/Components/TextField/index';
import { UNDERLINE_VARIANT, underlineSx } from '../../../common/utils/underlineSx';
import {
  CALENDAR_VARIANTS,
  COMPACT_POPOVER_WIDTH,
  DEFAULT_CALENDAR_VARIANT,
  DEFAULT_COMPACT_SHOW_FOOTER,
  DEFAULT_NAV_MODE,
  DEFAULT_INPUT_VARIANT,
  DEFAULT_SELECTED_VARIANT,
  DEFAULT_SHOW_FOOTER,
  DEFAULT_WEEK_STARTS_ON,
  DEFAULT_DATE_FORMAT,
  DEFAULT_POPOVER_Z_INDEX,
  NAV_MODES,
} from './Constants';
import {
  parseValueToDate,
  parseBoundDate,
  parseManualDateInput,
  parseManualRangeInput,
  isDayDisabled,
  clampDateToRange,
  canNavigatePrevMonth,
  canNavigateNextMonth,
  canNavigatePrevYear,
  canNavigateNextYear,
  stepCalendarDate,
  resolveMonths,
  resolveMonthsShort,
  resolveWeekdays,
  resolveWeekdaysAbbr,
  resolveLabels,
  isCompactCalendarVariant,
  isInlineCalendarVariant,
  resolveCalendarThemeColors,
  extractCalendarUiConfig,
  getDaysForMonth,
  computeCalendarPopoverPosition,
} from './utils';
import {
  findAdjacentAvailableDate,
  formatLocalDateToIso,
  formatMonthKey,
  getFilteredMonths,
  normalizeAvailabilityConstraints,
  normalizeDaysSchema,
  resolveDayCellState,
  resolveDayConfig,
  snapDateToAvailableMonth,
} from './daySchemaUtils';
import {
  DEFAULT_TOP_OPTIONS_POPOVER_MAX_HEIGHT,
  TOP_OPTIONS_SELECTION_MODES,
  TOP_OPTIONS_DISPLAY_MODES,
  TOP_OPTIONS_POPOVER_DATA_ATTR,
} from './components/CalendarTopOptions/constants';
import {
  normalizeTopOptionsSchema,
  resolveInitialTopOptionsSelection,
  getSelectedTopOptionSet,
  resolveNextTopOptionsSelection,
} from './components/CalendarTopOptions/utils';
import { CalendarGrid, AgendaGrid, CalendarTopOptions } from './components/index';

const useIsomorphicLayoutEffect =
  typeof window !== 'undefined' ? useLayoutEffect : useEffect;

const CalendarPicker = ({
  label,
  name,
  value,
  onChange,
  required = false,
  requiredColor,
  disabled = false,
  readOnly = false,
  range,
  minDate,
  maxDate,
  months,
  monthsShort,
  weekdays,
  weekdaysAbbr,
  weekStartsOn = DEFAULT_WEEK_STARTS_ON,
  labels,
  moonPhaseLabels,
  dateFormat = DEFAULT_DATE_FORMAT,
  theme,
  uiConfig,
  config,
  inputVariant = DEFAULT_INPUT_VARIANT,
  lineColor,
  lineFocusColor,
  selectedVariant = DEFAULT_SELECTED_VARIANT,
  inputSx,
  iconColor,
  inputBgColor,
  inputTextColor,
  inputBorderColor,
  inputLabelColor,
  textFieldProps,
  selectedColor,
  selectedTextColor,
  rangeBgColor,
  rangeTextColor,
  accentColor,
  todayColor,
  todayBgColor,
  bgColor,
  textColor,
  headerTextColor,
  mutedColor,
  mutedBgColor,
  borderColor,
  hoverColor,
  dayTextColor,
  dayHoverTextColor,
  otherMonthColor,
  disabledDayColor,
  weekdayColor,
  weekdayBgColor,
  footerBorderColor,
  navButtonColor,
  navButtonBgColor,
  navButtonHoverBgColor,
  navButtonProps,
  clearButtonColor,
  clearButtonProps,
  todayButtonColor,
  todayButtonProps,
  confirmButtonColor,
  confirmButtonTextColor,
  confirmButtonProps,
  segmentedBgColor,
  segmentedBorderColor,
  segmentedActiveBgColor,
  segmentedActiveBorderColor,
  segmentedTextColor,
  segmentedHoverTextColor,
  segmentedActiveTextColor,
  segmentedRippleColor,
  segmentedControlProps,
  selectorProps,
  holidayColor,
  holidayBorderColor,
  tooltipBgColor,
  tooltipTextColor,
  moonPhaseColor,
  selectorsPopperZIndex,
  popoverZIndex = DEFAULT_POPOVER_Z_INDEX,
  usePortal = true,
  variant,
  showFooter,
  open,
  defaultOpen = false,
  onOpenChange,
  onClose,
  trigger,
  children,
  renderDay,
  daysSchema,
  availableYears,
  availableMonths,
  loading = false,
  autoSkeletonOnMonthMismatch = true,
  onVisibleMonthChange,
  onLoadMonth,
  cacheLoadedMonths = true,
  onDaySchemaClick,
  skeletonProps,
  country,
  showHolidays,
  extraHolidays,
  showMoonPhases,
  topOptions,
  topOptionsTitle,
  topOptionsDisplay,
  topOptionsTriggerLabel,
  topOptionsTriggerIcon,
  topOptionsOpen,
  defaultTopOptionsOpen = false,
  onTopOptionsOpenChange,
  topOptionsCountLabel,
  showTopOptionsCount,
  topOptionsSelectionMode,
  selectedTopOptions,
  defaultSelectedTopOptions,
  onTopOptionsChange,
  onTopOptionAction,
  showTopOptionsCheckIcon,
  topOptionsCheckIcon,
  showTopOptionsDivider,
  topOptionsChipSize,
  topOptionsChipRadius,
  topOptionsChipProps,
  topOptionsTriggerProps,
  topOptionsPopoverProps,
  topOptionsScrollBarProps,
  topOptionsSearchable,
  topOptionsSearchPlaceholder,
  topOptionsEmptySearchText,
  topOptionsColumns,
  topOptionsSearchProps,
  topOptionsPopoverWidth,
  topOptionsPopoverMaxHeight = DEFAULT_TOP_OPTIONS_POPOVER_MAX_HEIGHT,
  topOptionsTitleColor,
  topOptionsBgColor,
  topOptionsDividerColor,
  topOptionsPopoverBgColor,
  topOptionsPopoverTextColor,
  topOptionsPopoverBorderColor,
  topOptionsTriggerBgColor,
  topOptionsTriggerTextColor,
  topOptionsTriggerBorderColor,
  topOptionsTriggerHoverBgColor,
  topOptionsTriggerIconColor,
  topOptionsBadgeBgColor,
  topOptionsBadgeTextColor,
  topOptionsCountBgColor,
  topOptionsCountTextColor,
  topOptionsCountBorderColor,
  topOptionBgColor,
  topOptionTextColor,
  topOptionBorderColor,
  topOptionIconColor,
  topOptionHoverBgColor,
  topOptionHoverBorderColor,
  topOptionHoverTextColor,
  topOptionActiveColor,
  topOptionActiveBgColor,
  topOptionActiveTextColor,
  topOptionActiveBorderColor,
  topOptionActiveIconColor,
  topOptionsStyle,
  className = '',
  style
}) => {
  const uiCfg = useMemo(
    () => extractCalendarUiConfig(uiConfig ?? config, daysSchema),
    [uiConfig, config, daysSchema]
  );

  const resolvedVariant = variant ?? uiCfg.variant ?? DEFAULT_CALENDAR_VARIANT;
  const isCompact = isCompactCalendarVariant(resolvedVariant);
  const isCompactInline = resolvedVariant === CALENDAR_VARIANTS.COMPACT_INLINE;
  const isAgendaInline = resolvedVariant === CALENDAR_VARIANTS.INLINE;
  const isInline = isInlineCalendarVariant(resolvedVariant);

  const resolvedTheme = theme ?? uiCfg.theme;
  const resolvedRange = range ?? uiCfg.range ?? false;
  const resolvedShowFooter =
    showFooter ?? uiCfg.showFooter ?? (isCompact ? DEFAULT_COMPACT_SHOW_FOOTER : DEFAULT_SHOW_FOOTER);
  const resolvedLabel = label ?? uiCfg.label;

  const themeColors = useMemo(
    () => resolveCalendarThemeColors({ theme: resolvedTheme, isCompact }),
    [resolvedTheme, isCompact]
  );

  const pickColor = (propVal, key) => propVal ?? uiCfg.colors?.[key] ?? themeColors[key];

  const resolvedBgColor = pickColor(bgColor, 'bgColor');
  const resolvedBorderColor = pickColor(borderColor, 'borderColor');
  const resolvedTextColor = pickColor(textColor, 'textColor');
  const resolvedHeaderTextColor = pickColor(headerTextColor, 'headerTextColor');
  const resolvedMutedColor = pickColor(mutedColor, 'mutedColor');
  const resolvedMutedBgColor = pickColor(mutedBgColor, 'mutedBgColor');
  const resolvedHoverColor = pickColor(hoverColor, 'hoverColor');
  const resolvedSelectedColor = pickColor(selectedColor, 'selectedColor');
  const resolvedSelectedTextColor = pickColor(selectedTextColor, 'selectedTextColor');
  const resolvedRangeBgColor = pickColor(rangeBgColor, 'rangeBgColor');
  const resolvedRangeTextColor = pickColor(rangeTextColor, 'rangeTextColor');
  const resolvedAccentColor = pickColor(accentColor, 'accentColor');
  const resolvedTodayColor = pickColor(todayColor, 'todayColor');
  const resolvedTodayBgColor = pickColor(todayBgColor, 'todayBgColor');
  const resolvedWeekdayColor = pickColor(weekdayColor, 'weekdayColor');
  const resolvedWeekdayBgColor = pickColor(weekdayBgColor, 'weekdayBgColor');
  const resolvedDayTextColor = pickColor(dayTextColor, 'dayTextColor');
  const resolvedDayHoverTextColor = pickColor(dayHoverTextColor, 'dayHoverTextColor');
  const resolvedOtherMonthColor = pickColor(otherMonthColor, 'otherMonthColor');
  const resolvedDisabledDayColor = pickColor(disabledDayColor, 'disabledDayColor');
  const resolvedFooterBorderColor = pickColor(footerBorderColor, 'footerBorderColor');
  const resolvedNavButtonColor = pickColor(navButtonColor, 'navButtonColor');
  const resolvedNavButtonBgColor = pickColor(navButtonBgColor, 'navButtonBgColor');
  const resolvedNavButtonHoverBgColor = pickColor(navButtonHoverBgColor, 'navButtonHoverBgColor');
  const resolvedClearButtonColor = pickColor(clearButtonColor, 'clearButtonColor');
  const resolvedTodayButtonColor = pickColor(todayButtonColor, 'todayButtonColor');
  const resolvedConfirmButtonColor = pickColor(confirmButtonColor, 'confirmButtonColor');
  const resolvedConfirmButtonTextColor = pickColor(confirmButtonTextColor, 'confirmButtonTextColor');
  const resolvedIconColor = pickColor(iconColor, 'iconColor');
  const resolvedInputBgColor = pickColor(inputBgColor, 'inputBgColor');
  const resolvedInputTextColor = pickColor(inputTextColor, 'inputTextColor');
  const resolvedInputBorderColor = pickColor(inputBorderColor, 'inputBorderColor');
  const resolvedInputLabelColor = pickColor(inputLabelColor, 'inputLabelColor');

  const parsedMinDate = parseBoundDate(minDate);
  const parsedMaxDate = parseBoundDate(maxDate);
  const minTime = parsedMinDate ? parsedMinDate.getTime() : null;
  const maxTime = parsedMaxDate ? parsedMaxDate.getTime() : null;

  const rangeValue = resolvedRange && value && typeof value === 'object' ? value : { start: '', end: '' };
  const rangeStart = resolvedRange ? parseValueToDate(rangeValue.start) : null;
  const rangeEnd = resolvedRange ? parseValueToDate(rangeValue.end) : null;
  const selectedDate = !resolvedRange ? parseValueToDate(value) : null;

  const monthCacheRef = useRef(new Map());
  const loadRequestIdRef = useRef(0);
  const lastNotifiedMonthKeyRef = useRef(null);
  const [loadedMonthMap, setLoadedMonthMap] = useState({});
  const [isAsyncMonthLoading, setIsAsyncMonthLoading] = useState(false);

  const baseAvailability = useMemo(
    () =>
      normalizeAvailabilityConstraints({
        daysSchema,
        availableYears,
        availableMonths,
      }),
    [daysSchema, availableYears, availableMonths]
  );

  const resolveAnchorDate = () => {
    const picked = resolvedRange ? (rangeStart || rangeEnd) : selectedDate;
    return snapDateToAvailableMonth(
      picked || new Date(),
      parsedMinDate,
      parsedMaxDate,
      baseAvailability
    );
  };

  const [currentDate, setCurrentDate] = useState(resolveAnchorDate);
  const [navMode, setNavMode] = useState(DEFAULT_NAV_MODE);
  const effectiveNavMode = isCompact ? NAV_MODES.MONTH : navMode;

  const normalizedTopOptions = useMemo(
    () => normalizeTopOptionsSchema(topOptions, {
      title: topOptionsTitle,
      triggerLabel: topOptionsTriggerLabel,
      displayMode: topOptionsDisplay,
      selectionMode: topOptionsSelectionMode,
      showCheckIcon: showTopOptionsCheckIcon,
      showCount: showTopOptionsCount,
      divider: showTopOptionsDivider,
      searchable: topOptionsSearchable,
      searchPlaceholder: topOptionsSearchPlaceholder,
      emptySearchText: topOptionsEmptySearchText,
      columns: topOptionsColumns,
    }),
    [
      topOptions,
      topOptionsTitle,
      topOptionsTriggerLabel,
      topOptionsDisplay,
      topOptionsSelectionMode,
      showTopOptionsCheckIcon,
      showTopOptionsCount,
      showTopOptionsDivider,
      topOptionsSearchable,
      topOptionsSearchPlaceholder,
      topOptionsEmptySearchText,
      topOptionsColumns,
    ]
  );
  const hasTopOptions = Boolean(normalizedTopOptions && normalizedTopOptions.options.length > 0);
  const isTopOptionsPopoverMode =
    hasTopOptions && normalizedTopOptions.displayMode !== TOP_OPTIONS_DISPLAY_MODES.INLINE;
  const isTopOptionsInlineMode =
    hasTopOptions && normalizedTopOptions.displayMode === TOP_OPTIONS_DISPLAY_MODES.INLINE;
  const isTopOptionsControlled = selectedTopOptions !== undefined;
  const hasInteractedTopOptionsRef = useRef(false);
  const [uncontrolledTopOptions, setUncontrolledTopOptions] = useState(() =>
    resolveInitialTopOptionsSelection(normalizedTopOptions, defaultSelectedTopOptions)
  );

  // Si el schema llega asíncrono y el usuario todavía no interactuó, sincroniza la selección inicial.
  useEffect(() => {
    if (isTopOptionsControlled || hasInteractedTopOptionsRef.current) return;
    setUncontrolledTopOptions(
      resolveInitialTopOptionsSelection(normalizedTopOptions, defaultSelectedTopOptions)
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isTopOptionsControlled, topOptions]);

  const activeTopOptionSelection = isTopOptionsControlled
    ? selectedTopOptions
    : uncontrolledTopOptions;

  const selectedTopOptionSet = useMemo(
    () => getSelectedTopOptionSet(activeTopOptionSelection, normalizedTopOptions?.selectionMode),
    [activeTopOptionSelection, normalizedTopOptions?.selectionMode]
  );
  const isOpenControlled = open !== undefined;
  const [uncontrolledOpen, setUncontrolledOpen] = useState(defaultOpen);
  const isOpen = isOpenControlled ? Boolean(open) : uncontrolledOpen;
  const isOpenRef = useRef(isOpen);
  isOpenRef.current = isOpen;
  const wasOpenRef = useRef(isOpen);

  const setIsOpen = useCallback((next) => {
    const current = isOpenRef.current;
    const resolved = typeof next === 'function' ? Boolean(next(current)) : Boolean(next);
    if (!isOpenControlled) {
      setUncontrolledOpen(resolved);
    }
    if (resolved !== current) {
      onOpenChange?.(resolved);
    }
  }, [isOpenControlled, onOpenChange]);
  const [showSelectors, setShowSelectors] = useState(false);
  const [hoveredDay, setHoveredDay] = useState(null);
  const [dragStartDay, setDragStartDay] = useState(null);
  const [popoverCoords, setPopoverCoords] = useState({
    top: 0,
    left: 0,
    placement: 'bottom',
    ready: false,
  });
  const dragStateRef = useRef({ didDrag: false, hoveredDay: null });
  const wrapperRef = useRef(null);
  const popoverRef = useRef(null);

  const repositionPopover = useCallback(() => {
    if (!wrapperRef.current || !popoverRef.current) return;
    const anchorRect = wrapperRef.current.getBoundingClientRect();
    const vw = document.documentElement.clientWidth || window.innerWidth;
    const vh = document.documentElement.clientHeight || window.innerHeight;
    const popoverWidth = popoverRef.current.offsetWidth || (isCompact ? COMPACT_POPOVER_WIDTH : 320);
    const popoverHeight = popoverRef.current.offsetHeight || (isCompact ? 290 : 360);

    const next = computeCalendarPopoverPosition(
      anchorRect,
      popoverWidth,
      popoverHeight,
      vw,
      vh
    );

    setPopoverCoords((prev) => {
      if (
        prev.ready &&
        prev.placement === next.placement &&
        Math.abs(prev.top - next.top) < 0.5 &&
        Math.abs(prev.left - next.left) < 0.5
      ) {
        return prev;
      }
      return { ...next, ready: true };
    });
  }, []);

  useIsomorphicLayoutEffect(() => {
    if (isInline || !isOpen || !usePortal) return undefined;

    repositionPopover();

    const handleScrollOrResize = () => repositionPopover();
    window.addEventListener('scroll', handleScrollOrResize, true);
    window.addEventListener('resize', handleScrollOrResize);

    let resizeObserver;
    if (typeof ResizeObserver !== 'undefined' && popoverRef.current) {
      resizeObserver = new ResizeObserver(repositionPopover);
      resizeObserver.observe(popoverRef.current);
    }

    return () => {
      window.removeEventListener('scroll', handleScrollOrResize, true);
      window.removeEventListener('resize', handleScrollOrResize);
      if (resizeObserver) resizeObserver.disconnect();
    };
  }, [
    isInline,
    isCompact,
    isOpen,
    usePortal,
    showSelectors,
    resolvedShowFooter,
    resolvedRange,
    hasTopOptions,
    normalizedTopOptions?.options.length,
    repositionPopover,
  ]);

  useEffect(() => {
    if (!isOpen) {
      setPopoverCoords((prev) => (prev.ready ? { ...prev, ready: false } : prev));
    }
  }, [isOpen]);

  const isPopoverOpen = isInline || isOpen;

  useEffect(() => {
    if (isInline || !isOpen) return undefined;
    setCurrentDate(resolveAnchorDate());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, minTime, maxTime]);

  useEffect(() => {
    if (!isInline) return undefined;
    setCurrentDate((prev) => clampDateToRange(prev, parsedMinDate, parsedMaxDate));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isInline, minTime, maxTime]);

  useEffect(() => {
    if (!isPopoverOpen) {
      setHoveredDay(null);
      setDragStartDay(null);
      dragStateRef.current = { didDrag: false, hoveredDay: null };
    }
  }, [isPopoverOpen]);

  useEffect(() => {
    if (isInline || !isOpen) return undefined;

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        if (document.querySelector(`[${TOP_OPTIONS_POPOVER_DATA_ATTR}="true"]`)) {
          return;
        }
        setIsOpen(false);
        setShowSelectors(false);
      }
    };
    const handleClickOutside = (e) => {
      // El dropdown de los Selector de Mes/Año (MUI Autocomplete) y el MenuPopover
      // de opciones/filtros se renderizan vía portal en document.body, fuera de
      // wrapperRef — sin estos chequeos, clickear en ellos cerraría todo el calendario.
      if (e.target.closest && e.target.closest('.MuiAutocomplete-popper')) return;
      if (e.target.closest && e.target.closest(`[${TOP_OPTIONS_POPOVER_DATA_ATTR}="true"]`)) return;
      if (wrapperRef.current && wrapperRef.current.contains(e.target)) return;
      if (popoverRef.current && popoverRef.current.contains(e.target)) return;
      setIsOpen(false);
      setShowSelectors(false);
    };

    window.addEventListener('keydown', handleKeyDown);
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isInline, isOpen]);

  // Avisa cuando el popover se cierra (seleccionar un día, Escape o click afuera).
  useEffect(() => {
    if (wasOpenRef.current && !isOpen) onClose?.();
    wasOpenRef.current = isOpen;
  }, [isOpen]); // eslint-disable-line react-hooks/exhaustive-deps

  const resolvedMonths = resolveMonths(months ?? uiCfg.months);
  const resolvedMonthsShort = resolveMonthsShort(monthsShort ?? uiCfg.monthsShort, months ?? uiCfg.months);
  const resolvedWeekdays = resolveWeekdays(weekdays ?? uiCfg.weekdays);
  const resolvedWeekdaysAbbr = resolveWeekdaysAbbr(weekdaysAbbr, weekdays ?? uiCfg.weekdays);
  const resolvedLabels = resolveLabels(
    uiCfg.labels ? { ...uiCfg.labels, ...(labels || {}) } : labels
  );

  const safeDate = currentDate instanceof Date && !isNaN(currentDate.getTime())
    ? currentDate
    : snapDateToAvailableMonth(new Date(), parsedMinDate, parsedMaxDate, baseAvailability);

  const visibleYear = safeDate.getFullYear();
  const visibleMonthIndex = safeDate.getMonth();
  const visibleMonthKey = formatMonthKey(visibleYear, visibleMonthIndex);

  const loadedMonthSchema = loadedMonthMap[visibleMonthKey];
  const activeDaysSchema = loadedMonthSchema ?? daysSchema;

  const availability = useMemo(
    () =>
      normalizeAvailabilityConstraints({
        daysSchema: activeDaysSchema || daysSchema,
        availableYears: availableYears ?? daysSchema?.availableYears,
        availableMonths: availableMonths ?? daysSchema?.availableMonths,
      }),
    [activeDaysSchema, daysSchema, availableYears, availableMonths]
  );

  const normalizedDaysSchema = useMemo(
    () => normalizeDaysSchema(activeDaysSchema, visibleYear, visibleMonthIndex),
    [activeDaysSchema, visibleYear, visibleMonthIndex]
  );

  // Si llegan restricciones nuevas (por ejemplo desde API) y el mes visible quedó fuera,
  // reubica automáticamente en el mes/año disponible más cercano.
  useEffect(() => {
    if (!availability.hasRestriction) return;
    setCurrentDate((prev) => {
      const snapped = snapDateToAvailableMonth(prev, parsedMinDate, parsedMaxDate, availability);
      if (
        prev instanceof Date &&
        snapped.getFullYear() === prev.getFullYear() &&
        snapped.getMonth() === prev.getMonth()
      ) {
        return prev;
      }
      return snapped;
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [availability, minTime, maxTime]);

  // Notifica al consumidor al cambiar el mes visible (y carga asíncrona con Skeleton si pasa `onLoadMonth`).
  useEffect(() => {
    if (!isPopoverOpen) {
      lastNotifiedMonthKeyRef.current = null;
      return undefined;
    }

    const monthPayload = {
      year: visibleYear,
      month: visibleMonthIndex + 1,
      monthIndex: visibleMonthIndex,
      monthKey: visibleMonthKey,
      date: new Date(visibleYear, visibleMonthIndex, 1),
    };

    if (lastNotifiedMonthKeyRef.current !== visibleMonthKey) {
      lastNotifiedMonthKeyRef.current = visibleMonthKey;
      onVisibleMonthChange?.(monthPayload);
    }

    if (typeof onLoadMonth !== 'function') {
      setIsAsyncMonthLoading(false);
      return undefined;
    }

    if (cacheLoadedMonths && monthCacheRef.current.has(visibleMonthKey)) {
      const cached = monthCacheRef.current.get(visibleMonthKey);
      setLoadedMonthMap((prev) => (prev[visibleMonthKey] === cached ? prev : { ...prev, [visibleMonthKey]: cached }));
      setIsAsyncMonthLoading(false);
      return undefined;
    }

    const reqId = loadRequestIdRef.current + 1;
    loadRequestIdRef.current = reqId;
    setIsAsyncMonthLoading(true);

    let cancelled = false;
    Promise.resolve(onLoadMonth(monthPayload))
      .then((result) => {
        if (cancelled || loadRequestIdRef.current !== reqId) return;
        if (result && typeof result === 'object') {
          if (cacheLoadedMonths) {
            monthCacheRef.current.set(visibleMonthKey, result);
          }
          setLoadedMonthMap((prev) => ({ ...prev, [visibleMonthKey]: result }));
        }
        setIsAsyncMonthLoading(false);
      })
      .catch(() => {
        if (cancelled || loadRequestIdRef.current !== reqId) return;
        setIsAsyncMonthLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [isPopoverOpen, visibleYear, visibleMonthIndex, visibleMonthKey, onLoadMonth, onVisibleMonthChange, cacheLoadedMonths]);

  const isGridLoading = Boolean(
    loading ||
      isAsyncMonthLoading ||
      (autoSkeletonOnMonthMismatch &&
        Boolean(onVisibleMonthChange) &&
        normalizedDaysSchema.hasSchema &&
        normalizedDaysSchema.isMonthMismatch)
  );

  const isDayBlockedByAllRules = (day) => {
    if (!day) return true;
    const dayYear = day.getFullYear();
    const dayMonthIdx = day.getMonth();
    const dayMonthKey = formatMonthKey(dayYear, dayMonthIdx);

    // Si evaluamos un día de otro mes (ej. botón "Hoy" cuando el calendario está mirando otro mes),
    // usamos el schema cacheado/propio de ese mes si existe; si `daysSchema` es específico de otro mes
    // y aún no tenemos cargado el mes de `day`, solo validamos minDate/maxDate + disponibilidad de mes/año.
    let targetNormalized = normalizedDaysSchema;
    if (dayMonthKey !== visibleMonthKey) {
      const cachedForDay = loadedMonthMap[dayMonthKey] ?? monthCacheRef.current.get(dayMonthKey);
      if (cachedForDay) {
        targetNormalized = normalizeDaysSchema(cachedForDay, dayYear, dayMonthIdx);
      } else if (daysSchema) {
        const forDay = normalizeDaysSchema(daysSchema, dayYear, dayMonthIdx);
        targetNormalized = forDay.isMonthMismatch
          ? { hasSchema: false, rawSchema: null, daysMap: {}, onlyListedDays: false, defaultDisabled: false, hideUnavailableDays: false, isMonthMismatch: false }
          : forDay;
      }
    }

    const state = resolveDayCellState({
      day,
      isCurrentMonth: true,
      minDate: parsedMinDate,
      maxDate: parsedMaxDate,
      availability,
      normalizedDaysSchema: targetNormalized,
    });
    return state.isOutOfRange;
  };

  const canStepPrev = availability.hasRestriction
    ? Boolean(findAdjacentAvailableDate(safeDate, effectiveNavMode, -1, parsedMinDate, parsedMaxDate, availability))
    : effectiveNavMode === NAV_MODES.YEAR
      ? canNavigatePrevYear(safeDate, parsedMinDate)
      : canNavigatePrevMonth(safeDate, parsedMinDate);
  const canStepNext = availability.hasRestriction
    ? Boolean(findAdjacentAvailableDate(safeDate, effectiveNavMode, 1, parsedMinDate, parsedMaxDate, availability))
    : effectiveNavMode === NAV_MODES.YEAR
      ? canNavigateNextYear(safeDate, parsedMaxDate)
      : canNavigateNextMonth(safeDate, parsedMaxDate);
  const isTodayDisabled = isDayBlockedByAllRules(new Date());

  const handleStepNext = () => {
    setCurrentDate((prev) => {
      if (availability.hasRestriction) {
        return findAdjacentAvailableDate(prev, effectiveNavMode, 1, parsedMinDate, parsedMaxDate, availability) || prev;
      }
      return stepCalendarDate(prev, effectiveNavMode, 1, parsedMinDate, parsedMaxDate);
    });
  };
  const handleStepPrev = () => {
    setCurrentDate((prev) => {
      if (availability.hasRestriction) {
        return findAdjacentAvailableDate(prev, effectiveNavMode, -1, parsedMinDate, parsedMaxDate, availability) || prev;
      }
      return stepCalendarDate(prev, effectiveNavMode, -1, parsedMinDate, parsedMaxDate);
    });
  };

  const emitChange = (nextValue) => {
    if (typeof onChange !== 'function') return;
    onChange({
      target: {
        name,
        value: nextValue,
        type: resolvedRange ? 'date-range' : 'date',
      },
    });
  };

  const toIsoDate = (day) => {
    const yyyy = day.getFullYear();
    const mm = String(day.getMonth() + 1).padStart(2, '0');
    const dd = String(day.getDate()).padStart(2, '0');
    return `${yyyy}-${mm}-${dd}`;
  };

  const handleDateClick = (day, dayConfig) => {
    if (isDayBlockedByAllRules(day)) return;
    isEditingInputRef.current = false;
    const iso = toIsoDate(day);
    if (dayConfig) {
      onDaySchemaClick?.(day, dayConfig, { dateKey: iso, action: dayConfig.action, meta: dayConfig.meta });
    }
    if (!resolvedRange) {
      setInputText(format(day, dateFormat));
      emitChange(iso);
      if (!isInline) setIsOpen(false);
      return;
    }

    // Sin inicio, o rango ya completo: arranca un rango nuevo en este día.
    if (!rangeStart || (rangeStart && rangeEnd)) {
      setInputText(format(day, dateFormat));
      emitChange({ start: iso, end: '' });
      return;
    }

    // Click antes del inicio: reinicia el rango desde este día.
    if (isBefore(day, rangeStart)) {
      setInputText(format(day, dateFormat));
      emitChange({ start: iso, end: '' });
      return;
    }

    setInputText(`${format(rangeStart, dateFormat)} – ${format(day, dateFormat)}`);
    emitChange({ start: toIsoDate(rangeStart), end: iso });
    if (!isInline) setIsOpen(false);
  };

  // Arrastre con mouse: mousedown ancla el inicio, mouseenter va previsualizando
  // el rango (reutiliza el mismo hoveredDay/preview del flujo de dos clicks), y
  // mouseup confirma. Si no hubo movimiento entre down y up (un click simple),
  // no se confirma acá — queda el onClick de siempre, que arranca/confirma de a
  // un día por vez y permite cambiar de mes en el medio sin perder el progreso.
  const handleDayMouseDown = (day) => {
    if (!resolvedRange || isDayBlockedByAllRules(day)) return;
    dragStateRef.current = { didDrag: false, hoveredDay: day };
    setDragStartDay(day);
  };

  const handleDayMouseEnter = (day) => {
    if (!resolvedRange || isDayBlockedByAllRules(day)) return;
    setHoveredDay(day);
    dragStateRef.current.hoveredDay = day;
    if (dragStartDay && !isSameDay(day, dragStartDay)) {
      dragStateRef.current.didDrag = true;
    }
  };

  // El listener se suscribe una sola vez por gesto de arrastre (ancla fija en
  // dragStartDay) y lee hoveredDay/didDrag desde una ref actualizada en cada
  // mouseenter, en vez de depender de ese estado y re-suscribirse en cada hover.
  useEffect(() => {
    if (!resolvedRange || !dragStartDay) return undefined;
    const handleMouseUp = () => {
      const { didDrag: dragged, hoveredDay: endDay } = dragStateRef.current;
      if (dragged && endDay) {
        const [from, to] = isBefore(dragStartDay, endDay)
          ? [dragStartDay, endDay]
          : [endDay, dragStartDay];
        isEditingInputRef.current = false;
        setInputText(`${format(from, dateFormat)} – ${format(to, dateFormat)}`);
        emitChange({ start: toIsoDate(from), end: toIsoDate(to) });
        if (!isInline) setIsOpen(false);
      }
      setDragStartDay(null);
    };
    window.addEventListener('mouseup', handleMouseUp);
    return () => window.removeEventListener('mouseup', handleMouseUp);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [resolvedRange, dragStartDay, isInline]);

  const handleSetToday = () => {
    const today = new Date();
    if (isDayBlockedByAllRules(today)) return;
    setCurrentDate(today);
    const todayKey = formatLocalDateToIso(today);
    const resolvedToday = resolveDayConfig(todayKey, activeDaysSchema);
    handleDateClick(today, resolvedToday);
  };

  const handleClear = () => {
    isEditingInputRef.current = false;
    setInputText('');
    emitChange(resolvedRange ? { start: '', end: '' } : '');
    if (!isInline) setIsOpen(false);
  };

  const applyPresetDateValue = (nextPreset) => {
    isEditingInputRef.current = false;
    if (nextPreset === '' || nextPreset === null) {
      setInputText('');
      emitChange(resolvedRange ? { start: '', end: '' } : '');
      return;
    }

    if (nextPreset === 'today') {
      const today = new Date();
      if (isDayDisabled(today, parsedMinDate, parsedMaxDate)) return;
      setCurrentDate(today);
      const iso = toIsoDate(today);
      if (resolvedRange) {
        setInputText(`${format(today, dateFormat)} – ${format(today, dateFormat)}`);
        emitChange({ start: iso, end: iso });
      } else {
        setInputText(format(today, dateFormat));
        emitChange(iso);
      }
      return;
    }

    if (resolvedRange && nextPreset && typeof nextPreset === 'object' && !(nextPreset instanceof Date)) {
      const parsedStart = parseValueToDate(nextPreset.start);
      const parsedEnd = parseValueToDate(nextPreset.end);
      if (parsedStart && isDayDisabled(parsedStart, parsedMinDate, parsedMaxDate)) return;
      if (parsedEnd && isDayDisabled(parsedEnd, parsedMinDate, parsedMaxDate)) return;
      if (parsedStart) setCurrentDate(parsedStart);
      setInputText(
        [
          parsedStart && format(parsedStart, dateFormat),
          parsedEnd && format(parsedEnd, dateFormat),
        ]
          .filter(Boolean)
          .join(' – ')
      );
      emitChange({
        start: parsedStart ? toIsoDate(parsedStart) : '',
        end: parsedEnd ? toIsoDate(parsedEnd) : '',
      });
      return;
    }

    const parsed = parseValueToDate(nextPreset);
    if (!parsed || isDayDisabled(parsed, parsedMinDate, parsedMaxDate)) return;
    setCurrentDate(parsed);
    const iso = toIsoDate(parsed);
    if (resolvedRange) {
      setInputText(format(parsed, dateFormat));
      emitChange({ start: iso, end: '' });
    } else {
      setInputText(format(parsed, dateFormat));
      emitChange(iso);
    }
  };

  const closeCalendarPopover = () => {
    if (!isInline) {
      setIsOpen(false);
      setShowSelectors(false);
    }
  };

  const calendarOptionActionContext = {
    value,
    setValue: applyPresetDateValue,
    clear: handleClear,
    setToday: handleSetToday,
    closeCalendar: closeCalendarPopover,
  };

  const handleTopOptionsSelectionChange = (nextSelected, meta) => {
    if (!isTopOptionsControlled) {
      hasInteractedTopOptionsRef.current = true;
      setUncontrolledTopOptions(nextSelected);
    }
    onTopOptionsChange?.(nextSelected, meta);
  };

  const handleTopOptionsPopoverAction = (option, menuCtx) => {
    if (option.dateValue !== undefined) {
      applyPresetDateValue(option.dateValue);
    }
    onTopOptionAction?.(option, menuCtx);
    if (option.closeOnClick && !isInline) {
      closeCalendarPopover();
    }
  };

  const handleTopOptionInlineSelect = (option, event) => {
    if (disabled || option.disabled || !normalizedTopOptions) return;

    const mode = normalizedTopOptions.selectionMode;
    let nextSelected = activeTopOptionSelection;
    let isNowSelected = false;

    if (
      mode === TOP_OPTIONS_SELECTION_MODES.MULTIPLE ||
      mode === TOP_OPTIONS_SELECTION_MODES.SINGLE
    ) {
      const result = resolveNextTopOptionsSelection({
        currentSelection: activeTopOptionSelection,
        optionId: option.id,
        selectionMode: mode,
        allowDeselect: normalizedTopOptions.allowDeselect,
      });
      nextSelected = result.nextSelection;
      isNowSelected = result.isSelected;

      const selectedIdsArray = Array.isArray(nextSelected)
        ? nextSelected
        : (nextSelected !== null && nextSelected !== undefined && nextSelected !== ''
          ? [nextSelected]
          : []);
      const selectedOptionsList = normalizedTopOptions.options.filter((opt) =>
        selectedIdsArray.includes(opt.id)
      );

      handleTopOptionsSelectionChange(nextSelected, {
        option,
        id: option.id,
        action: option.action,
        selected: isNowSelected,
        selectedValues: selectedIdsArray,
        selectedOptions: selectedOptionsList,
        event,
      });
    }

    if (option.dateValue !== undefined) {
      applyPresetDateValue(option.dateValue);
    }

    const selectedIdsArray = Array.isArray(nextSelected)
      ? nextSelected
      : (nextSelected !== null && nextSelected !== undefined && nextSelected !== ''
        ? [nextSelected]
        : []);

    const actionContext = {
      ...calendarOptionActionContext,
      id: option.id,
      action: option.action,
      selected: isNowSelected,
      selectedValues: selectedIdsArray,
      close: closeCalendarPopover,
      event,
    };

    if (typeof option.onClick === 'function') {
      option.onClick(option, actionContext);
    }
    if (typeof option.action === 'function') {
      option.action(option, actionContext);
    }
    onTopOptionAction?.(option, actionContext);

    if (option.closeOnClick && !isInline) {
      closeCalendarPopover();
    }
  };

  const handleMonthChange = (e) => {
    const val = parseInt(e.target.value, 10);
    if (!isNaN(val)) {
      setCurrentDate((prev) =>
        snapDateToAvailableMonth(setMonth(prev, val), parsedMinDate, parsedMaxDate, availability)
      );
    }
  };

  const handleYearChange = (e) => {
    const val = parseInt(e.target.value, 10);
    if (!isNaN(val)) {
      setCurrentDate((prev) => {
        const nextMonths = getFilteredMonths(val, parsedMinDate, parsedMaxDate, resolvedMonths, availability);
        const keepCurrent = nextMonths.some((opt) => opt.value === prev.getMonth());
        const targetMonth = keepCurrent ? prev.getMonth() : (nextMonths[0]?.value ?? prev.getMonth());
        return snapDateToAvailableMonth(
          new Date(val, targetMonth, 1),
          parsedMinDate,
          parsedMaxDate,
          availability
        );
      });
    }
  };

  const { monthStart, days } = getDaysForMonth(safeDate, weekStartsOn, {
    trimTrailingWeek: isCompact,
  });

  const displayText = resolvedRange
    ? [rangeStart && format(rangeStart, dateFormat), rangeEnd && format(rangeEnd, dateFormat)].filter(Boolean).join(' – ')
    : (selectedDate ? format(selectedDate, dateFormat) : '');

  const [inputText, setInputText] = useState(displayText);
  const isEditingInputRef = useRef(false);

  useEffect(() => {
    if (!isEditingInputRef.current) {
      setInputText(displayText);
    }
  }, [displayText]);

  const commitManualInput = (rawText, shouldNormalize = false) => {
    const trimmed = rawText.trim();
    if (!trimmed) {
      emitChange(resolvedRange ? { start: '', end: '' } : '');
      if (shouldNormalize) setInputText('');
      return true;
    }

    if (resolvedRange) {
      const parsedRange = parseManualRangeInput(trimmed, dateFormat);
      if (
        parsedRange &&
        parsedRange.start &&
        !isDayBlockedByAllRules(parsedRange.start) &&
        (!parsedRange.end || !isDayBlockedByAllRules(parsedRange.end))
      ) {
        setCurrentDate(parsedRange.start);
        emitChange({
          start: toIsoDate(parsedRange.start),
          end: parsedRange.end ? toIsoDate(parsedRange.end) : '',
        });
        if (shouldNormalize) {
          setInputText(
            [
              format(parsedRange.start, dateFormat),
              parsedRange.end && format(parsedRange.end, dateFormat),
            ]
              .filter(Boolean)
              .join(' – ')
          );
        }
        return true;
      }
      if (shouldNormalize) setInputText(displayText);
      return false;
    }

    const parsed = parseManualDateInput(trimmed, dateFormat);
    if (parsed && !isDayBlockedByAllRules(parsed)) {
      setCurrentDate(parsed);
      emitChange(toIsoDate(parsed));
      if (shouldNormalize) setInputText(format(parsed, dateFormat));
      return true;
    }
    if (shouldNormalize) setInputText(displayText);
    return false;
  };

  const handleInputChange = (e) => {
    if (disabled || readOnly) return;
    const nextText = e.target.value;
    setInputText(nextText);
    commitManualInput(nextText, false);
  };

  const handleInputFocus = (e) => {
    isEditingInputRef.current = true;
    textFieldProps?.onFocus?.(e);
  };

  const handleInputBlur = (e) => {
    isEditingInputRef.current = false;
    if (!disabled && !readOnly) {
      commitManualInput(inputText, true);
    }
    textFieldProps?.onBlur?.(e);
  };

  const handleInputKeyDown = (e) => {
    textFieldProps?.onKeyDown?.(e);
    if (e.key === 'Enter' && !disabled && !readOnly) {
      const ok = commitManualInput(inputText, true);
      if (ok && !isInline) setIsOpen(false);
    } else if (e.key === 'Escape') {
      isEditingInputRef.current = false;
      setInputText(displayText);
      setIsOpen(false);
      setShowSelectors(false);
    }
  };

  const rangeHint = resolvedRange && rangeStart && !rangeEnd ? resolvedLabels.rangeEnd : resolvedLabels.rangeStart;

  const colorVars = {
    ...(resolvedBgColor ? { '--cp-bg': resolvedBgColor } : {}),
    ...(resolvedBorderColor ? { '--cp-border': resolvedBorderColor } : {}),
    ...(resolvedTextColor ? { '--cp-text': resolvedTextColor } : {}),
    ...(resolvedHeaderTextColor ? { '--cp-header-text': resolvedHeaderTextColor } : {}),
    ...(resolvedMutedColor ? { '--cp-muted': resolvedMutedColor } : {}),
    ...(resolvedMutedBgColor ? { '--cp-muted-bg': resolvedMutedBgColor } : {}),
    ...(resolvedHoverColor ? { '--cp-hover-bg': resolvedHoverColor } : {}),
    ...(resolvedSelectedColor ? { '--cp-selected': resolvedSelectedColor } : {}),
    ...(resolvedSelectedTextColor ? { '--cp-selected-text': resolvedSelectedTextColor } : {}),
    ...(resolvedRangeBgColor ? { '--cp-range-bg': resolvedRangeBgColor } : {}),
    ...(resolvedRangeTextColor ? { '--cp-range-text': resolvedRangeTextColor } : {}),
    ...(resolvedAccentColor ? { '--cp-accent': resolvedAccentColor } : {}),
    ...(resolvedTodayColor ? { '--cp-today-color': resolvedTodayColor } : {}),
    ...(resolvedTodayBgColor ? { '--cp-today-bg': resolvedTodayBgColor } : {}),
    ...(resolvedWeekdayColor ? { '--cp-weekday-color': resolvedWeekdayColor } : {}),
    ...(resolvedWeekdayBgColor ? { '--cp-weekday-bg': resolvedWeekdayBgColor } : {}),
    ...(resolvedDayTextColor ? { '--cp-day-color': resolvedDayTextColor } : {}),
    ...(resolvedDayHoverTextColor ? { '--cp-day-hover-color': resolvedDayHoverTextColor } : {}),
    ...(resolvedOtherMonthColor ? { '--cp-other-month-color': resolvedOtherMonthColor } : {}),
    ...(resolvedDisabledDayColor ? { '--cp-disabled-day-color': resolvedDisabledDayColor } : {}),
    ...(resolvedFooterBorderColor ? { '--cp-footer-border': resolvedFooterBorderColor } : {}),
    ...(themeColors.shadow ? { '--cp-shadow': themeColors.shadow } : {}),
    ...(holidayBorderColor ? { '--cp-holiday-border': holidayBorderColor } : {}),
    ...(moonPhaseColor ? { '--cp-moon-dot': moonPhaseColor } : {}),
    ...(topOptionsTitleColor ? { '--cp-top-opt-title': topOptionsTitleColor } : {}),
    ...(topOptionsBgColor ? { '--cp-top-opt-section-bg': topOptionsBgColor } : {}),
    ...(topOptionsDividerColor ? { '--cp-top-opt-divider': topOptionsDividerColor } : {}),
    ...(topOptionBgColor ? { '--cp-top-opt-bg': topOptionBgColor } : {}),
    ...(topOptionTextColor ? { '--cp-top-opt-text': topOptionTextColor } : {}),
    ...(topOptionBorderColor ? { '--cp-top-opt-border': topOptionBorderColor } : {}),
    ...(topOptionIconColor ? { '--cp-top-opt-icon': topOptionIconColor } : {}),
    ...(topOptionHoverBgColor ? { '--cp-top-opt-hover-bg': topOptionHoverBgColor } : {}),
    ...(topOptionHoverBorderColor ? { '--cp-top-opt-hover-border': topOptionHoverBorderColor } : {}),
    ...(topOptionHoverTextColor ? { '--cp-top-opt-hover-text': topOptionHoverTextColor } : {}),
  };

  const topOptionsNode = hasTopOptions ? (
    <CalendarTopOptions
      schema={normalizedTopOptions}
      selectedValues={activeTopOptionSelection}
      selectedIds={selectedTopOptionSet}
      onSelectionChange={handleTopOptionsSelectionChange}
      onOptionAction={handleTopOptionsPopoverAction}
      onInlineSelectOption={handleTopOptionInlineSelect}
      actionContext={calendarOptionActionContext}
      disabled={disabled}
      parentOpen={isPopoverOpen}
      open={topOptionsOpen}
      defaultOpen={defaultTopOptionsOpen}
      onOpenChange={onTopOptionsOpenChange}
      triggerIcon={topOptionsTriggerIcon}
      countLabel={topOptionsCountLabel}
      checkIcon={topOptionsCheckIcon}
      chipSize={topOptionsChipSize}
      chipRadius={topOptionsChipRadius}
      chipProps={topOptionsChipProps}
      triggerProps={topOptionsTriggerProps}
      popoverProps={topOptionsPopoverProps}
      scrollBarProps={topOptionsScrollBarProps}
      searchProps={topOptionsSearchProps}
      popoverWidth={topOptionsPopoverWidth}
      popoverMaxHeight={topOptionsPopoverMaxHeight}
      popoverZIndex={popoverZIndex}
      bgColor={resolvedBgColor}
      textColor={resolvedTextColor}
      borderColor={resolvedBorderColor}
      mutedColor={resolvedMutedColor}
      mutedBgColor={resolvedMutedBgColor}
      hoverColor={resolvedHoverColor}
      accentColor={resolvedAccentColor}
      selectedColor={resolvedSelectedColor}
      topOptionsTitleColor={topOptionsTitleColor}
      topOptionsBgColor={topOptionsBgColor}
      topOptionsDividerColor={topOptionsDividerColor}
      topOptionsPopoverBgColor={topOptionsPopoverBgColor}
      topOptionsPopoverTextColor={topOptionsPopoverTextColor}
      topOptionsPopoverBorderColor={topOptionsPopoverBorderColor}
      topOptionsTriggerBgColor={topOptionsTriggerBgColor}
      topOptionsTriggerTextColor={topOptionsTriggerTextColor}
      topOptionsTriggerBorderColor={topOptionsTriggerBorderColor}
      topOptionsTriggerHoverBgColor={topOptionsTriggerHoverBgColor}
      topOptionsTriggerIconColor={topOptionsTriggerIconColor}
      topOptionsBadgeBgColor={topOptionsBadgeBgColor}
      topOptionsBadgeTextColor={topOptionsBadgeTextColor}
      topOptionsCountBgColor={topOptionsCountBgColor}
      topOptionsCountTextColor={topOptionsCountTextColor}
      topOptionsCountBorderColor={topOptionsCountBorderColor}
      topOptionBgColor={topOptionBgColor}
      topOptionTextColor={topOptionTextColor}
      topOptionBorderColor={topOptionBorderColor}
      topOptionIconColor={topOptionIconColor}
      topOptionHoverBgColor={topOptionHoverBgColor}
      topOptionHoverBorderColor={topOptionHoverBorderColor}
      topOptionHoverTextColor={topOptionHoverTextColor}
      topOptionActiveColor={topOptionActiveColor}
      topOptionActiveBgColor={topOptionActiveBgColor}
      topOptionActiveTextColor={topOptionActiveTextColor}
      topOptionActiveBorderColor={topOptionActiveBorderColor}
      topOptionActiveIconColor={topOptionActiveIconColor}
      tooltipBgColor={tooltipBgColor}
      tooltipTextColor={tooltipTextColor}
      style={topOptionsStyle}
    />
  ) : null;

  const isUnderlineInput = inputVariant === UNDERLINE_VARIANT;
  const inputColorSx = {
    ...(resolvedInputBgColor ? { '& .MuiInputBase-root': { backgroundColor: resolvedInputBgColor } } : {}),
    ...(resolvedInputTextColor ? { '& .MuiInputBase-input': { color: resolvedInputTextColor } } : {}),
    ...(resolvedInputLabelColor ? {
      '& .MuiInputLabel-root': { color: resolvedInputLabelColor },
      '& .MuiInputLabel-root.Mui-focused': { color: resolvedAccentColor || resolvedInputLabelColor },
    } : {}),
    ...(resolvedInputBorderColor && !isUnderlineInput ? {
      '& .MuiOutlinedInput-notchedOutline': { borderColor: resolvedInputBorderColor },
      '& .MuiOutlinedInput-root:hover .MuiOutlinedInput-notchedOutline': { borderColor: resolvedInputBorderColor },
      '& .MuiOutlinedInput-root.Mui-focused .MuiOutlinedInput-notchedOutline': { borderColor: resolvedAccentColor || resolvedInputBorderColor },
    } : {}),
    ...(isUnderlineInput ? underlineSx(lineColor, lineFocusColor) : {}),
  };
  const mergedInputSx =
    Object.keys(inputColorSx).length > 0 || inputSx || textFieldProps?.sx
      ? { ...inputColorSx, ...(inputSx || {}), ...(textFieldProps?.sx || {}) }
      : undefined;

  if (isAgendaInline) {
    return (
      <div className={`${styles.inlineWrapper} ${className}`.trim()} style={{ ...colorVars, ...style }}>
        {isTopOptionsInlineMode ? topOptionsNode : null}
        <AgendaGrid
          currentDate={safeDate}
          monthStart={monthStart}
          days={days}
          months={resolvedMonths}
          weekdaysAbbr={resolvedWeekdaysAbbr}
          labels={resolvedLabels}
          dateFormat={dateFormat}
          navMode={navMode}
          onNavModeChange={setNavMode}
          onPrevStep={handleStepPrev}
          onNextStep={handleStepNext}
          disablePrevStep={!canStepPrev}
          disableNextStep={!canStepNext}
          onSetToday={handleSetToday}
          disableToday={isTodayDisabled}
          todayLabel={resolvedLabels.today}
          minDate={parsedMinDate}
          maxDate={parsedMaxDate}
          range={resolvedRange}
          selectedDate={selectedDate}
          rangeStart={rangeStart}
          rangeEnd={rangeEnd}
          dragStartDay={dragStartDay}
          hoveredDay={hoveredDay}
          onDayMouseLeave={() => setHoveredDay(null)}
          onDayClick={handleDateClick}
          onDayMouseDown={handleDayMouseDown}
          onDayMouseEnter={handleDayMouseEnter}
          renderDay={renderDay}
          country={country}
          showHolidays={showHolidays}
          extraHolidays={extraHolidays}
          holidayColor={holidayColor}
          holidayBorderColor={holidayBorderColor}
          tooltipBgColor={tooltipBgColor}
          tooltipTextColor={tooltipTextColor}
          showMoonPhases={showMoonPhases}
          moonPhaseColor={moonPhaseColor}
          moonPhaseLabels={moonPhaseLabels}
          bgColor={resolvedBgColor}
          textColor={resolvedTextColor}
          mutedColor={resolvedMutedColor}
          mutedBgColor={resolvedMutedBgColor}
          borderColor={resolvedBorderColor}
          hoverColor={resolvedHoverColor}
          accentColor={resolvedAccentColor}
          navButtonColor={resolvedNavButtonColor}
          navButtonBgColor={resolvedNavButtonBgColor}
          navButtonHoverBgColor={resolvedNavButtonHoverBgColor}
          navButtonProps={navButtonProps}
          todayButtonColor={resolvedTodayButtonColor}
          todayButtonProps={todayButtonProps}
          segmentedBgColor={segmentedBgColor}
          segmentedBorderColor={segmentedBorderColor}
          segmentedActiveBgColor={segmentedActiveBgColor}
          segmentedActiveBorderColor={segmentedActiveBorderColor}
          segmentedTextColor={segmentedTextColor}
          segmentedHoverTextColor={segmentedHoverTextColor}
          segmentedActiveTextColor={segmentedActiveTextColor}
          segmentedRippleColor={segmentedRippleColor}
          segmentedControlProps={segmentedControlProps}
          headerAction={isTopOptionsPopoverMode ? topOptionsNode : undefined}
          availability={availability}
          normalizedDaysSchema={normalizedDaysSchema}
          loading={isGridLoading}
          skeletonProps={skeletonProps}
        />
      </div>
    );
  }

  const grid = (
    <CalendarGrid
      compact={isCompact}
      currentDate={safeDate}
      monthStart={monthStart}
      days={days}
      months={resolvedMonths}
      monthsShort={resolvedMonthsShort}
      weekdays={resolvedWeekdays}
      labels={resolvedLabels}
      navMode={effectiveNavMode}
      onNavModeChange={setNavMode}
      showSelectors={showSelectors}
      onToggleSelectors={() => setShowSelectors(!showSelectors)}
      onPrevStep={handleStepPrev}
      onNextStep={handleStepNext}
      disablePrevStep={!canStepPrev}
      disableNextStep={!canStepNext}
      onMonthChange={handleMonthChange}
      onYearChange={handleYearChange}
      onConfirmSelectors={() => setShowSelectors(false)}
      minDate={parsedMinDate}
      maxDate={parsedMaxDate}
      range={resolvedRange}
      rangeHint={rangeHint}
      selectedDate={selectedDate}
      rangeStart={rangeStart}
      rangeEnd={rangeEnd}
      dragStartDay={dragStartDay}
      hoveredDay={hoveredDay}
      onDayMouseLeave={() => setHoveredDay(null)}
      onDayClick={handleDateClick}
      onDayMouseDown={handleDayMouseDown}
      onDayMouseEnter={handleDayMouseEnter}
      onClear={handleClear}
      onSetToday={handleSetToday}
      disableToday={isTodayDisabled}
      showFooter={resolvedShowFooter}
      bgColor={resolvedBgColor}
      textColor={resolvedTextColor}
      mutedColor={resolvedMutedColor}
      mutedBgColor={resolvedMutedBgColor}
      borderColor={resolvedBorderColor}
      hoverColor={resolvedHoverColor}
      accentColor={resolvedAccentColor}
      selectedColor={resolvedSelectedColor}
      selectedTextColor={resolvedSelectedTextColor}
      selectedVariant={selectedVariant}
      navButtonColor={resolvedNavButtonColor}
      navButtonBgColor={resolvedNavButtonBgColor}
      navButtonHoverBgColor={resolvedNavButtonHoverBgColor}
      navButtonProps={navButtonProps}
      segmentedBgColor={segmentedBgColor}
      segmentedBorderColor={segmentedBorderColor}
      segmentedActiveBgColor={segmentedActiveBgColor}
      segmentedActiveBorderColor={segmentedActiveBorderColor}
      segmentedTextColor={segmentedTextColor}
      segmentedHoverTextColor={segmentedHoverTextColor}
      segmentedActiveTextColor={segmentedActiveTextColor}
      segmentedRippleColor={segmentedRippleColor}
      segmentedControlProps={segmentedControlProps}
      clearButtonColor={resolvedClearButtonColor}
      clearButtonProps={clearButtonProps}
      todayButtonColor={resolvedTodayButtonColor}
      todayButtonProps={todayButtonProps}
      confirmButtonColor={resolvedConfirmButtonColor}
      confirmButtonTextColor={resolvedConfirmButtonTextColor}
      confirmButtonProps={confirmButtonProps}
      selectorProps={selectorProps}
      country={country}
      showHolidays={showHolidays}
      extraHolidays={extraHolidays}
      holidayBorderColor={holidayBorderColor}
      tooltipBgColor={tooltipBgColor}
      tooltipTextColor={tooltipTextColor}
      showMoonPhases={showMoonPhases}
      moonPhaseColor={moonPhaseColor}
      moonPhaseLabels={moonPhaseLabels}
      selectorsPopperZIndex={selectorsPopperZIndex}
      headerAction={isTopOptionsPopoverMode ? topOptionsNode : undefined}
      availability={availability}
      normalizedDaysSchema={normalizedDaysSchema}
      loading={isGridLoading}
      skeletonProps={skeletonProps}
    />
  );

  if (isCompactInline) {
    return (
      <div
        className={`${styles.compactInlineWrapper} ${className}`.trim()}
        style={{ ...colorVars, ...style }}
      >
        {isTopOptionsInlineMode ? topOptionsNode : null}
        {grid}
      </div>
    );
  }

  const customTrigger = trigger !== undefined ? trigger : children;
  const hasCustomTrigger = customTrigger !== undefined && customTrigger !== null;
  const isTriggerRenderFn = typeof customTrigger === 'function';

  const triggerContext = {
    isOpen,
    open: () => { if (!disabled) setIsOpen(true); },
    close: () => {
      setIsOpen(false);
      setShowSelectors(false);
    },
    toggle: () => { if (!disabled) setIsOpen((prev) => !prev); },
    displayText,
    disabled,
    value,
  };

  return (
    <div
      ref={wrapperRef}
      className={`${hasCustomTrigger ? styles.triggerWrapper : styles.inputGroup} ${className}`.trim()}
      onClick={(e) => {
        e.stopPropagation();
        if (hasCustomTrigger && !isTriggerRenderFn && !disabled) {
          setIsOpen((prev) => !prev);
        }
      }}
      style={style}
    >
      {hasCustomTrigger ? (
        isTriggerRenderFn ? customTrigger(triggerContext) : customTrigger
      ) : (
        <TextField
          label={resolvedLabel}
          variant={inputVariant}
          lineColor={lineColor}
          lineFocusColor={lineFocusColor}
          autoComplete="off"
          autoCorrect={false}
          placeholder={resolvedRange ? resolvedLabels.rangePlaceholder : resolvedLabels.placeholder}
          required={required}
          {...(requiredColor ? { requiredColor } : {})}
          {...(resolvedInputBgColor ? { bgColor: resolvedInputBgColor } : {})}
          {...(resolvedInputTextColor ? { textColor: resolvedInputTextColor } : {})}
          {...textFieldProps}
          value={inputText}
          onChange={handleInputChange}
          onFocus={handleInputFocus}
          onBlur={handleInputBlur}
          onKeyDown={handleInputKeyDown}
          disabled={disabled}
          onClick={(e) => {
            textFieldProps?.onClick?.(e);
            if (!disabled) setIsOpen(true);
          }}
          {...(mergedInputSx ? { sx: mergedInputSx } : {})}
          slotProps={{
            ...(textFieldProps?.slotProps || {}),
            htmlInput: {
              ...(textFieldProps?.slotProps?.htmlInput || {}),
              readOnly: readOnly || undefined,
            },
            input: {
              ...(textFieldProps?.slotProps?.input || {}),
              endAdornment: (
                <CalendarDays
                  size={16}
                  style={{ cursor: disabled ? 'default' : 'pointer', color: resolvedIconColor || '#64748b' }}
                  onClick={(e) => {
                    e.stopPropagation();
                    if (!disabled) setIsOpen((prev) => !prev);
                  }}
                />
              ),
            },
          }}
        />
      )}

      {isOpen && (
        usePortal && typeof document !== 'undefined'
          ? createPortal(
              <div
                ref={popoverRef}
                data-placement={popoverCoords.placement}
                className={`${styles.calendarPopover} ${
                  isCompact ? styles.calendarPopoverCompact : ''
                } ${
                  isTopOptionsPopoverMode ? styles.calendarPopoverWithFilters : ''
                } ${styles.calendarPopoverPortal} ${
                  popoverCoords.ready ? styles.calendarPopoverReady : styles.calendarPopoverMeasuring
                }`.trim()}
                style={{
                  ...colorVars,
                  top: `${popoverCoords.top}px`,
                  left: `${popoverCoords.left}px`,
                  zIndex: popoverZIndex,
                }}
                onClick={(e) => e.stopPropagation()}
              >
                {isTopOptionsInlineMode ? topOptionsNode : null}
                {grid}
              </div>,
              document.body
            )
          : (
              <div
                ref={popoverRef}
                className={`${styles.calendarPopover} ${
                  isCompact ? styles.calendarPopoverCompact : ''
                } ${
                  isTopOptionsPopoverMode ? styles.calendarPopoverWithFilters : ''
                }`.trim()}
                style={colorVars}
                onClick={(e) => e.stopPropagation()}
              >
                {isTopOptionsInlineMode ? topOptionsNode : null}
                {grid}
              </div>
            )
      )}
    </div>
  );
};

export { resolveDayConfig, CALENDAR_VARIANTS };
export default CalendarPicker;
