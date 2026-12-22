import { Flex } from '@mantine/core';
import { useArgs } from '@storybook/client-api';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { type MouseEvent, useState } from 'react';
import { expect, fn, userEvent, waitFor, within } from 'storybook/test';
import { CheckboxIndeterminateIcon } from '../../icons/CheckboxIndeterminateIcon';
import { Fieldset } from '../Fieldset';
import { Checkbox } from './Checkbox';

const notificationChannels = ['Sähköposti', 'Tekstiviesti', 'Puhelin'];

function SelectAllExample() {
  const [children, setChildren] = useState([true, false, false]);
  const allChecked = children.every(Boolean);
  const noneChecked = children.every((c) => !c);

  return (
    <Fieldset legend="Ilmoitukset">
      <Checkbox
        label="Valitse kaikki"
        checked={allChecked}
        indeterminate={!allChecked && !noneChecked}
        onClick={() => setChildren(children.map(() => !allChecked))}
      />
      {children.map((checked, i) => (
        <Checkbox
          key={notificationChannels[i]}
          label={notificationChannels[i]}
          checked={checked}
          onClick={() => setChildren(children.map((c, idx) => (idx === i ? !c : c)))}
        />
      ))}
    </Fieldset>
  );
}

const meta = {
  argTypes: {
    label: { control: 'text' },
    checked: { control: 'boolean' },
    disabled: { control: 'boolean' },
    onChange: { action: 'changed' },
    error: { control: 'boolean' },
    indeterminate: { control: 'boolean' },
  },
  args: {
    label: 'Valintaruutu',
    checked: false,
    disabled: false,
    error: false,
    indeterminate: false,
  },
  component: Checkbox,
} satisfies Meta<typeof Checkbox>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Primary: Story = {
  args: { label: 'Hyväksyn käyttöehdot' },
  render: (args) => {
    const [, updateArgs] = useArgs();
    const checked = Boolean(args.checked);
    const handleClick = (e: any) => {
      updateArgs({ checked: !checked });
      try {
        (args as any).onChange?.(!checked);
      } catch {}
      // preserve original onClick if provided
      try {
        (args as any).onClick?.(e);
      } catch {}
    };
    return <Checkbox {...args} checked={checked} onClick={handleClick} />;
  },
};

export const Checked: Story = {
  args: { label: 'Valittu vaihtoehto', checked: true },
  render: (args) => {
    const [, updateArgs] = useArgs();
    const checked = Boolean(args.checked);
    const handleClick = (e: any) => {
      updateArgs({ checked: !checked });
      try {
        (args as any).onChange?.(!checked);
      } catch {}
      try {
        (args as any).onClick?.(e);
      } catch {}
    };
    return <Checkbox {...args} checked={checked} onClick={handleClick} />;
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const checkboxInput = canvas.getByRole('checkbox') as HTMLInputElement;
    // Regression net: a checkbox that never receives `indeterminate` must never render as one.
    await expect(checkboxInput.indeterminate).toBe(false);
    await expect(checkboxInput.getAttribute('aria-checked')).toBeNull();

    // Keyboard-focusing a checked checkbox should render `states.focus` (see the comment on the
    // `:focus-visible` rule in Checkbox.css.ts) — currently identical to `states.default`, so this
    // is a basic sanity check, not a specificity regression net.
    await userEvent.tab();
    await expect(checkboxInput).toHaveFocus();
    const path = checkboxInput.parentElement?.querySelector('svg path');
    await expect(getComputedStyle(path as Element).fill).toBe('rgb(41, 84, 154)');
  },
};

export const Disabled: Story = {
  args: { label: 'Vaihtoehto pois käytöstä', disabled: true },
  render: (args) => <Checkbox {...args} />,
  play: async ({ canvasElement }) => {
    const checkboxInput = within(canvasElement).getByRole('checkbox') as HTMLInputElement;
    // Regression net: a checkbox that never receives `indeterminate` must never render as one.
    await expect(checkboxInput.indeterminate).toBe(false);
    await expect(checkboxInput.getAttribute('aria-checked')).toBeNull();
  },
};

export const Error: Story = {
  args: { label: 'Virheellinen vaihtoehto', error: true },
  render: (args) => <Checkbox {...args} />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const path = canvas.getByRole('checkbox').parentElement?.querySelector('svg path');
    await expect(path).toBeTruthy();
    // Figma Common/Error = Red/300 (#ae1e20).
    await expect(getComputedStyle(path as Element).fill).toBe('rgb(174, 30, 32)');
  },
};

