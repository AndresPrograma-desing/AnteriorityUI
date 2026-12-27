import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Pencil, Trash2, Pin, PinOff, Users, Loader2, Lock } from 'lucide-react';
import MenuPopover from '../../../Material-UI/Components/MenuPopover/index';
import ConfirmPopover from '../../../ConfirmPopover/index';
import styles from './index.module.css';
import { TEXTS } from '../../constants';
import { resolveSidebarMenuOptions } from '../../utils';

const CONFIRM_OFFSET_X = 216;

// Menú contextual de un ítem construido sobre `MenuPopover` (soporte directo a JSON schema
// + reglas `access` + confirmación con `ConfirmPopover` + spinner en handlers asíncronos).
function ItemContextMenu({
  contextMenu,
  contextMenuRef,
  onClose,
  itemActions,
  contextMenuConfig,
  accessContext,
  onItemAction,
  onAction,
  onItemEdit,
  onItemDelete,
  onItemPin,
  onItemCollaborators,
  popoverColors = {},
  menuPopoverProps = {},
}) {
  const [pendingKey, setPendingKey] = useState(null);
  const [confirm, setConfirm] = useState(null);
  const confirmRef = useRef(null);

  useEffect(() => {
    setConfirm(null);
    setPendingKey(null);
  }, [contextMenu]);

  const item = contextMenu?.item;
  const isLeave = item?.isOwner === false;

  const runAction = async (key, fn) => {
    setPendingKey(key);
    try {
      await fn();
      onClose();
    } catch (error) {
      setPendingKey(null);
      console.error(error);
    }
  };

  const resolvedActions = useMemo(() => {
    if (!item) return [];

    // 1. Acciones declarativas JSON (por ítem o globales en `itemActions` / `config.contextMenu`)
    const customSource = Array.isArray(item.actions) && item.actions.length > 0
      ? item.actions
      : Array.isArray(itemActions) && itemActions.length > 0
        ? itemActions
        : null;

    if (customSource) {
      const filtered = customSource.filter((act) => {
        if (!act || typeof act !== 'object') return false;
        if (act.ownerOnly && item.isOwner === false) return false;
        if (act.sharedOnly && !item.isShared) return false;
        return true;
      });

      return resolveSidebarMenuOptions(filtered, {
        ...accessContext,
        targetItem: item,
      }).map((act) => {
        const isPending = pendingKey === act.id;
        return {
          ...act,
          icon: isPending ? <Loader2 size={14} className={styles.spin} /> : act.icon,
          endIcon: act.accessDenied ? Lock : act.endIcon,
          disabled: Boolean(act.disabled || pendingKey !== null),
          closeOnClick: false,
        };
      });
    }

    // 2. Retrocompatibilidad con props legacy (`onItemEdit`, `onItemCollaborators`, `onItemPin`, `onItemDelete`)
    const legacy = [];
    if (onItemEdit && item.isOwner !== false) {
      legacy.push({
        id: 'edit',
        label: TEXTS.editItem,
        icon: pendingKey === 'edit' ? <Loader2 size={14} className={styles.spin} /> : Pencil,
        disabled: pendingKey !== null,
        closeOnClick: false,
      });
    }
    if (onItemCollaborators && item.isOwner !== false && item.isShared) {
      legacy.push({
        id: 'collaborators',
        label: TEXTS.collaboratorsItem,
        icon: pendingKey === 'collaborators' ? <Loader2 size={14} className={styles.spin} /> : Users,
        disabled: pendingKey !== null,
        closeOnClick: false,
      });
    }
    if (onItemPin) {
      legacy.push({
        id: 'pin',
        label: item.pinned ? TEXTS.unpinItem : TEXTS.pinItem,
        icon: pendingKey === 'pin'
          ? <Loader2 size={14} className={styles.spin} />
          : (item.pinned ? PinOff : Pin),
        disabled: pendingKey !== null,
        closeOnClick: false,
      });
    }
    if (onItemDelete) {
      legacy.push({
        id: 'delete',
        label: isLeave ? TEXTS.leaveItem : TEXTS.deleteItem,
        icon: pendingKey === 'delete' ? <Loader2 size={14} className={styles.spin} /> : Trash2,
        textColor: popoverColors.dangerColor ?? '#dc2626',
        iconColor: popoverColors.dangerColor ?? '#dc2626',
        hoverBgColor: `color-mix(in srgb, ${popoverColors.dangerColor ?? '#dc2626'} 10%, transparent)`,
        hoverTextColor: popoverColors.dangerColor ?? '#dc2626',
        danger: true,
        confirm: {
          title: isLeave ? TEXTS.leaveConfirmTitle : TEXTS.deleteConfirmTitle,
          message: isLeave ? TEXTS.leaveConfirmMessage : TEXTS.deleteConfirmMessage,
          confirmText: isLeave ? TEXTS.confirmLeave : TEXTS.confirmDelete,
          cancelText: TEXTS.cancelAction,
        },
        disabled: pendingKey !== null,
        closeOnClick: false,
      });
    }
    return legacy;
  }, [
    item,
    isLeave,
    itemActions,
    accessContext,
    pendingKey,
    onItemEdit,
    onItemCollaborators,
    onItemPin,
    onItemDelete,
  ]);

  const menuSchema = useMemo(
    () => ({
      title: contextMenuConfig?.title,
      selectionMode: 'action',
      showCheckIcon: false,
      showCount: false,
      options: resolvedActions,
    }),
    [contextMenuConfig?.title, resolvedActions]
  );

  if (!contextMenu || resolvedActions.length === 0) return null;

  const dispatchAction = (act) => {
    const actionKey = act.action ?? act.id;
    return runAction(act.id, async () => {
      if (actionKey === 'edit' && onItemEdit) {
        await onItemEdit(item);
      } else if (actionKey === 'collaborators' && onItemCollaborators) {
        await onItemCollaborators(item);
      } else if (actionKey === 'pin' && onItemPin) {
        await onItemPin(item);
      } else if ((actionKey === 'delete' || actionKey === 'leave') && onItemDelete) {
        await onItemDelete(item);
      }
      if (typeof act.onClick === 'function') {
        await act.onClick(item, act);
      }
      if (onItemAction) {
        await onItemAction(actionKey, item, { action: actionKey, option: act });
      }
      if (onAction) {
        await onAction(actionKey, { action: actionKey, item, payload: act.payload });
      }
    });
  };

  const handleSelectOption = (option) => {
    const matched = resolvedActions.find((a) => a.id === option.id);
    if (!matched || matched.disabled) return;

    if (matched.confirm) {
      const conf = typeof matched.confirm === 'object' ? matched.confirm : {};
      const viewportW = typeof window !== 'undefined' ? window.innerWidth : 1200;
      const desiredLeft = contextMenu.x + CONFIRM_OFFSET_X;
      const safeLeft =
        desiredLeft + 260 <= viewportW ? desiredLeft : Math.max(12, contextMenu.x - 270);
      setConfirm({
        action: matched,
        top: Math.max(12, contextMenu.y),
        left: safeLeft,
        danger: Boolean(matched.danger ?? true),
        title: conf.title ?? (isLeave ? TEXTS.leaveConfirmTitle : TEXTS.deleteConfirmTitle),
        message: conf.message ?? (isLeave ? TEXTS.leaveConfirmMessage : TEXTS.deleteConfirmMessage),
        confirmText: conf.confirmText ?? (isLeave ? TEXTS.confirmLeave : TEXTS.confirmDelete),
        cancelText: conf.cancelText ?? TEXTS.cancelAction,
      });
      return;
    }

    dispatchAction(matched);
  };

  return (
    <>
      <MenuPopover
        open={Boolean(contextMenu) && !confirm}
        anchorEl={null}
        onClose={onClose}
        schema={menuSchema}
        onOptionAction={handleSelectOption}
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
        minWidth={195}
        zIndex={2100}
        menuProps={{
          anchorReference: 'anchorPosition',
          anchorPosition: { top: contextMenu.y, left: contextMenu.x },
          slotProps: {
            paper: {
              ref: contextMenuRef,
            },
          },
          ...(menuPopoverProps.menuProps || {}),
        }}
        {...menuPopoverProps}
      />

      {confirm &&
        createPortal(
          <ConfirmPopover
            ref={confirmRef}
            position={{ top: confirm.top, left: confirm.left }}
            danger={confirm.danger}
            title={confirm.title}
            message={confirm.message}
            cancelText={confirm.cancelText}
            confirmText={confirm.confirmText}
            bgColor={popoverColors.bg}
            textColor={popoverColors.text}
            borderColor={popoverColors.border}
            onCancel={() => {
              setConfirm(null);
              onClose();
            }}
            onConfirm={() => dispatchAction(confirm.action)}
          />,
          document.body
        )}
    </>
  );
}

export default ItemContextMenu;
