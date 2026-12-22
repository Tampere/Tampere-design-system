import { useRef, useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { useArgs } from '@storybook/client-api';
import { within, userEvent } from '@storybook/testing-library';
import { expect } from 'storybook/test';
import { TextField } from './TextField';
import { CalendarIcon, TimeIcon } from '../../icons';

const meta = {
  component: TextField,
  argTypes: {
    inputLabel: { control: 'text', description: 'Input label (visible)' },
    placeholder: { control: 'text', description: 'Placeholder text' },
    helperText: { control: 'text', description: 'Helper/description text' },
    error: { control: 'text', description: 'Error text (shows error state)' },
    disabled: { control: 'boolean' },
    required: { control: 'boolean' },
    showSearchIcon: { control: 'boolean', description: 'Show left search icon' },
    showClearButton: { control: 'boolean', description: 'Show clear button when non-empty' },
    clearButtonLabel: { control: 'text', description: 'aria-label for clear button' },
  },
  args: {
    inputLabel: 'Text input',
    placeholder: '',
    helperText: '',
    error: '',
    disabled: false,
    required: false,
    showSearchIcon: false,
    showClearButton: false,
  },
} satisfies Meta<typeof TextField>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Primary: Story = {
  args: { inputLabel: 'Text input', placeholder: '' },
  render: (args) => <TextField {...args} />,
};

export const WithPlaceholder: Story = {
  args: { inputLabel: 'Search', placeholder: 'Search…' },
  render: (args) => <TextField {...args} />,
};

export const Required: Story = {
  args: { inputLabel: 'Name', required: true, placeholder: 'Enter your name' },
  render: (args) => <TextField {...args} />,
};

export const Disabled: Story = {
  args: { inputLabel: 'Disabled', disabled: true, placeholder: 'Cannot type' },
  render: (args) => <TextField {...args} />,
};

export const WithError: Story = {
  args: { inputLabel: 'Email', error: 'Invalid email', placeholder: 'you@example.com' },
  render: (args) => <TextField {...args} />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const input = canvas.getByPlaceholderText('you@example.com');
    // Figma Common/Error = Red/300 (#ae1e20), reached via the shared theme.states.error token.
    await expect(getComputedStyle(input).borderColor).toBe('rgb(174, 30, 32)');
  },
};

export const WithHelperText: Story = {
  args: { inputLabel: 'Password', helperText: 'At least 8 characters', placeholder: '••••••••' },
  render: (args) => <TextField {...args} />,
};

export const WithSearchIcon: Story = {
  args: { inputLabel: 'Search', placeholder: 'Search…', showSearchIcon: true },
  render: (args) => <TextField {...args} />,
};

export const WithClearButton: Story = {
  render: () => {
    const [args, updateArgs] = useArgs();
    const value = args.value ?? '';
    return (
      <TextField
        inputLabel="Clearable"
        showClearButton
        value={value}
        onChange={(e) => updateArgs({ value: e.currentTarget.value })}
        onClearButtonClick={() => updateArgs({ value: '' })}
      />
    );
  },
};

export const Controlled: Story = {
  render: () => {
    const [args, updateArgs] = useArgs();
    const value = args.value ?? 'Controlled value';
    return (
      <TextField
        inputLabel="Controlled"
        value={value}
        onChange={(e) => updateArgs({ value: e.currentTarget.value })}
        placeholder="Type here"
      />
    );
  },
};

// an uncontrolled defaultValue must show, stay editable, and clear.
export const WithDefaultValue: Story = {
  args: { inputLabel: 'Start date', defaultValue: '1.6.2026', showClearButton: true },
  render: (args) => <TextField {...args} />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const input = canvas.getByLabelText('Start date');
    await expect(input).toHaveValue('1.6.2026');
    await userEvent.type(input, '7');
    await expect(input).toHaveValue('1.6.20267');
    await userEvent.click(canvas.getByRole('button', { name: 'Tyhjennä kenttä' }));
    await expect(input).toHaveValue('');
  },
};

// Mantine's label/description must render when inputLabel/helperText aren't set.
export const MantineLabelFallback: Story = {
  tags: ['!dev', '!autodocs'],
  args: { inputLabel: undefined, helperText: undefined, label: 'Name', description: 'Full name' },
  render: (args) => <TextField {...args} />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const input = canvas.getByLabelText('Name');
    await expect(input).toHaveAccessibleName('Name');
    await expect(input).toHaveAccessibleDescription('Full name');
  },
};

