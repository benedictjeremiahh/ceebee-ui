'use client';

import { DatePicker as AntDatePicker } from 'antd';
import type { DatePickerProps as AntDatePickerProps, GetRef } from 'antd';
import { useCallback, useState, type RefAttributes } from 'react';
import type { Dayjs } from 'dayjs';
import { useCalendarResize } from './use-calendar-resize.js';

export type DatePickerProps<ValueType = Dayjs, IsMultiple extends boolean = false> =
  AntDatePickerProps<ValueType, IsMultiple>;

type DatePickerRef = GetRef<typeof AntDatePicker>;

function DatePickerRoot<ValueType = Dayjs, IsMultiple extends boolean = false>({
  onKeyDown,
  ref,
  styles,
  popupAlign,
  open,
  defaultOpen,
  onOpenChange,
  ...props
}: DatePickerProps<ValueType, IsMultiple> & RefAttributes<DatePickerRef>) {
  const [uncontrolledOpen, setUncontrolledOpen] = useState(defaultOpen ?? false);
  const visible = open ?? uncontrolledOpen;
  const changeOpen = useCallback((next: boolean) => {
    setUncontrolledOpen(next);
    onOpenChange?.(next);
  }, [onOpenChange]);
  const dismissForResize = useCallback(() => changeOpen(false), [changeOpen]);
  useCalendarResize(visible, dismissForResize);
  const popupStyles: NonNullable<DatePickerProps<ValueType, IsMultiple>['styles']> = (info) => {
    const callerStyles = typeof styles === 'function' ? styles(info) : styles;
    return {
      ...callerStyles,
      popup: {
        ...callerStyles?.popup,
        root: {
          ...callerStyles?.popup?.root,
          maxWidth: 'calc(100vw - var(--cb-space-4) - var(--cb-space-4))',
        },
        container: {
          ...callerStyles?.popup?.container,
          maxWidth: '100%',
          maxHeight: 'calc(100dvh - var(--cb-space-4) - var(--cb-space-4))',
          overflowY: 'auto',
        },
      },
    };
  };

  const handleKeyDown: NonNullable<DatePickerProps<ValueType, IsMultiple>['onKeyDown']> = (
    event,
    preventDefault,
  ) => {
    if (event.key === 'Enter') event.preventDefault();
    // The open calendar owns Escape before an enclosing dialog handles the next one.
    if (event.key === 'Escape' && visible) event.stopPropagation();
    onKeyDown?.(event, preventDefault);
  };

  return (
    <AntDatePicker<ValueType, IsMultiple>
      {...props}
      open={visible}
      onOpenChange={changeOpen}
      styles={popupStyles}
      popupAlign={{
        offset: [0, 0],
        ...popupAlign,
        overflow: { adjustX: 1, adjustY: 1, shiftX: true, shiftY: true, ...popupAlign?.overflow },
      }}
      onKeyDown={handleKeyDown}
      ref={ref}
    />
  );
}

/** Ant calendar with shared form and responsive dismissal safeguards. */
export const DatePicker: typeof AntDatePicker = /* @__PURE__ */ Object.assign(DatePickerRoot, AntDatePicker);
