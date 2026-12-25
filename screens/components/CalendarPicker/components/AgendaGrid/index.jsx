import React, { useMemo } from 'react';
import { format, isSameDay, isSameMonth } from 'date-fns';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import styles from './index.module.css';
import Button from '../../../Button/index';
import ModalTooltip from '../../../ModalTooltip/ModalTooltip';
import SegmentedControl from '../../../SegmentedControl/index';
import {
  MONTHS,
  WEEKDAYS_ABBR,
  DEFAULT_LABELS,
  DEFAULT_DATE_FORMAT,
  NAV_MODES,
} from '../../Constants';
import { isDayInRange, isDaySame, isDayDisabled, getHolidaysMap, getMoonPhase } from '../../utils';
import { useHoldRepeat } from '../../useHoldRepeat';
import { MOON_PHASE_ICONS } from '../moonPhaseIcons';

// Vista de calendario mensual tipo "hoja de agenda": celdas rectangulares con
// el número arriba-izquierda y un slot opcional para contenido (eventos) por
// día, en vez de los círculos chicos del popover (CalendarGrid). Pensado para
// ocupar el ancho completo de un container, no para abrir sobre un input.
const AgendaGrid = ({
  currentDate,
  monthStart,
  days,
  months = MONTHS,
  weekdaysAbbr = WEEKDAYS_ABBR,
  labels = DEFAULT_LABELS,
  dateFormat = DEFAULT_DATE_FORMAT,
  navMode = NAV_MODES.MONTH,
  onNavModeChange,
  onPrevStep,
  onNextStep,
  disablePrevStep = false,
  disableNextStep = false,
  onSetToday,
  disableToday = false,
  todayLabel,
  minDate,
  maxDate,
  range,
  selectedDate,
  rangeStart,
  rangeEnd,
  dragStartDay,
  hoveredDay,
  onDayMouseLeave,
  onDayClick,
  onDayMouseDown,
  onDayMouseEnter,
  renderDay,
  country,
  showHolidays = Boolean(country),
  extraHolidays,
  holidayColor,
  holidayBorderColor,
  tooltipBgColor,
  tooltipTextColor,
  showMoonPhases = false,
  moonPhaseColor,
  moonPhaseLabels,
  bgColor,
  textColor,
  mutedColor,
  mutedBgColor,
  borderColor,
  hoverColor,
  accentColor,
  navButtonColor,
  navButtonBgColor,
  navButtonHoverBgColor,
  navButtonProps,
  todayButtonColor,
  todayButtonProps,
  segmentedBgColor,
  segmentedBorderColor,
  segmentedActiveBgColor,
  segmentedActiveBorderColor,
  segmentedTextColor,
  segmentedHoverTextColor,
  segmentedActiveTextColor,
  segmentedRippleColor,
  segmentedControlProps,
  headerAction,
  className = '',
  style,
}) => {
  const prevHoldProps = useHoldRepeat(onPrevStep, disablePrevStep);
  const nextHoldProps = useHoldRepeat(onNextStep, disableNextStep);
  const prevAriaLabel = navMode === NAV_MODES.YEAR ? labels.prevYear : labels.prevMonth;
  const nextAriaLabel = navMode === NAV_MODES.YEAR ? labels.nextYear : labels.nextMonth;
  const colorVars = {
    ...(bgColor ? { '--cp-agenda-bg': bgColor } : {}),
    ...(textColor ? { '--cp-agenda-text': textColor } : {}),
    ...(mutedColor ? { '--cp-agenda-muted': mutedColor, '--cp-agenda-year': mutedColor } : {}),
    ...(mutedBgColor ? { '--cp-agenda-muted-bg': mutedBgColor } : {}),
    ...(borderColor ? { '--cp-agenda-border': borderColor } : {}),
    ...(hoverColor ? { '--cp-agenda-hover': hoverColor } : {}),
    ...(holidayColor ? { '--cp-agenda-holiday': holidayColor } : {}),
    ...(holidayBorderColor ? { '--cp-agenda-holiday-border': holidayBorderColor } : {}),
    ...(moonPhaseColor ? { '--cp-agenda-moon': moonPhaseColor } : {}),
    ...(tooltipBgColor ? { '--cp-agenda-tooltip-bg': tooltipBgColor } : {}),
    ...(tooltipTextColor ? { '--cp-agenda-tooltip-text': tooltipTextColor } : {}),
  };

  // Se recalcula solo cuando cambia el mes visible (currentDate), el país o
  // los feriados custom — no en cada render por hover/selección de día.
  const holidaysMap = useMemo(
    () => (showHolidays ? getHolidaysMap(currentDate, country, extraHolidays) : {}),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [showHolidays, country, extraHolidays, currentDate.getFullYear(), currentDate.getMonth()]
  );

  return (
    <div className={`${styles.agendaGrid} ${className}`.trim()} style={{ ...colorVars, ...style }}>
      <div className={styles.header}>
        <div className={styles.titleGroup}>
          <span className={styles.monthName}>{months[currentDate.getMonth()]}</span>
          <span className={styles.yearName}>{currentDate.getFullYear()}</span>
        </div>

        <div className={styles.navigation}>
          {headerAction}
          <SegmentedControl
            size="small"
            ariaLabel={`${labels.month} / ${labels.year}`}
            value={navMode}
            onChange={(nextMode) => onNavModeChange?.(nextMode)}
            bgColor={segmentedBgColor ?? mutedBgColor}
            borderColor={segmentedBorderColor}
            activeBgColor={segmentedActiveBgColor ?? bgColor}
            activeBorderColor={segmentedActiveBorderColor ?? borderColor}
            activeTextColor={segmentedActiveTextColor ?? accentColor ?? 'var(--cp-accent, #6366f1)'}
            textColor={segmentedTextColor ?? mutedColor}
            hoverTextColor={segmentedHoverTextColor ?? textColor}
            rippleColor={segmentedRippleColor}
            options={[
              { value: NAV_MODES.MONTH, label: labels.month },
              { value: NAV_MODES.YEAR, label: labels.year },
            ]}
            {...segmentedControlProps}
            style={{ marginRight: '0.25rem', ...(segmentedControlProps?.style || {}) }}
          />
          <Button
            variant="ghost"
            size="small"
            circle
            disabled={disablePrevStep}
            icon={ChevronLeft}
            color="inherit"
            hoverColor={navButtonHoverBgColor || hoverColor}
            aria-label={prevAriaLabel}
            {...prevHoldProps}
            {...navButtonProps}
            style={{
              ...(navButtonColor ? { color: navButtonColor } : {}),
              ...(navButtonBgColor ? { backgroundColor: navButtonBgColor } : {}),
              ...(navButtonProps?.style || {}),
            }}
          />
          <Button
            variant="ghost"
            size="small"
            disabled={disableToday}
            onClick={onSetToday}
            color="inherit"
            hoverColor={navButtonHoverBgColor || hoverColor}
            {...todayButtonProps}
            style={{
              ...(todayButtonColor ? { color: todayButtonColor } : navButtonColor ? { color: navButtonColor } : {}),
              ...(navButtonBgColor ? { backgroundColor: navButtonBgColor } : {}),
              ...(todayButtonProps?.style || {}),
            }}
          >
            {todayLabel ?? labels.today}
          </Button>
          <Button
            variant="ghost"
            size="small"
            circle
            disabled={disableNextStep}
            icon={ChevronRight}
            color="inherit"
            hoverColor={navButtonHoverBgColor || hoverColor}
            aria-label={nextAriaLabel}
            {...nextHoldProps}
            {...navButtonProps}
            style={{
              ...(navButtonColor ? { color: navButtonColor } : {}),
              ...(navButtonBgColor ? { backgroundColor: navButtonBgColor } : {}),
              ...(navButtonProps?.style || {}),
            }}
          />
        </div>
      </div>

      <div className={styles.weekDaysRow}>
        {weekdaysAbbr.map((day, idx) => (
          <div key={`${day}-${idx}`} className={styles.weekDayName}>{day}</div>
        ))}
      </div>

      <div className={styles.daysGrid} onMouseLeave={onDayMouseLeave}>
        {days.map((day, index) => {
          const isCurrentMonth = isSameMonth(day, monthStart);
          const isOutOfRange = isDayDisabled(day, minDate, maxDate);
          const isDayBlocked = !isCurrentMonth || isOutOfRange;
          const isToday = isSameDay(day, new Date());

          let cellClassName = styles.dayCell;
          let isSelected = false;

          if (range) {
            const effectiveStart = dragStartDay || rangeStart;
            const effectiveEnd = dragStartDay ? null : rangeEnd;
            const previewEnd = effectiveStart && !effectiveEnd ? hoveredDay : null;

            const isRangeStart = isDaySame(day, effectiveStart);
            const isRangeEnd = isDaySame(day, effectiveEnd);
            const isBetween = isDayInRange(day, effectiveStart, effectiveEnd) || isDayInRange(day, effectiveStart, previewEnd);
            const isPreviewEdge = previewEnd && isDaySame(day, previewEnd);

            isSelected = isRangeStart || isRangeEnd;
            if (isBetween) cellClassName += ` ${styles.inRange}`;
            if (isPreviewEdge) cellClassName += ` ${styles.rangePreviewEdge}`;
          } else {
            isSelected = selectedDate && isSameDay(day, selectedDate);
          }

          const dayHolidays = holidaysMap[format(day, 'yyyy-MM-dd')];
          const moonPhase = showMoonPhases ? getMoonPhase(day, moonPhaseLabels) : null;
          const MoonIcon = moonPhase ? MOON_PHASE_ICONS[moonPhase.key] : null;

          if (!isCurrentMonth) cellClassName += ` ${styles.otherMonth}`;
          if (isOutOfRange) cellClassName += ` ${styles.disabledDay}`;
          if (isSelected) cellClassName += ` ${styles.selectedDay}`;
          if (dayHolidays?.length) cellClassName += ` ${styles.isHoliday}`;

          const dayNumberNode = (
            <span className={`${styles.dayNumber} ${isToday ? styles.dayNumberToday : ''}`}>
              {format(day, 'd')}
            </span>
          );

          const extraInfoNode = (dayHolidays?.length || MoonIcon) && (
            <div className={styles.dayExtras}>
              {MoonIcon && (
                <ModalTooltip
                  text={`${moonPhase.label} · ${format(day, dateFormat)}`}
                  position="bottom"
                  bgColor={tooltipBgColor}
                  textColor={tooltipTextColor}
                  style={{ display: 'inline-flex' }}
                >
                  <MoonIcon size={14} className={styles.moonIcon} />
                </ModalTooltip>
              )}
              {dayHolidays?.map((holiday, holidayIndex) => (
                <ModalTooltip
                  key={holidayIndex}
                  text={holiday.label}
                  position="bottom"
                  bgColor={tooltipBgColor}
                  textColor={tooltipTextColor}
                  style={{ display: 'block', width: '100%', minWidth: 0 }}
                >
                  <span className={styles.holidayLabel}>{holiday.label}</span>
                </ModalTooltip>
              ))}
            </div>
          );

          const cellContent = typeof renderDay === 'function' ? renderDay(day) : null;

          // Sin contenido propio: la celda entera es el Button de la librería
          // (caso más común). Con renderDay (eventos/acciones propias dentro de
          // la celda) un <button> no puede contener otro <button> — ahí la celda
          // es un div y solo el número de día usa Button.
          if (!cellContent) {
            return (
              <Button
                key={index}
                variant="ghost"
                color="inherit"
                disabled={isDayBlocked}
                onClick={() => !isDayBlocked && onDayClick(day)}
                onMouseDown={() => !isDayBlocked && onDayMouseDown(day)}
                onMouseEnter={() => !isDayBlocked && onDayMouseEnter(day)}
                className={cellClassName}
                style={{
                  width: '100%',
                  height: '100%',
                  borderRadius: 0,
                  padding: '0.5rem',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'flex-start',
                  justifyContent: 'flex-start',
                  textAlign: 'left',
                  fontWeight: 400,
                }}
              >
                {dayNumberNode}
                {extraInfoNode}
              </Button>
            );
          }

          return (
            <div
              key={index}
              className={cellClassName}
              onClick={() => !isDayBlocked && onDayClick(day)}
              onMouseDown={() => !isDayBlocked && onDayMouseDown(day)}
              onMouseEnter={() => !isDayBlocked && onDayMouseEnter(day)}
            >
              <Button
                variant="ghost"
                size="small"
                circle
                color="inherit"
                disabled={isDayBlocked}
                onClick={(e) => {
                  e.stopPropagation();
                  if (!isDayBlocked) onDayClick(day);
                }}
                className={`${styles.dayNumber} ${isToday ? styles.dayNumberToday : ''}`}
                style={{ alignSelf: 'flex-start' }}
              >
                {format(day, 'd')}
              </Button>
              {extraInfoNode}
              <div className={styles.dayContent}>{cellContent}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default AgendaGrid;
