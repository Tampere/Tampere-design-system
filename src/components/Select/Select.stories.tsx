import type { Meta, StoryObj } from '@storybook/react-vite';
import { within, userEvent, screen } from '@storybook/testing-library';
import { useState } from 'react';
import { expect } from 'storybook/test';
import { Select } from './Select';

const meta = {
  argTypes: {
    inputLabel: { control: 'text' },
    placeholder: { control: 'text' },
    options: { control: 'object' },
    required: { control: 'boolean' },
    error: { control: 'text' },
    disabled: { control: 'boolean' },
    helperText: { control: 'text' },
    noResultsMessage: { control: 'text' },
    showSearchIcon: { control: 'boolean', description: 'Show left search icon' },
    clearButtonLabel: { control: 'text', description: 'aria-label for clear button' },
    expandButtonLabel: { control: 'text', description: 'aria-label for chevron when collapsed' },
    collapseButtonLabel: { control: 'text', description: 'aria-label for chevron when expanded' },
    onChange: { action: 'changed' },
  },
  args: {
    inputLabel: 'Valitse palvelu',
    placeholder: '',
    options: ['Vaihtoehto 1', 'Vaihtoehto 2'],
    required: false,
    error: '',
    disabled: false,
    helperText: '',
    noResultsMessage: '',
    showSearchIcon: false,
  },
  component: Select,
} satisfies Meta<typeof Select>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Primary: Story = {
  args: {
    inputLabel: 'Hedelmävalinta',
    placeholder: 'Valitse hedelmä...',
    options: ['Omena', 'Banaani', 'Appelsiini', 'Mango'],
    required: false,
    error: '',
    disabled: false,
    helperText: 'Ohjeteksti tähän',
    noResultsMessage: 'Ei hakutuloksia',
  },
  render: (args) => <Select {...args} />,
};

export const Required: Story = {
  args: {
    inputLabel: 'Maa',
    required: true,
    options: ['Suomi', 'Ruotsi', 'Norja'],
  },
  render: (args) => <Select {...args} />,
};

export const Disabled: Story = {
  args: {
    inputLabel: 'Ei muokattavissa',
    disabled: true,
    options: ['Omena', 'Banaani'],
    placeholder: 'Ei valittavissa',
  },
  render: (args) => <Select {...args} />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const input = canvas.getByRole('combobox');

    await expect(input).toBeDisabled();

    await userEvent.click(input);
    // The dropdown renders in a portal (Combobox defaults to `withinPortal: true`),
    // so it's queried via the global `screen`, not `canvas` scoped to canvasElement.
    await expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
  },
};

export const WithError: Story = {
  args: {
    inputLabel: 'Kaupunki',
    error: 'Valinta on pakollinen',
    options: ['Tampere', 'Helsinki', 'Turku'],
  },
  render: (args) => <Select {...args} />,
};

export const WithHelperText: Story = {
  args: {
    inputLabel: 'Kieli',
    helperText: 'Valitse asiointikieli',
    options: ['Suomi', 'Englanti', 'Ruotsi'],
  },
  render: (args) => <Select {...args} />,
};

export const WithSearchIcon: Story = {
  args: {
    inputLabel: 'Hae vaihtoehtoa',
    showSearchIcon: true,
    options: ['Omena', 'Banaani', 'Appelsiini', 'Mango'],
  },
  render: (args) => <Select {...args} />,
};

/**
 * When the typed search text matches nothing, the dropdown shows `noResultsMessage`
 * instead of an empty list.
 */
export const NoSearchResults: Story = {
  args: {
    inputLabel: 'Hedelmävalinta',
    options: ['Omena', 'Banaani', 'Appelsiini', 'Mango'],
    noResultsMessage: 'Ei hakutuloksia',
  },
  render: (args) => <Select {...args} />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const input = canvas.getByRole('combobox');

    await userEvent.click(input);
    await userEvent.type(input, 'xyz');

    // Dropdown content is portaled (Combobox defaults to `withinPortal: true`),
    // so it's queried via the global `screen`, not `canvas` scoped to canvasElement.
    // The visible copy; the live region announcing it is covered by `NoResultsAnnounced`.
    await expect(
      screen.getByText('Ei hakutuloksia', { selector: '[aria-hidden="true"]' })
    ).toBeVisible();
  },
};

