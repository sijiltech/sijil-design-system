import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { ColumnDef } from "@tanstack/react-table";
import { FlexTable } from "../src/components/flex-table.js";
import { SortableFlexTableHead } from "../src/components/sortable-table-head.js";

type Row = { name: string; days?: number };
const rows: Row[] = [
  { name: "B", days: 2 },
  { name: "A" },
  { name: "C", days: 1 },
];
const columns: ColumnDef<Row>[] = [
  { accessorKey: "name", header: ({ column }) => <SortableFlexTableHead column={column}>Name</SortableFlexTableHead> },
  {
    accessorKey: "days",
    meta: { numeric: true },
    header: ({ column }) => <SortableFlexTableHead column={column}>Days</SortableFlexTableHead>,
    sortUndefined: "last",
  },
  { id: "actions", header: "Actions", cell: () => "x" },
];

const names = () => [...document.querySelectorAll("tbody tr td:first-child")].map((td) => td.textContent);

describe("FlexTable", () => {
  it("cycles ascending, descending, original and keeps empty rows last", async () => {
    const user = userEvent.setup();
    render(<FlexTable columns={columns} data={rows} />);
    const th = screen.getByRole("columnheader", { name: "Days" });
    expect(th).not.toHaveAttribute("aria-sort");
    expect(th).toHaveClass("num");

    await user.click(screen.getByRole("button", { name: "Days" }));
    expect(th).toHaveAttribute("aria-sort", "ascending");
    expect(names()).toEqual(["C", "B", "A"]);

    await user.click(screen.getByRole("button", { name: "Days" }));
    expect(th).toHaveAttribute("aria-sort", "descending");
    expect(names()).toEqual(["B", "C", "A"]);

    await user.click(screen.getByRole("button", { name: "Days" }));
    expect(th).not.toHaveAttribute("aria-sort");
    expect(names()).toEqual(["B", "A", "C"]);
  });

  it("does not make the actions column sortable", () => {
    render(<FlexTable columns={columns} data={rows} />);
    expect(screen.queryByRole("button", { name: "Actions" })).toBeNull();
  });
});
