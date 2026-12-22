import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent, within } from 'storybook/test';
import { TextArea } from './TextArea';

const meta = {
  component: TextArea,
  argTypes: {
    inputLabel: { control: 'text', description: 'Area label (visible)' },
    placeholder: { control: 'text', description: 'Placeholder text' },
    helperText: { control: 'text', description: 'Helper/description text' },
    error: { control: 'text', description: 'Error text (shows error state)' },
    disabled: { control: 'boolean' },
    required: { control: 'boolean' },
  },
  args: {
    inputLabel: 'Palaute',
    placeholder: '',
    helperText: '',
    error: '',
    disabled: false,
    required: false,
  },
} satisfies Meta<typeof TextArea>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Primary: Story = {
  args: { inputLabel: 'Palaute', placeholder: '' },
  render: (args) => <TextArea {...args} />,
};

export const WithPlaceholder: Story = {
  args: { inputLabel: 'Palaute', placeholder: 'Kirjoita palautteesi…' },
  render: (args) => <TextArea {...args} />,
};

export const Required: Story = {
  args: { inputLabel: 'Perustelut', required: true, placeholder: 'Kirjoita perustelut' },
  render: (args) => <TextArea {...args} />,
};

export const Disabled: Story = {
  args: { inputLabel: 'Pois käytöstä', disabled: true, placeholder: 'Ei muokattavissa' },
  render: (args) => <TextArea {...args} />,
};

export const WithError: Story = {
  args: { inputLabel: 'Viesti', error: 'Kirjoita viesti', placeholder: 'Kirjoita viestisi' },
  render: (args) => <TextArea {...args} />,
};

export const WithHelperText: Story = {
  args: {
    inputLabel: 'Kuvaus',
    helperText: 'Vähintään 8 merkkiä',
    placeholder: 'Kirjoita kuvaus',
  },
  render: (args) => <TextArea {...args} />,
};

// an uncontrolled defaultValue must show and stay editable.
export const WithDefaultValue: Story = {
  args: { inputLabel: 'Lisätiedot', defaultValue: 'Alkuteksti' },
  render: (args) => <TextArea {...args} />,
  play: async ({ canvasElement }) => {
    const textarea = within(canvasElement).getByLabelText('Lisätiedot');
    await expect(textarea).toHaveValue('Alkuteksti');
    await userEvent.type(textarea, '!');
    await expect(textarea).toHaveValue('Alkuteksti!');
  },
};

// Mantine's label/description must render when inputLabel/helperText aren't set.
export const MantineLabelFallback: Story = {
  tags: ['!dev', '!autodocs'],
  args: {
    inputLabel: undefined,
    helperText: undefined,
    label: 'Muistiinpanot',
    description: 'Vapaaehtoinen',
  },
  render: (args) => <TextArea {...args} />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const textarea = canvas.getByLabelText('Muistiinpanot');
    await expect(textarea).toHaveAccessibleName('Muistiinpanot');
    await expect(textarea).toHaveAccessibleDescription('Vapaaehtoinen');
  },
};

// An empty inputLabel/helperText counts as unset, so Mantine's label/description still apply.
export const EmptyPropsUseMantineFallback: Story = {
  tags: ['!dev', '!autodocs'],
  args: { inputLabel: '', helperText: '', label: 'Muistiinpanot', description: 'Vapaaehtoinen' },
  render: (args) => <TextArea {...args} />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const textarea = canvas.getByLabelText('Muistiinpanot');
    await expect(textarea).toHaveAccessibleName('Muistiinpanot');
    await expect(textarea).toHaveAccessibleDescription('Vapaaehtoinen');
  },
};

// When both are set, inputLabel/helperText must win over Mantine's label/description.
export const PropsWinOverMantineFallback: Story = {
  tags: ['!dev', '!autodocs'],
  args: {
    inputLabel: 'Ensisijainen',
    helperText: 'Ensisijainen ohje',
    label: 'Varanimi',
    description: 'Varaohje',
  },
  render: (args) => <TextArea {...args} />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const textarea = canvas.getByLabelText('Ensisijainen');
    await expect(textarea).toHaveAccessibleName('Ensisijainen');
    await expect(textarea).not.toHaveAccessibleName('Varanimi');
    await expect(textarea).toHaveAccessibleDescription('Ensisijainen ohje');
    await expect(textarea).not.toHaveAccessibleDescription('Varaohje');
  },
};

// the label must share TextField's semibold label style.
export const LabelWeight: Story = {
  tags: ['!dev', '!autodocs'],
  args: { inputLabel: 'Lisätiedot' },
  render: (args) => <TextArea {...args} />,
  play: async ({ canvasElement }) => {
    const label = within(canvasElement).getByText('Lisätiedot');
    await expect(getComputedStyle(label).fontWeight).toBe('600');
  },
};

// #292: the focus border looks thicker, but must not move the text or widen the field.
export const FocusKeepsSizeAndTextInPlace: Story = {
  tags: ['!dev', '!autodocs'],
  args: { inputLabel: 'Lisätiedot' },
  render: (args) => (
    <div style={{ display: 'flex' }}>
      <TextArea {...args} />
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
  render: (args) => <TextArea {...args} />,
  play: async ({ canvasElement }) => {
    const input = within(canvasElement).getByRole('textbox', { name: 'Lisätiedot' });
    await userEvent.click(input);
    await expect(input).toHaveFocus();
    await expect(getComputedStyle(input).boxShadow).toBe('none');
  },
};