const manyOptions = Array.from({ length: 30 }, (_, i) => `Vaihtoehto ${i + 1}`);

/**
 * With enough options the dropdown hits its max height (`select.dropDownMaxHeight`
 * theme token, 350px) and the option list becomes scrollable rather than growing
 * indefinitely.
 */
export const ManyOptionsScrollable: Story = {
  args: {
    inputLabel: 'Valitse listalta',
    options: manyOptions,
  },
  render: (args) => <Select {...args} />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const input = canvas.getByRole('combobox');

    await userEvent.click(input);

    // Dropdown content is portaled (Combobox defaults to `withinPortal: true`),
    // so it's queried via the global `screen`, not `canvas` scoped to canvasElement.
    // The cap is on the outer dropdown, so padding and border are inside it (#244).
    const dropdown = screen.getByRole('listbox').parentElement!;
    const maxHeight = parseFloat(getComputedStyle(dropdown).maxHeight);
    await expect(dropdown.getBoundingClientRect().height).toBeLessThanOrEqual(maxHeight);
    await expect(dropdown.scrollHeight).toBeGreaterThan(dropdown.clientHeight);
  },
};

/**
 * `options` can also be an array of `{ group, items }` to render the options
 * under group headers. Headers are shown but are not themselves selectable —
 * only the options within a group can be picked.
 */
export const GroupedOptions: Story = {
  args: {
    inputLabel: 'Kaupunginosa',
    options: [
      { group: 'Pirkanmaa', items: ['Tampere', 'Nokia', 'Ylöjärvi'] },
      { group: 'Uusimaa', items: ['Helsinki', 'Espoo', 'Vantaa'] },
    ],
  },
  render: (args) => <Select {...args} />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const input = canvas.getByRole('combobox');

    await userEvent.click(input);

    // Dropdown content is portaled (Combobox defaults to `withinPortal: true`),
    // so it's queried via the global `screen`, not `canvas` scoped to canvasElement.
    const groupLabel = screen.getByText('Pirkanmaa');
    await expect(groupLabel).toBeInTheDocument();
    await expect(screen.getByText('Uusimaa')).toBeInTheDocument();

    // Design spec calls for text weight alone to signal grouping — no divider
    // line. Mantine's default group-label styling draws one via `::after`.
    await expect(getComputedStyle(groupLabel, '::after').display).toBe('none');

    const option = screen.getByRole('option', { name: 'Tampere' });
    await userEvent.click(option);

    await expect(input).toHaveValue('Tampere');
  },
};

/**
 * The same label can appear in more than one group (e.g. a district name that
 * exists in two regions). Selecting one occurrence must not mark the other,
 * identically-labeled occurrence as selected too.
 */
export const DuplicateLabelAcrossGroups: Story = {
  args: {
    inputLabel: 'Alue',
    options: [
      { group: 'Pirkanmaa', items: ['Keskusta', 'Hervanta'] },
      { group: 'Uusimaa', items: ['Keskusta', 'Kallio'] },
    ],
  },
  render: (args) => <Select {...args} />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const input = canvas.getByRole('combobox');

    await userEvent.click(input);

    const duplicateOptions = screen.getAllByRole('option', { name: 'Keskusta' });
    await expect(duplicateOptions).toHaveLength(2);

    await userEvent.click(duplicateOptions[0]);
    await expect(input).toHaveValue('Keskusta');

    await userEvent.click(input);
    const reopenedDuplicates = screen.getAllByRole('option', { name: 'Keskusta' });
    await expect(reopenedDuplicates[0]).toHaveAttribute('data-combobox-selected', 'true');
    await expect(reopenedDuplicates[1]).not.toHaveAttribute('data-combobox-selected', 'true');
  },
};

const districts = ['Hervanta', 'Kaleva', 'Tesoma'];

