import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect } from 'storybook/test';

// Checks .storybook/preview.tsx, which has no component of its own to test it through.
const meta = {
  title: 'Storybook preview',
  tags: ['!dev', '!autodocs'],
} satisfies Meta<{}>;

export default meta;
type Story = StoryObj<typeof meta>;

export const DocumentLanguageIsFinnish: Story = {
  render: () => <></>,
  play: async () => {
    await expect(document.documentElement).toHaveAttribute('lang', 'fi');
  },
};

export const MarginGivesWayOnNarrowScreens: Story = {
  render: () => <div data-testid="content">Sisältö</div>,
  play: async ({ canvas }) => {
    const { page } = await import('@vitest/browser/context');
    const marginLeft = () =>
      getComputedStyle(canvas.getByTestId('content').parentElement as Element).marginLeft;
    try {
      await page.viewport(320, 640);
      await expect(marginLeft()).toBe('0px');
      await page.viewport(1280, 720);
      await expect(marginLeft()).toBe('48px');
    } finally {
      await page.viewport(1280, 720);
    }
  },
};
