import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { useArgs } from '@storybook/client-api';
import { within } from '@storybook/testing-library';
import { expect, fn, waitFor } from 'storybook/test';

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
        aria-label={args['aria-label']}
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

/**
 * With more pages than `maxVisiblePages`, the pages left out are replaced by an ellipsis. The
 * ellipses count towards `maxVisiblePages`, and screen readers skip them.
 */
export const WithEllipses: Story = {
  args: { pageCount: 12, activePageIndex: 5, maxVisiblePages: 7, onPageChange: () => {} },
  render: Primary.render,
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

// #217
export const FitsA320pxViewport: Story = {
  tags: ['!dev', '!autodocs'],
  args: { activePageIndex: 2, onPageChange: () => {} },
  render: (args) => (
    // Cancels Storybook's own padding, leaving the 16px page margins of a narrow page.
    <div style={{ position: 'absolute', insetInline: 0, top: 0, padding: 16 }}>
      <Pagination {...args} />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const { page } = await import('@vitest/browser/context');
    const canvas = within(canvasElement);
    const nav = canvas.getByRole('navigation');

    await page.viewport(320, 640);
    await waitFor(() => expect(nav.getBoundingClientRect().width).toBe(288));

    await expect(nav.scrollWidth).toBeLessThanOrEqual(nav.clientWidth);
    await expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(320);

    const listStyle = getComputedStyle(canvas.getByRole('list'));
    await expect(listStyle.paddingInlineStart).toBe('0px');
    await expect(listStyle.marginInlineStart).toBe('0px');

    for (const button of canvas.getAllByRole('button')) {
      const { width, height } = button.getBoundingClientRect();
      await expect(width).toBeGreaterThanOrEqual(24);
      await expect(height).toBeGreaterThanOrEqual(24);
    }
  },
};

// #218
export const LandmarkHasDefaultName: Story = {
  tags: ['!dev', '!autodocs'],
  args: { onPageChange: () => {} },
  play: async ({ canvasElement }) => {
    const nav = within(canvasElement).getByRole('navigation');
    await expect(nav).toHaveAccessibleName('Sivutus');
  },
};

export const LandmarkNameCanBeOverridden: Story = {
  tags: ['!dev', '!autodocs'],
  args: { 'aria-label': 'Hakutulosten sivutus', onPageChange: () => {} },
  play: async ({ canvasElement }) => {
    const nav = within(canvasElement).getByRole('navigation');
    await expect(nav).toHaveAccessibleName('Hakutulosten sivutus');
  },
};

export const EllipsesAreHiddenFromScreenReaders: Story = {
  tags: ['!dev', '!autodocs'],
  args: { pageCount: 12, activePageIndex: 5, onPageChange: () => {} },
  play: async ({ canvasElement }) => {
    const list = within(within(canvasElement).getByRole('list'));
    await expect(list.getAllByText('...')).toHaveLength(2);
    // Only the page buttons' items count: "1", "6" and "12".
    await expect(list.getAllByRole('listitem')).toHaveLength(3);
  },
};

// `vitest/browser` only resolves inside browser-mode test runs, so it is imported dynamically.
async function trustedUserEvent() {
  return (await import('vitest/browser')).userEvent;
}

const boundaryStory = {
  args: { pageCount: 3, activePageIndex: 1, onPageChange: fn() },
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

async function expectUnavailableLook(chevron: HTMLElement) {
  const path = chevron.querySelector('path') as SVGPathElement;
  // Figma: Components/Icon-button/Disabled (#9999a0), with no background.
  await expect(getComputedStyle(path).fill).toBe('rgb(153, 153, 160)');
  await expect(getComputedStyle(chevron).backgroundColor).toBe('rgba(0, 0, 0, 0)');
  await expect(getComputedStyle(chevron).cursor).toBe('default');
}

export const PreviousChevronKeepsFocusOnFirstPage: Story = {
  ...boundaryStory,
  tags: ['!dev', '!autodocs'],
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    const user = await trustedUserEvent();
    const previous = canvas.getByRole('button', { name: 'Edellinen sivu' });

    previous.focus();
    await user.keyboard('{Enter}');
    await waitFor(() => expect(previous).toHaveAttribute('aria-disabled', 'true'));
    await expect(previous).toHaveFocus();
    await expectUnavailableLook(previous);

    await user.keyboard('{Enter}');
    await expect(args.onPageChange).toHaveBeenCalledTimes(1);
    await expect(args.onPageChange).toHaveBeenCalledWith(0);

    await user.tab();
    await expect(canvas.getByRole('button', { name: '1' })).toHaveFocus();
    // Unavailable, so it's no longer a tab stop.
    await user.tab({ shift: true });
    await expect(previous).not.toHaveFocus();
  },
};

export const NextChevronKeepsFocusOnLastPage: Story = {
  ...boundaryStory,
  tags: ['!dev', '!autodocs'],
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    const user = await trustedUserEvent();
    const next = canvas.getByRole('button', { name: 'Seuraava sivu' });

    next.focus();
    await user.keyboard('{Enter}');
    await waitFor(() => expect(next).toHaveAttribute('aria-disabled', 'true'));
    await expect(next).toHaveFocus();

    await user.hover(next);
    await expectUnavailableLook(next);

    await user.click(next, { force: true });
    await expect(args.onPageChange).toHaveBeenCalledTimes(1);
    await expect(args.onPageChange).toHaveBeenCalledWith(2);

    await user.tab({ shift: true });
    await expect(canvas.getByRole('button', { name: '3' })).toHaveFocus();
  },
};