// An empty inputLabel/helperText counts as unset, so Mantine's label/description still apply.
export const EmptyPropsUseMantineFallback: Story = {
  tags: ['!dev', '!autodocs'],
  args: { inputLabel: '', helperText: '', label: 'Name', description: 'Full name' },
  render: (args) => <TextField {...args} />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const input = canvas.getByLabelText('Name');
    await expect(input).toHaveAccessibleName('Name');
    await expect(input).toHaveAccessibleDescription('Full name');
  },
};

// When both are set, inputLabel/helperText must win over Mantine's label/description.
export const PropsWinOverMantineFallback: Story = {
  tags: ['!dev', '!autodocs'],
  args: {
    inputLabel: 'Primary',
    helperText: 'Primary help',
    label: 'Fallback',
    description: 'Fallback help',
  },
  render: (args) => <TextField {...args} />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const input = canvas.getByLabelText('Primary');
    await expect(input).toHaveAccessibleName('Primary');
    await expect(input).not.toHaveAccessibleName('Fallback');
    await expect(input).toHaveAccessibleDescription('Primary help');
    await expect(input).not.toHaveAccessibleDescription('Fallback help');
  },
};

// A numeric defaultValue must count as non-empty, so the clear button shows and clears it (#200).
export const NumericDefaultValue: Story = {
  tags: ['!dev', '!autodocs'],
  args: { inputLabel: 'Amount', defaultValue: 123, showClearButton: true },
  render: (args) => <TextField {...args} />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const input = canvas.getByLabelText('Amount');
    await expect(input).toHaveValue('123');
    await userEvent.click(canvas.getByRole('button', { name: 'Tyhjennä kenttä' }));
    await expect(input).toHaveValue('');
  },
};

// A numeric controlled value must count as non-empty, so the clear button shows (#200).
export const NumericControlledValue: Story = {
  tags: ['!dev', '!autodocs'],
  args: { inputLabel: 'Amount', value: 123, showClearButton: true },
  render: (args) => <TextField {...args} />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByLabelText('Amount')).toHaveValue('123');
    await expect(canvas.getByRole('button', { name: 'Tyhjennä kenttä' })).toBeInTheDocument();
  },
};

export const SizeSmall: Story = {
  args: { inputLabel: 'Small', size: 'sm', placeholder: 'Small input' },
  render: (args) => <TextField {...args} />,
};

export const SizeLarge: Story = {
  args: { inputLabel: 'Large', size: 'lg', placeholder: 'Large input' },
  render: (args) => <TextField {...args} />,
};

export const ForwardsRefToInput: Story = {
  // Test-only: this exercises ref forwarding, not a visual example — keep it
  // off TextField's public docs page (unlike the rest of this file, whose
  // stories are all genuine visual examples).
  tags: ['!dev', '!autodocs'],
  render: function Render(args) {
    const ref = useRef<HTMLInputElement>(null);
    const [tag, setTag] = useState('none');
    return (
      <>
        <TextField {...args} ref={ref} inputLabel="Ref test" />
        <button type="button" onClick={() => setTag(ref.current?.tagName ?? 'null')}>
          read ref
        </button>
        <span data-testid="ref-tag">{tag}</span>
      </>
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('button', { name: 'read ref' }));
    // The ref must land on the <input>, not on a wrapper div.
    await expect(canvas.getByTestId('ref-tag')).toHaveTextContent('INPUT');
  },
};

// #192: the clear button is named even when clearButtonLabel isn't passed.
export const DefaultClearButtonLabel: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => <TextField inputLabel="Nimi" showClearButton defaultValue="Matti" />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole('button', { name: 'Tyhjennä kenttä' })).toBeInTheDocument();
  },
};

// #191: clearing unmounts the focused clear button; focus must land on the input, not <body>.
export const ClearReturnsFocus: Story = {
  tags: ['!dev', '!autodocs'],
  args: { inputLabel: 'Clearable', showClearButton: true },
  render: function Render(args) {
    const [value, setValue] = useState('Initial text');
    return (
      <TextField
        {...args}
        value={value}
        onChange={(event) => setValue(event.currentTarget.value)}
        onClearButtonClick={() => setValue('')}
      />
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const input = canvas.getByRole('textbox', { name: 'Clearable' });

    input.focus();
    await userEvent.tab();
    await expect(canvas.getByRole('button', { name: 'Tyhjennä kenttä' })).toHaveFocus();
    await userEvent.keyboard('{Enter}');

    await expect(input).toHaveValue('');
    await expect(input).toHaveFocus();
  },
};

// Consumer aria-describedby must survive alongside the helper text Mantine links itself.
export const AriaDescribedByMergesWithHelperText: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <>
      <span id="external-hint">Ulkoinen ohje</span>
      <TextField inputLabel="Ilman ohjetta" aria-describedby="external-hint" />
      <TextField
        inputLabel="Ohjeen kanssa"
        helperText="Oma ohje"
        aria-describedby="external-hint"
      />
    </>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(
      canvas.getByRole('textbox', { name: 'Ilman ohjetta' })
    ).toHaveAccessibleDescription('Ulkoinen ohje');
    const withHelper = canvas.getByRole('textbox', { name: 'Ohjeen kanssa' });
    await expect(withHelper).toHaveAccessibleDescription(/Ulkoinen ohje/);
    await expect(withHelper).toHaveAccessibleDescription(/Oma ohje/);
  },
};

