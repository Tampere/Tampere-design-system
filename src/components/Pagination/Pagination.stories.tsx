import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { useArgs } from '@storybook/client-api';
import { within } from '@storybook/testing-library';
import { expect, fn, waitFor } from 'storybook/test';

import { Pagination } from './Pagination';

const meta = {
  argTypes: {
    'aria-label': { control: 'text' },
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
    onPageChange: fn(),
  },
  component: Pagination,
} satisfies Meta<typeof Pagination>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Primary: Story = {
  args: {
    pageCount: 5,
    activePageIndex: 0,
    maxVisiblePages: 5,
    leftButtonLabel: 'Edellinen sivu',
    rightButtonLabel: 'Seuraava sivu',
  },

  render: (args) => {
    const [storyArgs, updateArgs] = useArgs();
    const activePageIndex = storyArgs.activePageIndex ?? 0;

    return (
      <Pagination
        aria-label={args['aria-label']}
        activePageIndex={activePageIndex}
        onPageChange={(idx) => {
          updateArgs({ activePageIndex: idx });
        }}
        getAriaLabelForButton={(pageIndex) =>
          `Page ${String(pageIndex + 1)} of ${String(args.pageCount)}`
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
    leftButtonLabel: 'Previous',
    rightButtonLabel: 'Next',
  },
  render: (args) => <Pagination {...args} />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const leftPath = canvas.getByLabelText('Previous').querySelector('path') as SVGPathElement;
    const rightPath = canvas.getByLabelText('Next').querySelector('path') as SVGPathElement;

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

export const NavigationHasDefaultName: Story = {
  tags: ['!dev', '!autodocs'],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole('navigation')).toHaveAccessibleName('Sivutus');
  },
};

export const NavigationHasCustomName: Story = {
  tags: ['!dev', '!autodocs'],
  args: { 'aria-label': 'Hakutulosten sivutus' },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole('navigation')).toHaveAccessibleName('Hakutulosten sivutus');
  },
};

export const EllipsesAreDecorative: Story = {
  tags: ['!dev', '!autodocs'],
  args: { activePageIndex: 5, pageCount: 12 },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const list = within(canvas.getByRole('list'));
    const ellipses = list.getAllByText('...');
    await expect(ellipses).toHaveLength(2);
    const items = list.getAllByRole('listitem');
    await expect(items).toHaveLength(list.getAllByRole('button').length);
  },
};

const pageBoundaryStory = {
  tags: ['!dev', '!autodocs'],
  args: { pageCount: 3, activePageIndex: 1 },
  render: function Render(args) {
    const [activePageIndex, setActivePageIndex] = useState(args.activePageIndex);
    return (
      <Pagination
        {...args}
        activePageIndex={activePageIndex}
        onPageChange={(index) => {
          args.onPageChange(index);
          setActivePageIndex(index);
        }}
      />
    );
  },
} satisfies Story;

export const PreviousChevronRetainsFocusOnFirstPage: Story = {
  ...pageBoundaryStory,
  args: { ...pageBoundaryStory.args, onPageChange: fn() },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    const { userEvent } = await import('vitest/browser');
    const previous = canvas.getByRole('button', { name: 'Edellinen sivu' });
    previous.focus();
    await userEvent.keyboard('{Enter}');
    const firstPage = await canvas.findByRole('button', { current: 'page', name: '1' });
    await expect(previous).toHaveFocus();
    await expect(previous).toHaveAttribute('aria-disabled', 'true');
    await expect(previous).toHaveStyle({ cursor: 'default' });
    await userEvent.keyboard('{Enter}');
    previous.click();
    await expect(args.onPageChange).toHaveBeenCalledTimes(1);
    await expect(args.onPageChange).toHaveBeenCalledWith(0);
    await userEvent.tab();
    await waitFor(() => expect(firstPage).toHaveFocus());
  },
};

export const NextChevronRetainsFocusOnLastPage: Story = {
  ...pageBoundaryStory,
  args: { ...pageBoundaryStory.args, onPageChange: fn() },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    const { userEvent } = await import('vitest/browser');
    const next = canvas.getByRole('button', { name: 'Seuraava sivu' });
    next.focus();
    await userEvent.keyboard(' ');
    const lastPage = await canvas.findByRole('button', { current: 'page', name: '3' });
    await expect(next).toHaveFocus();
    await expect(next).toHaveAttribute('aria-disabled', 'true');
    await expect(next).toHaveStyle({ cursor: 'default' });
    await userEvent.keyboard(' ');
    next.click();
    await expect(args.onPageChange).toHaveBeenCalledTimes(1);
    await expect(args.onPageChange).toHaveBeenCalledWith(2);
    await userEvent.tab({ shift: true });
    await waitFor(() => expect(lastPage).toHaveFocus());
  },
};
