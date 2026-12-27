import React, { useMemo } from 'react';
import { Lock } from 'lucide-react';
import Button from '../../../Button/index';
import MenuPopover from '../../../Material-UI/Components/MenuPopover/index';
import ModalTooltip from '../../../ModalTooltip/ModalTooltip';
import { OptionButtonIcon } from '../../../OptionButton/index';
import Text from '../../../Text/index';
import styles from './index.module.css';
import {
  evaluateSidebarAccess,
  getInitial,
  resolveSidebarMenuOptions,
} from '../../utils';

function UserFooter({
  user,
  userMenuConfig,
  userMenuItems = [],
  userMenuLinks = [],
  userFooterAction,
  accessContext,
  onAction,
  effectiveCollapsed,
  popoverColors = {},
  menuPopoverProps = {},
}) {
  const resolvedMenuItems = useMemo(
    () =>
      resolveSidebarMenuOptions(userMenuItems, accessContext).map((item) => ({
        ...item,
        endIcon: item.accessDenied ? Lock : item.endIcon,
        closeOnClick: item.closeOnClick ?? true,
      })),
    [userMenuItems, accessContext]
  );

  const resolvedLinks = useMemo(
    () => resolveSidebarMenuOptions(userMenuLinks, accessContext).filter((l) => Boolean(l.link)),
    [userMenuLinks, accessContext]
  );

  const footerActionAccess = useMemo(
    () =>
      userFooterAction
        ? evaluateSidebarAccess(userFooterAction.access, {
            ...accessContext,
            item: userFooterAction,
          })
        : { hidden: true, disabled: false },
    [userFooterAction, accessContext]
  );

  const userMenuSchema = useMemo(
    () => ({
      title: userMenuConfig?.title ?? user?.name ?? user?.email,
      selectionMode: 'action',
      showCheckIcon: false,
      showCount: false,
      options: resolvedMenuItems,
    }),
    [userMenuConfig?.title, user?.name, user?.email, resolvedMenuItems]
  );

  if (!user?.email && !user?.name) return null;

  const displayIdentity = user.email || user.name;
  const hasMenuContent = resolvedMenuItems.length > 0 || resolvedLinks.length > 0;
  const showFooterAction = Boolean(
    userFooterAction && !effectiveCollapsed && !footerActionAccess.hidden
  );

  const renderLinksFooter = ({ handleClose }) => {
    if (resolvedLinks.length === 0) return null;
    return (
      <div
        className={styles.userMenuLinks}
        style={{
          '--user-menu-border': popoverColors.border,
          '--user-menu-link-color': popoverColors.title,
          '--user-menu-link-hover-color': popoverColors.activeText,
        }}
      >
        {resolvedLinks.map((link) => (
          <a
            key={link.id}
            href={link.link}
            target={link.target ?? '_blank'}
            rel="noopener noreferrer"
            className={styles.userMenuLinkItem}
            onClick={(event) => {
              handleClose();
              link.onClick?.(event);
              if (typeof link.action === 'string') {
                onAction?.(link.action, { action: link.action, payload: link.payload, link });
              }
            }}
          >
            <Text variant="inherit" truncate>
              {link.label}
            </Text>
          </a>
        ))}
      </div>
    );
  };

  const triggerButton = (handleClick, isOpen) => (
    <button
      type="button"
      className={styles.userFooterButton}
      aria-haspopup={hasMenuContent ? 'menu' : undefined}
      aria-expanded={hasMenuContent ? isOpen : undefined}
      onClick={hasMenuContent ? handleClick : undefined}
    >
      <span className={styles.avatar}>
        <Text variant="inherit">{getInitial(displayIdentity)}</Text>
      </span>
      {!effectiveCollapsed && (
        <Text variant="inherit" truncate className={styles.userEmail}>
          {displayIdentity}
        </Text>
      )}
    </button>
  );

  return (
    <div className={styles.userFooter}>
      {hasMenuContent ? (
        <MenuPopover
          schema={userMenuSchema}
          onOptionAction={(option, ctx) => {
            if (option.disabled) return;
            if (typeof option.action === 'string') {
              onAction?.(option.action, {
                action: option.action,
                payload: option.payload,
                user,
                close: ctx.close,
              });
            }
          }}
          showArrow
          bgColor={popoverColors.bg}
          textColor={popoverColors.text}
          titleColor={popoverColors.title}
          borderColor={popoverColors.border}
          dangerColor={popoverColors.dangerColor}
          optionBgColor="transparent"
          optionBorderColor="transparent"
          optionTextColor={popoverColors.text}
          optionIconColor={popoverColors.title}
          optionHoverBgColor={popoverColors.hoverBg}
          optionHoverBorderColor="transparent"
          optionHoverTextColor={popoverColors.text}
          optionActiveBorderColor="transparent"
          minWidth={240}
          zIndex={2000}
          anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
          transformOrigin={{ vertical: 'bottom', horizontal: 'left' }}
          footer={resolvedLinks.length > 0 ? renderLinksFooter : undefined}
          style={{ flex: 1, minWidth: 0, display: 'flex' }}
          {...menuPopoverProps}
          trigger={({ open, handleClick }) => triggerButton(handleClick, open)}
        />
      ) : (
        triggerButton(undefined, false)
      )}

      {showFooterAction && (
        <Button
          circle
          size="small"
          variant={Button.VARIANTS.GHOST}
          className={styles.userFooterActionBtn}
          color="transparent"
          disabled={Boolean(userFooterAction.disabled || footerActionAccess.disabled)}
          onClick={(event) => {
            event.stopPropagation();
            if (userFooterAction.disabled || footerActionAccess.disabled) return;
            userFooterAction.onClick?.(event);
            if (typeof userFooterAction.action === 'string') {
              onAction?.(userFooterAction.action, {
                action: userFooterAction.action,
                payload: userFooterAction.payload,
                user,
              });
            }
          }}
        >
          <ModalTooltip
            text={footerActionAccess.disabled ? footerActionAccess.tooltip : userFooterAction.tooltip}
            position={userFooterAction.tooltipPosition ?? 'top'}
            style={{ width: '100%', height: '100%', justifyContent: 'center' }}
          >
            {userFooterAction.icon && <OptionButtonIcon icon={userFooterAction.icon} size={16} />}
          </ModalTooltip>
        </Button>
      )}
    </div>
  );
}

export default UserFooter;
