import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  Code2,
  Monitor,
  Moon,
  Plus,
  RotateCcw,
  Save,
  SlidersHorizontal,
  Smartphone,
  Sun,
  Tablet,
  Wand2,
} from 'lucide-react';
import { request } from '../../../common/api/client';
import { THEME_MODES } from '../../../common/theme/colors';
import {
  extractUiConfigEnvelope,
  UiBadgeList,
  UiIcon,
} from '../../../common/ui-config/index';
import { mergeComponentRegistry } from '../../../common/ui-config/registry';
import Button from '../Button/index';
import Callout from '../Callout/index';
import Chip from '../Chip/index';
import CopyText from '../CopyText/index';
import OptionButton from '../OptionButton/index';
import RenderJsonSchema from '../RenderJsonSchema/index';
import ScrollBar from '../ScrollBar/index';
import SegmentedControl from '../SegmentedControl/index';
import Text from '../Text/index';
import UiConfigRenderer from '../UiConfigRenderer/index';
import {
  DEFAULT_EDITOR_LABELS,
  DEFAULT_EDITOR_THEME,
  DEFAULT_ROLE_PRESETS,
  EDITOR_TABS,
  PREVIEW_VIEWPORTS,
  PREVIEW_VIEWPORT_WIDTHS,
} from './constants';
import {
  applyLockedFields,
  cloneJsonSafe,
  extractVisualFormValues,
  filterVisualSchemaByLockedFields,
  formatJsonString,
  mergeVisualFormValues,
  normalizeEditorInput,
  parseAndValidateJsonDraft,
  resolveEditorTheme,
  serializeEditorOutput,
} from './utils';
import styles from './index.module.css';

const PORTAL_PREVIEW_COMPONENTS = new Set(['Modal', 'HoursPicker', 'DrawPanel']);