export const Indeterminate: Story = {
  args: { label: 'Osittain valittu vaihtoehto', indeterminate: true },
  render: (args) => <Checkbox {...args} />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const checkboxInput = canvas.getByRole('checkbox') as HTMLInputElement;
    await expect(checkboxInput.indeterminate).toBe(true);
    await expect(checkboxInput.getAttribute('aria-checked')).toBe('mixed');
    const path = checkboxInput.parentElement?.querySelector('svg path');
    await expect(path).toBeTruthy();
    // Figma Primary-states/Default = Blue/400 (#29549a).
    await expect(getComputedStyle(path as Element).fill).toBe('rgb(41, 84, 154)');

    // The browser's click activation steps reset the native `indeterminate` DOM property to
    // false; while the `indeterminate` prop stays true it must be reasserted after a click.
    await userEvent.click(checkboxInput);
    await expect(checkboxInput.indeterminate).toBe(true);
    await expect(checkboxInput.getAttribute('aria-checked')).toBe('mixed');
  },
};

export const IndeterminateTakesPrecedenceOverChecked: Story = {
  tags: ['!dev', '!autodocs'],
  args: { label: 'Molemmat asetettu', indeterminate: true, checked: true },
  render: (args) => (
    <>
      <Checkbox {...args} />
      {/* Hidden reference render of the expected icon, so the assertion below tracks the icon's
          actual geometry instead of a path string that would silently go stale if it changed. */}
      <CheckboxIndeterminateIcon aria-hidden="true" style={{ display: 'none' }} />
    </>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const checkboxInput = canvas.getByRole('checkbox') as HTMLInputElement;
    await expect(checkboxInput.indeterminate).toBe(true);
    await expect(checkboxInput.getAttribute('aria-checked')).toBe('mixed');
    // `getInputVariant` emits exactly one `data-*` attribute, so this is the only place the
    // indeterminate-over-checked precedence is observable to consumer CSS and test hooks.
    await expect(checkboxInput).toHaveAttribute('data-indeterminate', 'true');
    await expect(checkboxInput).not.toHaveAttribute('data-checked');
    // Indeterminate icon's dash path, not the checked icon's checkmark path. Asserted non-null
    // first: both sides use `?.`, so an icon refactor down to a single path would otherwise leave
    // this comparing `undefined` to `undefined` and passing vacuously.
    const [renderedIcon, referenceIcon] = canvasElement.querySelectorAll('svg');
    const renderedDash = renderedIcon.querySelector('path:nth-of-type(2)')?.getAttribute('d');
    await expect(renderedDash).toBeTruthy();
    await expect(renderedDash).toBe(
      referenceIcon.querySelector('path:nth-of-type(2)')?.getAttribute('d')
    );

    // The precedence must also hold across the click activation steps that reset the native
    // `indeterminate` DOM property (see the `Indeterminate` story above).
    await userEvent.click(checkboxInput);
    await expect(checkboxInput.indeterminate).toBe(true);
    await expect(checkboxInput.getAttribute('aria-checked')).toBe('mixed');
  },
};

export const IndeterminateDisabled: Story = {
  tags: ['!dev', '!autodocs'],
  args: { label: 'Osittain valittu, pois käytöstä', indeterminate: true, disabled: true },
  render: (args) => <Checkbox {...args} />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const checkboxInput = canvas.getByRole('checkbox') as HTMLInputElement;
    await expect(checkboxInput.indeterminate).toBe(true);
    await expect(checkboxInput.getAttribute('aria-checked')).toBe('mixed');
    const path = checkboxInput.parentElement?.querySelector('svg path:nth-of-type(2)');
    // Figma disabled state = Neutral/300 (#c9c9ce), overriding the indeterminate blue.
    await expect(getComputedStyle(path as Element).fill).toBe('rgb(201, 201, 206)');

    // A disabled native input suppresses click activation entirely — clicking must be a no-op.
    await userEvent.click(checkboxInput);
    await expect(checkboxInput.indeterminate).toBe(true);
    await expect(checkboxInput.checked).toBe(false);
    await expect(checkboxInput.getAttribute('aria-checked')).toBe('mixed');
  },
};

export const IndeterminateError: Story = {
  tags: ['!dev', '!autodocs'],
  args: { label: 'Osittain valittu, virhe', indeterminate: true, error: true },
  render: (args) => <Checkbox {...args} />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const checkboxInput = canvas.getByRole('checkbox') as HTMLInputElement;
    await expect(checkboxInput.indeterminate).toBe(true);
    await expect(checkboxInput.getAttribute('aria-checked')).toBe('mixed');
    const path = checkboxInput.parentElement?.querySelector('svg path:nth-of-type(2)');
    // Figma error state = Red/300 (#ae1e20), overriding the indeterminate blue.
    await expect(getComputedStyle(path as Element).fill).toBe('rgb(174, 30, 32)');
  },
};

