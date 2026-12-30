import React, { useEffect, useRef, useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import styles from './index.module.css';
import Paginador from '../Material-UI/Components/Paginador';
import Barnner from '../Barnner';
import Loading from '../Loading/index';
import ModalTooltip from '../ModalTooltip/ModalTooltip';
import { ContainerSkeleton } from './components/index';
import { DEFAULT_SIZE as DEFAULT_STEPPER_SIZE } from '../Stepper/constants';
import Stepper from '../Stepper/index';
import {
  DEFAULT_INPUT_VARIANT,
  DEFAULT_LOADING_VARIANT,
  DEFAULT_WATERMARK_TEXT,
  DEFAULT_WATERMARK_BG_COLOR,
  DEFAULT_HEADER_COLLAPSE_LABEL,
  DEFAULT_HEADER_EXPAND_LABEL,
} from './constants';
import { pickSchemaFields, renderHeaderToggleIcon, shouldRenderPagination } from './utils';
import SchemaFormLoader from '../../../common/schema-form/SchemaFormLoader/index';

export default function Container({ 
  wattermark = false,
  wattermarkText = DEFAULT_WATERMARK_TEXT,
  wattermarkProps = {},
  children, 
  className = '', 
  borderColor,
  showPagination = false,
  paginationCount,
  totalItems,
  itemCount,
  hidePaginationBelowPageSize = true,
  paginationPage = 1,
  onPaginationChange,
  paginationProps = {},
  pageSize = 10,
  pageSizeOptions = [5, 10, 20, 50],
  onPageSizeChange,
  showStepper = false,
  steps = [],
  activeStep = 0,
  onStepClick,
  stepperProps = {},
  schema,
  uiSchema,
  formData,
  onFormChange,
  onFormSubmit,
  onFormError,
  formDisabled = false,
  schemaMissingLabel,
  showFormSubmit = true,
  schemaFormProps = {},
  loading = false,
  formLoading = false,
  loadingText,
  loadingVariant = DEFAULT_LOADING_VARIANT,
  loadingColor,
  loadingProps = {},
  showFormSkeleton,
  header,
  stickyHeader = true,
  collapsibleHeader = false,
  headerCollapsed,
  defaultHeaderCollapsed = false,
  onHeaderCollapsedChange,
  headerCollapseLabel = DEFAULT_HEADER_COLLAPSE_LABEL,
  headerExpandLabel = DEFAULT_HEADER_EXPAND_LABEL,
  headerCollapseIcon,
  headerExpandIcon,
  headerToggleTooltipProps = {},
  headerBgColor,
  headerTextColor,
  headerBorderColor,
  headerToggleBgColor,
  headerToggleColor,
  headerToggleBorderColor,
  headerToggleHoverBgColor,
  bgImage,
  blurBackground = false,
  style,
  ...props
}) {
  const [internalHeaderCollapsed, setInternalHeaderCollapsed] = useState(defaultHeaderCollapsed);
  const isHeaderControlled = headerCollapsed !== undefined;
  const isHeaderCollapsed = collapsibleHeader
    ? (isHeaderControlled ? Boolean(headerCollapsed) : internalHeaderCollapsed)
    : false;

  const handleToggleHeader = () => {
    const next = !isHeaderCollapsed;
    if (!isHeaderControlled) setInternalHeaderCollapsed(next);
    onHeaderCollapsedChange?.(next);
  };

  const containerStyle = {
    ...(borderColor ? { '--container-border': borderColor } : {}),
    ...(headerBgColor ? { '--container-header-bg': headerBgColor } : {}),
    ...(headerTextColor ? { '--container-header-text': headerTextColor } : {}),
    ...(headerBorderColor ? { '--container-header-border': headerBorderColor } : {}),
    ...(headerToggleBgColor ? { '--container-header-toggle-bg': headerToggleBgColor } : {}),
    ...(headerToggleColor ? { '--container-header-toggle-color': headerToggleColor } : {}),
    ...(headerToggleBorderColor ? { '--container-header-toggle-border': headerToggleBorderColor } : {}),
    ...(headerToggleHoverBgColor ? { '--container-header-toggle-hover-bg': headerToggleHoverBgColor } : {}),
    ...(bgImage ? { '--container-bg-image': `url(${bgImage})` } : {}),
    ...(bgImage && blurBackground ? { '--container-bg-blur': 'blur(12px)' } : {}),
    ...style,
  };

  // El formulario es independiente del Stepper. Si no hay `schema` propio pero el paso activo
  // trae uno (`steps[i].schema` / `steps[i].uiSchema`), se muestra el del paso.
  const activeStepData = showStepper ? steps[activeStep] : undefined;
  const formSchema = schema ?? activeStepData?.schema;
  const formUiSchema = schema ? uiSchema : (activeStepData?.uiSchema ?? uiSchema);

  // Al cambiar de paso, sube la vista hasta el Stepper para que el paso activo quede visible.
  // No se ejecuta en el primer render (el montaje no debe mover la página).
  const stepperRef = useRef(null);
  const didMountRef = useRef(false);
  useEffect(() => {
    if (!didMountRef.current) {
      didMountRef.current = true;
      return;
    }
    stepperRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, [activeStep]);

  const resolvedTotalItems = totalItems ?? itemCount;
  const effectivePageSize = Math.max(1, Number(pageSize) || 1);
  const resolvedPaginationCount =
    paginationCount !== undefined
      ? paginationCount
      : typeof resolvedTotalItems === 'number' && Number.isFinite(resolvedTotalItems)
        ? Math.max(1, Math.ceil(resolvedTotalItems / effectivePageSize))
        : 10;

  const canShowPagination = shouldRenderPagination({
    showPagination,
    totalItems: resolvedTotalItems,
    paginationCount: resolvedPaginationCount,
    paginationPage,
    pageSize: effectivePageSize,
    children,
    hidePaginationBelowPageSize,
  });

  // Con `loadingVariant="skeleton"` (default) y algo estructurado por venir (Stepper y/o formulario)
  // se muestra un esqueleto con esa forma; si no, el Loading genérico de esa variante.
  const formSkeleton = showFormSkeleton ?? (showStepper || Boolean(schema));
  const skeletonShape = loadingVariant === 'skeleton' && (showStepper || formSkeleton);

  return (
    <div
      className={`${styles.containerCard} ${bgImage ? styles.hasBgImage : ''} ${className}`}
      style={Object.keys(containerStyle).length ? containerStyle : undefined}
      {...props}
    >

      {header && (
        <div className={`${styles.headerShell} ${stickyHeader ? styles.headerSticky : ''}`}>
          {collapsibleHeader ? (
            <div
              className={`${styles.headerCollapseWrap} ${
                isHeaderCollapsed ? styles.headerCollapseWrapCollapsed : ''
              }`.trim()}
              aria-hidden={isHeaderCollapsed}
            >
              <div className={styles.headerCollapseInner}>
                <div className={styles.header}>{header}</div>
              </div>
            </div>
          ) : (
            <div className={styles.header}>{header}</div>
          )}
          {collapsibleHeader && (
            <div className={styles.headerToggleSlot}>
              <ModalTooltip
                text={isHeaderCollapsed ? headerExpandLabel : headerCollapseLabel}
                {...headerToggleTooltipProps}
              >
                <button
                  type="button"
                  className={styles.headerToggleButton}
                  onClick={handleToggleHeader}
                  aria-expanded={!isHeaderCollapsed}
                  aria-label={isHeaderCollapsed ? headerExpandLabel : headerCollapseLabel}
                >
                  {isHeaderCollapsed
                    ? renderHeaderToggleIcon(headerExpandIcon, ChevronDown)
                    : renderHeaderToggleIcon(headerCollapseIcon, ChevronUp)}
                </button>
              </ModalTooltip>
            </div>
          )}
        </div>
      )}
      {wattermark &&
      <Barnner bgColor={DEFAULT_WATERMARK_BG_COLOR} {...wattermarkProps}>{wattermarkText}</Barnner>}
      {loading && (
        <div className={`${styles.loadingBlock} ${skeletonShape ? styles.loadingBlockShaped : ''}`}>
          {skeletonShape ? (
            <ContainerSkeleton
              showStepper={showStepper}
              stepCount={steps.length || undefined}
              stepSize={stepperProps.size ?? DEFAULT_STEPPER_SIZE}
              showForm={formSkeleton}
              columns={uiSchema?.['ui:options']?.columns}
              color={loadingColor}
            />
          ) : (
            <Loading variant={loadingVariant} text={loadingText} color={loadingColor} {...loadingProps} />
          )}
        </div>
      )}
      {!loading && showStepper && (
        <div className={styles.stepperContainer} ref={stepperRef}>
          <Stepper
            surface="plain"
            steps={steps}
            activeStep={activeStep}
            onStepClick={onStepClick}
            {...stepperProps}
          />
        </div>
      )}
      {children}
      {!loading && formLoading && (
        <div className={`${styles.loadingBlock} ${styles.loadingBlockShaped}`}>
          {loadingVariant === 'skeleton' ? (
            <ContainerSkeleton showForm columns={formUiSchema?.['ui:options']?.columns} color={loadingColor} />
          ) : (
            <Loading variant={loadingVariant} text={loadingText} color={loadingColor} {...loadingProps} />
          )}
        </div>
      )}
      {!loading && !formLoading && formSchema && (
        <SchemaFormLoader
          // Con steps por paso se remonta al cambiar de paso para no arrastrar el estado interno.
          key={schema ? 'form' : `step-${activeStep}`}
          schema={formSchema}
          uiSchema={formUiSchema}
          formData={formData}
          showSubmitButton={showFormSubmit}
          disabled={formDisabled}
          onChange={onFormChange}
          onSubmit={(values, event) => onFormSubmit?.(values, event, {
            step: showStepper && !schema ? activeStep : undefined,
            stepData: pickSchemaFields(formSchema, values),
          })}
          onError={onFormError}
          schemaFormProps={{ inputVariant: DEFAULT_INPUT_VARIANT, ...schemaFormProps }}
          missingLabel={schemaMissingLabel}
          loadingColor={loadingColor}
          loadingProps={loadingProps}
        />
      )}
      {!loading && canShowPagination && (
        <div className={styles.paginationContainer}>
          <Paginador 
            count={resolvedPaginationCount} 
            page={paginationPage} 
            onChange={onPaginationChange} 
            pageSize={pageSize}
            pageSizeOptions={pageSizeOptions}
            onPageSizeChange={onPageSizeChange}
            {...paginationProps}
          />
        </div>
      )}
    </div>
  );
}