const UiConfigEditor = ({
  value,
  defaultValue,
  onChange,
  onSave,
  onReset,
  endpoint,
  saveMethod = 'PUT',
  onLoad,
  registry,
  context,
  componentProps,
  handlers,
  onAction,
  uiConfig,
  config,
  title,
  description,
  icon = 'SlidersHorizontal',
  badges,
  showCatalog,
  allowAddComponent = false,
  showViewportControls = true,
  showThemeToggle = true,
  showRoleSimulator = false,
  rolePresets = DEFAULT_ROLE_PRESETS,
  defaultTab = EDITOR_TABS.VISUAL,
  theme,
  bgColor,
  headerBgColor,
  panelBgColor,
  previewBgColor,
  textColor,
  mutedTextColor,
  borderColor,
  accentColor,
  codeBgColor,
  codeTextColor,
  rendererProps = {},
  className = '',
  style,
}) => {
  const mergedRegistry = useMemo(
    () => mergeComponentRegistry(registry),
    [registry]
  );

  const envelopeUi = useMemo(
    () => extractUiConfigEnvelope(uiConfig || config),
    [uiConfig, config]
  );

  const isControlled = value !== undefined;
  const initialNormalized = useMemo(
    () => normalizeEditorInput(isControlled ? value : defaultValue, mergedRegistry),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  const [internalState, setInternalState] = useState(initialNormalized);
  const initialSnapshotRef = useRef(cloneJsonSafe(initialNormalized.items));

  const currentNormalized = useMemo(() => {
    if (isControlled) {
      return normalizeEditorInput(value, mergedRegistry);
    }
    return internalState;
  }, [isControlled, value, internalState, mergedRegistry]);

  const { mode, items, envelope } = currentNormalized;
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [activeTab, setActiveTab] = useState(
    defaultTab === EDITOR_TABS.JSON ? EDITOR_TABS.JSON : EDITOR_TABS.VISUAL
  );
  const [viewport, setViewport] = useState(PREVIEW_VIEWPORTS.DESKTOP);
  const [editorTheme, setEditorTheme] = useState(
    theme || envelopeUi.theme || DEFAULT_EDITOR_THEME
  );
  const [selectedRolePresetId, setSelectedRolePresetId] = useState(
    rolePresets?.[0]?.id || null
  );
  const [jsonDraft, setJsonDraft] = useState('');
  const [jsonErrors, setJsonErrors] = useState([]);
  const [saving, setSaving] = useState(false);
  const [statusNotice, setStatusNotice] = useState(null);
  const [lastActionLog, setLastActionLog] = useState(null);
  const [previewInteractiveState, setPreviewInteractiveState] = useState({
    modalOpen: false,
    sidebarActiveId: undefined,
    hoursValue: '09:00',
    filterValues: {},
  });

  useEffect(() => {
    if (theme) setEditorTheme(theme);
  }, [theme]);

  // Carga opcional desde endpoint o callback `onLoad` cuando no está controlado
  useEffect(() => {
    if (isControlled || (!endpoint && typeof onLoad !== 'function')) return undefined;
    let cancelled = false;

    const load = async () => {
      try {
        const data =
          typeof onLoad === 'function'
            ? await onLoad()
            : await request(endpoint, { method: 'GET' });
        if (cancelled || !data) return;
        const normalized = normalizeEditorInput(data, mergedRegistry);
        setInternalState(normalized);
        initialSnapshotRef.current = cloneJsonSafe(normalized.items);
        setSelectedIndex(0);
      } catch (err) {
        if (!cancelled) {
          setStatusNotice({
            variant: 'danger',
            title: DEFAULT_EDITOR_LABELS.loadErrorTitle,
            message: err?.message || String(err),
          });
        }
      }
    };

    load();
    return () => {
      cancelled = true;
    };
  }, [isControlled, endpoint, onLoad, mergedRegistry]);

  const safeSelectedIndex =
    items.length > 0 ? Math.min(selectedIndex, items.length - 1) : 0;
  const activeItem = items[safeSelectedIndex] || null;
  const activeEntry = activeItem?.component ? mergedRegistry[activeItem.component] : null;
  const referenceItem =
    initialSnapshotRef.current[safeSelectedIndex] || activeItem;

  // Sincroniza el texto JSON cuando cambia el ítem activo o se edita desde Visual
  useEffect(() => {
    if (!activeItem) {
      setJsonDraft('');
      setJsonErrors([]);
      return;
    }
    setJsonDraft(formatJsonString(activeItem));
    setJsonErrors([]);
  }, [activeItem, safeSelectedIndex]);

  const commitItems = useCallback(
    (nextItems, meta = {}) => {
      if (!isControlled) {
        setInternalState({ mode, items: nextItems, envelope });
      }
      const serialized = serializeEditorOutput(mode, nextItems, envelope);
      onChange?.(serialized, {
        mode,
        activeIndex: safeSelectedIndex,
        activeItem: nextItems[safeSelectedIndex] || null,
        ...meta,
      });
    },
    [isControlled, mode, envelope, onChange, safeSelectedIndex]
  );

  const handleVisualChange = useCallback(
    (nextFormData) => {
      if (!activeItem || !activeEntry) return;
      let updated = mergeVisualFormValues(activeItem, nextFormData, activeEntry);
      updated = applyLockedFields(updated, referenceItem, activeItem.lockedFields);
      const nextItems = items.map((item, idx) =>
        idx === safeSelectedIndex ? updated : item
      );
      setStatusNotice(null);
      commitItems(nextItems, { source: 'visual' });
    },
    [activeItem, activeEntry, referenceItem, items, safeSelectedIndex, commitItems]
  );

  const handleJsonDraftChange = useCallback(
    (event) => {
      const nextRaw = event.target.value;
      setJsonDraft(nextRaw);
      setStatusNotice(null);

      const result = parseAndValidateJsonDraft(nextRaw, mergedRegistry);
      if (!result.valid) {
        setJsonErrors(result.errors);
        return;
      }

      setJsonErrors([]);
      const lockedApplied = applyLockedFields(
        result.parsed,
        referenceItem,
        activeItem?.lockedFields
      );
      const nextItems = items.map((item, idx) =>
        idx === safeSelectedIndex ? lockedApplied : item
      );
      commitItems(nextItems, { source: 'json' });
    },
    [mergedRegistry, referenceItem, activeItem, items, safeSelectedIndex, commitItems]
  );

  const handleFormatJson = useCallback(() => {
    const result = parseAndValidateJsonDraft(jsonDraft, mergedRegistry);
    if (result.valid && result.parsed) {
      setJsonDraft(formatJsonString(result.parsed));
      setJsonErrors([]);
    }
  }, [jsonDraft, mergedRegistry]);

  const handleReset = useCallback(() => {
    const restored = cloneJsonSafe(initialSnapshotRef.current);
    setJsonErrors([]);
    setStatusNotice(null);
    commitItems(restored, { source: 'reset' });
    onReset?.(serializeEditorOutput(mode, restored, envelope));
  }, [commitItems, onReset, mode, envelope]);

  const handleAddComponent = useCallback(
    (componentName) => {
      const entry = mergedRegistry[componentName];
      if (!entry?.defaultConfig) return;
      const newItem = cloneJsonSafe(entry.defaultConfig);
      newItem.id = `${componentName.toLowerCase()}-${items.length + 1}`;
      const nextItems = [...items, newItem];
      const nextMode = mode === 'single' ? 'catalog' : mode;
      if (!isControlled) {
        setInternalState({ mode: nextMode, items: nextItems, envelope });
      }
      setSelectedIndex(nextItems.length - 1);
      onChange?.(serializeEditorOutput(nextMode, nextItems, envelope), {
        source: 'add',
        component: componentName,
      });
    },
    [mergedRegistry, items, mode, isControlled, envelope, onChange]
  );

  const handleSave = useCallback(async () => {
    if (jsonErrors.length > 0) return;
    const payload = serializeEditorOutput(mode, items, envelope);
    setSaving(true);
    setStatusNotice(null);
    try {
      if (typeof onSave === 'function') {
        await onSave(payload, { mode, activeItem });
      } else if (endpoint) {
        await request(endpoint, { method: saveMethod, body: payload });
      }
      initialSnapshotRef.current = cloneJsonSafe(items);
      setStatusNotice({
        variant: 'success',
        title: DEFAULT_EDITOR_LABELS.savedMessage,
      });
    } catch (err) {
      setStatusNotice({
        variant: 'danger',
        title: DEFAULT_EDITOR_LABELS.saveErrorTitle,
        message: err?.message || String(err),
      });
    } finally {
      setSaving(false);
    }
  }, [jsonErrors.length, mode, items, envelope, onSave, activeItem, endpoint, saveMethod]);

  const resolvedTheme = useMemo(
    () =>
      resolveEditorTheme({
        theme: editorTheme,
        bgColor: bgColor ?? envelopeUi.colors?.bgColor,
        headerBgColor: headerBgColor ?? envelopeUi.colors?.headerBgColor,
        panelBgColor: panelBgColor ?? envelopeUi.colors?.panelBgColor,
        previewBgColor: previewBgColor ?? envelopeUi.colors?.previewBgColor,
        textColor: textColor ?? envelopeUi.colors?.textColor,
        mutedTextColor: mutedTextColor ?? envelopeUi.colors?.mutedTextColor,
        borderColor: borderColor ?? envelopeUi.colors?.borderColor,
        accentColor: accentColor ?? envelopeUi.colors?.accentColor,
        codeBgColor: codeBgColor ?? envelopeUi.colors?.codeBgColor,
        codeTextColor: codeTextColor ?? envelopeUi.colors?.codeTextColor,
      }),
    [
      editorTheme,
      bgColor,
      headerBgColor,
      panelBgColor,
      previewBgColor,
      textColor,
      mutedTextColor,
      borderColor,
      accentColor,
      codeBgColor,
      codeTextColor,
      envelopeUi.colors,
    ]
  );

  const effectiveTitle = title ?? envelopeUi.header?.title ?? DEFAULT_EDITOR_LABELS.title;
  const effectiveDescription =
    description ?? envelopeUi.header?.description ?? DEFAULT_EDITOR_LABELS.description;
  const effectiveIcon = icon ?? envelopeUi.header?.icon;
  const effectiveBadges = badges ?? envelopeUi.header?.badges ?? [];

  const shouldShowCatalog =
    showCatalog !== undefined
      ? showCatalog
      : mode !== 'single' || items.length > 1 || allowAddComponent;

  const visualFormValues = useMemo(
    () => extractVisualFormValues(activeItem, activeEntry),
    [activeItem, activeEntry]
  );

  const visualSchema = useMemo(
    () => filterVisualSchemaByLockedFields(activeEntry, activeItem?.lockedFields),
    [activeEntry, activeItem?.lockedFields]
  );

  const effectiveContext = useMemo(() => {
    const preset =
      showRoleSimulator && Array.isArray(rolePresets)
        ? rolePresets.find((r) => r.id === selectedRolePresetId)
        : null;
    if (!preset) return context;
    return {
      ...context,
      userRoles: preset.roles,
      userPermissions: preset.permissions,
    };
  }, [showRoleSimulator, rolePresets, selectedRolePresetId, context]);

  const handlePreviewAction = useCallback(
    (actionName, payload) => {
      setLastActionLog(`${actionName}`);
      onAction?.(actionName, payload);
    },
    [onAction]
  );

  const isPortalPreviewComponent = Boolean(
    activeItem?.component && PORTAL_PREVIEW_COMPONENTS.has(activeItem.component)
  );

  const previewComponentProps = useMemo(() => {
    const base = { ...(componentProps || {}) };
    if (!activeItem) return base;

    if (activeItem.component === 'Sidebar') {
      if (base.activeId === undefined && previewInteractiveState.sidebarActiveId !== undefined) {
        base.activeId = previewInteractiveState.sidebarActiveId;
      }
      if (!base.onSelect) {
        base.onSelect = (item) => {
          setPreviewInteractiveState((prev) => ({ ...prev, sidebarActiveId: item?.id }));
          setLastActionLog(`select:${item?.id || item?.label || ''}`);
        };
      }
    }

    if (activeItem.component === 'HoursPicker') {
      if (base.isOpen === undefined) {
        base.isOpen = previewInteractiveState.modalOpen;
      }
      if (!base.onClose) {
        base.onClose = () =>
          setPreviewInteractiveState((prev) => ({ ...prev, modalOpen: false }));
      }
      if (base.value === undefined) {
        base.value = previewInteractiveState.hoursValue;
      }
      if (!base.onChange) {
        base.onChange = (val) => {
          setPreviewInteractiveState((prev) => ({ ...prev, hoursValue: val }));
          setLastActionLog(`time:${val || 'clear'}`);
        };
      }
    }

    if (activeItem.component === 'Modal' || activeItem.component === 'DrawPanel') {
      if (base.isOpen === undefined) {
        base.isOpen = previewInteractiveState.modalOpen;
      }
      if (!base.onClose) {
        base.onClose = () =>
          setPreviewInteractiveState((prev) => ({ ...prev, modalOpen: false }));
      }
    }

    if (activeItem.component === 'MenuPopover' && !base.trigger) {
      base.trigger = ({ open, activeCount }) => (
        <Button variant="outline" size="small" active={open}>
          <Text variant="inherit">
            {activeItem.props?.schemaTitle || 'Abrir menú'}
            {activeCount > 0 ? ` (${activeCount})` : ''}
          </Text>
        </Button>
      );
    }

    return base;
  }, [activeItem, componentProps, previewInteractiveState]);

  const canSave = Boolean(onSave || endpoint);

  const cssVars = {
    '--uce-bg': resolvedTheme.bgColor,
    '--uce-header-bg': resolvedTheme.headerBgColor,
    '--uce-panel-bg': resolvedTheme.panelBgColor,
    '--uce-preview-bg': resolvedTheme.previewBgColor,
    '--uce-text': resolvedTheme.textColor,
    '--uce-muted': resolvedTheme.mutedTextColor,
    '--uce-border': resolvedTheme.borderColor,
    '--uce-accent': resolvedTheme.accentColor,
    '--uce-accent-soft': resolvedTheme.accentSoft,
    '--uce-accent-border': resolvedTheme.accentBorder,
    '--uce-code-bg': resolvedTheme.codeBgColor,
    '--uce-code-text': resolvedTheme.codeTextColor,
    '--uce-shadow': resolvedTheme.shadowCard,
    ...style,
  };

  return (
    <section
      className={`${styles.root} ${className}`}
      style={cssVars}
      aria-label={effectiveTitle}
    >
      <header className={styles.header}>
        <div className={styles.headerLeft}>
          {effectiveIcon ? (
            <span className={styles.headerIconBox}>
              <UiIcon icon={effectiveIcon} size={18} color={resolvedTheme.accentColor} />
            </span>
          ) : null}
          <div className={styles.headerTitleGroup}>
            <div className={styles.headerTitleRow}>
              <Text variant="subtitle" weight="semibold" color={resolvedTheme.textColor}>
                {effectiveTitle}
              </Text>
              {effectiveBadges.length > 0 ? (
                <UiBadgeList badges={effectiveBadges} />
              ) : null}
            </div>
            {effectiveDescription ? (
              <Text variant="caption" color={resolvedTheme.mutedTextColor}>
                {effectiveDescription}
              </Text>
            ) : null}
          </div>
        </div>

        <div className={styles.headerActions}>
          {showThemeToggle ? (
            <Button
              variant="outline"
              size="small"
              icon={resolvedTheme.mode === THEME_MODES.DARK ? Sun : Moon}
              borderColor={resolvedTheme.borderColor}
              color={resolvedTheme.textColor}
              onClick={() =>
                setEditorTheme((prev) =>
                  prev === THEME_MODES.DARK ? THEME_MODES.LIGHT : THEME_MODES.DARK
                )
              }
            >
              <Text variant="inherit">
                {resolvedTheme.mode === THEME_MODES.DARK ? 'Claro' : 'Oscuro'}
              </Text>
            </Button>
          ) : null}

          <Button
            variant="outline"
            size="small"
            icon={RotateCcw}
            borderColor={resolvedTheme.borderColor}
            color={resolvedTheme.textColor}
            onClick={handleReset}
          >
            <Text variant="inherit">{DEFAULT_EDITOR_LABELS.resetLabel}</Text>
          </Button>

          {canSave ? (
            <Button
              variant="primary"
              size="small"
              icon={Save}
              loading={saving}
              disabled={jsonErrors.length > 0}
              color={resolvedTheme.accentColor}
              onClick={handleSave}
            >
              <Text variant="inherit">
                {saving ? DEFAULT_EDITOR_LABELS.savingLabel : DEFAULT_EDITOR_LABELS.saveLabel}
              </Text>
            </Button>
          ) : null}
        </div>
      </header>

      {statusNotice ? (
        <div className={styles.statusBanner}>
          <Callout
            variant={statusNotice.variant}
            theme={resolvedTheme.mode}
            title={statusNotice.title}
            dismissible
            onDismiss={() => setStatusNotice(null)}
          >
            {statusNotice.message}
          </Callout>
        </div>
      ) : null}

      {items.length === 0 ? (
        <div className={styles.emptyState}>
          <Callout variant="info" theme={resolvedTheme.mode}>
            {DEFAULT_EDITOR_LABELS.emptyCatalogMessage}
          </Callout>
        </div>
      ) : (
        <div
          className={`${styles.workspace} ${
            shouldShowCatalog ? styles.workspaceWithCatalog : ''
          }`}
        >
          {shouldShowCatalog ? (
            <aside className={styles.catalogPane}>
              <div className={styles.paneHeader}>
                <Text variant="caption" weight="semibold" color={resolvedTheme.mutedTextColor}>
                  {DEFAULT_EDITOR_LABELS.catalogTitle} ({items.length})
                </Text>
              </div>
              <ScrollBar maxHeight="480px" horizontal={false} reserveTrackSpace>
                <div className={styles.catalogList}>
                  {items.map((item, idx) => {
                    const regEntry = mergedRegistry[item.component];
                    const isSelected = idx === safeSelectedIndex;
                    return (
                      <OptionButton
                        key={`${item.id || item.component}-${idx}`}
                        label={item.name || regEntry?.label || item.component}
                        icon={regEntry?.icon || 'Box'}
                        selected={isSelected}
                        fullWidth
                        align="left"
                        bgColor="transparent"
                        borderColor="transparent"
                        textColor={resolvedTheme.textColor}
                        activeBgColor={resolvedTheme.accentSoft}
                        activeTextColor={resolvedTheme.accentText}
                        activeBorderColor={resolvedTheme.accentBorder}
                        onClick={() => {
                          setSelectedIndex(idx);
                          setPreviewInteractiveState((prev) => ({ ...prev, modalOpen: false }));
                        }}
                      />
                    );
                  })}
                </div>
              </ScrollBar>

              {allowAddComponent ? (
                <div className={styles.addComponentBox}>
                  <Text variant="caption" weight="semibold" color={resolvedTheme.mutedTextColor}>
                    {DEFAULT_EDITOR_LABELS.addComponentLabel}
                  </Text>
                  <div className={styles.addComponentGrid}>
                    {Object.keys(mergedRegistry).map((compKey) => (
                      <Chip
                        key={compKey}
                        label={compKey}
                        icon={Plus}
                        size="small"
                        clickable
                        bgColor={resolvedTheme.chipBgColor}
                        textColor={resolvedTheme.chipTextColor}
                        borderColor={resolvedTheme.chipBorderColor}
                        onClick={() => handleAddComponent(compKey)}
                      />
                    ))}
                  </div>
                </div>
              ) : null}
            </aside>
          ) : null}

          <div className={styles.editorPane}>
            <div className={styles.paneHeader}>
              <Text variant="body" weight="semibold" color={resolvedTheme.textColor} truncate>
                {activeItem?.name || activeEntry?.label || activeItem?.component}
              </Text>
              <SegmentedControl
                size="small"
                value={activeTab}
                onChange={setActiveTab}
                bgColor={resolvedTheme.headerBgColor}
                borderColor={resolvedTheme.borderColor}
                activeBgColor={resolvedTheme.panelBgColor}
                textColor={resolvedTheme.mutedTextColor}
                activeTextColor={resolvedTheme.textColor}
                options={[
                  {
                    value: EDITOR_TABS.VISUAL,
                    label: DEFAULT_EDITOR_LABELS.visualTabLabel,
                    icon: SlidersHorizontal,
                  },
                  {
                    value: EDITOR_TABS.JSON,
                    label: DEFAULT_EDITOR_LABELS.jsonTabLabel,
                    icon: Code2,
                  },
                ]}
              />
            </div>

            <ScrollBar maxHeight="560px" horizontal={false} reserveTrackSpace>
              <div className={styles.editorBody}>
                {Array.isArray(activeItem?.lockedFields) && activeItem.lockedFields.length > 0 ? (
                  <Callout
                    variant="warning"
                    theme={resolvedTheme.mode}
                    title={DEFAULT_EDITOR_LABELS.lockedFieldsTitle}
                  >
                    {activeItem.lockedFields.join(', ')}
                  </Callout>
                ) : null}

                {activeTab === EDITOR_TABS.VISUAL ? (
                  visualSchema && Object.keys(visualSchema.properties || {}).length > 0 ? (
                    <RenderJsonSchema
                      schema={visualSchema}
                      formData={visualFormValues}
                      editable
                      showTitle={false}
                      bordered={false}
                      onChange={handleVisualChange}
                      bgColor="transparent"
                      textColor={resolvedTheme.textColor}
                      labelColor={resolvedTheme.textColor}
                      mutedTextColor={resolvedTheme.mutedTextColor}
                      borderColor={resolvedTheme.borderColor}
                      accentColor={resolvedTheme.accentColor}
                      inputBgColor={resolvedTheme.inputBgColor}
                      inputBorderColor={resolvedTheme.inputBorderColor}
                      inputTextColor={resolvedTheme.inputTextColor}
                      chipBgColor={resolvedTheme.chipBgColor}
                      chipTextColor={resolvedTheme.chipTextColor}
                      chipBorderColor={resolvedTheme.chipBorderColor}
                    />
                  ) : (
                    <Callout variant="info" theme={resolvedTheme.mode}>
                      {DEFAULT_EDITOR_LABELS.noVisualSchemaMessage}
                    </Callout>
                  )
                ) : (
                  <>
                    <div className={styles.jsonToolbar}>
                      {jsonErrors.length === 0 ? (
                        <Chip
                          label={DEFAULT_EDITOR_LABELS.jsonValidLabel}
                          icon={CheckCircle2}
                          size="small"
                          bgColor={resolvedTheme.accentSoft}
                          textColor={resolvedTheme.accentText}
                          borderColor={resolvedTheme.accentBorder}
                        />
                      ) : (
                        <Chip
                          label={`${jsonErrors.length} error(es)`}
                          size="small"
                          bgColor="#fef2f2"
                          textColor="#dc2626"
                          borderColor="#fecaca"
                        />
                      )}

                      <div className={styles.jsonToolbarActions}>
                        <Button
                          variant="outline"
                          size="small"
                          icon={Wand2}
                          borderColor={resolvedTheme.borderColor}
                          color={resolvedTheme.textColor}
                          onClick={handleFormatJson}
                          disabled={jsonErrors.length > 0}
                        >
                          <Text variant="inherit">{DEFAULT_EDITOR_LABELS.formatLabel}</Text>
                        </Button>
                        <CopyText
                          mode="button"
                          text={jsonDraft}
                          label={DEFAULT_EDITOR_LABELS.copyLabel}
                          copiedLabel={DEFAULT_EDITOR_LABELS.copiedLabel}
                          bgColor={resolvedTheme.panelBgColor}
                          borderColor={resolvedTheme.borderColor}
                          textColor={resolvedTheme.textColor}
                        />
                      </div>
                    </div>

                    {jsonErrors.length > 0 ? (
                      <Callout
                        variant="danger"
                        theme={resolvedTheme.mode}
                        title={DEFAULT_EDITOR_LABELS.jsonInvalidTitle}
                      >
                        {jsonErrors.join(' ')}
                      </Callout>
                    ) : null}

                    <div className={styles.jsonEditorShell}>
                      <ScrollBar maxHeight="420px" horizontal={false} reserveTrackSpace>
                        <div className={styles.jsonAutoGrow}>
                          <div className={styles.jsonAutoGrowMirror} aria-hidden="true">
                            {`${jsonDraft}\n`}
                          </div>
                          <textarea
                            className={styles.jsonTextarea}
                            value={jsonDraft}
                            onChange={handleJsonDraftChange}
                            spellCheck={false}
                            aria-label="Editor JSON de configuración UI"
                          />
                        </div>
                      </ScrollBar>
                    </div>
                  </>
                )}
              </div>
            </ScrollBar>
          </div>

          <div className={styles.previewPane}>
            <div className={styles.paneHeader}>
              <Text variant="caption" weight="semibold" color={resolvedTheme.mutedTextColor}>
                {DEFAULT_EDITOR_LABELS.previewTitle}
              </Text>

              {showViewportControls ? (
                <div className={styles.previewControls}>
                  <SegmentedControl
                    size="small"
                    value={viewport}
                    onChange={setViewport}
                    bgColor={resolvedTheme.panelBgColor}
                    borderColor={resolvedTheme.borderColor}
                    activeBgColor={resolvedTheme.accentSoft}
                    textColor={resolvedTheme.mutedTextColor}
                    activeTextColor={resolvedTheme.accentText}
                    options={[
                      { value: PREVIEW_VIEWPORTS.DESKTOP, label: 'Desktop', icon: Monitor },
                      { value: PREVIEW_VIEWPORTS.TABLET, label: 'Tablet', icon: Tablet },
                      { value: PREVIEW_VIEWPORTS.MOBILE, label: 'Móvil', icon: Smartphone },
                    ]}
                  />
                </div>
              ) : null}
            </div>

            {showRoleSimulator && Array.isArray(rolePresets) && rolePresets.length > 0 ? (
              <div className={styles.roleSimulatorBar}>
                <Text variant="caption" color={resolvedTheme.mutedTextColor}>
                  {DEFAULT_EDITOR_LABELS.roleSimulatorLabel}
                </Text>
                {rolePresets.map((preset) => (
                  <Chip
                    key={preset.id}
                    label={preset.label}
                    size="small"
                    clickable
                    selected={selectedRolePresetId === preset.id}
                    bgColor={
                      selectedRolePresetId === preset.id
                        ? resolvedTheme.accentSoft
                        : resolvedTheme.chipBgColor
                    }
                    textColor={
                      selectedRolePresetId === preset.id
                        ? resolvedTheme.accentText
                        : resolvedTheme.chipTextColor
                    }
                    borderColor={
                      selectedRolePresetId === preset.id
                        ? resolvedTheme.accentBorder
                        : resolvedTheme.chipBorderColor
                    }
                    onClick={() => setSelectedRolePresetId(preset.id)}
                  />
                ))}
              </div>
            ) : null}

            <ScrollBar maxHeight="560px" reserveTrackSpace>
              <div className={styles.previewCanvas}>
                <div
                  className={styles.previewViewportFrame}
                  style={{ width: PREVIEW_VIEWPORT_WIDTHS[viewport] || '100%' }}
                >
                  {isPortalPreviewComponent ? (
                    <div className={styles.previewModalPlaceholder}>
                      <Text variant="body" weight="semibold" color={resolvedTheme.textColor}>
                        {activeItem?.name || activeEntry?.label || activeItem?.component}
                      </Text>
                      <Text variant="caption" color={resolvedTheme.mutedTextColor}>
                        Este componente se muestra en una ventana flotante (Modal). Haz clic para probar la configuración actual.
                      </Text>
                      <Button
                        variant="primary"
                        size="small"
                        color={resolvedTheme.accentColor}
                        onClick={() =>
                          setPreviewInteractiveState((prev) => ({
                            ...prev,
                            modalOpen: true,
                          }))
                        }
                      >
                        <Text variant="inherit">
                          {DEFAULT_EDITOR_LABELS.openPreviewModalLabel}
                        </Text>
                      </Button>
                    </div>
                  ) : null}

                  <UiConfigRenderer
                    config={activeItem}
                    registry={mergedRegistry}
                    context={effectiveContext}
                    componentProps={previewComponentProps}
                    handlers={handlers}
                    onAction={handlePreviewAction}
                    theme={resolvedTheme.mode}
                    {...rendererProps}
                  />
                </div>
              </div>
            </ScrollBar>

            {lastActionLog ? (
              <div className={styles.actionLogBar}>
                <Text variant="caption" color={resolvedTheme.mutedTextColor}>
                  {DEFAULT_EDITOR_LABELS.lastActionPrefix} {lastActionLog}
                </Text>
                <Button
                  variant="ghost"
                  size="small"
                  color={resolvedTheme.mutedTextColor}
                  onClick={() => setLastActionLog(null)}
                >
                  <Text variant="inherit">Limpiar</Text>
                </Button>
              </div>
            ) : null}
          </div>
        </div>
      )}
    </section>
  );
};

export {
  EDITOR_TABS,
  PREVIEW_VIEWPORTS,
  DEFAULT_ROLE_PRESETS,
} from './constants';
export {
  normalizeEditorInput,
  serializeEditorOutput,
  extractVisualFormValues,
  mergeVisualFormValues,
  applyLockedFields,
  parseAndValidateJsonDraft,
  resolveEditorTheme,
} from './utils';

export default UiConfigEditor;