// `getInputVariant` emits a single `data-*` attribute with the precedence disabled > error >
// indeterminate > checked, so the CSS can't act as a backstop — that JS ordering is the whole
// contract. These three cover the composites a consumer actually hits: a pre-checked disabled
// consent box, a checked box inside an errored fieldset, and a disabled box inside one.
export const DisabledChecked: Story = {
  tags: ['!dev', '!autodocs'],
  args: { label: 'Valittu, pois käytöstä', checked: true, disabled: true },
  render: (args) => <Checkbox {...args} />,
  play: async ({ canvasElement }) => {
    const checkboxInput = within(canvasElement).getByRole('checkbox') as HTMLInputElement;
    await expect(checkboxInput).toHaveAttribute('data-disabled', 'true');
    await expect(checkboxInput).not.toHaveAttribute('data-checked');
    const path = checkboxInput.parentElement?.querySelector('svg path:nth-of-type(2)');
    // Figma disabled state = Neutral/300 (#c9c9ce), overriding the checked blue.
    await expect(getComputedStyle(path as Element).fill).toBe('rgb(201, 201, 206)');
  },
};

export const ErrorChecked: Story = {
  tags: ['!dev', '!autodocs'],
  args: { label: 'Valittu, virhe', checked: true, error: true },
  render: (args) => <Checkbox {...args} />,
  play: async ({ canvasElement }) => {
    const checkboxInput = within(canvasElement).getByRole('checkbox') as HTMLInputElement;
    await expect(checkboxInput).toHaveAttribute('data-error', 'true');
    await expect(checkboxInput).not.toHaveAttribute('data-checked');
    const path = checkboxInput.parentElement?.querySelector('svg path:nth-of-type(2)');
    // Figma error state = Red/300 (#ae1e20), overriding the checked blue.
    await expect(getComputedStyle(path as Element).fill).toBe('rgb(174, 30, 32)');
  },
};

// `disabled` outranks `error`: a control the user cannot interact with should read as inert
// rather than as something they are being asked to fix. This is also the only self-consistent
// option — the label below keys off `inputProps.disabled` directly and always greys out, so an
// error-red icon beside a greyed label would render the control half-disabled.
export const ErrorDisabled: Story = {
  tags: ['!dev', '!autodocs'],
  args: { label: 'Virhe, pois käytöstä', error: true, disabled: true },
  render: (args) => <Checkbox {...args} />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const checkboxInput = canvas.getByRole('checkbox') as HTMLInputElement;
    await expect(checkboxInput).toHaveAttribute('data-disabled', 'true');
    await expect(checkboxInput).not.toHaveAttribute('data-error');
    const path = checkboxInput.parentElement?.querySelector('svg path');
    // Figma disabled state = Neutral/300 (#c9c9ce), overriding the error red.
    await expect(getComputedStyle(path as Element).fill).toBe('rgb(201, 201, 206)');
    // ...and the icon agrees with the label, which greys out on `disabled` regardless.
    await expect(getComputedStyle(canvas.getByText('Virhe, pois käytöstä')).color).toBe(
      'rgb(104, 104, 114)'
    );
  },
};

const fillOfInput = (input: HTMLElement) =>
  getComputedStyle(input.parentElement?.querySelector('svg path:last-of-type') as Element).fill;

// A native `<fieldset disabled>` disables its controls without a `disabled` prop on them, so the
// look has to follow the input's `:disabled` state rather than a prop-derived attribute.
export const InDisabledFieldset: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <Fieldset legend="Ryhmä pois käytöstä" disabled>
      <Checkbox label="Valitsematon" />
      <Checkbox label="Valmiiksi valittu" defaultChecked />
    </Fieldset>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    for (const input of canvas.getAllByRole('checkbox')) {
      await expect(fillOfInput(input)).toBe('rgb(201, 201, 206)');
    }
    for (const text of ['Valitsematon', 'Valmiiksi valittu']) {
      await expect(getComputedStyle(canvas.getByText(text)).color).toBe('rgb(104, 104, 114)');
    }
  },
};

