import React from 'react';
import { createPortal } from 'react-dom';
import styles from './index.module.css';
import Button from '../Button/index';
import Loading from '../Loading/index';
import Skeleton from '../Skeleton/index';
import ScrollBar from '../ScrollBar/index';
import {
    FRAME_VARIANTS,
    VALID_VARIANTS,
    VALID_TITLE_ALIGNMENTS,
    VALID_ICON_POSITIONS,
    VALID_FOOTER_ALIGNMENTS,
    DEFAULT_VARIANT,
    DEFAULT_TITLE_ALIGN,
    DEFAULT_ICON_POSITION,
    DEFAULT_FOOTER_ALIGN,
    DEFAULT_LOADING_TYPE,
    DEFAULT_LOADING_VARIANT,
    DEFAULT_SKELETON_COUNT,
} from './constants';
import {
    normalizeOption,
    formatDimension,
    renderFrameIcon,
    resolveButtonIcon,
    resolveFooterState,
} from './utils';

const VARIANT_CLASS = {
    default: styles.variantDefault,
    dialog: styles.variantDialog,
    outlined: styles.variantOutlined,
    compact: styles.variantCompact,
};

const HEADER_ALIGN_CLASS = {
    left: styles.headerLeft,
    center: styles.headerCenter,
    right: styles.headerRight,
};

const DESCRIPTION_ALIGN_CLASS = {
    left: styles.descriptionLeft,
    center: styles.descriptionCenter,
    right: styles.descriptionRight,
};

const FOOTER_ALIGN_CLASS = {
    stretch: styles.footerStretch,
    left: styles.footerLeft,
    center: styles.footerCenter,
    right: styles.footerRight,
    between: styles.footerBetween,
};

