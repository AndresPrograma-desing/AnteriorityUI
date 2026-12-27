import React, { useMemo } from 'react';
import { format, isSameDay, isSameMonth } from 'date-fns';
import { ChevronLeft, ChevronRight, ChevronDown } from 'lucide-react';
import styles from './index.module.css';
import Button from '../../../Button/index';
import Selector from '../../../Material-UI/Components/Selector/index';
import ModalTooltip from '../../../ModalTooltip/ModalTooltip';
import SegmentedControl from '../../../SegmentedControl/index';
import Skeleton from '../../../Skeleton/index';
import Text from '../../../Text/index';
import { UiIcon } from '../../../../../common/ui-config/index';
import {
  MONTHS,
  WEEKDAYS,
  DEFAULT_LABELS,
  DEFAULT_SHOW_FOOTER,
  DEFAULT_SELECTED_VARIANT,
  SELECTED_VARIANTS,
  NAV_MODES,
  SKELETON_CELL_COUNT,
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
  weekdays = WEEKDAYS,
  labels = DEFAULT_LABELS,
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

  const isPrevDisabled = showSelectors || disablePrevStep;
  const isNextDisabled = showSelectors || disableNextStep;

  const prevHoldProps = useHoldRepeat(onPrevStep, isPrevDisabled);
  const nextHoldProps = useHoldRepeat(onNextStep, isNextDisabled);

  const prevAriaLabel = navMode === NAV_MODES.YEAR ? labels.prevYear : labels.prevMonth;
  const nextAriaLabel = navMode === NAV_MODES.YEAR ? labels.nextYear : labels.nextMonth;

  const navBtnStyle = {
    ...(navButtonColor ? { color: navButtonColor } : {}),
    ...(navButtonBgColor ? { backgroundColor: navButtonBgColor } : {}),
    visibility: showSelectors ? 'hidden' : 'visible',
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
    <div className={`${styles.calendarGrid} ${className}`.trim()}>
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
          <span className={styles.monthName}>
            {months[currentMonthIndex]} {currentYear}
          </span>
          <ChevronDown size={14} className={`${styles.dropdownChevron} ${showSelectors ? styles.chevronChevronOpen : ''}`} />
        </button>
      </div>

      {showSelectors ? (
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
      ) : (
        <>
          {range && <div className={styles.rangeHint}>{rangeHint}</div>}

          <div className={styles.weekDaysGrid}>
            {weekdays.map((day, idx) => (
              <div key={`${day}-${idx}`} className={styles.weekDayName}>{day}</div>
            ))}
          </div>

          <div className={styles.daysGrid} onMouseLeave={onDayMouseLeave} aria-busy={loading || undefined}>
            {loading ? (
              Array.from({ length: SKELETON_CELL_COUNT }, (_, idx) => (
                <div key={`sk-${idx}`} className={styles.skeletonCell} aria-hidden="true">
                  <Skeleton width={28} height={28} circle {...skeletonProps} />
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
                  return <div key={index} className={styles.hiddenDayCell} aria-hidden="true" />;
                }

                const { dayConfig, isOutOfRange, isBlocked: isDayBlocked } = cellState;
                const isToday = isSameDay(day, new Date());

                let dayClassName = styles.dayCell;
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
                        <UiIcon icon={dayConfig.icon} size={10} color={dayConfig.dotColor || dayConfig.textColor} />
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
        <div className={styles.footer}>
          <Button
            variant="ghost"
            size="small"
            onClick={onClear}
            color="inherit"
            hoverColor={hoverColor}
            {...clearButtonProps}
            style={{
              ...(clearButtonColor ? { color: clearButtonColor } : {}),
              ...(clearButtonProps?.style || {}),
            }}
          >
            {labels.clear}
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
              color: todayButtonColor || accentColor || 'var(--cp-accent, #6366f1)',
              ...(todayButtonProps?.style || {}),
            }}
          >
            {labels.today}
          </Button>
        </div>
      )}
    </div>
  );
};

export default CalendarGrid;
