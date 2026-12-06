import * as React from 'react';
import { AlertCircle, CheckCircle2, Inbox, Loader2, RefreshCw } from 'lucide-react';
import { cn } from '@/lib/utils';

export type StatusCardState = 'normal' | 'loading' | 'empty' | 'error';

export interface StatusCardProps {
  state: StatusCardState;
  title?: string;
  description?: string;
  badgeText?: string;
  progressPercent?: number;
  actionLabel?: string;
  onAction?: () => void;
  className?: string;
}

export function StatusCard({
  state,
  title,
  description,
  badgeText,
  progressPercent,
  actionLabel,
  onAction,
  className,
}: StatusCardProps) {
  if (state === 'loading') {
    return (
      <section
        aria-busy="true"
        aria-live="polite"
        className={cn(
          'w-full max-w-md rounded-lg border border-border bg-surface-elevated p-lg shadow-sm',
          className,
        )}
      >
        <div className="flex items-center gap-sm text-primary">
          <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
          <span className="text-sm font-medium">{title ?? 'Đang tải dữ liệu khóa học...'}</span>
        </div>
        <div className="mt-md space-y-sm">
          <div className="h-4 w-3/4 animate-pulse rounded-sm bg-surface-muted" />
          <div className="h-3 w-full animate-pulse rounded-sm bg-surface-muted" />
          <div className="h-3 w-2/3 animate-pulse rounded-sm bg-surface-muted" />
        </div>
        <div className="mt-lg h-9 w-32 animate-pulse rounded-md bg-surface-muted" />
      </section>
    );
  }

  if (state === 'empty') {
    return (
      <section
        className={cn(
          'w-full max-w-md rounded-lg border border-dashed border-border-strong bg-surface p-lg text-center',
          className,
        )}
      >
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-surface-muted text-surface-mutedForeground">
          <Inbox className="h-6 w-6" aria-hidden="true" />
        </div>
        <h3 className="mt-md text-lg font-semibold text-surface-foreground">
          {title ?? 'Chưa có khóa học nào'}
        </h3>
        <p className="mt-xs text-sm text-surface-mutedForeground">
          {description ??
            'Danh sách hiện đang trống. Nội dung học tập của bạn sẽ xuất hiện tại đây.'}
        </p>
        {actionLabel ? (
          <button
            type="button"
            onClick={onAction}
            className="mt-md inline-flex items-center justify-center rounded-md bg-secondary px-md py-sm text-sm font-medium text-secondary-foreground transition-colors hover:bg-secondary-hover focus:outline-none focus:ring-2 focus:ring-border-focus focus:ring-offset-2"
          >
            {actionLabel}
          </button>
        ) : null}
      </section>
    );
  }

  if (state === 'error') {
    return (
      <section
        role="alert"
        className={cn(
          'w-full max-w-md rounded-lg border border-danger-border bg-danger-soft p-lg',
          className,
        )}
      >
        <div className="flex items-start gap-sm">
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-danger" aria-hidden="true" />
          <div className="flex-1">
            <h3 className="text-base font-semibold text-danger">
              {title ?? 'Không thể tải trạng thái học tập'}
            </h3>
            <p className="mt-xs text-sm text-surface-foreground">
              {description ?? 'Đã xảy ra lỗi kết nối tới máy chủ. Vui lòng thử lại sau giây lát.'}
            </p>
            <button
              type="button"
              onClick={onAction}
              className="mt-md inline-flex items-center gap-xs rounded-md bg-danger px-md py-sm text-sm font-medium text-danger-foreground transition-opacity hover:opacity-90 focus:outline-none focus:ring-2 focus:ring-danger focus:ring-offset-2"
            >
              <RefreshCw className="h-4 w-4" aria-hidden="true" />
              <span>{actionLabel ?? 'Thử lại'}</span>
            </button>
          </div>
        </div>
      </section>
    );
  }

  const clampedProgress =
    typeof progressPercent === 'number' ? Math.max(0, Math.min(100, progressPercent)) : undefined;

  return (
    <section
      className={cn(
        'w-full max-w-md rounded-lg border border-border bg-surface-elevated p-lg shadow-sm',
        className,
      )}
    >
      <div className="flex items-start justify-between gap-sm">
        <div className="flex items-center gap-sm">
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-success-soft text-success">
            <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <h3 className="text-base font-semibold text-surface-foreground">
              {title ?? 'Kiến trúc Hệ thống Phân tán'}
            </h3>
            {badgeText ? (
              <span className="mt-xs inline-block rounded-full bg-primary-soft px-sm py-0.5 text-xs font-medium text-primary">
                {badgeText}
              </span>
            ) : null}
          </div>
        </div>
      </div>

      <p className="mt-md text-sm text-surface-mutedForeground">
        {description ??
          'Bạn đang học đúng tiến độ. Hoàn thành bài kiểm tra cuối chương để mở khóa chứng chỉ.'}
      </p>

      {clampedProgress !== undefined ? (
        <div className="mt-md">
          <div className="flex items-center justify-between text-xs font-medium text-surface-mutedForeground">
            <span>Tiến độ hoàn thành</span>
            <span className="text-primary">{clampedProgress}%</span>
          </div>
          <div className="mt-xs h-2 w-full overflow-hidden rounded-full bg-surface-muted">
            <div
              className="h-full rounded-full bg-primary transition-all"
              style={{ width: `${clampedProgress}%` }}
            />
          </div>
        </div>
      ) : null}

      {actionLabel ? (
        <div className="mt-lg flex items-center justify-end">
          <button
            type="button"
            onClick={onAction}
            className="inline-flex items-center justify-center rounded-md bg-primary px-md py-sm text-sm font-medium text-primary-foreground transition-colors hover:bg-primary-hover focus:outline-none focus:ring-2 focus:ring-border-focus focus:ring-offset-2"
          >
            {actionLabel}
          </button>
        </div>
      ) : null}
    </section>
  );
}
