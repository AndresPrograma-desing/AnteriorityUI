import React, { useMemo, useState, useEffect } from 'react';
import { format, isSameDay, isSameMonth } from 'date-fns';
import { ChevronLeft, ChevronRight, ChevronDown } from 'lucide-react';
import styles from './index.module.css';
import Button from '../../../Button/index';
import Selector from '../../../Material-UI/Components/Selector/index';
import ModalTooltip from '../../../ModalTooltip/ModalTooltip';
import ScrollBar from '../../../ScrollBar/index';
import SegmentedControl from '../../../SegmentedControl/index';
import Skeleton from '../../../Skeleton/index';
import Text from '../../../Text/index';
import { UiIcon } from '../../../../../common/ui-config/index';
import {
  MONTHS,
  MONTHS_SHORT,
  WEEKDAYS,
  DEFAULT_LABELS,
  DEFAULT_SHOW_FOOTER,
  DEFAULT_SELECTED_VARIANT,
  SELECTED_VARIANTS,
  NAV_MODES,
  SKELETON_CELL_COUNT,
  COMPACT_SKELETON_CELL_COUNT,
} from '../../Constants';
import {
  isDayInRange,
  isDaySame,
  getHolidaysMap,
  getMoonPhase,
} from '../../utils';
import {
  getFilteredMonths,
  getFilteredYears,
  resolveDayCellState,
} from '../../daySchemaUtils';
import { useHoldRepeat } from '../../useHoldRepeat';
import { MOON_PHASE_ICONS } from '../moonPhaseIcons';

