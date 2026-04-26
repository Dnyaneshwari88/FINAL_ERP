import {
  ColumnDef,
  Table as TableType,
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
import { CirclePlus, Download, Filter } from "lucide-react";
import { DataTablePagination } from "../ui/table-pagination";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { useState } from "react";
import { CSVLink } from "react-csv";
import { Data } from "react-csv/lib/core";
import { formatDate } from "@/lib/utils";
import { useNavigate } from "react-router-dom";

interface DataTableProps<TData, TValue> {
  columns: ColumnDef<TData, TValue>[];
  data: TData[];
  isLoading?: boolean;
  onAddItem?: () => void;
  addText?: string;
}

export function LocationTable<TData extends Location, TValue>({
  columns,
  data,
  isLoading = false,
  onAddItem,
  addText,
}: DataTableProps<TData, TValue>) {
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

  function filterCsvData(data: any[]) {
    const filteredData = data.map((row) => {
      const filtered = Object.fromEntries(
        Object.entries(row).filter(([_key, value]) => {
          if (typeof value == "string" && value?.match("^[^-]+-[^-]+-[^-]+-[^-]+-[^-]+$")) {
            return false;
          }
          return true;
        }),
      );
      return filtered;
    });

    return filteredData.map((row) => {
      const filtered = Object.fromEntries(
        Object.entries(row).map(([key, value]) => {
          if (
            typeof value == "string" &&
            value?.match(
              "^(-?(?:[1-9][0-9]*)?[0-9]{4})-(1[0-2]|0[1-9])-(3[01]|0[1-9]|[12][0-9])T(2[0-3]|[01][0-9]):([0-5][0-9]):([0-5][0-9])(.[0-9]+)?(Z)?$",
            )
          ) {
            return [key, formatDate(value as string)];
          }
          return [key, value];
        }),
      );
      return filtered;
    });
  }

  return (
    <div className="pt-6">
      <div className="flex items-center">
        <Input
          placeholder="Search items"
          containerClassName="w-full"
          onChange={(e) => table.setGlobalFilter(e.target.value)}
        />
        <FilterDialog columns={columns} table={table} />

        <CSVLink data={filterCsvData(data as Data)} filename="export.csv">
          <Button variant={"outline"} className="ml-4 gap-2">
            <Download size={16} />
            Download
          </Button>
        </CSVLink>

        {onAddItem && (
          <Button variant={"outline"} className="ml-4 gap-2" onClick={onAddItem}>
            <CirclePlus size={16} />
            {addText || "Add"}
          </Button>
        )}      </div>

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
                              const locationId = row.original.id;
                              navigate(`/my-organization/locations/information/${locationId}`);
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


interface FilterDialogProps<TData, TValue> {
  columns: ColumnDef<TData, TValue>[];
  table: TableType<TData>;
}

function FilterDialog<TData, TValue>({ columns, table }: FilterDialogProps<TData, TValue>) {
  const [open, setOpen] = useState(false);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger>
        <Button variant={"outline"} className="ml-4 gap-2">
          <Filter size={16} />
          Filters
        </Button>
      </DialogTrigger>
      <DialogContent className="bg-white">
        <DialogHeader>
          <DialogTitle>Filters</DialogTitle>
        </DialogHeader>
        <DialogDescription>
          <div className="flex flex-col gap-4">
            {columns.map((column) => {
              if (!column.id) return null;
              if (!column.header) return null;
              if (column.id == "Actions" || column.id == "actions") return null;

              return (
                <div key={column.id} className="flex flex-col gap-2">
                  <Label>{String(column.header)}</Label>
                  <Input
                    placeholder={`Filter ${column.header}`}
                    value={table.getColumn(column.id ?? "")?.getFilterValue() as string}
                    onChange={(e) =>
                      table.getColumn(column.id ?? "")?.setFilterValue(e.target.value)
                    }
                  />
                </div>
              );
            })}
          </div>
        </DialogDescription>
        <DialogFooter>
          <Button
            variant="outline"
            onClick={() => {
              setOpen(false);
              table.resetColumnFilters();
            }}
          >
            Clear
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
