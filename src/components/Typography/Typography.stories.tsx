import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect } from 'storybook/test';
import { Typography } from './Typography';

const variants = ['h1', 'h2', 'h3', 'h4', 'h5', 'subheader', 'p1', 'p2', 'caption'] as const;
const components = ['span', 'p', 'h1', 'h2', 'h3', 'h4', 'h5'] as const;

const meta = {
  component: Typography,
  argTypes: {
    variant: { control: { type: 'select' }, options: variants },
    component: { control: { type: 'select' }, options: components },
    children: { control: 'text' },
  },
  args: {
    variant: 'p1',
    children: 'Esimerkkiteksti',
  },
} satisfies Meta<typeof Typography>;

export default meta;
type Story = StoryObj<typeof meta>;

export const H1: Story = {
  args: { variant: 'h1', children: 'Otsikko 1 – esimerkki' },
};

export const H2: Story = {
  args: { variant: 'h2', children: 'Otsikko 2 – esimerkki' },
};

export const H3: Story = {
  args: { variant: 'h3', children: 'Otsikko 3 – esimerkki' },
};

export const H4: Story = {
  args: { variant: 'h4', children: 'Otsikko 4 – esimerkki' },
};

export const H5: Story = {
  args: { variant: 'h5', children: 'Otsikko 5 – esimerkki' },
};

export const Subheader: Story = {
  args: { variant: 'subheader', children: 'Alaotsikon esimerkkiteksti' },
};

export const P1: Story = {
  args: { variant: 'p1', children: 'Kappale 1 – leipätekstin esimerkki' },
};

export const P2: Story = {
  args: { variant: 'p2', children: 'Kappale 2 – toissijaisen tekstin esimerkki' },
};

export const Caption: Story = {
  args: { variant: 'caption', children: 'Kuvatekstin esimerkki' },
};

// #184: long Finnish compounds are wider than a phone's content column.
export const LongWordsStayInsideTheContainer: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <div style={{ width: 160 }}>
      {variants.map((variant) => (
        <Typography key={variant} variant={variant} data-testid={variant}>
          Saavutettavuusselosteluonnos
        </Typography>
      ))}
    </div>
  ),
  play: async ({ canvas }) => {
    for (const variant of variants) {
      const text = canvas.getByTestId(variant);
      await expect(text.scrollWidth).toBeLessThanOrEqual(text.clientWidth);
    }
  },
};
