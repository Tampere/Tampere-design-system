import type { Meta, StoryObj } from '@storybook/react-vite';
import { useArgs } from '@storybook/client-api';
import { useState } from 'react';
import { expect, fn, userEvent, within } from 'storybook/test';
import { Fieldset } from '../Fieldset';
import { RadioButton } from './RadioButton';

const meta: Meta<typeof RadioButton> = {
  argTypes: {
    id: { control: 'text' },
    label: { control: 'text' },
    checked: { control: 'boolean' },
    disabled: { control: 'boolean' },
    error: { control: 'boolean' },
    onChange: { action: 'changed' },
  },
  args: {
    label: 'Vaihtoehto',
    checked: false,
    disabled: false,
    error: false,
  },
  component: RadioButton,
};

export default meta;
type Story = StoryObj<typeof meta>;

const visibleIcon = (radio: HTMLElement) => {
  const icons = [...(radio.parentElement?.querySelectorAll('svg') ?? [])].filter(
    (svg) => getComputedStyle(svg).display !== 'none'
  );
  return icons.length === 1 ? icons[0] : null;
};
const fillOf = (radio: HTMLElement) =>
  getComputedStyle(visibleIcon(radio)?.querySelector('path') as Element).fill;
const isShownChecked = (radio: HTMLElement) =>
  visibleIcon(radio)?.getAttribute('class')?.includes('iconChecked') ?? false;

export const Primary: Story = {
  args: { label: 'Vaihtoehto 1' },
  render: (args) => {
    const [, updateArgs] = useArgs();
    const checked = Boolean(args.checked);
    const handleClick = (e: React.MouseEvent<HTMLInputElement>) => {
      updateArgs({ checked: !checked });
      // preserve original onClick if provided
      try {
        args.onClick?.(e);
      } catch {}
    };
    return <RadioButton {...args} checked={checked} onClick={handleClick} />;
  },
};

export const Checked: Story = {
  args: { label: 'Valittu vaihtoehto', checked: true },
  render: (args) => {
    const [, updateArgs] = useArgs();
    const checked = Boolean(args.checked);
    const handleClick = (e: React.MouseEvent<HTMLInputElement>) => {
      updateArgs({ checked: !checked });
      try {
        args.onClick?.(e);
      } catch {}
    };
    return <RadioButton {...args} checked={checked} onClick={handleClick} />;
  },
};

export const Disabled: Story = {
  args: { label: 'Vaihtoehto pois käytöstä', disabled: true },
  render: (args) => <RadioButton {...args} />,
};

export const Error: Story = {
  args: { label: 'Virheellinen vaihtoehto', error: true },
  render: (args) => {
    const [, updateArgs] = useArgs();
    const checked = Boolean(args.checked);
    const handleClick = (e: React.MouseEvent<HTMLInputElement>) => {
      updateArgs({ checked: !checked });
      try {
        args.onClick?.(e);
      } catch {}
    };
    return <RadioButton {...args} checked={checked} onClick={handleClick} />;
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const path = canvas.getByRole('radio').parentElement?.querySelector('svg path');
    await expect(path).toBeTruthy();
    // Figma Common/Error = Red/300 (#ae1e20).
    await expect(getComputedStyle(path as Element).fill).toBe('rgb(174, 30, 32)');
  },
};

export const RadioGroup: Story = {
  render: () => {
    const [selected, setSelected] = useState('phone');

    return (
      <Fieldset legend="Yhteydenottotapa">
        {[
          { value: 'phone', label: 'Puhelin' },
          { value: 'email', label: 'Sähköposti' },
          { value: 'sms', label: 'Tekstiviesti' },
        ].map(({ value, label }) => (
          <RadioButton
            key={value}
            name="radio-group"
            label={label}
            checked={selected === value}
            onChange={() => setSelected(value)}
          />
        ))}
        <RadioButton name="radio-group" label="Kirje" disabled checked={false} />
      </Fieldset>
    );
  },
};

export const UncontrolledGroup: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <form>
      <RadioButton name="uc" label="Yksi" defaultChecked />
      <RadioButton name="uc" label="Kaksi" />
      <RadioButton name="uc" label="Kolme" />
      <button type="reset">Palauta</button>
    </form>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const [one, two, three] = canvas.getAllByRole('radio');
    await expect([one, two, three].map(isShownChecked)).toEqual([true, false, false]);
    await userEvent.click(canvas.getByText('Kolme'));
    await expect([one, two, three].map(isShownChecked)).toEqual([false, false, true]);
    await userEvent.keyboard('{ArrowUp}');
    await expect([one, two, three].map(isShownChecked)).toEqual([false, true, false]);
    await userEvent.click(canvas.getByRole('button', { name: 'Palauta' }));
    await expect([one, two, three].map(isShownChecked)).toEqual([true, false, false]);
  },
};