export const ErrorInDisabledFieldset: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <Fieldset legend="Ryhmä pois käytöstä" disabled>
      <Checkbox label="Virheellinen" error />
    </Fieldset>
  ),
  play: async ({ canvasElement }) => {
    await expect(fillOfInput(within(canvasElement).getByRole('checkbox'))).toBe(
      'rgb(201, 201, 206)'
    );
  },
};

// Static docs example: a realistic partial-selection "select all" pattern at rest. Kept
// separate from the interaction-test story below so viewing it in the docs page doesn't
// trigger a `play` function that clicks through every state and lands on "all unchecked".
export const SelectAll: Story = {
  render: () => <SelectAllExample />,
};

export const SelectAllStateTransitions: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => <SelectAllExample />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const [selectAll, item1, item2, item3] = canvas.getAllByRole('checkbox') as HTMLInputElement[];

    // Starts with only the first item checked: partial selection.
    await expect(selectAll.indeterminate).toBe(true);
    await expect(selectAll.checked).toBe(false);
    await expect(selectAll.getAttribute('aria-checked')).toBe('mixed');

    // Clicking "Valitse kaikki" while indeterminate selects every item (not deselect).
    await userEvent.click(selectAll);
    await expect(selectAll.indeterminate).toBe(false);
    await expect(selectAll.checked).toBe(true);
    await expect(selectAll.getAttribute('aria-checked')).toBeNull();
    await expect(item1.checked).toBe(true);
    await expect(item2.checked).toBe(true);
    await expect(item3.checked).toBe(true);

    // Clicking "Valitse kaikki" again while fully checked deselects every item.
    await userEvent.click(selectAll);
    await expect(selectAll.indeterminate).toBe(false);
    await expect(selectAll.checked).toBe(false);
    await expect(item1.checked).toBe(false);
    await expect(item2.checked).toBe(false);
    await expect(item3.checked).toBe(false);

    // Checking one item returns the parent to partial selection.
    await userEvent.click(item1);
    await expect(selectAll.indeterminate).toBe(true);
    await expect(selectAll.checked).toBe(false);

    // Checking the remaining items resolves the parent to fully checked.
    await userEvent.click(item2);
    await userEvent.click(item3);
    await expect(selectAll.indeterminate).toBe(false);
    await expect(selectAll.checked).toBe(true);

    // Unchecking one item returns the parent to indeterminate.
    await userEvent.click(item1);
    await expect(selectAll.indeterminate).toBe(true);
    await expect(selectAll.checked).toBe(false);

    // Unchecking all items resolves the parent to fully unchecked.
    await userEvent.click(item2);
    await userEvent.click(item3);
    await expect(selectAll.indeterminate).toBe(false);
    await expect(selectAll.checked).toBe(false);
  },
};

export const RichLabel: Story = {
  args: {
    label: (
      <span>
        Hyväksyn <strong>kaikki</strong> evästeet
      </span>
    ),
  },
  render: (args) => {
    const [, updateArgs] = useArgs();
    const checked = Boolean(args.checked);
    const handleClick = (e: any) => {
      updateArgs({ checked: !checked });
      try {
        (args as any).onChange?.(!checked);
      } catch {}
      try {
        (args as any).onClick?.(e);
      } catch {}
    };
    return <Checkbox {...args} checked={checked} onClick={handleClick} />;
  },
};

// ── Dev-warning tests (verifies #124's fix: a controlled Checkbox that only
// wires `onClick` doesn't log React's "checked without onChange" warning, and
// that a caller's own `onChange` still fires — the fix's `onChange` handler
// must forward, not swallow, it) ─────────────────────────────────────────────

// Captures console.error calls for the dev-warning test below.
let capturedConsoleErrors: string[] = [];

// The un-patched `console.error`, captured once at module scope. Deliberately *not* re-read inside
// the patch: if a story aborted mid-play (timeout, cancelled run) its cleanup would never run, and
// a second patch would then capture the previous stub as "original" — leaving `console.error`
// broken for the rest of the browser session.
const nativeConsoleError = console.error;

const captureConsoleErrors = () => {
  capturedConsoleErrors = [];
  console.error = (...messageArgs: unknown[]) => {
    capturedConsoleErrors.push(String(messageArgs[0]));
    // Still forward, so an unrelated React error raised during the story stays visible in CI
    // output instead of being swallowed by the capture.
    nativeConsoleError(...messageArgs);
  };
  return () => {
    console.error = nativeConsoleError;
  };
};

