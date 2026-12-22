import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, within } from 'storybook/test';
import { Breadcrumbs, type Breadcrumb } from './Breadcrumbs';

const meta: Meta<typeof Breadcrumbs> = {
  argTypes: {
    items: {
      control: 'object',
      description: 'Array of breadcrumb items { label, href?, linkComponent? }',
    },
    isMobile: {
      control: 'boolean',
      description: 'Render mobile condensed view',
    },
    ariaLabel: {
      control: 'text',
      description: 'Accessible label for the breadcrumb nav',
    },
  },
  args: {
    items: [],
  },
  component: Breadcrumbs,
};

export default meta;

type Story = StoryObj<typeof Breadcrumbs>;

function Link({ className, children }: { className?: string; children: React.ReactNode }) {
  return (
    <a className={className} href="/">
      {children}
    </a>
  );
}

const items: Breadcrumb[] = [
  { label: 'Home', linkComponent: (props) => <Link {...props} /> },
  { label: 'Library (default)', href: '/' },
  {
    label: 'Data (default)',
    href: '/',
    linkComponent: (props) => <Link {...props} />,
  },
  {
    label: 'Previous',
    href: '/',
    linkComponent: (props) => <Link {...props} />,
  },
  { label: 'current', href: '/' },
];

export const Default: Story = {
  args: {
    items,
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const nav = canvas.getByRole('navigation', { name: 'Murupolku' });

    // 1. Navigation has a default accessible name.
    await expect(nav).toHaveAttribute('aria-label', 'Murupolku');

    // 2. Current page is marked and isn't a link or a tab stop.
    const currentPage = within(nav).getByText('current');
    await expect(currentPage).toHaveAttribute('aria-current', 'page');
    await expect(currentPage).not.toHaveAttribute('href');
    await expect(currentPage).not.toHaveAttribute('tabindex');
    await expect(currentPage.tagName).not.toBe('A');

    // 3. Separators are hidden from assistive technology.
    const separators = Array.from(nav.querySelectorAll('span')).filter(
      (element) => element.textContent?.trim() === '›'
    );

    await expect(separators.length).toBeGreaterThan(0);

    for (const separator of separators) {
      await expect(separator).toHaveAttribute('aria-hidden', 'true');
    }
  },
};

export const Mobile: Story = {
  args: {
    items,
    isMobile: true,
    ariaLabel: 'Breadcrumb',
  },
};

const sevenItems: Breadcrumb[] = [
  'Etusivu',
  'Asuminen',
  'Rakentaminen',
  'Luvat',
  'Rakennuslupa',
  'Hakemus',
  'Liitteet',
].map((label) => ({ label, href: `/${label.toLowerCase()}` }));

export const MobileMoreThanFiveItems: Story = {
  tags: ['!dev', '!autodocs'],
  args: {
    items: sevenItems,
    isMobile: true,
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const links = canvas.getAllByRole('link');

    await expect(links).toHaveLength(1);
    await expect(links[0]).toHaveTextContent('Hakemus');
    await expect(links[0]).toHaveAttribute('href', '/hakemus');
  },
};

export const MobileSingleItem: Story = {
  tags: ['!dev', '!autodocs'],
  args: {
    items: [{ label: 'Etusivu', href: '/' }],
    isMobile: true,
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    await expect(canvas.queryByRole('navigation')).not.toBeInTheDocument();
    await expect(canvas.queryByRole('link')).not.toBeInTheDocument();
  },
};

// #208: a trail wider than its container used to squash its items instead of wrapping.
export const LongTrailWrapsBetweenItems: Story = {
  tags: ['!dev', '!autodocs'],
  args: {
    items: sevenItems,
  },
  render: (args) => (
    <div style={{ width: 288 }} data-testid="container">
      <Breadcrumbs {...args} />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const container = canvas.getByTestId('container');
    const items = canvas.getAllByRole('listitem');

    await expect(container.scrollWidth).toBeLessThanOrEqual(container.clientWidth);

    const rows = new Set(items.map((item) => Math.round(item.getBoundingClientRect().top)));
    await expect(rows.size).toBeGreaterThan(1);

    for (const item of items.slice(0, -1)) {
      const link = within(item).getByRole('link').getBoundingClientRect();
      const separator = within(item).getByText('›').getBoundingClientRect();
      await expect(separator.left).toBeGreaterThanOrEqual(link.right);
      await expect(separator.top).toBeLessThan(link.bottom);
    }
  },
};

export const LongLabelBreaksInsideTheWord: Story = {
  tags: ['!dev', '!autodocs'],
  args: {
    items: [
      { label: 'Varhaiskasvatushakemuksen liitteet', href: '/liitteet' },
      { label: 'Asukaspysäköintitunnushakemus' },
    ],
  },
  render: (args) => (
    <div style={{ width: 160 }} data-testid="container">
      <Breadcrumbs {...args} />
      <Breadcrumbs {...args} items={[...args.items].reverse()} ariaLabel="Mobiili" isMobile />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const container = within(canvasElement).getByTestId('container');
    await expect(container.scrollWidth).toBeLessThanOrEqual(container.clientWidth);

    const [link] = within(container).getAllByRole('link');
    const label = link.getBoundingClientRect();
    const separator = within(container).getByText('›').getBoundingClientRect();
    await expect(separator.left).toBeGreaterThanOrEqual(label.right);
    await expect(Math.round(separator.bottom)).toBe(Math.round(label.bottom));
  },
};

// The trail must not give up its words' width to the content beside it.
export const WordsStayWholeBesideOtherContent: Story = {
  tags: ['!dev', '!autodocs'],
  args: {
    items: [
      { label: 'Etusivu', href: '/' },
      { label: 'Kaupunkisuunnittelu', href: '/kaupunkisuunnittelu' },
      { label: 'Asemakaavat' },
    ],
  },
  render: (args) => (
    <div style={{ display: 'flex', width: 600 }}>
      <Breadcrumbs {...args} />
      <p>{'Asemakaavassa määrätään alueen käytöstä ja rakentamisesta. '.repeat(10)}</p>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const lineHeight = canvas.getAllByText('›')[0].getBoundingClientRect().height;

    for (const item of canvas.getAllByRole('listitem')) {
      await expect(item.getBoundingClientRect().height).toBeLessThan(lineHeight * 1.5);
    }
  },
};
