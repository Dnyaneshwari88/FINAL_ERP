import {
  ColumnDef,
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
} from "@tanstack/react-table";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { CirclePlus } from "lucide-react";
import { DataTablePagination } from "../ui/table-pagination";
import { useNavigate } from "react-router-dom";

interface RoleTableProps<TData, TValue> {
  columns: ColumnDef<TData, TValue>[];
  data: TData[];
  isLoading?: boolean;
  onAddItem?: () => void;
  addText?: string;
}

interface Role {
  id: string;
  [key: string]: any;
}

export function RoleTable<TData extends Role, TValue>({
  columns,
  data,
  isLoading = false,
  onAddItem,
  addText,
}: RoleTableProps<TData, TValue>) {
  const table = useReactTable({
    columns,
    data,
    enableSorting: true,
    enableMultiRowSelection: false,
    enableRowSelection: true,
    enableFilters: true,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
  });

  const navigate = useNavigate();

  return (
    <div className="pt-6">
      <div className="flex items-center">
        <Input
          placeholder="Search items"
          containerClassName="w-full"
          onChange={(e) => table.setGlobalFilter(e.target.value)}
        />

        {onAddItem && (
          <Button variant={"outline"} className="ml-4 gap-2" onClick={onAddItem}>
            <CirclePlus size={16} />
            {addText || "Add"}
          </Button>
        )}
      </div>

      <div className="mt-8 flex items-start">
        <div className="rounded-md border flex-1">
          <Table>
            <TableHeader>
              {table.getHeaderGroups().map((headerGroup) => (
                <TableRow key={headerGroup.id}>
                  {headerGroup.headers.map((header) => {
                    return (
                      <TableHead key={header.id} style={{ width: header.column.getSize() }}>
                        {header.isPlaceholder
                          ? null
                          : flexRender(header.column.columnDef.header, header.getContext())}
                      </TableHead>
                    );
                  })}
                </TableRow>
              ))}
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableRow>
                  <TableCell colSpan={columns.length} className="h-24 text-center">
                    Loading...
                  </TableCell>
                </TableRow>
              ) : table.getRowModel().rows?.length ? (
                table.getRowModel().rows.map((row) => (
                  <TableRow key={row.id} data-state={row.getIsSelected() && "selected"}>
                    {row.getVisibleCells().map((cell, index) => {
                      const isLastCell = index === row.getVisibleCells().length - 1;
                      return (
                        <TableCell
                          key={cell.id}
                          className={isLastCell ? "cursor-default" : "cursor-pointer"}
                          onClick={() => {
                            if (!isLastCell) {
                              const roleId = row.original.id;
                              navigate(`/users/roles/information/${roleId}`);
                            }
                          }}
                        >
                          {flexRender(cell.column.columnDef.cell, cell.getContext())}
                        </TableCell>
                      );
                    })}
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={columns.length} className="h-24 text-center">
                    No results.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </div>
      <DataTablePagination table={table} />
    </div>
  );
}