export const ControlledWithoutOnChangeDoesNotWarn: Story = {
  tags: ['!dev', '!autodocs'],
  // Rendered without spreading `args` so meta's `onChange: { action: 'changed' }` argType
  // (which auto-populates an `onChange` arg via the actions addon) can't mask the bug being
  // tested: a caller wiring only `onClick`, with no `onChange` at all, on a controlled Checkbox.
  render: () => <Checkbox label="Ohjattu vaihtoehto" checked={true} onClick={() => {}} />,
  beforeEach: captureConsoleErrors,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    // Positive control first. Every assertion below is of the form "no captured error matches",
    // which an empty array satisfies — so without this the story would report green if the patch
    // never applied, if `beforeEach` were dropped, or if React reworded the message. Prove the
    // capture is live before trusting its silence.
    const sentinel = 'checkbox-capture-sentinel';
    console.error(sentinel);
    await expect(capturedConsoleErrors).toContain(sentinel);

    // React's warning (if any) logs on this initial mount render already, before the click below.
    await expect(capturedConsoleErrors.some((m) => /provided a `checked` prop/.test(m))).toBe(
      false
    );
    // ...and must stay silent across the update render a click causes, too.
    await userEvent.click(canvas.getByRole('checkbox'));
    await expect(capturedConsoleErrors.some((m) => /provided a `checked` prop/.test(m))).toBe(
      false
    );
  },
};

const onChangeSpy = fn();

export const ControlledForwardsCallerOnChange: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <Checkbox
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
    await userEvent.click(within(canvasElement).getByRole('checkbox'));
    await expect(onChangeSpy).toHaveBeenCalledTimes(1);
    // Forwarded with the event, not called bare: the handler has to pass its argument through.
    await expect(onChangeSpy).toHaveBeenCalledWith(
      expect.objectContaining({ target: within(canvasElement).getByRole('checkbox') })
    );
  },
};

// A JS consumer (this package ships to plain-JS consumers too) can move a controlled `checked`
// back to `null` as a "no value yet" idiom. `null` is not `undefined`, so the controlled-sync
// guard accepts it and it reaches `useState` — where it must be coerced to a boolean. Uncoerced,
// it lands on the native input as `checked={null}`, which React reads as *no* `checked` prop:
// the input silently stops being controlled, React stops writing its value, and it warns.
function NullableControlledExample() {
  const [value, setValue] = useState<boolean | null>(true);

  return (
    <>
      <Checkbox label="Tyhjennettävä vaihtoehto" checked={value as boolean} onClick={() => {}} />
      <button type="button" onClick={() => setValue(null)}>
        Tyhjennä
      </button>
    </>
  );
}

export const ControlledCheckedClearedToNull: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => <NullableControlledExample />,
  beforeEach: captureConsoleErrors,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const checkboxInput = canvas.getByRole('checkbox') as HTMLInputElement;

    // Positive control: prove the capture is live before trusting the silence below.
    const sentinel = 'nullable-checked-capture-sentinel';
    console.error(sentinel);
    await expect(capturedConsoleErrors).toContain(sentinel);

    await expect(checkboxInput.checked).toBe(true);

    await userEvent.click(canvas.getByRole('button', { name: 'Tyhjennä' }));

    // Cleared to a falsy value, so the control reads unchecked and stays controlled.
    await expect(checkboxInput.checked).toBe(false);
    await expect(checkboxInput).not.toHaveAttribute('data-checked');
    await expect(
      capturedConsoleErrors.some((m) => /controlled input to be uncontrolled/.test(m))
    ).toBe(false);
  },
};

// ── Verifies #122's fix: an uncontrolled Checkbox (no `checked` prop at all) must not trip
// React's "Too many re-renders" limit. Rendered without spreading `args`, since meta's
// `checked: false` default would otherwise mask the bug by always providing a `checked` prop.
export const UncontrolledDoesNotExceedRerenderLimit: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => <Checkbox label="Ohjaamaton vaihtoehto" />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    // Queried by accessible name, not bare role: the input carries no `aria-label`, so its whole
    // name comes from the `htmlFor`/`id` pairing. A bare `getByRole('checkbox')` matches a
    // nameless input just as happily, and addon-a11y runs with `test: 'todo'`.
    const checkboxInput = canvas.getByRole('checkbox', {
      name: 'Ohjaamaton vaihtoehto',
    }) as HTMLInputElement;
    await expect(checkboxInput.checked).toBe(false);
    await userEvent.click(checkboxInput);
    await expect(checkboxInput.checked).toBe(true);
    // The same pairing is what makes the label clickable.
    await userEvent.click(canvas.getByText('Ohjaamaton vaihtoehto'));
    await expect(checkboxInput.checked).toBe(false);
  },
};

