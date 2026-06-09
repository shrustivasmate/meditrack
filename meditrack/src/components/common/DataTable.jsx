/**
 * DataTable — paginated MUI Table wrapper.
 *
 * Requirements: 7.9, 10.5
 */

import { useState, useEffect } from 'react';
import {
  Table,
  TableHead,
  TableBody,
  TableRow,
  TableCell,
  TablePagination,
  Paper,
  TableContainer,
} from '@mui/material';

/**
 * @param {object} props
 * @param {Array}  props.rows         - Data rows to display
 * @param {Array}  props.columns      - Column definitions: [{ field, headerName, render? }]
 * @param {number} [props.rowsPerPage=10] - Rows per page (default 10)
 */
export default function DataTable({ rows = [], columns = [], rowsPerPage = 10 }) {
  const [page, setPage] = useState(0);

  // Reset to page 0 whenever rows change
  useEffect(() => {
    setPage(0);
  }, [rows]);

  const handleChangePage = (_event, newPage) => {
    setPage(newPage);
  };

  const paginatedRows = rows.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage);

  return (
    <Paper variant="outlined">
      <TableContainer>
        <Table size="small">
          <TableHead>
            <TableRow>
              {columns.map((col) => (
                <TableCell key={col.field} sx={{ fontWeight: 'bold' }}>
                  {col.headerName}
                </TableCell>
              ))}
            </TableRow>
          </TableHead>
          <TableBody>
            {paginatedRows.map((row, rowIndex) => (
              <TableRow key={row.id ?? rowIndex} hover>
                {columns.map((col) => (
                  <TableCell key={col.field}>
                    {col.render ? col.render(row[col.field], row) : row[col.field]}
                  </TableCell>
                ))}
              </TableRow>
            ))}
            {paginatedRows.length === 0 && (
              <TableRow>
                <TableCell colSpan={columns.length} align="center" sx={{ py: 4, color: 'text.secondary' }}>
                  No records found
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </TableContainer>
      <TablePagination
        component="div"
        count={rows.length}
        page={page}
        rowsPerPage={rowsPerPage}
        rowsPerPageOptions={[rowsPerPage]}
        onPageChange={handleChangePage}
      />
    </Paper>
  );
}