// #195: without inputLabel, consumer ARIA attributes must reach the input.
export const AriaLabelWithoutInputLabel: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <>
      <span id="district-label">Kaupunginosa (labelledby)</span>
      <span id="district-hint">Valitse asuinalueesi</span>
      <Select aria-label="Kaupunginosa" options={districts} />
      <Select
        aria-labelledby="district-label"
        aria-describedby="district-hint"
        options={districts}
      />
    </>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole('combobox', { name: 'Kaupunginosa' })).toBeInTheDocument();
    const labelled = canvas.getByRole('combobox', { name: 'Kaupunginosa (labelledby)' });
    await expect(labelled).toHaveAccessibleDescription('Valitse asuinalueesi');
  },
};

// A visible inputLabel wins: aria-label must not rename the field away from what is shown.
export const InputLabelWinsOverAriaLabel: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => <Select inputLabel="Kaupunginosa" aria-label="Jotain muuta" options={districts} />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole('combobox', { name: 'Kaupunginosa' })).toBeInTheDocument();
  },
};

// #192: the icon buttons are named even when no label props are passed.
export const DefaultButtonLabels: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => <Select inputLabel="Kaupunginosa" options={districts} />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const input = canvas.getByRole('combobox', { name: 'Kaupunginosa' });

    await userEvent.click(canvas.getByRole('button', { name: 'Näytä vaihtoehdot' }));
    await expect(canvas.getByRole('button', { name: 'Piilota vaihtoehdot' })).toBeInTheDocument();
    await userEvent.click(screen.getByRole('option', { name: 'Kaleva' }));

    await expect(input).toHaveValue('Kaleva');
    await expect(canvas.getByRole('button', { name: 'Tyhjennä valinta' })).toBeInTheDocument();
  },
};

export const CustomButtonLabels: Story = {
  tags: ['!dev', '!autodocs'],
  args: {
    inputLabel: 'District',
    options: districts,
    clearButtonLabel: 'Clear',
    expandButtonLabel: 'Expand',
    collapseButtonLabel: 'Collapse',
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    await userEvent.click(canvas.getByRole('button', { name: 'Expand' }));
    await expect(canvas.getByRole('button', { name: 'Collapse' })).toBeInTheDocument();
    await userEvent.click(screen.getByRole('option', { name: 'Kaleva' }));
    await expect(canvas.getByRole('button', { name: 'Clear' })).toBeInTheDocument();
  },
};

// #191: clearing unmounts the focused clear button; focus must land on the input, not <body>.
export const ClearReturnsFocus: Story = {
  tags: ['!dev', '!autodocs'],
  args: { inputLabel: 'Kaupunginosa', options: districts },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const input = canvas.getByRole('combobox', { name: 'Kaupunginosa' });

    await userEvent.click(input);
    await userEvent.click(screen.getByRole('option', { name: 'Kaleva' }));
    await expect(input).toHaveValue('Kaleva');

    input.focus();
    await userEvent.tab();
    await expect(canvas.getByRole('button', { name: 'Tyhjennä valinta' })).toHaveFocus();
    await userEvent.keyboard('{Enter}');

    await expect(input).toHaveValue('');
    await expect(input).toHaveFocus();
    await expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
  },
};

// #194: the input follows the ARIA combobox pattern.
export const ComboboxAttributes: Story = {
  tags: ['!dev', '!autodocs'],
  args: { inputLabel: 'Kaupunginosa', options: districts },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const input = canvas.getByRole('combobox', { name: 'Kaupunginosa' });

    await expect(input).toHaveAttribute('aria-autocomplete', 'list');
    await expect(input).toHaveAttribute('aria-expanded', 'false');
    await expect(input).not.toHaveAttribute('aria-controls');

    input.focus();
    await userEvent.keyboard('{ArrowDown}');
    const listbox = screen.getByRole('listbox');
    await expect(input).toHaveAttribute('aria-expanded', 'true');
    await expect(input).toHaveAttribute('aria-controls', listbox.id);

    await userEvent.keyboard('{Escape}');
    await expect(input).toHaveAttribute('aria-expanded', 'false');
  },
};