function Frame({
    title,
    titleAlign = DEFAULT_TITLE_ALIGN,
    icon,
    iconPosition = DEFAULT_ICON_POSITION,
    showIcon = true,
    content,
    showDescriptionBg = false,
    error,
    children,
    variant = DEFAULT_VARIANT,
    width,
    className = '',
    style,
    isModal = false,
    onClose,
    isLoading = false,
    loadingType = DEFAULT_LOADING_TYPE,
    loadingVariant = DEFAULT_LOADING_VARIANT,
    loadingProps = {},
    skeletonCount = DEFAULT_SKELETON_COUNT,
    scrollable = false,
    maxHeight,
    scrollBarProps = {},
    showFooter,
    footer,
    footerAlign = DEFAULT_FOOTER_ALIGN,
    cancelText,
    cancelIcon,
    onCancel,
    cancelButtonProps,
    confirmText,
    confirmIcon,
    onConfirm,
    confirmButtonProps,
    bgColor,
    borderColor,
    titleColor,
    textColor,
    iconColor,
    descriptionColor,
    descriptionBgColor,
    errorColor,
    footerBgColor,
    footerBorderColor,
}) {
    const resolvedVariant = normalizeOption(variant, VALID_VARIANTS, DEFAULT_VARIANT);
    const resolvedTitleAlign = normalizeOption(
        titleAlign,
        VALID_TITLE_ALIGNMENTS,
        DEFAULT_TITLE_ALIGN
    );
    const resolvedIconPosition = normalizeOption(
        iconPosition,
        VALID_ICON_POSITIONS,
        DEFAULT_ICON_POSITION
    );
    const resolvedFooterAlign = normalizeOption(
        footerAlign,
        VALID_FOOTER_ALIGNMENTS,
        DEFAULT_FOOTER_ALIGN
    );

    const resolvedIcon = showIcon ? renderFrameIcon(icon) : null;
    const hasDescriptionBg = Boolean(showDescriptionBg || descriptionBgColor);
    const formattedWidth = formatDimension(width);

    const footerState = resolveFooterState({
        showFooter,
        footer,
        cancelText,
        confirmText,
        onCancel,
        onConfirm,
        cancelButtonProps,
        confirmButtonProps,
        onClose,
    });

    const cancelIconResolved = resolveButtonIcon(cancelIcon);
    const confirmIconResolved = resolveButtonIcon(confirmIcon);

    const frameCardStyle = {
        ...(formattedWidth ? { width: formattedWidth } : {}),
        ...(bgColor ? { '--frame-bg': bgColor } : {}),
        ...(borderColor ? { '--frame-border': borderColor } : {}),
        ...(titleColor ? { '--frame-title': titleColor } : {}),
        ...(textColor ? { '--frame-text': textColor } : {}),
        ...(iconColor ? { '--frame-icon': iconColor } : {}),
        ...(descriptionColor ? { '--frame-description-text': descriptionColor } : {}),
        ...(descriptionBgColor ? { '--frame-description-bg': descriptionBgColor } : {}),
        ...(errorColor ? { '--frame-error': errorColor } : {}),
        ...(footerBgColor ? { '--frame-footer-bg': footerBgColor } : {}),
        ...(footerBorderColor ? { '--frame-footer-border': footerBorderColor } : {}),
        ...style,
    };

    const innerContent = (
        <>
            {(title || resolvedIcon) && (
                <div
                    className={`${styles.headerContainer} ${HEADER_ALIGN_CLASS[resolvedTitleAlign]}`}
                >
                    {resolvedIcon && resolvedIconPosition === 'left' && (
                        <div className={styles.iconContainer}>{resolvedIcon}</div>
                    )}
                    {title && <h3 className={styles.frameTitle}>{title}</h3>}
                    {resolvedIcon && resolvedIconPosition === 'right' && (
                        <div className={styles.iconContainer}>{resolvedIcon}</div>
                    )}
                </div>
            )}
            {content && (
                <div
                    className={`${styles.description} ${DESCRIPTION_ALIGN_CLASS[resolvedTitleAlign]} ${
                        hasDescriptionBg ? styles.descriptionWithBg : ''
                    }`.trim()}
                >
                    {content}
                </div>
            )}
            {error && <p className={styles.errorMessage}>{error}</p>}
            <div className={styles.bodyContainer}>
                {isLoading && loadingType === 'skeleton' ? (
                    <div className={styles.skeletonGroup}>
                        {Array.from({ length: skeletonCount }).map((_, index) => (
                            <Skeleton key={index} width="100%" height="1rem" />
                        ))}
                    </div>
                ) : (
                    <>
                        {isLoading && (
                            <div className={styles.loadingOverlay}>
                                <Loading
                                    size="giant"
                                    variant={loadingVariant}
                                    {...loadingProps}
                                />
                            </div>
                        )}
                        <div className={isLoading ? styles.hiddenContent : styles.contentWrapper}>
                            {scrollable ? (
                                <ScrollBar
                                    maxHeight={maxHeight}
                                    reserveTrackSpace
                                    contentClassName={styles.scrollContent}
                                    {...scrollBarProps}
                                >
                                    {children}
                                </ScrollBar>
                            ) : (
                                children
                            )}
                        </div>
                    </>
                )}
            </div>
        </>
    );

    const frameCardClasses = [
        styles.frameCard,
        VARIANT_CLASS[resolvedVariant],
        borderColor ? styles.hasBorder : '',
        isModal ? styles.frameCardModal : '',
        footerState.shouldShowFooter ? styles.frameCardWithFooter : '',
        className,
    ]
        .filter(Boolean)
        .join(' ');

    const frameContent = (
        <div
            className={frameCardClasses}
            style={frameCardStyle}
            onClick={(e) => e.stopPropagation()}
        >
            {footerState.shouldShowFooter ? (
                <>
                    <div className={styles.cardContent}>{innerContent}</div>
                    <div
                        className={`${styles.footer} ${FOOTER_ALIGN_CLASS[resolvedFooterAlign]}`}
                    >
                        {footerState.hasCustomFooter ? (
                            footer
                        ) : (
                            <>
                                {footerState.showCancel && (
                                    <Button
                                        variant={Button.VARIANTS.OUTLINE}
                                        icon={cancelIconResolved.iconProp}
                                        startIcon={cancelIconResolved.startIconProp}
                                        onClick={footerState.resolvedOnCancel}
                                        disabled={isLoading}
                                        {...cancelButtonProps}
                                    >
                                        {cancelButtonProps?.children ?? footerState.resolvedCancelText}
                                    </Button>
                                )}
                                {footerState.showConfirm && (
                                    <Button
                                        variant={Button.VARIANTS.PRIMARY}
                                        icon={confirmIconResolved.iconProp}
                                        startIcon={confirmIconResolved.startIconProp}
                                        onClick={onConfirm}
                                        disabled={isLoading}
                                        {...confirmButtonProps}
                                    >
                                        {confirmButtonProps?.children ?? footerState.resolvedConfirmText}
                                    </Button>
                                )}
                            </>
                        )}
                    </div>
                </>
            ) : (
                innerContent
            )}
        </div>
    );

    if (isModal) {
        return createPortal(
            <div className={styles.modalOverlay} onClick={onClose}>
                {frameContent}
            </div>,
            document.body
        );
    }

    return frameContent;
}

Frame.VARIANTS = FRAME_VARIANTS;

export default Frame;
