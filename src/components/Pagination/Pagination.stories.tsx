import type { Meta, StoryObj } from '@storybook/react-vite';
// react hooks not required here; story state is managed via Storybook args
import { useArgs } from '@storybook/client-api';
import { within } from '@storybook/testing-library';
import { expect } from 'storybook/test';

import { Pagination } from './Pagination';

const meta = {
  argTypes: {
    pageCount: { control: 'number' },
    activePageIndex: { control: 'number' },
    maxVisiblePages: { control: 'number' },
    onPageChange: { action: 'changed' },
  },
  args: {
    pageCount: 5,
    activePageIndex: 0,
    maxVisiblePages: 5,
    leftButtonLabel: 'Edellinen sivu',
    rightButtonLabel: 'Seuraava sivu',
  },
  component: Pagination,
} satisfies Meta<typeof Pagination>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Primary: Story = {
  args: {
    pageCount: 5,
    activePageIndex: 0,
    onPageChange: () => {},
    maxVisiblePages: 5,
    leftButtonLabel: 'Edellinen sivu',
    rightButtonLabel: 'Seuraava sivu',
  },

  render: (args) => {
    const [storyArgs, updateArgs] = useArgs();
    const activePageIndex = storyArgs.activePageIndex ?? 0;

    return (
      <Pagination
        activePageIndex={activePageIndex}
        onPageChange={(idx) => {
          updateArgs({ activePageIndex: idx });
        }}
        getAriaLabelForButton={(pageIndex) =>
          `Sivu ${String(pageIndex + 1)}/${String(args.pageCount)}`
        }
        pageCount={args.pageCount}
        maxVisiblePages={args.maxVisiblePages}
        leftButtonLabel={args.leftButtonLabel}
        rightButtonLabel={args.rightButtonLabel}
      />
    );
  },
};

export const ChevronsPointCorrectDirections: Story = {
  // Test-only: carries a `play` assertion, not documentation, so it's hidden
  // from the sidebar (`!dev`) and autodocs page (`!autodocs`).
  tags: ['!dev', '!autodocs'],
  args: {
    pageCount: 5,
    activePageIndex: 2,
    onPageChange: () => {},
    leftButtonLabel: 'Edellinen',
    rightButtonLabel: 'Seuraava',
  },
  render: (args) => <Pagination {...args} />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const leftPath = canvas.getByLabelText('Edellinen').querySelector('path') as SVGPathElement;
    const rightPath = canvas.getByLabelText('Seuraava').querySelector('path') as SVGPathElement;

    // ChevronLeftIcon's path starts near the SVG's right edge (x≈15) curving
    // to a point at the left (x≈7); ChevronRightIcon is the mirror image.
    // Asserting on the raw path data pins the actual rendered glyph, not an
    // incidental CSS transform that happens to produce the same pixels.
    await expect(leftPath.getAttribute('d')).toContain('M15.207 20.207');
    await expect(rightPath.getAttribute('d')).toContain('M8.79297 3.79297');
  },
};

export const ChevronsHaveAccessibleNames: Story = {
  // Test-only: carries a `play` assertion, not documentation, so it's hidden
  // from the sidebar (`!dev`) and autodocs page (`!autodocs`).
  tags: ['!dev', '!autodocs'],
  // Regression test for #95: leftButtonLabel/rightButtonLabel were optional
  // with no fallback, so a consumer that omitted them (like this story's own
  // Primary previously did) shipped chevrons with no accessible name — an
  // axe-critical button-name violation. Now required at the type level; this
  // asserts the runtime behavior actually holds.
  args: {
    pageCount: 5,
    activePageIndex: 2,
    onPageChange: () => {},
    leftButtonLabel: 'Edellinen sivu',
    rightButtonLabel: 'Seuraava sivu',
  },
  render: (args) => <Pagination {...args} />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const left = canvas.getByLabelText('Edellinen sivu');
    const right = canvas.getByLabelText('Seuraava sivu');
    await expect(left).toBeInTheDocument();
    await expect(right).toBeInTheDocument();
  },
};