// #270: the chevron is skipped by Tab and hands focus to the input, so the arrow keys work.
export const ChevronKeyboardFlow: Story = {
  tags: ['!dev', '!autodocs'],
  render: (args) => (
    <>
      <Select {...args} />
      <button type="button">Seuraava</button>
    </>
  ),
  args: { inputLabel: 'Kaupunginosa', options: districts },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const input = canvas.getByRole('combobox', { name: 'Kaupunginosa' });

    await userEvent.click(canvas.getByRole('button', { name: 'Näytä vaihtoehdot' }));
    await expect(screen.getByRole('listbox')).toBeInTheDocument();
    await expect(input).toHaveFocus();

    await userEvent.keyboard('{ArrowDown}');
    const first = screen.getByRole('option', { name: 'Hervanta' });
    await expect(input).toHaveAttribute('aria-activedescendant', first.id);
    await userEvent.keyboard('{Enter}');
    await expect(input).toHaveValue('Hervanta');

    // Input → clear button → out of the Select, skipping the chevron.
    input.focus();
    await userEvent.tab();
    await expect(canvas.getByRole('button', { name: 'Tyhjennä valinta' })).toHaveFocus();
    await userEvent.tab();
    await expect(canvas.getByRole('button', { name: 'Seuraava' })).toHaveFocus();

    await userEvent.click(canvas.getByRole('button', { name: 'Näytä vaihtoehdot' }));
    await expect(screen.getByRole('listbox')).toBeInTheDocument();
    await userEvent.click(canvas.getByRole('button', { name: 'Piilota vaihtoehdot' }));
    await expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
  },
};

// #288: the list closes when focus leaves the input, but not when its own scrollbar is pressed.
export const ClosesWhenFocusLeaves: Story = {
  tags: ['!dev', '!autodocs'],
  render: (args) => (
    <>
      <Select {...args} />
      <button type="button">Seuraava</button>
    </>
  ),
  args: { inputLabel: 'Kaupunginosa', options: districts },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const input = canvas.getByRole('combobox', { name: 'Kaupunginosa' });

    input.focus();
    await userEvent.keyboard('{ArrowDown}');
    const listbox = screen.getByRole('listbox');
    // A scrollbar press is a mousedown on the dropdown itself, outside the options.
    const scrollbarPress = new MouseEvent('mousedown', { bubbles: true, cancelable: true });
    listbox.parentElement!.dispatchEvent(scrollbarPress);
    await expect(scrollbarPress.defaultPrevented).toBe(true);
    await expect(input).toHaveAttribute('aria-expanded', 'true');

    await userEvent.tab();
    await expect(canvas.getByRole('button', { name: 'Seuraava' })).toHaveFocus();
    await expect(input).toHaveAttribute('aria-expanded', 'false');
    await expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
  },
};

// #270: "no results" is announced from a live region outside the listbox, and only once.
export const NoResultsAnnounced: Story = {
  tags: ['!dev', '!autodocs'],
  args: { inputLabel: 'Kaupunginosa', options: districts, noResultsMessage: 'Ei hakutuloksia' },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const input = canvas.getByRole('combobox', { name: 'Kaupunginosa' });
    const status = canvas.getByRole('status');

    await expect(status).toHaveTextContent('');
    await userEvent.type(input, 'xyz');

    await expect(status).toHaveTextContent('Ei hakutuloksia');
    await expect(screen.getByRole('listbox')).not.toContainElement(status);
    // The visible copy is hidden from AT so the message isn't read twice.
    await expect(
      screen.getByText('Ei hakutuloksia', { selector: '[aria-hidden="true"]' })
    ).toBeVisible();
    await expect(input).toHaveFocus();

    await userEvent.clear(input);
    await expect(status).toHaveTextContent('');
  },
};

