import React, { memo, useMemo, useCallback } from 'react';
import { FaSort, FaSortUp, FaSortDown } from 'react-icons/fa';

interface Column<T> {
  key: keyof T;
  label: string;
  sortable?: boolean;
  render?: (value: any, row: T) => React.ReactNode;
  className?: string;
}

interface OptimizedTableProps<T> {
  data: T[];
  columns: Column<T>[];
  sortField?: keyof T;
  sortDirection?: 'asc' | 'desc';
  onSort?: (field: keyof T) => void;
  onRowClick?: (row: T) => void;
  loading?: boolean;
  emptyMessage?: string;
  className?: string;
  rowClassName?: string | ((row: T, index: number) => string);
  selectedRows?: Set<any>;
  onRowSelect?: (row: T, selected: boolean) => void;
  selectAll?: boolean;
  onSelectAll?: (selected: boolean) => void;
}

// Memoized table row component to prevent unnecessary re-renders
const TableRow = memo(<T,>({
  row,
  columns,
  index,
  onRowClick,
  rowClassName,
  selectedRows,
  onRowSelect,
}: {
  row: T;
  columns: Column<T>[];
  index: number;
  onRowClick?: (row: T) => void;
  rowClassName?: string | ((row: T, index: number) => string);
  selectedRows?: Set<any>;
  onRowSelect?: (row: T, selected: boolean) => void;
}) => {
  const handleRowClick = useCallback(() => {
    onRowClick?.(row);
  }, [onRowClick, row]);

  const handleSelectChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    onRowSelect?.(row, e.target.checked);
  }, [onRowSelect, row]);

  const className = useMemo(() => {
    const baseClass = 'hover:bg-gray-50';
    if (typeof rowClassName === 'function') {
      return `${baseClass} ${rowClassName(row, index)}`;
    }
    return `${baseClass} ${rowClassName || ''}`;
  }, [rowClassName, row, index]);

  const rowId = useMemo(() => {
    return (row as any).id || index;
  }, [row, index]);

  const isSelected = useMemo(() => {
    return selectedRows?.has(rowId) || false;
  }, [selectedRows, rowId]);

  return (
    <tr 
      className={className}
      onClick={onRowClick ? handleRowClick : undefined}
      style={{ cursor: onRowClick ? 'pointer' : 'default' }}
    >
      {onRowSelect && (
        <td className="px-6 py-4 whitespace-nowrap">
          <input
            type="checkbox"
            checked={isSelected}
            onChange={handleSelectChange}
            onClick={(e) => e.stopPropagation()}
            className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
          />
        </td>
      )}
      {columns.map((column) => {
        const value = (row as any)[column.key];
        const content = column.render ? column.render(value, row) : value;
        
        return (
          <td 
            key={String(column.key)} 
            className={`px-6 py-4 whitespace-nowrap ${column.className || ''}`}
          >
            {content}
          </td>
        );
      })}
    </tr>
  );
});

TableRow.displayName = 'TableRow';

// Memoized table header component
const TableHeader = memo(<T,>({
  columns,
  sortField,
  sortDirection,
  onSort,
  selectAll,
  onSelectAll,
}: {
  columns: Column<T>[];
  sortField?: keyof T;
  sortDirection?: 'asc' | 'desc';
  onSort?: (field: keyof T) => void;
  selectAll?: boolean;
  onSelectAll?: (selected: boolean) => void;
}) => {
  const handleSelectAllChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    onSelectAll?.(e.target.checked);
  }, [onSelectAll]);

  const getSortIcon = useCallback((field: keyof T) => {
    if (sortField !== field) {
      return <FaSort className="ml-1 h-3 w-3 text-gray-400" />;
    }
    return sortDirection === 'asc'
      ? <FaSortUp className="ml-1 h-3 w-3 text-primary-500" />
      : <FaSortDown className="ml-1 h-3 w-3 text-primary-500" />;
  }, [sortField, sortDirection]);

  const handleSort = useCallback((field: keyof T) => {
    onSort?.(field);
  }, [onSort]);

  return (
    <thead className="bg-gray-50/20">
      <tr>
        {onSelectAll && (
          <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
            <input
              type="checkbox"
              checked={selectAll}
              onChange={handleSelectAllChange}
              className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
            />
          </th>
        )}
        {columns.map((column) => (
          <th
            key={String(column.key)}
            scope="col"
            className={`px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider ${
              column.sortable && onSort ? 'cursor-pointer hover:bg-gray-100' : ''
            }`}
            onClick={column.sortable && onSort ? () => handleSort(column.key) : undefined}
          >
            <div className="flex items-center">
              {column.label}
              {column.sortable && onSort && getSortIcon(column.key)}
            </div>
          </th>
        ))}
      </tr>
    </thead>
  );
});

TableHeader.displayName = 'TableHeader';

// Main optimized table component
export function OptimizedTable<T>({
  data,
  columns,
  sortField,
  sortDirection,
  onSort,
  onRowClick,
  loading = false,
  emptyMessage = 'No data available',
  className = '',
  rowClassName,
  selectedRows,
  onRowSelect,
  selectAll,
  onSelectAll,
}: OptimizedTableProps<T>) {
  // Memoize the table rows to prevent unnecessary re-renders
  const tableRows = useMemo(() => {
    return data.map((row, index) => (
      <TableRow
        key={(row as any).id || index}
        row={row}
        columns={columns}
        index={index}
        onRowClick={onRowClick}
        rowClassName={rowClassName}
        selectedRows={selectedRows}
        onRowSelect={onRowSelect}
      />
    ));
  }, [data, columns, onRowClick, rowClassName, selectedRows, onRowSelect]);

  if (loading) {
    return (
      <div className="flex justify-center items-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-500"></div>
        <span className="ml-3 text-gray-600">Loading...</span>
      </div>
    );
  }

  if (data.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500">{emptyMessage}</p>
      </div>
    );
  }

  return (
    <div className={`overflow-x-auto ${className}`}>
      <table className="min-w-full divide-y divide-gray-200">
        <TableHeader
          columns={columns}
          sortField={sortField}
          sortDirection={sortDirection}
          onSort={onSort}
          selectAll={selectAll}
          onSelectAll={onSelectAll}
        />
        <tbody className="bg-white divide-y divide-gray-200">
          {tableRows}
        </tbody>
      </table>
    </div>
  );
}