export const ErrorDisabled: Story = {
  tags: ['!dev', '!autodocs'],
  args: { label: 'Virhe, pois käytöstä', error: true, disabled: true, checked: false },
  render: (args) => <RadioButton {...args} onChange={() => {}} />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(fillOf(canvas.getByRole('radio'))).toBe('rgb(201, 201, 206)');
    await expect(getComputedStyle(canvas.getByText('Virhe, pois käytöstä')).color).toBe(
      'rgb(104, 104, 114)'
    );
  },
};

// A native `<fieldset disabled>` disables its controls without a `disabled` prop on them.
export const InDisabledFieldset: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <Fieldset legend="Ryhmä pois käytöstä" disabled>
      <RadioButton name="g" label="Valitsematon" />
      <RadioButton name="g" label="Valmiiksi valittu" defaultChecked />
    </Fieldset>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    for (const radio of canvas.getAllByRole('radio')) {
      await expect(fillOf(radio)).toBe('rgb(201, 201, 206)');
    }
    for (const text of ['Valitsematon', 'Valmiiksi valittu']) {
      await expect(getComputedStyle(canvas.getByText(text)).color).toBe('rgb(104, 104, 114)');
    }
  },
};

export const ErrorCheckedHover: Story = {
  tags: ['!dev', '!autodocs'],
  args: { label: 'Valittu, virhe', error: true, checked: true },
  render: (args) => <RadioButton {...args} onChange={() => {}} />,
  play: async ({ canvasElement }) => {
    const radio = within(canvasElement).getByRole('radio');
    await expect(fillOf(radio)).toBe('rgb(174, 30, 32)');
    await userEvent.hover(radio);
    await expect(fillOf(radio)).toBe('rgb(174, 30, 32)');
  },
};

export const ControlledGroupUnchanged: Story = {
  tags: ['!dev', '!autodocs'],
  render: RadioGroup.render,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByText('Sähköposti'));
    const radios = canvas.getAllByRole('radio');
    await expect(isShownChecked(radios[1])).toBe(true);
    await expect(fillOf(radios[1])).toBe('rgb(41, 84, 154)');
    await expect(isShownChecked(radios[0])).toBe(false);
  },
};

// ── Dev warnings (#139) ──────────────────────────────────────────────────────

let capturedConsoleErrors: string[] = [];

// Captured once at module scope so an aborted story can't leave a stub as the "original".
const nativeConsoleError = console.error;

const captureConsoleErrors = () => {
  capturedConsoleErrors = [];
  console.error = (...messageArgs: unknown[]) => {
    capturedConsoleErrors.push(String(messageArgs[0]));
    nativeConsoleError(...messageArgs);
  };
  return () => {
    console.error = nativeConsoleError;
  };
};

export const ControlledWithoutOnChangeDoesNotWarn: Story = {
  tags: ['!dev', '!autodocs'],
  // No `args` spread: meta's `onChange` action would otherwise populate `onChange` and mask the bug.
  render: () => <RadioButton label="Ohjattu vaihtoehto" checked onClick={() => {}} />,
  beforeEach: captureConsoleErrors,
  play: async ({ canvasElement }) => {
    // Positive control: "no error matches" is trivially true if the capture isn't live.
    const sentinel = 'radio-capture-sentinel';
    console.error(sentinel);
    await expect(capturedConsoleErrors).toContain(sentinel);

    const warned = () => capturedConsoleErrors.some((m) => /provided a `checked` prop/.test(m));
    await expect(warned()).toBe(false);
    await userEvent.click(within(canvasElement).getByRole('radio'));
    await expect(warned()).toBe(false);
  },
};

const onChangeSpy = fn();

export const ControlledForwardsCallerOnChange: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <RadioButton
      label="Ohjattu vaihtoehto"
      checked={false}
      onClick={() => {}}
      onChange={onChangeSpy}
    />
  ),
  beforeEach: () => {
    onChangeSpy.mockClear();
  },
  play: async ({ canvasElement }) => {
    await userEvent.click(within(canvasElement).getByRole('radio'));
    await expect(onChangeSpy).toHaveBeenCalledTimes(1);
  },
};

// ── aria-invalid (#197) ──────────────────────────────────────────────────────

export const ErrorSetsAriaInvalid: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => <RadioButton label="Vaihtoehto" error />,
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole('radio')).toHaveAttribute('aria-invalid', 'true');
  },
};

export const ErrorDisabledNotInvalid: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => <RadioButton label="Vaihtoehto" error disabled />,
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole('radio')).not.toHaveAttribute('aria-invalid');
  },
};

export const CallerAriaInvalidWins: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => <RadioButton label="Vaihtoehto" error aria-invalid={false} />,
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole('radio')).toHaveAttribute('aria-invalid', 'false');
  },
};