// Verifies `defaultChecked` (the standard React prop for uncontrolled initial state) is honored,
// not silently dropped by the `checked`+`defaultChecked` conflict on the underlying native input.
export const UncontrolledDefaultCheckedIsHonored: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => <Checkbox label="Ohjaamaton vaihtoehto" defaultChecked />,
  play: async ({ canvasElement }) => {
    const checkboxInput = within(canvasElement).getByRole('checkbox') as HTMLInputElement;
    await expect(checkboxInput.checked).toBe(true);
    await userEvent.click(checkboxInput);
    await expect(checkboxInput.checked).toBe(false);
  },
};

// Verifies #123's fix: Checkbox's label uses the same `typography.p2` body-text style as
// RadioButton's label, instead of falling back to the browser's ambient inherited font.
export const LabelUsesBodyTypography: Story = {
  tags: ['!dev', '!autodocs'],
  args: { label: 'Leipätekstin kokoinen nimi' },
  render: (args) => <Checkbox {...args} />,
  play: async ({ canvasElement }) => {
    const label = within(canvasElement).getByText('Leipätekstin kokoinen nimi');
    const style = getComputedStyle(label);
    // 18px is `typography.p2` at lg and up; it is 16px at md and 14px below that. The browser-mode
    // runner has no pinned viewport, so this rides on Playwright's 1280 default — see issue #126.
    await expect(style.fontSize).toBe('18px');
    await expect(style.color).toBe('rgb(45, 45, 50)');
  },
};

// ── Vetoed-click tests: a caller can cancel a checkbox toggle with `preventDefault()` in its own
// `onClick`, the standard native pattern (e.g. behind a confirmation prompt). Because Checkbox
// fakes the toggle in its click handler rather than leaving it to the browser, ignoring the veto
// used to leave React state and the DOM permanently split — icon checked, input unchecked, and the
// field missing from a form submit. ────────────────────────────────────────────────────────────

const vetoClick = (e: MouseEvent<HTMLInputElement>) => e.preventDefault();

// The same veto issued on the underlying native event. React's synthetic `defaultPrevented` is a
// copy taken at construction, so this path never sets it — but the browser still cancels the
// activation, so the toggle has to be skipped just the same.
const nativeVetoClick = (e: MouseEvent<HTMLInputElement>) => e.nativeEvent.preventDefault();

export const VetoedClickDoesNotToggle: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => <Checkbox label="Ohjaamaton vaihtoehto" onClick={vetoClick} />,
  play: async ({ canvasElement }) => {
    const checkboxInput = within(canvasElement).getByRole('checkbox') as HTMLInputElement;
    await userEvent.click(checkboxInput);
    // The DOM value the browser reverted...
    await expect(checkboxInput.checked).toBe(false);
    // ...and the internal state the icon renders from, which `data-checked` reflects.
    await expect(checkboxInput).not.toHaveAttribute('data-checked');
  },
};

export const NativeVetoedClickDoesNotToggle: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => <Checkbox label="Ohjaamaton vaihtoehto" onClick={nativeVetoClick} />,
  play: async ({ canvasElement }) => {
    const checkboxInput = within(canvasElement).getByRole('checkbox') as HTMLInputElement;
    await userEvent.click(checkboxInput);
    // The DOM value the browser reverted via its canceled-activation steps...
    await expect(checkboxInput.checked).toBe(false);
    // ...and the internal state, which must not have toggled out from under it.
    await expect(checkboxInput).not.toHaveAttribute('data-checked');
  },
};

export const VetoedClickPreservesIndeterminate: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => <Checkbox label="Ohjaamaton vaihtoehto" indeterminate onClick={vetoClick} />,
  play: async ({ canvasElement }) => {
    const checkboxInput = within(canvasElement).getByRole('checkbox') as HTMLInputElement;
    await userEvent.click(checkboxInput);
    // A vetoed click causes no re-render, so the effect that re-asserts `indeterminate` doesn't
    // run — the browser's canceled-activation steps have to have restored it on their own.
    await expect(checkboxInput.indeterminate).toBe(true);
  },
};

const vetoedOnChangeSpy = fn();

export const VetoedClickDoesNotFireOnChange: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <Checkbox label="Ohjaamaton vaihtoehto" onClick={vetoClick} onChange={vetoedOnChangeSpy} />
  ),
  beforeEach: () => {
    vetoedOnChangeSpy.mockClear();
  },
  play: async ({ canvasElement }) => {
    await userEvent.click(within(canvasElement).getByRole('checkbox'));
    await expect(vetoedOnChangeSpy).not.toHaveBeenCalled();
  },
};

