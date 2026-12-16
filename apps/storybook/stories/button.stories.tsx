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

const PlusIcon = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14" /></svg>
);
const PencilIcon = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20h9" /><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z" /></svg>
);

function AttendanceTable({ width, compact, args }: { width: number; compact?: boolean; args: React.ComponentProps<typeof Button> }) {
  const date = "16/11/2026";
  return (
    <div className="att" style={{ width }}>
      <div className="att-panel">
        <table>
          <tbody>
            {["Request", "Edit"].map((action) => (
              <tr key={action}>
                <td>{date}</td>
                <td>
                  <Button
                    {...args}
                    variant="attendance-action"
                    type={action === "Request" ? "success" : "warning"}
                    aria-label={compact ? `${action} ${date}` : undefined}
                  >
                    {action === "Request" ? <PlusIcon /> : <PencilIcon />}
                    <span>{action}</span>
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export const AttendanceActions: Story = {
  render: (args) => (
    <div className="grid gap-6">
      <AttendanceTable width={700} args={args} />
      <AttendanceTable width={520} compact args={args} />
    </div>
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
