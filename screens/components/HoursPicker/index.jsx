import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ChevronDown, ChevronUp, Clock } from 'lucide-react';
import { THEME_MODES } from '../../../common/theme/colors';
import {
  extractUiConfigEnvelope,
  UiBlockList,
} from '../../../common/ui-config/index';
import Button from '../Button/index';
import TextField from '../Material-UI/Components/TextField/index';
import Modal from '../Modal/index';
import OptionButton from '../OptionButton/index';
import ScrollBar from '../ScrollBar/index';
import SegmentedControl from '../SegmentedControl/index';
import Text from '../Text/index';
import {
  DEFAULT_HOURS_BACKDROP,
  DEFAULT_HOURS_DRAGGABLE,
  DEFAULT_HOURS_MODAL_DENSE_WIDTH,
  DEFAULT_HOURS_MODAL_WIDTH,
  DEFAULT_HOURS_RESIZABLE,
  DENSE_MINUTES_MAX_HEIGHT_12H,
  DENSE_MINUTES_MAX_HEIGHT_24H,
  DENSE_MINUTES_SCROLL_STEP,
  DENSE_MINUTES_THRESHOLD,
  HOURS_LIST,
  HOURS_LIST_24,
  PERIOD_OPTIONS,
  QUICK_TIMES,
  TEXT_HOURS_PICKER,
} from './Constants';
import {
  buildMinutesList,
  extractHoursSchemaConfig,
  format12hTo24h,
  format24hToStorage,
  formatStoredTime,
  formatStoredTime24h,
  getCurrentTime12h,
  getCurrentTime24h,
  isCurrentTimeAllowed,
  isQuickTimeActive,
  isTimeSlotDisabled,
  normalizeQuickTimes,
  parseTimeTo12h,
  parseTimeTo24h,
  resolveHoursPickerTheme,
  resolveHourTileConfig,
  resolveMinuteTileConfig,
  to24hHour,
} from './utils';
import styles from './index.module.css';

const DEFAULT_DRAFT = { hours: 12, minutes: 0, period: 'AM' };
const DEFAULT_DRAFT_24H = { hours: 0, minutes: 0, period: null };