// A consumer's descriptionProps.id renames the helper element; the link must follow it.
export const CustomDescriptionId: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <TextField
      inputLabel="Syntymäaika"
      helperText="pp.kk.vvvv"
      descriptionProps={{ id: 'dob-hint' }}
    />
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole('textbox', { name: 'Syntymäaika' })).toHaveAccessibleDescription(
      'pp.kk.vvvv'
    );
  },
};

// #244: `cond && <Icon />` with a false condition is no icon, so no right padding is reserved.
export const FalsyRightSectionReservesNoPadding: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <>
      <TextField inputLabel="Plain" />
      <TextField inputLabel="Falsy section" rightSection={false} />
    </>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const plain = canvas.getByRole('textbox', { name: 'Plain' });
    const falsy = canvas.getByRole('textbox', { name: 'Falsy section' });
    await expect(getComputedStyle(falsy).paddingRight).toBe(getComputedStyle(plain).paddingRight);
  },
};

// #292: in a flex row the field is as wide as its content, so space for the clear button
// must be reserved before it shows, or the field jumps.
export const WidthStaysWhenClearButtonAppears: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <>
      <div style={{ display: 'flex' }}>
        <TextField inputLabel="Clearable" showClearButton />
      </div>
      <div style={{ display: 'flex' }}>
        <TextField
          inputLabel="With own icons"
          showClearButton
          rightSection={[
            <CalendarIcon key="calendar" aria-hidden />,
            <TimeIcon key="time" aria-hidden />,
          ]}
        />
      </div>
    </>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await document.fonts.ready;

    for (const name of ['Clearable', 'With own icons']) {
      const input = canvas.getByRole('textbox', { name });
      const emptyWidth = input.getBoundingClientRect().width;
      await userEvent.type(input, 'a');
      await expect(canvas.getAllByRole('button', { name: 'Tyhjennä kenttä' })).not.toHaveLength(0);
      await expect(input.getBoundingClientRect().width).toBe(emptyWidth);
    }
  },
};

// #292: the focus border looks thicker, but must not move the text or widen the field.
export const FocusKeepsSizeAndTextInPlace: Story = {
  tags: ['!dev', '!autodocs'],
  args: { inputLabel: 'Lisätiedot' },
  render: (args) => (
    <div style={{ display: 'flex' }}>
      <TextField {...args} />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const input = within(canvasElement).getByRole('textbox', { name: 'Lisätiedot' });
    await document.fonts.ready;
    const measure = () => {
      const { width, height } = input.getBoundingClientRect();
      const { borderLeftWidth, paddingLeft } = getComputedStyle(input);
      return { width, height, textStart: parseFloat(borderLeftWidth) + parseFloat(paddingLeft) };
    };
    const resting = measure();

    await userEvent.click(input);

    await expect(input).toHaveFocus();
    await expect(getComputedStyle(input).boxShadow).toContain('inset');
    await expect(measure()).toEqual(resting);
  },
};

export const FocusKeepsErrorBorder: Story = {
  tags: ['!dev', '!autodocs'],
  args: { inputLabel: 'Lisätiedot', error: 'Pakollinen tieto' },
  render: (args) => <TextField {...args} />,
  play: async ({ canvasElement }) => {
    const input = within(canvasElement).getByRole('textbox', { name: 'Lisätiedot' });
    await userEvent.click(input);
    await expect(input).toHaveFocus();
    await expect(getComputedStyle(input).boxShadow).toBe('none');
  },
};

export const SearchIconIsHiddenFromScreenReaders: Story = {
  tags: ['!dev', '!autodocs'],
  args: { inputLabel: 'Hae palveluista', showSearchIcon: true },
  render: (args) => <TextField {...args} />,
  play: async ({ canvasElement }) => {
    const icons = Array.from(canvasElement.querySelectorAll('svg'));
    await expect(icons).toHaveLength(1);
    for (const icon of icons) {
      await expect(icon.closest('[aria-hidden="true"]')).not.toBeNull();
    }
    await expect(
      within(canvasElement).getByRole('textbox', { name: 'Hae palveluista' })
    ).toBeInTheDocument();
  },
};
