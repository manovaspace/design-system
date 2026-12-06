/**
 * Shared loading / error / empty state machine for Entity Browser lists.
 */
"use client";

import type { ReactNode } from "react";
import {
  EntityMobileEmptyFiltered,
  EntityMobileError,
  EntityMobileLoadingList,
  EntityMobileMessage,
} from "./entity-mobile-states.js";
import {
  EntityTableEmptyFiltered,
  EntityTableError,
  EntityTableLoadingRows,
  EntityTableMessageRow,
} from "./entity-table-states.js";

export type EntityListQueryState = {
  isLoading: boolean;
  isError: boolean;
  isEmpty: boolean;
  hasActiveFilters?: boolean;
  loadErrorMessage: string;
  retryLabel?: string;
  onRetry?: () => void;
  emptyMessage: string;
  emptyFilteredMessage?: string;
  clearFiltersLabel?: string;
  onClearFilters?: () => void;
  /** Directory empty CTA — replaces `emptyMessage` when the list has no rows. */
  emptyContent?: ReactNode;
  loadingRows?: number;
};

export function EntityListBody({
  colSpan,
  state,
  children,
}: {
  colSpan: number;
  state: EntityListQueryState;
  children: ReactNode;
}) {
  const {
    isLoading,
    isError,
    isEmpty,
    hasActiveFilters,
    loadErrorMessage,
    retryLabel,
    onRetry,
    emptyMessage,
    emptyFilteredMessage,
    clearFiltersLabel,
    onClearFilters,
    emptyContent,
    loadingRows,
  } = state;

  if (isLoading) {
    return <EntityTableLoadingRows colSpan={colSpan} rows={loadingRows} />;
  }

  if (isError) {
    return (
      <EntityTableError
        colSpan={colSpan}
        message={loadErrorMessage}
        retryLabel={retryLabel}
        onRetry={onRetry}
      />
    );
  }

  if (isEmpty) {
    if (
      hasActiveFilters &&
      emptyFilteredMessage &&
      clearFiltersLabel &&
      onClearFilters
    ) {
      return (
        <EntityTableEmptyFiltered
          colSpan={colSpan}
          message={emptyFilteredMessage}
          clearLabel={clearFiltersLabel}
          onClear={onClearFilters}
        />
      );
    }

    return (
      <EntityTableMessageRow colSpan={colSpan}>
        {emptyContent ?? emptyMessage}
      </EntityTableMessageRow>
    );
  }

  return children;
}

export function EntityMobileListBody({
  state,
  children,
}: {
  state: EntityListQueryState;
  children: ReactNode;
}) {
  const {
    isLoading,
    isError,
    isEmpty,
    hasActiveFilters,
    loadErrorMessage,
    retryLabel,
    onRetry,
    emptyMessage,
    emptyFilteredMessage,
    clearFiltersLabel,
    onClearFilters,
    emptyContent,
    loadingRows,
  } = state;

  if (isLoading) {
    return <EntityMobileLoadingList rows={loadingRows} />;
  }

  if (isError) {
    return (
      <EntityMobileError
        message={loadErrorMessage}
        retryLabel={retryLabel}
        onRetry={onRetry}
      />
    );
  }

  if (isEmpty) {
    if (
      hasActiveFilters &&
      emptyFilteredMessage &&
      clearFiltersLabel &&
      onClearFilters
    ) {
      return (
        <EntityMobileEmptyFiltered
          message={emptyFilteredMessage}
          clearLabel={clearFiltersLabel}
          onClear={onClearFilters}
        />
      );
    }

    return (
      <EntityMobileMessage>{emptyContent ?? emptyMessage}</EntityMobileMessage>
    );
  }

  return children;
}