// ── Form-reset tests. These drive the Reset button with Vitest's browser-mode `userEvent`, which
// issues a real CDP click, instead of the `storybook/test` one, which dispatches from JS. The
// distinction is the whole point: the reset event fires before the browser restores control
// values, and after a listener invoked from a *browser-originated* dispatch returns, the microtask
// checkpoint runs before that restore too. A synthetic click keeps JS on the stack and hides that
// ordering entirely — under `storybook/test` these stories pass against a Checkbox whose reset
// sync is a `queueMicrotask`, which is broken for every real user.
//
// `vitest/browser` only resolves inside browser-mode test runs, so it is imported dynamically and
// these stories are hidden from the Storybook dev sidebar. ─────────────────────────────────────

const trustedUserEvent = async () => (await import('vitest/browser')).userEvent;

function UncontrolledResetExample() {
  return (
    <form>
      <Checkbox name="agree" label="Ohjaamaton vaihtoehto" defaultChecked />
      <button type="reset">Palauta</button>
    </form>
  );
}

export const FormResetRestoresDefaultChecked: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => <UncontrolledResetExample />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const click = await trustedUserEvent();
    const checkboxInput = canvas.getByRole('checkbox') as HTMLInputElement;

    // The content attribute the browser resets from. React derives this one from the `checked`
    // prop, which the component seeds from `defaultChecked` — so this is a precondition for the
    // reset below, not a net for the `defaultChecked` effect (that effect only carries a *later*
    // change through).
    await expect(checkboxInput.defaultChecked).toBe(true);

    await click.click(checkboxInput);
    await expect(checkboxInput.checked).toBe(false);

    await click.click(canvas.getByRole('button', { name: 'Palauta' }));
    await waitFor(async () => {
      await expect(checkboxInput.checked).toBe(true);
      // ...and the internal state resynced, so the icon matches the reset input.
      await expect(checkboxInput).toHaveAttribute('data-checked', 'true');
    });
    await expect(new FormData(checkboxInput.form!).get('agree')).toBe('on');
  },
};

function LateFormExample() {
  const [formRendered, setFormRendered] = useState(false);

  return (
    <>
      <Checkbox name="agree" label="Ohjaamaton vaihtoehto" defaultChecked form="late-form" />
      <button type="button" onClick={() => setFormRendered(true)}>
        Lisää lomake
      </button>
      {formRendered && (
        <form id="late-form">
          <button type="reset">Palauta</button>
        </form>
      )}
    </>
  );
}

// Form membership follows the `form` attribute, so a Checkbox can join a form well after it
// mounts — a modal or wizard step whose `<form>` renders later. Resolving `input.form` once when
// the reset listener subscribes would leave this Checkbox permanently unsynced, with no signal.
export const FormResetWorksWhenFormMountsLater: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => <LateFormExample />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const click = await trustedUserEvent();
    const checkboxInput = canvas.getByRole('checkbox') as HTMLInputElement;

    // No form exists yet at mount.
    await expect(checkboxInput.form).toBeNull();

    await click.click(checkboxInput);
    await expect(checkboxInput.checked).toBe(false);

    await click.click(canvas.getByRole('button', { name: 'Lisää lomake' }));
    await expect(checkboxInput.form).not.toBeNull();

    await click.click(canvas.getByRole('button', { name: 'Palauta' }));
    await waitFor(async () => {
      await expect(checkboxInput.checked).toBe(true);
      await expect(checkboxInput).toHaveAttribute('data-checked', 'true');
    });
  },
};

function ChangingDefaultCheckedExample() {
  const [initiallyAgreed, setInitiallyAgreed] = useState(true);

  return (
    <form>
      <Checkbox name="agree" label="Ohjaamaton vaihtoehto" defaultChecked={initiallyAgreed} />
      <button type="button" onClick={() => setInitiallyAgreed(false)}>
        Vaihda oletus
      </button>
      <button type="reset">Palauta</button>
    </form>
  );
}

