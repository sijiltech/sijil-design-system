import type { Meta, StoryObj } from "@storybook/react";
import * as React from "react";
import { Button } from "@sijil/ui";

const meta: Meta<typeof Button> = {
  title: "Components/Button",
  component: Button,
  args: {
    variant: "default",
    size: "default",
    disabled: false,
    noShimmer: true,
  },
  argTypes: {
    variant: {
      control: "select",
      options: ["default", "toolbar", "destructive", "outline", "tint", "inverse", "bordered", "attendance-action", "secondary", "ghost", "link"],
    },
    size: {
      control: "select",
      options: ["default", "xs", "sm", "lg", "xl", "icon", "icon-sm", "icon-lg"],
    },
    type: {
      control: "select",
      options: ["", "success", "warning", "destructive", "submit"],
    },
    disabled: { control: "boolean" },
    fullWidth: { control: "boolean" },
    noShimmer: { control: "boolean" },
  },
};

export default meta;
type Story = StoryObj<typeof Button>;

export const Default: Story = {
  args: {
    children: "Button",
  },
};

export const Variants: Story = {
  render: (args) => (
    <div className="flex flex-wrap items-center gap-4">
      <Button {...args} variant="default">Default</Button>
      <Button {...args} variant="secondary">Secondary</Button>
      <Button {...args} variant="outline">Outline</Button>
      <Button {...args} variant="tint">Tint</Button>
      <Button {...args} variant="inverse">Inverse</Button>
      <Button {...args} variant="destructive">Destructive</Button>
      <Button {...args} variant="ghost">Ghost</Button>
      <Button {...args} variant="link">Link</Button>
    </div>
  ),
};

export const SemanticActions: Story = {
  render: (args) => (
    <div className="flex flex-wrap items-center gap-4">
      <Button {...args} type="success">Approve Request</Button>
      <Button {...args} type="warning">Pending Notice</Button>
      <Button {...args} type="submit">Submit Form</Button>
      <Button {...args} type="destructive">Refuse Request</Button>
    </div>
  ),
};

export const BorderedActions: Story = {
  render: (args) => (
    <div className="grid w-32 gap-2">
      <Button {...args} variant="bordered" size="xs" type="success" fullWidth>Request</Button>
      <Button {...args} variant="bordered" size="xs" type="warning" fullWidth>Edit</Button>
      <Button {...args} variant="bordered" size="xs" fullWidth disabled>Unavailable</Button>
    </div>
  ),
};

const RequestIcon = () => (
  <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 3v10M3 8h10" /></svg>
);
const EditIcon = () => (
  <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 13l.6-2.8L10.8 3a1.5 1.5 0 0 1 2.2 2.2L5.8 12.4z" /></svg>
);

const leaveCellStyle: React.CSSProperties = { width: "1%", padding: "0 10px", textAlign: "center", whiteSpace: "nowrap" };
const rows = [
  { date: "16/11/2026", action: "Request", disabled: false },
  { date: "17/11/2026", action: "Edit", disabled: false },
  { date: "18/11/2026", action: "Request", disabled: true },
  { date: "19/11/2026", action: "Edit", disabled: true },
  { date: "20/11/2026", action: null, disabled: false },
] as const;

export const AttendanceActions: Story = {
  render: (args) => (
    <table style={{ borderCollapse: "collapse", color: "var(--att-text)", background: "var(--att-panel)" }}>
      <tbody>
        {rows.map((row) => (
          <tr key={row.date} style={{ height: 50 }}>
            <td style={{ padding: "0 16px" }}>{row.date}</td>
            {row.action ? (
              <td className="leave-cell" style={leaveCellStyle}>
                <Button
                  {...args}
                  variant="attendance-action"
                  type={row.action === "Request" ? "success" : "warning"}
                  disabled={row.disabled}
                  aria-label={`${row.action} ${row.date}`}
                  onClick={() => console.log(row.action, row.date)}
                >
                  {row.action === "Request" ? <RequestIcon /> : <EditIcon />}
                  <span className="leave-btn-label">{row.action}</span>
                </Button>
              </td>
            ) : (
              <td className="leave-cell leave-cell-empty" style={{ ...leaveCellStyle, color: "var(--att-faint)" }}>–</td>
            )}
          </tr>
        ))}
      </tbody>
    </table>
  ),
};
export const Sizes: Story = {
  render: (args) => (
    <div className="flex flex-wrap items-center gap-4">
      <Button {...args} size="xs">Extra Small</Button>
      <Button {...args} size="sm">Small</Button>
      <Button {...args} size="default">Default</Button>
      <Button {...args} size="lg">Large</Button>
      <Button {...args} size="xl">Extra Large</Button>
    </div>
  ),
};
