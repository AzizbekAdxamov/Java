'use client';

import React from 'react';

interface DataTableProps {
  data: any[];
  title?: string;
}

export function DataTable({ data, title }: DataTableProps) {
  if (!data || data.length === 0) return null;
  const columns = Object.keys(data[0]);

  return (
    <div>
      {title && <h3>{title}</h3>}
      <div className="table-wrapper">
        <table className="table">
          <thead>
            <tr>
              {columns.map((col) => (
                <th key={col}>{col}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {data.map((row, idx) => (
              <tr key={idx}>
                {columns.map((col) => (
                  <td key={col}>{renderCell(row[col])}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function renderCell(value: any) {
  if (typeof value === 'object' && value !== null) {
    if ('status' in value && typeof value.status === 'string') {
      const status = value.status.toLowerCase();
      return <span className={`status-pill ${status}`}>{value.status}</span>;
    }
    return JSON.stringify(value);
  }
  if (typeof value === 'string' && value.includes('T') && value.includes('-')) {
    return new Date(value).toLocaleString();
  }
  if (typeof value === 'number') {
    return value.toLocaleString();
  }
  return value?.toString?.() ?? '';
}
