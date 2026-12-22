import type { Meta, StoryObj } from '@storybook/react-vite';
import { useArgs } from '@storybook/client-api';
import { within } from '@storybook/testing-library';
import { expect } from 'storybook/test';
import { Modal } from './Modal';
import { Button } from '../Button';

const meta = {
  argTypes: {
    title: { control: 'text' },
    children: { control: 'text' },
    size: { control: { type: 'select' }, options: ['xs', 'sm', 'md', 'lg', 'xl'] },
    opened: { control: 'boolean' },
    onClose: { action: 'closed' },
  },
  args: {
    title: 'Ikkunan otsikko',
    children: 'Ikkunan sisältö',
    size: 'md',
    opened: false,
    onClose: () => {},
  },
  component: Modal,
} satisfies Meta<typeof Modal>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Primary: Story = {
  args: {
    title: 'Ikkunan otsikko',
    children: <div>Ikkunan sisältö tulee tähän.</div>,
    opened: false,
    closeButtonProps: { 'aria-label': 'Sulje ikkuna' },
  },
  render: (args) => {
    const [, updateArgs] = useArgs();
    const opened = Boolean(args.opened);
    return (
      <>
        <Button onClick={() => updateArgs({ opened: true })}>Avaa ikkuna</Button>
        <Modal
          {...args}
          opened={opened}
          onClose={() => {
            updateArgs({ opened: false });
            try {
              (args as any).onClose?.();
            } catch {}
          }}
        >
          {args.children}
        </Modal>
      </>
    );
  },
};

export const CloseButtonHasAccessibleName: Story = {
  // Test-only: carries a `play` assertion, not documentation, so it's hidden
  // from the sidebar (`!dev`) and autodocs page (`!autodocs`).
  tags: ['!dev', '!autodocs'],
  // Regression test for #94: closeButtonProps had no fallback aria-label, so
  // a consumer that omitted it shipped a close button with no accessible
  // name — an axe-critical button-name violation. Rendered already-`opened`
  // (rather than toggled via a click) to avoid depending on Mantine's
  // mount/transition timing.
  args: {
    title: 'Ikkunan otsikko',
    children: 'Ikkunan sisältö',
    opened: true,
    closeButtonProps: { 'aria-label': 'Sulje ikkuna' },
    onClose: () => {},
  },
  play: async () => {
    const body = within(document.body);
    const closeButton = await body.findByRole('button', { name: 'Sulje ikkuna' });
    await expect(closeButton).toBeInTheDocument();
  },
};

export const Large: Story = {
  args: {
    title: 'Suuri ikkuna',
    size: 'lg',
    children: (
      <div>
        <p>Suuren ikkunan sisältö.</p>
        <p>Lisää sisältöä, jotta suurempi koko näkyy.</p>
      </div>
    ),
    opened: false,
    closeButtonProps: { 'aria-label': 'Sulje ikkuna' },
  },
  render: (args) => {
    const [, updateArgs] = useArgs();
    const opened = Boolean(args.opened);
    return (
      <>
        <Button onClick={() => updateArgs({ opened: true })}>Avaa ikkuna</Button>
        <Modal
          {...args}
          opened={opened}
          onClose={() => {
            updateArgs({ opened: false });
            try {
              (args as any).onClose?.();
            } catch {}
          }}
        >
          {args.children}
        </Modal>
      </>
    );
  },
};

export const WithoutTitle: Story = {
  args: {
    title: undefined,
    children: <div>Ikkuna ilman otsikkoa.</div>,
    opened: false,
    closeButtonProps: { 'aria-label': 'Sulje ikkuna' },
  },
  render: (args) => {
    const [, updateArgs] = useArgs();
    const opened = Boolean(args.opened);
    return (
      <>
        <Button onClick={() => updateArgs({ opened: true })}>Avaa ikkuna</Button>
        <Modal
          {...args}
          opened={opened}
          onClose={() => {
            updateArgs({ opened: false });
            try {
              (args as any).onClose?.();
            } catch {}
          }}
        >
          {args.children}
        </Modal>
      </>
    );
  },
};

export const WithFooter: Story = {
  args: {
    title: 'Hakemuksen lähettäminen',
    children: (
      <div>
        <p>Haluatko lähettää hakemuksen?</p>
        <div style={{ marginTop: 16, display: 'flex', gap: 8 }}>
          <Button variant="secondary">Peruuta</Button>
          <Button>Lähetä</Button>
        </div>
      </div>
    ),
    opened: false,
    closeButtonProps: { 'aria-label': 'Sulje ikkuna' },
  },
  render: (args) => {
    const [, updateArgs] = useArgs();
    const opened = Boolean(args.opened);
    return (
      <>
        <Button onClick={() => updateArgs({ opened: true })}>Avaa ikkuna</Button>
        <Modal
          {...args}
          opened={opened}
          onClose={() => {
            updateArgs({ opened: false });
            try {
              (args as any).onClose?.();
            } catch {}
          }}
        >
          {args.children}
        </Modal>
      </>
    );
  },
};