// Grid de calendario puro/controlado (círculos chicos): no guarda estado
// propio, todo llega y sale por props. Lo usa el popover de CalendarPicker
// en modo input. El modo inline/agenda usa AgendaGrid en su lugar.
const CalendarGrid = ({
  currentDate,
  monthStart,
  days,
  months = MONTHS,
  monthsShort = MONTHS_SHORT,
  weekdays = WEEKDAYS,
  labels = DEFAULT_LABELS,
  compact = false,
  navMode = NAV_MODES.MONTH,
  onNavModeChange,
  showSelectors,
  onToggleSelectors,
  onPrevStep,
  onNextStep,
  disablePrevStep = false,
  disableNextStep = false,
  onMonthChange,
  onYearChange,
  onConfirmSelectors,
  minDate,
  maxDate,
  range,
  rangeHint,
  selectedDate,
  rangeStart,
  rangeEnd,
  dragStartDay,
  hoveredDay,
  onDayMouseLeave,
  onDayClick,
  onDayMouseDown,
  onDayMouseEnter,
  onClear,
  onSetToday,
  disableToday = false,
  showFooter = DEFAULT_SHOW_FOOTER,
  bgColor,
  textColor,
  mutedColor,
  mutedBgColor,
  borderColor,
  hoverColor,
  accentColor,
  selectedColor,
  selectedTextColor,
  selectedVariant = DEFAULT_SELECTED_VARIANT,
  navButtonColor,
  navButtonBgColor,
  navButtonHoverBgColor,
  navButtonProps,
  segmentedBgColor,
  segmentedBorderColor,
  segmentedActiveBgColor,
  segmentedActiveBorderColor,
  segmentedTextColor,
  segmentedHoverTextColor,
  segmentedActiveTextColor,
  segmentedRippleColor,
  segmentedControlProps,
  clearButtonColor,
  clearButtonProps,
  todayButtonColor,
  todayButtonProps,
  confirmButtonColor,
  confirmButtonTextColor,
  confirmButtonProps,
  selectorProps,
  country,
  showHolidays = Boolean(country),
  extraHolidays,
  holidayBorderColor,
  showMoonPhases = false,
  moonPhaseColor,
  moonPhaseLabels,
  tooltipBgColor,
  tooltipTextColor,
  selectorsPopperZIndex,
  headerAction,
  availability,
  normalizedDaysSchema,
  loading = false,
  skeletonProps = {},
  className = '',
}) => {
  const currentYear = currentDate.getFullYear();
  const currentMonthIndex = currentDate.getMonth();
  const years = getFilteredYears(currentYear, minDate, maxDate, availability);
  const monthOptions = getFilteredMonths(currentYear, minDate, maxDate, months, availability);
  const allowedMonthIndices = useMemo(
    () => new Set(monthOptions.map((opt) => opt.value)),
    [monthOptions]
  );
  const [compactSelectorView, setCompactSelectorView] = useState('months');

  useEffect(() => {
    if (!showSelectors) {
      setCompactSelectorView('months');
    }
  }, [showSelectors]);

  const currentYearIdx = years.indexOf(currentYear);
  // `years` viene ordenado de mayor a menor (ej. [2031, ..., 2025, ...])
  const prevAvailableYear = currentYearIdx >= 0 && currentYearIdx < years.length - 1
    ? years[currentYearIdx + 1]
    : null;
  const nextAvailableYear = currentYearIdx > 0
    ? years[currentYearIdx - 1]
    : null;

  const isPrevDisabled = showSelectors || disablePrevStep;
  const isNextDisabled = showSelectors || disableNextStep;

  const prevHoldProps = useHoldRepeat(onPrevStep, isPrevDisabled);
  const nextHoldProps = useHoldRepeat(onNextStep, isNextDisabled);

  const prevAriaLabel = !compact && navMode === NAV_MODES.YEAR ? labels.prevYear : labels.prevMonth;
  const nextAriaLabel = !compact && navMode === NAV_MODES.YEAR ? labels.nextYear : labels.nextMonth;

  const navBtnStyle = {
    ...(navButtonColor ? { color: navButtonColor } : {}),
    ...(navButtonBgColor ? { backgroundColor: navButtonBgColor } : {}),
    visibility: showSelectors ? 'hidden' : 'visible',
    ...(compact ? { width: 28, height: 28, minWidth: 28, padding: 0 } : {}),
    ...(navButtonProps?.style || {}),
  };
  const resolvedConfirmTextColor = confirmButtonTextColor || selectedTextColor;
  const sharedSelectorColors = {
    ...(bgColor ? { bgColor, dropdownBgColor: bgColor } : {}),
    ...(textColor ? { textColor, dropdownTextColor: textColor } : {}),
    ...(borderColor ? { borderColor, dropdownBorderColor: borderColor } : {}),
    ...(mutedColor ? { iconColor: mutedColor, labelColor: mutedColor } : {}),
    ...(accentColor ? { accentColor, optionSelectedTextColor: accentColor } : {}),
    ...(hoverColor ? { hoverColor, optionHoverBgColor: hoverColor } : {}),
    ...(selectedColor
      ? { optionSelectedBgColor: `color-mix(in srgb, ${selectedColor} 22%, transparent)` }
      : {}),
  };

  // Mismo cálculo que AgendaGrid (ver ese componente para el detalle) — acá
  // la celda es un círculo chico de tamaño fijo, así que feriado/fase lunar
  // nunca se muestran como texto/ícono visible permanente (deformarían el
  // círculo): solo un anillo/punto sutil, con el detalle completo revelado
  // al hover vía ModalTooltip.
  const holidaysMap = useMemo(
    () => (showHolidays ? getHolidaysMap(currentDate, country, extraHolidays) : {}),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [showHolidays, country, extraHolidays, currentDate.getFullYear(), currentDate.getMonth()]
  );

  return (
    <div className={`${styles.calendarGrid} ${compact ? styles.calendarGridCompact : ''} ${className}`.trim()}>
      {compact ? (
        <div className={styles.compactHeaderWrapper}>
          <div className={styles.compactHeader}>
            <Button
              variant="ghost"
              size="small"
              circle
              icon={(iconProps) => <ChevronLeft {...iconProps} size={16} strokeWidth={2} />}
              color="inherit"
              hoverColor={navButtonHoverBgColor || hoverColor}
              aria-label={prevAriaLabel}
              disabled={isPrevDisabled}
              {...prevHoldProps}
              {...navButtonProps}
              style={navBtnStyle}
            />

            <button
              type="button"
              className={styles.compactTitleTrigger}
              onClick={onToggleSelectors}
              aria-expanded={showSelectors}
            >
              <Text variant="inherit" noWrap className={styles.compactMonthName}>
                {monthsShort[currentMonthIndex]} {currentYear}
              </Text>
              <svg
                width="10"
                height="10"
                viewBox="0 0 10 10"
                aria-hidden="true"
                className={`${styles.compactCaret} ${showSelectors ? styles.compactCaretOpen : ''}`}
              >
                <path d="M2 3.5L5 7L8 3.5H2Z" fill="currentColor" />
              </svg>
            </button>

            <Button
              variant="ghost"
              size="small"
              circle
              icon={(iconProps) => <ChevronRight {...iconProps} size={16} strokeWidth={2} />}
              color="inherit"
              hoverColor={navButtonHoverBgColor || hoverColor}
              aria-label={nextAriaLabel}
              disabled={isNextDisabled}
              {...nextHoldProps}
              {...navButtonProps}
              style={navBtnStyle}
            />
          </div>

          {headerAction ? (
            <div className={styles.compactHeaderActionRow}>{headerAction}</div>
          ) : null}
        </div>
      ) : (
        <div className={styles.headerBlock}>
          <div className={`${styles.header} ${headerAction ? styles.headerWithAction : ''}`.trim()}>
            {headerAction ? (
              <>
                <div className={styles.navCluster}>
                  <Button
                    variant="ghost"
                    size="small"
                    circle
                    icon={ChevronLeft}
                    color="inherit"
                    hoverColor={navButtonHoverBgColor || hoverColor}
                    aria-label={prevAriaLabel}
                    disabled={isPrevDisabled}
                    {...prevHoldProps}
                    {...navButtonProps}
                    style={navBtnStyle}
                  />

                  <SegmentedControl
                    size="small"
                    ariaLabel={`${labels.month} / ${labels.year}`}
                    value={navMode}
                    onChange={(nextMode) => onNavModeChange?.(nextMode)}
                    bgColor={segmentedBgColor ?? mutedBgColor}
                    borderColor={segmentedBorderColor}
                    activeBgColor={segmentedActiveBgColor ?? bgColor}
                    activeBorderColor={segmentedActiveBorderColor ?? borderColor}
                    textColor={segmentedTextColor ?? mutedColor}
                    hoverTextColor={segmentedHoverTextColor ?? textColor}
                    activeTextColor={segmentedActiveTextColor ?? accentColor ?? 'var(--cp-accent, #6366f1)'}
                    rippleColor={segmentedRippleColor}
                    options={[
                      { value: NAV_MODES.MONTH, label: labels.month },
                      { value: NAV_MODES.YEAR, label: labels.year },
                    ]}
                    {...segmentedControlProps}
                  />

                  <Button
                    variant="ghost"
                    size="small"
                    circle
                    icon={ChevronRight}
                    color="inherit"
                    hoverColor={navButtonHoverBgColor || hoverColor}
                    aria-label={nextAriaLabel}
                    disabled={isNextDisabled}
                    {...nextHoldProps}
                    {...navButtonProps}
                    style={navBtnStyle}
                  />
                </div>

                <div className={styles.headerActionSlot}>{headerAction}</div>
              </>
            ) : (
              <>
                <Button
                  variant="ghost"
                  size="small"
                  circle
                  icon={ChevronLeft}
                  color="inherit"
                  hoverColor={navButtonHoverBgColor || hoverColor}
                  aria-label={prevAriaLabel}
                  disabled={isPrevDisabled}
                  {...prevHoldProps}
                  {...navButtonProps}
                  style={navBtnStyle}
                />

                <SegmentedControl
                  size="small"
                  ariaLabel={`${labels.month} / ${labels.year}`}
                  value={navMode}
                  onChange={(nextMode) => onNavModeChange?.(nextMode)}
                  bgColor={segmentedBgColor ?? mutedBgColor}
                  borderColor={segmentedBorderColor}
                  activeBgColor={segmentedActiveBgColor ?? bgColor}
                  activeBorderColor={segmentedActiveBorderColor ?? borderColor}
                  textColor={segmentedTextColor ?? mutedColor}
                  hoverTextColor={segmentedHoverTextColor ?? textColor}
                  activeTextColor={segmentedActiveTextColor ?? accentColor ?? 'var(--cp-accent, #6366f1)'}
                  rippleColor={segmentedRippleColor}
                  options={[
                    { value: NAV_MODES.MONTH, label: labels.month },
                    { value: NAV_MODES.YEAR, label: labels.year },
                  ]}
                  {...segmentedControlProps}
                />

                <Button
                  variant="ghost"
                  size="small"
                  circle
                  icon={ChevronRight}
                  color="inherit"
                  hoverColor={navButtonHoverBgColor || hoverColor}
                  aria-label={nextAriaLabel}
                  disabled={isNextDisabled}
                  {...nextHoldProps}
                  {...navButtonProps}
                  style={navBtnStyle}
                />
              </>
            )}
          </div>

          <button type="button" className={styles.headerTitleContainer} onClick={onToggleSelectors}>
            <Text variant="inherit" noWrap className={styles.monthName}>
              {months[currentMonthIndex]} {currentYear}
            </Text>
            <ChevronDown size={14} className={`${styles.dropdownChevron} ${showSelectors ? styles.chevronChevronOpen : ''}`} />
          </button>
        </div>
      )}

      {showSelectors ? (
        compact ? (
          <div className={styles.compactSelectorsPanel}>
            <div className={styles.compactYearBar}>
              <Button
                variant="ghost"
                size="small"
                circle
                icon={(iconProps) => <ChevronLeft {...iconProps} size={15} />}
                color="inherit"
                hoverColor={navButtonHoverBgColor || hoverColor}
                aria-label={labels.prevYear}
                disabled={prevAvailableYear === null}
                onClick={() => prevAvailableYear !== null && onYearChange?.({ target: { value: String(prevAvailableYear) } })}
                style={{ width: 26, height: 26, minWidth: 26, padding: 0, ...(navButtonColor ? { color: navButtonColor } : {}) }}
              />

              <button
                type="button"
                className={styles.compactYearToggle}
                onClick={() => setCompactSelectorView((prev) => (prev === 'years' ? 'months' : 'years'))}
              >
                <Text variant="inherit" noWrap>{currentYear}</Text>
                <ChevronDown
                  size={12}
                  className={`${styles.dropdownChevron} ${compactSelectorView === 'years' ? styles.chevronChevronOpen : ''}`}
                />
              </button>

              <Button
                variant="ghost"
                size="small"
                circle
                icon={(iconProps) => <ChevronRight {...iconProps} size={15} />}
                color="inherit"
                hoverColor={navButtonHoverBgColor || hoverColor}
                aria-label={labels.nextYear}
                disabled={nextAvailableYear === null}
                onClick={() => nextAvailableYear !== null && onYearChange?.({ target: { value: String(nextAvailableYear) } })}
                style={{ width: 26, height: 26, minWidth: 26, padding: 0, ...(navButtonColor ? { color: navButtonColor } : {}) }}
              />
            </div>

            {compactSelectorView === 'years' ? (
              <ScrollBar vertical maxHeight={164}>
                <div className={styles.compactOptionGrid}>
                  {years.map((yr) => {
                    const isActiveYear = yr === currentYear;
                    return (
                      <button
                        key={yr}
                        type="button"
                        className={`${styles.compactOptionPill} ${isActiveYear ? styles.compactOptionPillActive : ''}`}
                        onClick={() => {
                          onYearChange?.({ target: { value: String(yr) } });
                          setCompactSelectorView('months');
                        }}
                      >
                        <Text variant="inherit" noWrap>{yr}</Text>
                      </button>
                    );
                  })}
                </div>
              </ScrollBar>
            ) : (
              <div className={styles.compactOptionGrid}>
                {monthsShort.map((shortLabel, idx) => {
                  const isAllowed = allowedMonthIndices.has(idx);
                  const isActiveMonth = idx === currentMonthIndex;
                  return (
                    <button
                      key={`${shortLabel}-${idx}`}
                      type="button"
                      disabled={!isAllowed}
                      className={`${styles.compactOptionPill} ${isActiveMonth ? styles.compactOptionPillActive : ''} ${!isAllowed ? styles.compactOptionPillDisabled : ''}`}
                      onClick={() => {
                        if (!isAllowed) return;
                        onMonthChange?.({ target: { value: String(idx) } });
                        onConfirmSelectors?.();
                      }}
                    >
                      <Text variant="inherit" noWrap>{shortLabel}</Text>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        ) : (
          <div className={styles.selectorsPanel}>
            <div className={styles.selectorGroup}>
              <Selector
                label={labels.month}
                value={currentMonthIndex}
                onChange={onMonthChange}
                options={monthOptions}
                disableClearable
                {...sharedSelectorColors}
                {...(selectorsPopperZIndex !== undefined ? { popperZIndex: selectorsPopperZIndex } : {})}
                {...selectorProps}
              />
            </div>
            <div className={styles.selectorGroup}>
              <Selector
                label={labels.year}
                value={currentYear}
                onChange={onYearChange}
                options={years.map(y => ({ value: y, label: String(y) }))}
                disableClearable
                {...sharedSelectorColors}
                {...(selectorsPopperZIndex !== undefined ? { popperZIndex: selectorsPopperZIndex } : {})}
                {...selectorProps}
              />
            </div>
            <Button
              variant="primary"
              fullWidth
              onClick={onConfirmSelectors}
              color={confirmButtonColor || selectedColor || 'var(--cp-selected, #6366f1)'}
              {...confirmButtonProps}
              style={{
                marginTop: '0.5rem',
                ...(resolvedConfirmTextColor ? { color: resolvedConfirmTextColor } : {}),
                ...(confirmButtonProps?.style || {}),
              }}
            >
              {labels.confirm}
            </Button>
          </div>
        )
      ) : (
        <>
          {range && (
            <div className={`${styles.rangeHint} ${compact ? styles.compactRangeHint : ''}`}>
              <Text variant="inherit">{rangeHint}</Text>
            </div>
          )}

          <div className={`${styles.weekDaysGrid} ${compact ? styles.compactWeekDaysGrid : ''}`}>
            {weekdays.map((day, idx) => (
              <div key={`${day}-${idx}`} className={`${styles.weekDayName} ${compact ? styles.compactWeekDayName : ''}`}>
                <Text variant="inherit" noWrap>{day}</Text>
              </div>
            ))}
          </div>

          <div
            className={`${styles.daysGrid} ${compact ? styles.compactDaysGrid : ''}`}
            onMouseLeave={onDayMouseLeave}
            aria-busy={loading || undefined}
          >
            {loading ? (
              Array.from({ length: compact ? COMPACT_SKELETON_CELL_COUNT : SKELETON_CELL_COUNT }, (_, idx) => (
                <div key={`sk-${idx}`} className={`${styles.skeletonCell} ${compact ? styles.compactSkeletonCell : ''}`} aria-hidden="true">
                  <Skeleton width={compact ? 24 : 28} height={compact ? 24 : 28} circle {...skeletonProps} />
                </div>
              ))
            ) : (
              days.map((day, index) => {
                const isCurrentMonth = isSameMonth(day, monthStart);
                const cellState = resolveDayCellState({
                  day,
                  isCurrentMonth,
                  minDate,
                  maxDate,
                  availability,
                  normalizedDaysSchema,
                });

                if (cellState.isHidden) {
                  return <div key={index} className={`${styles.hiddenDayCell} ${compact ? styles.compactHiddenDayCell : ''}`} aria-hidden="true" />;
                }

                const { dayConfig, isOutOfRange, isBlocked: isDayBlocked } = cellState;
                const isToday = isSameDay(day, new Date());

                let dayClassName = compact ? `${styles.dayCell} ${styles.compactDayCell}` : styles.dayCell;
                let isSelected = false;

                if (range) {
                  const effectiveStart = dragStartDay || rangeStart;
                  const effectiveEnd = dragStartDay ? null : rangeEnd;
                  const previewEnd = effectiveStart && !effectiveEnd ? hoveredDay : null;

                  const isRangeStart = isDaySame(day, effectiveStart);
                  const isRangeEnd = isDaySame(day, effectiveEnd);
                  const isBetween = isDayInRange(day, effectiveStart, effectiveEnd) || isDayInRange(day, effectiveStart, previewEnd);
                  const isPreviewEdge = previewEnd && isDaySame(day, previewEnd);

                  const isOutlineSelected = selectedVariant === SELECTED_VARIANTS.OUTLINE;
                  isSelected = isRangeStart || isRangeEnd;
                  if (isBetween) dayClassName += ` ${styles.inRange}`;
                  if (isRangeStart) dayClassName += ` ${isOutlineSelected ? styles.rangeStartOutline : styles.rangeStart}`;
                  if (isRangeEnd) dayClassName += ` ${isOutlineSelected ? styles.rangeEndOutline : styles.rangeEnd}`;
                  if (isPreviewEdge) dayClassName += ` ${isOutlineSelected ? styles.rangeEndOutline : styles.rangeEnd} ${styles.rangePreviewEdge}`;
                } else {
                  isSelected = selectedDate && isSameDay(day, selectedDate);
                }

                if (!isCurrentMonth) dayClassName += ` ${styles.otherMonth}`;
                if (isOutOfRange) dayClassName += ` ${styles.disabledDay}`;
                if (!range && isSelected) {
                  dayClassName += ` ${
                    selectedVariant === SELECTED_VARIANTS.OUTLINE
                      ? styles.selectedDayOutline
                      : styles.selectedDay
                  }`;
                }
                if (isToday && !isSelected) dayClassName += ` ${styles.todayDay}`;

                const dayHolidays = holidaysMap[cellState.dateKey];
                const moonPhase = showMoonPhases ? getMoonPhase(day, moonPhaseLabels) : null;
                const MoonIcon = moonPhase ? MOON_PHASE_ICONS[moonPhase.key] : null;

                if (dayHolidays?.length) dayClassName += ` ${styles.hasHoliday}`;

                const customCellStyle = {
                  ...(holidayBorderColor ? { '--cp-holiday-border': holidayBorderColor } : {}),
                  ...(!isSelected && dayConfig?.bgColor ? { backgroundColor: dayConfig.bgColor } : {}),
                  ...(!isSelected && dayConfig?.textColor ? { color: dayConfig.textColor } : {}),
                  ...(!isSelected && dayConfig?.borderColor
                    ? { boxShadow: `inset 0 0 0 1.5px ${dayConfig.borderColor}` }
                    : {}),
                };

                const dayCell = (
                  <div
                    key={index}
                    className={dayClassName}
                    aria-disabled={isDayBlocked || undefined}
                    onClick={() => !isDayBlocked && onDayClick(day, dayConfig)}
                    onMouseDown={() => !isDayBlocked && onDayMouseDown(day)}
                    onMouseEnter={() => !isDayBlocked && onDayMouseEnter(day)}
                    style={Object.keys(customCellStyle).length > 0 ? customCellStyle : undefined}
                  >
                    <Text variant="inherit" noWrap>
                      {dayConfig?.label ?? format(day, 'd')}
                    </Text>
                    {dayConfig?.icon && (
                      <span className={styles.customDayIcon}>
                        <UiIcon icon={dayConfig.icon} size={compact ? 8 : 10} color={dayConfig.dotColor || dayConfig.textColor} />
                      </span>
                    )}
                    {dayConfig?.dotColor && !isSelected && (
                      <span
                        className={styles.customDayDot}
                        style={{ backgroundColor: dayConfig.dotColor }}
                        aria-hidden="true"
                      />
                    )}
                    {MoonIcon && (
                      <span className={styles.moonDot} style={moonPhaseColor ? { '--cp-moon-dot': moonPhaseColor } : undefined} />
                    )}
                  </div>
                );

                const tooltipParts = [
                  ...(dayConfig?.tooltip ? [dayConfig.tooltip] : []),
                  ...(dayConfig?.badge && dayConfig.badge !== dayConfig.tooltip ? [dayConfig.badge] : []),
                  ...(dayConfig?.subLabel && dayConfig.subLabel !== dayConfig.tooltip ? [dayConfig.subLabel] : []),
                  ...(dayHolidays || []).map((h) => h.label),
                  ...(MoonIcon ? [moonPhase.label] : []),
                ];

                if (tooltipParts.length === 0) {
                  return dayCell;
                }

                return (
                  <ModalTooltip
                    key={index}
                    text={tooltipParts.join(' · ')}
                    position="top"
                    bgColor={tooltipBgColor}
                    textColor={tooltipTextColor}
                    style={{ display: 'inline-flex', margin: 'auto' }}
                  >
                    {dayCell}
                  </ModalTooltip>
                );
              })
            )}
          </div>
        </>
      )}

      {showFooter && (
        <div className={`${styles.footer} ${compact ? styles.compactFooter : ''}`}>
          <Button
            variant="ghost"
            size="small"
            onClick={onClear}
            color="inherit"
            hoverColor={hoverColor}
            {...clearButtonProps}
            style={{
              ...(compact
                ? {
                    padding: '4px 6px',
                    minWidth: 'auto',
                    fontSize: '0.8125rem',
                    fontWeight: 500,
                    color: clearButtonColor || 'var(--cp-muted, #64748b)',
                  }
                : clearButtonColor
                  ? { color: clearButtonColor }
                  : {}),
              ...(clearButtonProps?.style || {}),
            }}
          >
            <Text variant="inherit" noWrap>{labels.clear}</Text>
          </Button>
          <Button
            variant="ghost"
            size="small"
            onClick={onSetToday}
            disabled={disableToday}
            color="inherit"
            hoverColor={hoverColor}
            {...todayButtonProps}
            style={{
              ...(compact
                ? {
                    padding: '4px 6px',
                    minWidth: 'auto',
                    fontSize: '0.8125rem',
                    fontWeight: 600,
                    color: todayButtonColor || 'var(--cp-today-color, var(--cp-accent, #1d4ed8))',
                  }
                : {
                    color: todayButtonColor || accentColor || 'var(--cp-accent, #6366f1)',
                  }),
              ...(todayButtonProps?.style || {}),
            }}
          >
            <Text variant="inherit" noWrap>{labels.today}</Text>
          </Button>
        </div>
      )}
    </div>
  );
};

export default CalendarGrid;