// #187: a selected value adds the clear button and its padding; the field must not outgrow
// a narrow container.
export const NarrowContainer: Story = {
  tags: ['!dev', '!autodocs'],
  args: { inputLabel: 'Kaupunginosa', options: districts },
  render: (args) => (
    <div style={{ width: 288 }} data-testid="column">
      <Select {...args} />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const input = canvas.getByRole('combobox', { name: 'Kaupunginosa' });
    const columnWidth = canvas.getByTestId('column').getBoundingClientRect().width;

    await expect(input.getBoundingClientRect().width).toBe(columnWidth);
    await userEvent.click(input);
    await userEvent.click(screen.getByRole('option', { name: 'Kaleva' }));
    await expect(input.getBoundingClientRect().width).toBe(columnWidth);
  },
};

// #244: with clear + chevron shown, the text stops horizontalSpacing short of the clear button.
export const TwoIconPadding: Story = {
  tags: ['!dev', '!autodocs'],
  args: { inputLabel: 'Kaupunginosa', options: districts },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const input = canvas.getByRole('combobox', { name: 'Kaupunginosa' });
    await userEvent.click(input);
    await userEvent.click(screen.getByRole('option', { name: 'Kaleva' }));
    input.blur(); // measure at the resting border width, not the thicker focus border

    const style = getComputedStyle(input);
    const textRight =
      input.getBoundingClientRect().right -
      parseFloat(style.borderRightWidth) -
      parseFloat(style.paddingRight);
    const clearLeft = canvas
      .getByRole('button', { name: 'Tyhjennä valinta' })
      .getBoundingClientRect().left;
    // inputRoot's `gap` holds input.spacing.horizontalSpacing, resolved for this breakpoint.
    await expect(clearLeft - textRight).toBeCloseTo(parseFloat(style.columnGap), 0);
  },
};

// #292: in a flex row the field is as wide as its content, so space for the clear button
// must be reserved before it shows, or the field jumps.
export const WidthStaysWhenClearButtonAppears: Story = {
  tags: ['!dev', '!autodocs'],
  args: { inputLabel: 'Kaupunginosa', options: districts },
  render: (args) => (
    <div style={{ display: 'flex' }}>
      <Select {...args} />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await document.fonts.ready;
    const input = canvas.getByRole('combobox', { name: 'Kaupunginosa' });
    const emptyWidth = input.getBoundingClientRect().width;

    await userEvent.click(input);
    await userEvent.click(screen.getByRole('option', { name: 'Kaleva' }));
    await expect(canvas.getByRole('button', { name: 'Tyhjennä valinta' })).toBeInTheDocument();
    await expect(input.getBoundingClientRect().width).toBe(emptyWidth);
  },
};

// #289: the clear button and the highlighted option follow a controlled value, also when the
// app changes it.
export const ControlledValue: Story = {
  tags: ['!dev', '!autodocs'],
  args: { inputLabel: 'Kaupunginosa', options: districts },
  render: function Render(args) {
    const [value, setValue] = useState('Kaleva');
    return (
      <>
        <button type="button" onClick={() => setValue('Tesoma')}>
          Aseta
        </button>
        <button type="button" onClick={() => setValue('')}>
          Palauta
        </button>
        <Select {...args} value={value} onChange={setValue} />
      </>
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const input = canvas.getByRole('combobox', { name: 'Kaupunginosa' });

    const expectSelected = async (label: string) => {
      await expect(input).toHaveValue(label);
      await expect(canvas.queryAllByRole('button', { name: 'Tyhjennä valinta' })).toHaveLength(
        label ? 1 : 0
      );
      await userEvent.click(canvas.getByRole('button', { name: 'Näytä vaihtoehdot' }));
      const highlighted = screen
        .getAllByRole('option')
        .filter((option) => option.hasAttribute('data-combobox-selected'));
      await expect(highlighted.map((option) => option.textContent)).toEqual(label ? [label] : []);
    };

    await expectSelected('Kaleva');
    await userEvent.click(screen.getByRole('option', { name: 'Hervanta' }));
    await expectSelected('Hervanta');
    await userEvent.click(canvas.getByRole('button', { name: 'Aseta' }));
    await expectSelected('Tesoma');
    await userEvent.click(canvas.getByRole('button', { name: 'Palauta' }));
    await expectSelected('');
  },
};