const HoursPicker = ({
  label,
  name,
  value,
  onChange,
  required = false,
  disabled = false,
  range,
  format24h,
  uiConfig,
  config,
  hoursSchema,
  schema,
  onAction,
  title,
  description,
  icon,
  iconSize,
  badge,
  badges,
  headerExtra,
  headerActions,
  blocks,
  placeholder,
  hourLabel,
  minuteLabel,
  quickTimesTitle,
  clearText,
  nowText,
  confirmText,
  quickTimes,
  showQuickTimes,
  showClearButton,
  showNowButton,
  showAllMinutes,
  minuteStep,
  minutesList,
  theme,
  width,
  maxWidth,
  maxHeight,
  draggable,
  resizable,
  backdrop,
  closeShortcut,
  closeOnOverlayClick,
  closeOnEscape,
  persistent,
  persistentMessage,
  persistentMessageDuration,
  onBlockedClose,
  animateSize,
  defaultOpen = false,
  open,
  onOpenChange,
  selectedColor,
  selectedTextColor,
  accentColor,
  bgColor,
  surfaceBgColor,
  tileBgColor,
  tileTextColor,
  tileBorderColor,
  tileHoverBgColor,
  textColor,
  mutedTextColor,
  borderColor,
  dividerColor,
  iconColor,
  modalProps = {},
  segmentedControlProps = {},
  inputProps = {},
  className = '',
  style,
}) => {
  const rawUiConfig = uiConfig ?? config;
  const rawSchema = hoursSchema ?? schema;

  const uiEnvelope = useMemo(
    () => extractUiConfigEnvelope(rawUiConfig, rawSchema),
    [rawUiConfig, rawSchema]
  );

  const hoursConfig = useMemo(
    () => extractHoursSchemaConfig(rawSchema, rawUiConfig),
    [rawSchema, rawUiConfig]
  );

  const resolvedRange = range ?? hoursConfig.range ?? false;
  const resolvedFormat24h = format24h ?? hoursConfig.format24h ?? false;
  const resolvedShowAllMinutes = Boolean(showAllMinutes ?? hoursConfig.showAllMinutes ?? false);
  const resolvedMinuteStep =
    minuteStep ?? hoursConfig.minuteStep ?? (resolvedShowAllMinutes ? 1 : undefined);
  const resolvedTheme = theme ?? uiEnvelope.theme ?? THEME_MODES.LIGHT;
  const resolvedMaxWidth = maxWidth ?? uiEnvelope.maxWidth;
  const resolvedMaxHeight = maxHeight ?? uiEnvelope.maxHeight;
  const resolvedDraggable = draggable ?? uiEnvelope.draggable ?? DEFAULT_HOURS_DRAGGABLE;
  const resolvedResizable = resizable ?? uiEnvelope.resizable ?? DEFAULT_HOURS_RESIZABLE;
  const resolvedBackdrop = backdrop ?? uiEnvelope.backdrop ?? DEFAULT_HOURS_BACKDROP;
  const resolvedCloseShortcut =
    closeShortcut !== undefined ? closeShortcut : uiEnvelope.closeShortcut;
  const resolvedCloseOnOverlayClick =
    closeOnOverlayClick ?? uiEnvelope.closeOnOverlayClick;
  const resolvedCloseOnEscape =
    closeOnEscape ?? uiEnvelope.closeOnEscape;
  const resolvedPersistent = persistent ?? uiEnvelope.persistent;
  const resolvedPersistentMessage =
    persistentMessage ?? uiEnvelope.persistentMessage;
  const resolvedPersistentMessageDuration =
    persistentMessageDuration ?? uiEnvelope.persistentMessageDuration;
  const resolvedAnimateSize = animateSize ?? uiEnvelope.animateSize ?? true;

  const resolvedHourLabel =
    hourLabel ?? hoursConfig.labels.hourLabel ?? TEXT_HOURS_PICKER.HOUR_SECTION_TITLE;
  const resolvedMinuteLabel =
    minuteLabel ?? hoursConfig.labels.minuteLabel ?? TEXT_HOURS_PICKER.MINUTE_SECTION_TITLE;
  const resolvedQuickTimesTitle =
    quickTimesTitle ?? hoursConfig.labels.quickTimesTitle ?? TEXT_HOURS_PICKER.QUICK_PRESETS_TITLE;
  const resolvedClearText =
    clearText ?? hoursConfig.labels.clearText ?? TEXT_HOURS_PICKER.BUTTON_CLEAR;
  const resolvedNowText =
    nowText ?? hoursConfig.labels.nowText ?? TEXT_HOURS_PICKER.BUTTON_NOW;
  const resolvedConfirmText =
    confirmText ??
    uiEnvelope.confirmText ??
    hoursConfig.labels.confirmText ??
    TEXT_HOURS_PICKER.BUTTON_CONFIRM;
  const resolvedStartLabel =
    hoursConfig.labels.startLabel ?? TEXT_HOURS_PICKER.LABEL_START;
  const resolvedEndLabel =
    hoursConfig.labels.endLabel ?? TEXT_HOURS_PICKER.LABEL_END;
  const resolvedShowQuickTimes =
    showQuickTimes ?? hoursConfig.showQuickTimes ?? true;
  const resolvedShowClearButton =
    showClearButton ?? hoursConfig.showClearButton ?? true;
  const resolvedShowNowButton =
    showNowButton ?? hoursConfig.showNowButton ?? true;
  const resolvedBlocks = blocks ?? uiEnvelope.blocks;

  const isOpenControlled = open !== undefined;
  const [internalOpen, setInternalOpen] = useState(Boolean(defaultOpen));
  const isOpen = isOpenControlled ? Boolean(open) : internalOpen;

  const setOpen = (next) => {
    if (!isOpenControlled) setInternalOpen(next);
    onOpenChange?.(next);
  };

  const [activeBoundary, setActiveBoundary] = useState('start');
  const minutesScrollRef = useRef(null);
  const [minutesScrollState, setMinutesScrollState] = useState({
    hasOverflow: false,
    canScrollUp: false,
    canScrollDown: false,
  });
  const defaultDraft = resolvedFormat24h ? DEFAULT_DRAFT_24H : DEFAULT_DRAFT;
  const [draft, setDraft] = useState({ start: defaultDraft, end: defaultDraft });
  const parseTime = resolvedFormat24h ? parseTimeTo24h : parseTimeTo12h;

  const rangeStart = resolvedRange && value && typeof value === 'object' ? value.start : '';
  const rangeEnd = resolvedRange && value && typeof value === 'object' ? value.end : '';

  useEffect(() => {
    if (resolvedRange) {
      setDraft({
        start: parseTime(rangeStart),
        end: parseTime(rangeEnd),
      });
    } else {
      setDraft((prev) => ({ ...prev, start: parseTime(value) }));
    }
    setActiveBoundary('start');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value, rangeStart, rangeEnd, isOpen, resolvedRange, resolvedFormat24h]);

  const cfgColors = uiEnvelope.colors || {};
  const extraColors = hoursConfig.extraColors || {};
  const colors = useMemo(
    () =>
      resolveHoursPickerTheme({
        theme: resolvedTheme,
        bgColor: bgColor ?? cfgColors.bgColor,
        surfaceBgColor: surfaceBgColor ?? extraColors.surfaceBgColor,
        tileBgColor: tileBgColor ?? extraColors.tileBgColor,
        tileTextColor: tileTextColor ?? extraColors.tileTextColor,
        tileBorderColor: tileBorderColor ?? extraColors.tileBorderColor,
        tileHoverBgColor: tileHoverBgColor ?? extraColors.tileHoverBgColor,
        selectedColor: selectedColor ?? extraColors.selectedColor,
        selectedTextColor: selectedTextColor ?? extraColors.selectedTextColor,
        accentColor: accentColor ?? cfgColors.accentColor,
        textColor: textColor ?? cfgColors.textColor,
        mutedTextColor: mutedTextColor ?? cfgColors.mutedTextColor,
        borderColor: borderColor ?? cfgColors.borderColor,
        dividerColor: dividerColor ?? extraColors.dividerColor,
        iconColor: iconColor ?? cfgColors.iconColor,
      }),
    [
      resolvedTheme,
      bgColor,
      surfaceBgColor,
      tileBgColor,
      tileTextColor,
      tileBorderColor,
      tileHoverBgColor,
      selectedColor,
      selectedTextColor,
      accentColor,
      textColor,
      mutedTextColor,
      borderColor,
      dividerColor,
      iconColor,
      cfgColors,
      extraColors,
    ]
  );

  const resolvedHours = resolvedFormat24h ? HOURS_LIST_24 : HOURS_LIST;
  const resolvedMinutes = useMemo(
    () =>
      buildMinutesList(
        resolvedMinuteStep,
        minutesList ?? hoursConfig.availableMinutes
      ),
    [resolvedMinuteStep, minutesList, hoursConfig.availableMinutes]
  );
  const isDenseMinutes = resolvedMinutes.length > DENSE_MINUTES_THRESHOLD;
  const resolvedWidth =
    width ??
    uiEnvelope.width ??
    (isDenseMinutes ? DEFAULT_HOURS_MODAL_DENSE_WIDTH : DEFAULT_HOURS_MODAL_WIDTH);

  const syncMinutesScrollState = useCallback(() => {
    const el = minutesScrollRef.current;
    if (!el) {
      setMinutesScrollState({ hasOverflow: false, canScrollUp: false, canScrollDown: false });
      return;
    }
    const maxScroll = Math.max(0, el.scrollHeight - el.clientHeight);
    const hasOverflow = maxScroll > 2;
    const canScrollUp = el.scrollTop > 1;
    const canScrollDown = el.scrollTop < maxScroll - 1;
    setMinutesScrollState((prev) =>
      prev.hasOverflow === hasOverflow &&
      prev.canScrollUp === canScrollUp &&
      prev.canScrollDown === canScrollDown
        ? prev
        : { hasOverflow, canScrollUp, canScrollDown }
    );
  }, []);

  useEffect(() => {
    if (!isOpen || !isDenseMinutes) {
      setMinutesScrollState({ hasOverflow: false, canScrollUp: false, canScrollDown: false });
      return undefined;
    }
    const el = minutesScrollRef.current;
    if (!el) return undefined;

    const rafId = requestAnimationFrame(syncMinutesScrollState);
    el.addEventListener('scroll', syncMinutesScrollState, { passive: true });
    let observer;
    if (typeof ResizeObserver !== 'undefined') {
      observer = new ResizeObserver(syncMinutesScrollState);
      observer.observe(el);
    }

    return () => {
      cancelAnimationFrame(rafId);
      el.removeEventListener('scroll', syncMinutesScrollState);
      observer?.disconnect();
    };
  }, [isOpen, isDenseMinutes, resolvedMinutes.length, resolvedFormat24h, syncMinutesScrollState]);

  const handleScrollMinutes = (direction) => {
    const el = minutesScrollRef.current;
    if (!el) return;
    el.scrollBy({
      top: direction * DENSE_MINUTES_SCROLL_STEP,
      behavior: 'smooth',
    });
  };

  const resolvedQuickTimes = useMemo(() => {
    const source =
      quickTimes !== undefined
        ? quickTimes
        : hoursConfig.quickTimes !== undefined
          ? hoursConfig.quickTimes
          : QUICK_TIMES;
    return normalizeQuickTimes(source, hoursConfig);
  }, [quickTimes, hoursConfig]);

  const activeDraft = draft[activeBoundary];
  const activeHour24 = to24hHour(
    activeDraft.hours,
    activeDraft.period,
    resolvedFormat24h
  );

  const isConfirmDisabled = useMemo(() => {
    if (resolvedRange) {
      const startH24 = to24hHour(draft.start.hours, draft.start.period, resolvedFormat24h);
      const endH24 = to24hHour(draft.end.hours, draft.end.period, resolvedFormat24h);
      return (
        isTimeSlotDisabled(startH24, draft.start.minutes, hoursConfig) ||
        isTimeSlotDisabled(endH24, draft.end.minutes, hoursConfig)
      );
    }
    return isTimeSlotDisabled(activeHour24, activeDraft.minutes, hoursConfig);
  }, [resolvedRange, draft, activeHour24, activeDraft.minutes, resolvedFormat24h, hoursConfig]);

  const nowAllowed = useMemo(() => isCurrentTimeAllowed(hoursConfig), [hoursConfig]);

  const updateActiveDraft = (patch) => {
    setDraft((prev) => ({
      ...prev,
      [activeBoundary]: { ...prev[activeBoundary], ...patch },
    }));
  };

  const emitChange = (nextValue) => {
    if (typeof onChange !== 'function') return;
    onChange({
      target: {
        name,
        value: nextValue,
        type: resolvedRange ? 'time-range' : 'time',
      },
    });
  };

  const formatForStorage = (d) =>
    resolvedFormat24h
      ? format24hToStorage(d.hours, d.minutes)
      : format12hTo24h(d.hours, d.minutes, d.period);

  const handleConfirm = () => {
    if (isConfirmDisabled) return;
    if (resolvedRange) {
      emitChange({
        start: formatForStorage(draft.start),
        end: formatForStorage(draft.end),
      });
    } else {
      emitChange(formatForStorage(activeDraft));
    }
    setOpen(false);
  };

  const handleClear = () => {
    emitChange(resolvedRange ? { start: '', end: '' } : '');
    setOpen(false);
  };

  const handleSetNow = () => {
    if (!nowAllowed) return;
    updateActiveDraft(resolvedFormat24h ? getCurrentTime24h() : getCurrentTime12h());
  };

  const handleQuickPreset = (preset) => {
    if (preset.disabled) return;
    if (resolvedFormat24h) {
      updateActiveDraft({ hours: preset.h24, minutes: preset.m });
      return;
    }
    const h12 = preset.h24 % 12 || 12;
    const period = preset.h24 >= 12 ? 'PM' : 'AM';
    updateActiveDraft({ hours: h12, minutes: preset.m, period });
  };

  const formatDisplay = resolvedFormat24h ? formatStoredTime24h : formatStoredTime;
  const displayText = resolvedRange
    ? [formatDisplay(rangeStart), formatDisplay(rangeEnd)].filter(Boolean).join(' – ')
    : formatDisplay(value);

  const resolvedPlaceholder =
    placeholder ??
    hoursConfig.labels.placeholder ??
    (resolvedRange
      ? resolvedFormat24h
        ? TEXT_HOURS_PICKER.PLACEHOLDER_RANGE_24H
        : TEXT_HOURS_PICKER.PLACEHOLDER_RANGE
      : resolvedFormat24h
        ? TEXT_HOURS_PICKER.PLACEHOLDER_24H
        : TEXT_HOURS_PICKER.PLACEHOLDER);

  const resolvedTitle =
    title ??
    uiEnvelope.title ??
    (resolvedRange ? TEXT_HOURS_PICKER.TITLE_RANGE : TEXT_HOURS_PICKER.TITLE);

  const cssVars = {
    '--hours-bg': colors.bg,
    '--hours-surface-bg': colors.surfaceBg,
    '--hours-border': colors.border,
    '--hours-divider': colors.divider,
    '--hours-text': colors.text,
    '--hours-muted': colors.muted,
    '--hours-accent': colors.accent,
    '--hours-icon': colors.icon,
    ...(style || {}),
  };

  const {
    scrollBarProps: modalScrollBarProps,
    ...restModalProps
  } = modalProps || {};

  const {
    slotProps: customInputSlotProps,
    ...restInputProps
  } = inputProps || {};

  const tileBaseStyle = {
    minWidth: 0,
    minHeight: resolvedFormat24h ? 32 : 38,
    padding: resolvedFormat24h ? '0.32rem 0.15rem' : '0.45rem 0.25rem',
    fontSize: resolvedFormat24h ? '0.82rem' : '0.94rem',
    fontWeight: 600,
    fontVariantNumeric: 'tabular-nums',
  };

  const minuteTileBaseStyle = isDenseMinutes
    ? {
        minWidth: 0,
        minHeight: 32,
        padding: '0.32rem 0.1rem',
        fontSize: '0.8rem',
        fontWeight: 600,
        fontVariantNumeric: 'tabular-nums',
      }
    : tileBaseStyle;

  const presetBaseStyle = {
    minWidth: 0,
    minHeight: 34,
    padding: '0.4rem 0.2rem',
    fontSize: '0.75rem',
    fontWeight: 600,
    fontVariantNumeric: 'tabular-nums',
  };

  const modalFooter = (
    <div className={styles.footerRow}>
      {resolvedShowClearButton ? (
        <Button
          variant={Button.VARIANTS.GHOST}
          size={Button.SIZES.SMALL}
          color="transparent"
          onClick={handleClear}
          style={{
            color: colors.muted,
            fontWeight: 600,
            padding: '0.45rem 0.75rem',
            borderRadius: '10px',
          }}
        >
          <Text variant="inherit" noWrap>
            {resolvedClearText}
          </Text>
        </Button>
      ) : (
        <span />
      )}

      <div className={styles.footerRight}>
        {resolvedShowNowButton && (
          <Button
            variant={Button.VARIANTS.GHOST}
            size={Button.SIZES.SMALL}
            color="transparent"
            disabled={!nowAllowed}
            onClick={handleSetNow}
            style={{
              color: colors.accent,
              fontWeight: 600,
              padding: '0.45rem 0.75rem',
              borderRadius: '10px',
            }}
          >
            <Text variant="inherit" noWrap>
              {resolvedNowText}
            </Text>
          </Button>
        )}

        <Button
          variant={Button.VARIANTS.PRIMARY}
          size={Button.SIZES.MEDIUM}
          color={colors.accent}
          disabled={isConfirmDisabled}
          onClick={handleConfirm}
          style={{
            color: colors.selectedText,
            fontWeight: 600,
            padding: '0.5rem 1.25rem',
            borderRadius: '10px',
          }}
        >
          <Text variant="inherit" noWrap>
            {resolvedConfirmText}
          </Text>
        </Button>
      </div>
    </div>
  );

  return (
    <div
      className={`${styles.inputGroup} ${className}`.trim()}
      style={cssVars}
      onClick={(e) => e.stopPropagation()}
    >
      <TextField
        label={label}
        value={displayText}
        readOnly
        autoComplete="off"
        autoCorrect={false}
        placeholder={resolvedPlaceholder}
        onClick={() => !disabled && setOpen(true)}
        disabled={disabled}
        required={required}
        {...restInputProps}
        slotProps={{
          ...(customInputSlotProps || {}),
          input: {
            ...(customInputSlotProps?.input || {}),
            endAdornment: (
              <Clock
                size={16}
                className={`${styles.clockTrigger} ${disabled ? styles.clockTriggerDisabled : ''}`.trim()}
                onClick={() => !disabled && setOpen(true)}
              />
            ),
          },
        }}
      />

      <Modal
        isOpen={isOpen}
        onClose={() => setOpen(false)}
        title={resolvedTitle}
        titleVariant={uiEnvelope.titleVariant || 'h3'}
        description={description ?? uiEnvelope.description}
        icon={icon ?? uiEnvelope.icon}
        iconSize={iconSize ?? uiEnvelope.iconSize}
        badge={badge !== undefined ? badge : uiEnvelope.badge}
        badges={badges !== undefined ? badges : uiEnvelope.badges}
        headerExtra={headerExtra}
        headerActions={headerActions !== undefined ? headerActions : uiEnvelope.headerActions}
        onAction={onAction}
        closeAriaLabel={uiEnvelope.closeAriaLabel ?? TEXT_HOURS_PICKER.CLOSE_ARIA_LABEL}
        width={resolvedWidth}
        maxWidth={resolvedMaxWidth}
        maxHeight={resolvedMaxHeight}
        theme={resolvedTheme}
        draggable={resolvedDraggable}
        resizable={resolvedResizable}
        backdrop={resolvedBackdrop}
        closeShortcut={resolvedCloseShortcut}
        closeOnOverlayClick={resolvedCloseOnOverlayClick}
        closeOnEscape={resolvedCloseOnEscape}
        persistent={resolvedPersistent}
        persistentMessage={resolvedPersistentMessage}
        persistentMessageDuration={resolvedPersistentMessageDuration}
        onBlockedClose={onBlockedClose}
        animateSize={resolvedAnimateSize}
        bgColor={colors.bg}
        headerBgColor={cfgColors.headerBgColor ?? colors.bg}
        bodyBgColor={cfgColors.bodyBgColor ?? colors.bg}
        footerBgColor={cfgColors.footerBgColor ?? colors.bg}
        borderColor={colors.border}
        textColor={colors.text}
        mutedTextColor={colors.muted}
        accentColor={colors.accent}
        iconColor={colors.icon}
        footer={modalFooter}
        scrollBarProps={{
          reserveTrackSpace: false,
          ...(modalScrollBarProps || {}),
        }}
        {...restModalProps}
      >
        <div className={styles.modalBody} style={cssVars}>
          {Array.isArray(resolvedBlocks) && resolvedBlocks.length > 0 && (
            <UiBlockList
              blocks={resolvedBlocks}
              themeColors={colors}
              onAction={onAction}
              getActionContext={() => ({
                value: resolvedRange
                  ? {
                      start: formatForStorage(draft.start),
                      end: formatForStorage(draft.end),
                    }
                  : formatForStorage(activeDraft),
              })}
            />
          )}

          {resolvedRange && (
            <div className={styles.boundaryTabs}>
              {['start', 'end'].map((boundary) => {
                const isActive = activeBoundary === boundary;
                const d = draft[boundary];
                const formatted = `${String(d.hours).padStart(2, '0')}:${String(d.minutes).padStart(2, '0')}${!resolvedFormat24h ? ` ${d.period}` : ''}`;
                return (
                  <OptionButton
                    key={boundary}
                    selected={isActive}
                    showCheckIcon={false}
                    fullWidth
                    align={OptionButton.ALIGNS.CENTER}
                    radius="10px"
                    truncate={false}
                    bgColor={colors.tileBg}
                    borderColor={colors.tileBorder}
                    textColor={colors.tileText}
                    hoverBgColor={colors.tileHoverBg}
                    activeBgColor={colors.accentSoft}
                    activeBorderColor={colors.accent}
                    activeTextColor={colors.accent}
                    activeHoverBgColor={colors.accentSoft}
                    onClick={() => setActiveBoundary(boundary)}
                    style={{ padding: '0.5rem 0.65rem' }}
                  >
                    <div className={styles.boundaryContent}>
                      <Text variant="inherit" className={styles.boundaryLabel}>
                        {boundary === 'start' ? resolvedStartLabel : resolvedEndLabel}
                      </Text>
                      <Text variant="inherit" className={styles.boundaryValue}>
                        {formatted}
                      </Text>
                    </div>
                  </OptionButton>
                );
              })}
            </div>
          )}

          <div className={styles.topDisplayRow}>
            <Text variant="inherit" className={styles.timeDisplay}>
              {String(activeDraft.hours).padStart(2, '0')}:
              {String(activeDraft.minutes).padStart(2, '0')}
            </Text>

            {!resolvedFormat24h && (
              <SegmentedControl
                size="medium"
                ariaLabel="AM / PM"
                options={PERIOD_OPTIONS}
                value={activeDraft.period}
                onChange={(nextPeriod) => updateActiveDraft({ period: nextPeriod })}
                bgColor={colors.segmentBg}
                borderColor="transparent"
                activeBgColor={colors.segmentActiveBg}
                activeBorderColor={colors.border}
                textColor={colors.segmentText}
                hoverTextColor={colors.text}
                activeTextColor={colors.segmentActiveText}
                {...segmentedControlProps}
              />
            )}
          </div>

          <div
            className={`${styles.selectionCard} ${resolvedFormat24h ? styles.selectionCard24h : ''} ${isDenseMinutes ? styles.selectionCardDense : ''}`.trim()}
          >
            <div className={styles.columnSection} role="listbox" aria-label={resolvedHourLabel}>
              <Text variant="caption" className={styles.sectionLabel}>
                {resolvedHourLabel}
              </Text>
              <div
                className={`${styles.tilesGrid} ${resolvedFormat24h ? styles.tilesGrid24h : ''}`.trim()}
              >
                {resolvedHours.map((hour) => {
                  const isActive = activeDraft.hours === hour;
                  const hour24 = to24hHour(hour, activeDraft.period, resolvedFormat24h);
                  const tileCfg = resolveHourTileConfig(hour24, hoursConfig);
                  const hourText = resolvedFormat24h
                    ? String(hour).padStart(2, '0')
                    : String(hour);
                  return (
                    <OptionButton
                      key={hour}
                      role="option"
                      aria-selected={isActive}
                      label={hourText}
                      icon={tileCfg.icon}
                      tooltip={tileCfg.tooltip}
                      disabled={tileCfg.disabled}
                      selected={isActive}
                      showCheckIcon={false}
                      fullWidth
                      align={OptionButton.ALIGNS.CENTER}
                      radius="10px"
                      truncate={false}
                      bgColor={tileCfg.bgColor ?? colors.tileBg}
                      borderColor={tileCfg.borderColor ?? colors.tileBorder}
                      textColor={tileCfg.textColor ?? colors.tileText}
                      hoverBgColor={colors.tileHoverBg}
                      hoverBorderColor={colors.borderStrong}
                      activeBgColor={tileCfg.activeBgColor ?? colors.selectedBg}
                      activeBorderColor={tileCfg.activeBgColor ?? colors.selectedBg}
                      activeTextColor={tileCfg.activeTextColor ?? colors.selectedText}
                      activeHoverBgColor={tileCfg.activeBgColor ?? colors.selectedBg}
                      activeHoverBorderColor={tileCfg.activeBgColor ?? colors.selectedBg}
                      style={tileBaseStyle}
                      onClick={() => !tileCfg.disabled && updateActiveDraft({ hours: hour })}
                    />
                  );
                })}
              </div>
            </div>

            <div className={styles.columnDivider} aria-hidden="true" />

            <div className={styles.columnSection} role="listbox" aria-label={resolvedMinuteLabel}>
              <Text variant="caption" className={styles.sectionLabel}>
                {resolvedMinuteLabel}
              </Text>
              {(() => {
                const minutesGridNode = (
                  <div
                    className={`${styles.tilesGrid} ${isDenseMinutes ? styles.tilesGridDense : ''}`.trim()}
                  >
                    {resolvedMinutes.map((minute) => {
                      const isActive = activeDraft.minutes === minute;
                      const tileCfg = resolveMinuteTileConfig(activeHour24, minute, hoursConfig);
                      const minuteText = String(minute).padStart(2, '0');
                      return (
                        <OptionButton
                          key={minute}
                          role="option"
                          aria-selected={isActive}
                          label={minuteText}
                          icon={tileCfg.icon}
                          tooltip={tileCfg.tooltip}
                          disabled={tileCfg.disabled}
                          selected={isActive}
                          showCheckIcon={false}
                          fullWidth
                          align={OptionButton.ALIGNS.CENTER}
                          radius="10px"
                          truncate={false}
                          bgColor={tileCfg.bgColor ?? colors.tileBg}
                          borderColor={tileCfg.borderColor ?? colors.tileBorder}
                          textColor={tileCfg.textColor ?? colors.tileText}
                          hoverBgColor={colors.tileHoverBg}
                          hoverBorderColor={colors.borderStrong}
                          activeBgColor={tileCfg.activeBgColor ?? colors.selectedBg}
                          activeBorderColor={tileCfg.activeBgColor ?? colors.selectedBg}
                          activeTextColor={tileCfg.activeTextColor ?? colors.selectedText}
                          activeHoverBgColor={tileCfg.activeBgColor ?? colors.selectedBg}
                          activeHoverBorderColor={tileCfg.activeBgColor ?? colors.selectedBg}
                          style={minuteTileBaseStyle}
                          onClick={() => !tileCfg.disabled && updateActiveDraft({ minutes: minute })}
                        />
                      );
                    })}
                  </div>
                );

                return isDenseMinutes ? (
                  <>
                    <ScrollBar
                      vertical
                      horizontal={false}
                      autoHide={false}
                      reserveTrackSpace
                      scrollAreaRef={minutesScrollRef}
                      maxHeight={
                        resolvedFormat24h
                          ? DENSE_MINUTES_MAX_HEIGHT_24H
                          : DENSE_MINUTES_MAX_HEIGHT_12H
                      }
                      className={styles.denseScroll}
                    >
                      {minutesGridNode}
                    </ScrollBar>

                    {minutesScrollState.hasOverflow && (
                      <div className={styles.scrollControlsRow}>
                        <Button
                          variant={Button.VARIANTS.OUTLINE}
                          size={Button.SIZES.SMALL}
                          disabled={!minutesScrollState.canScrollUp}
                          onClick={() => handleScrollMinutes(-1)}
                          aria-label={TEXT_HOURS_PICKER.SCROLL_UP}
                          style={{
                            minWidth: 0,
                            height: 28,
                            padding: '0 0.5rem',
                            borderRadius: '8px',
                            backgroundColor: colors.tileBg,
                            borderColor: colors.tileBorder,
                            color: colors.tileText,
                            fontSize: '0.72rem',
                            fontWeight: 600,
                            '&:hover:not(.Mui-disabled)': {
                              backgroundColor: colors.tileHoverBg,
                              borderColor: colors.borderStrong,
                            },
                          }}
                        >
                          <span className={styles.scrollControlContent}>
                            <ChevronUp size={14} />
                            <Text variant="inherit" noWrap>
                              {TEXT_HOURS_PICKER.SCROLL_UP}
                            </Text>
                          </span>
                        </Button>

                        <Button
                          variant={Button.VARIANTS.OUTLINE}
                          size={Button.SIZES.SMALL}
                          disabled={!minutesScrollState.canScrollDown}
                          onClick={() => handleScrollMinutes(1)}
                          aria-label={TEXT_HOURS_PICKER.SCROLL_DOWN}
                          style={{
                            minWidth: 0,
                            height: 28,
                            padding: '0 0.5rem',
                            borderRadius: '8px',
                            backgroundColor: colors.tileBg,
                            borderColor: colors.tileBorder,
                            color: colors.tileText,
                            fontSize: '0.72rem',
                            fontWeight: 600,
                            '&:hover:not(.Mui-disabled)': {
                              backgroundColor: colors.tileHoverBg,
                              borderColor: colors.borderStrong,
                            },
                          }}
                        >
                          <span className={styles.scrollControlContent}>
                            <ChevronDown size={14} />
                            <Text variant="inherit" noWrap>
                              {TEXT_HOURS_PICKER.SCROLL_DOWN}
                            </Text>
                          </span>
                        </Button>
                      </div>
                    )}
                  </>
                ) : (
                  minutesGridNode
                );
              })()}
            </div>
          </div>

          {resolvedShowQuickTimes && resolvedQuickTimes.length > 0 && (
            <div className={styles.presetsSection}>
              <Text variant="caption" className={styles.sectionLabel}>
                {resolvedQuickTimesTitle}
              </Text>
              <div className={styles.presetsGrid}>
                {resolvedQuickTimes.map((qt, idx) => {
                  const isActive = isQuickTimeActive(qt, activeDraft, resolvedFormat24h);
                  const presetLabel = resolvedFormat24h
                    ? format24hToStorage(qt.h24, qt.m)
                    : qt.label;
                  return (
                    <OptionButton
                      key={`${qt.h24}-${qt.m}-${idx}`}
                      label={presetLabel}
                      icon={qt.icon}
                      tooltip={qt.tooltip}
                      disabled={qt.disabled}
                      color={qt.color}
                      selected={isActive}
                      showCheckIcon={false}
                      fullWidth
                      align={OptionButton.ALIGNS.CENTER}
                      radius="10px"
                      size={OptionButton.SIZES.SMALL}
                      truncate={false}
                      bgColor={qt.bgColor ?? colors.tileBg}
                      borderColor={qt.borderColor ?? colors.tileBorder}
                      textColor={qt.textColor ?? colors.tileText}
                      hoverBgColor={colors.tileHoverBg}
                      hoverBorderColor={colors.borderStrong}
                      activeBgColor={qt.activeBgColor ?? colors.selectedBg}
                      activeBorderColor={qt.activeBgColor ?? colors.selectedBg}
                      activeTextColor={qt.activeTextColor ?? colors.selectedText}
                      activeHoverBgColor={qt.activeBgColor ?? colors.selectedBg}
                      activeHoverBorderColor={qt.activeBgColor ?? colors.selectedBg}
                      style={presetBaseStyle}
                      onClick={() => handleQuickPreset(qt)}
                    />
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </Modal>
    </div>
  );
};

HoursPicker.THEMES = THEME_MODES;

export {
  THEME_MODES,
  extractHoursSchemaConfig,
  isCurrentTimeAllowed,
  isTimeSlotDisabled,
  resolveHourTileConfig,
  resolveMinuteTileConfig,
};
export default HoursPicker;