// React applies `defaultChecked` only while `checked` is absent, and this component always passes
// `checked` — so a `defaultChecked` that changes after mount reaches the DOM only via the effect
// that writes the property imperatively. Without it the reset below restores the mount-time value.
export const FormResetUsesLatestDefaultChecked: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => <ChangingDefaultCheckedExample />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const click = await trustedUserEvent();
    const checkboxInput = canvas.getByRole('checkbox') as HTMLInputElement;

    await expect(checkboxInput.defaultChecked).toBe(true);

    await click.click(canvas.getByRole('button', { name: 'Vaihda oletus' }));
    await expect(checkboxInput.defaultChecked).toBe(false);
    // The live value is untouched by a change of default; only a reset consults it.
    await expect(checkboxInput.checked).toBe(true);

    await click.click(canvas.getByRole('button', { name: 'Palauta' }));
    await waitFor(async () => {
      await expect(checkboxInput.checked).toBe(false);
      await expect(checkboxInput).not.toHaveAttribute('data-checked');
    });
  },
};

function ControlledResetExample() {
  const [checked, setChecked] = useState(true);

  return (
    <form>
      <Checkbox
        name="agree"
        label="Ohjattu vaihtoehto"
        checked={checked}
        onClick={() => setChecked(!checked)}
      />
      <button type="reset">Palauta</button>
    </form>
  );
}

export const FormResetKeepsControlledValue: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => <ControlledResetExample />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const click = await trustedUserEvent();
    const checkboxInput = canvas.getByRole('checkbox') as HTMLInputElement;

    // A controlled Checkbox passes no `defaultChecked`, so the reset baseline is the one React
    // derived from `checked` at mount. The `defaultChecked` effect must leave it alone rather
    // than clearing it.
    await expect(checkboxInput.defaultChecked).toBe(true);

    // Move the parent off its initial value first, so the assertions below can't be satisfied by
    // a reset that simply never happened.
    await click.click(checkboxInput);
    await expect(checkboxInput.checked).toBe(false);
    await expect(checkboxInput).not.toHaveAttribute('data-checked');

    await click.click(canvas.getByRole('button', { name: 'Palauta' }));
    // The parent still says unchecked, so the reset must not desync the DOM from it — including
    // by restoring the `checked` content attribute React derived at mount.
    await waitFor(async () => {
      await expect(checkboxInput.checked).toBe(false);
    });
    await expect(checkboxInput).not.toHaveAttribute('data-checked');
  },
};

// ── aria-invalid (#197) ──────────────────────────────────────────────────────

export const ErrorSetsAriaInvalid: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => <Checkbox label="Vaihtoehto" error />,
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole('checkbox')).toHaveAttribute(
      'aria-invalid',
      'true'
    );
  },
};

export const ErrorDisabledNotInvalid: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => <Checkbox label="Vaihtoehto" error disabled />,
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole('checkbox')).not.toHaveAttribute('aria-invalid');
  },
};

export const CallerAriaInvalidWins: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => <Checkbox label="Vaihtoehto" error aria-invalid={false} />,
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole('checkbox')).toHaveAttribute(
      'aria-invalid',
      'false'
    );
  },
};

// ── Wrapping label (#196) ────────────────────────────────────────────────────

const longLabel =
  'Hyväksyn henkilötietojeni käsittelyn Tampereen kaupungin asiakasrekisterissä tietosuojaselosteen mukaisesti';

export const WrappingLabelDoesNotOverlap: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <Flex direction="column" gap={16} w={200}>
      <Checkbox label={longLabel} />
      <Checkbox label="Toinen" />
    </Flex>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const label = canvas.getByText(longLabel);
    const secondInput = canvas.getByRole('checkbox', { name: 'Toinen' });
    await expect(label.getBoundingClientRect().bottom).toBeLessThanOrEqual(
      secondInput.getBoundingClientRect().top
    );
    await expect(label.clientHeight).toBe(label.scrollHeight);
  },
};

export const WrappingLabelAlignsToFirstLine: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <Flex direction="column" w={200}>
      <Checkbox label={longLabel} />
    </Flex>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const input = canvas.getByRole('checkbox');
    const label = canvas.getByText(longLabel);
    const lineHeight = parseFloat(getComputedStyle(label).lineHeight);
    const firstLineCentre = label.getBoundingClientRect().top + lineHeight / 2;
    const inputCentre =
      input.getBoundingClientRect().top + input.getBoundingClientRect().height / 2;
    await expect(Math.abs(firstLineCentre - inputCentre)).toBeLessThanOrEqual(0.5);
  },
};

export const SingleLineHeightUnchanged: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => <Checkbox label="Vaihtoehto" />,
  play: async ({ canvasElement }) => {
    const label = within(canvasElement).getByText('Vaihtoehto');
    // The row, not the label: the label's own box is one line tall and is offset by a margin so
    // that line centres on the 24px input.
    await expect(label.parentElement!.getBoundingClientRect().height).toBe(24);
  },
};
