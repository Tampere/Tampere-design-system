import { type ReactNode, useState } from 'react';
import { Portal, Stack } from '@mantine/core';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, screen, waitFor } from 'storybook/test';
import {
  Table,
  TableBody,
  TableCell,
  TableFooter,
  TableHeader,
  TableHeaderCell,
  TableRow,
} from './Table';
import { Button } from '../Button';
import { Checkbox } from '../Checkbox';
import { Pagination } from '../Pagination';
// react hooks not required here; story pagination state is managed via Storybook args
import { useArgs } from '@storybook/client-api';

const meta = {
  argTypes: {
    children: { control: 'text' },
  },
  args: {
    children: 'Taulukon sisältö',
  },
  component: Table,
} satisfies Meta<typeof Table>;

export default meta;
type Story = StoryObj<typeof meta>;

const testOnly = ['!dev', '!autodocs'];

const columns = [
  'Kellonaika',
  'Maanantai',
  'Tiistai',
  'Keskiviikko',
  'Torstai',
  'Perjantai',
  'Lauantai',
  'Sunnuntai',
];

const rows = [
  '09:00-11:00',
  '11:00-13:00',
  '13:00-16:00',
  '16:00-17:00',
  '17:00-18:00',
  '18:00-20:00',
  '20:00-22:00',
];

export const Primary: Story = {
  args: {},
  render: () => {
    const [storyArgs, updateArgs] = useArgs();
    const activePageIndex = storyArgs.activePageIndex ?? 0;
    const pageSize = 5; // Number of rows per page
    const pageCount = Math.ceil(rows.length / pageSize);

    const emptyRows =
      activePageIndex > 0 ? Math.max(0, (1 + activePageIndex) * pageSize - rows.length) : 0;

    return (
      <Stack style={{ overflow: 'auto' }}>
        <Table>
          <TableHeader title={'Viikkokalenteri'}>
            <TableRow>
              {columns.map((column, index) => (
                <TableHeaderCell key={index} scope={index === 0 ? 'row' : 'col'}>
                  {column}
                </TableHeaderCell>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows
              .slice(activePageIndex * pageSize, activePageIndex * pageSize + pageSize)
              .map((row, index) => (
                <TableRow key={activePageIndex * pageSize + index}>
                  <TableHeaderCell
                    style={{ width: 'fit-content', whiteSpace: 'nowrap' }}
                    scope="row"
                  >
                    {row}
                  </TableHeaderCell>
                  <TableCell>Vapaata</TableCell>
                  <TableCell>Vapaata</TableCell>
                  <TableCell>Varattu</TableCell>
                  <TableCell>Vapaata</TableCell>
                  <TableCell>Vapaata</TableCell>
                  <TableCell>Vapaata</TableCell>
                  <TableCell>Vapaata</TableCell>
                </TableRow>
              ))}
            {emptyRows > 0 && (
              <>
                <TableRow style={{ height: 54 * emptyRows }}>
                  <TableCell colSpan={rows.length + 1} />
                </TableRow>
              </>
            )}
          </TableBody>
        </Table>
        <TableFooter
          style={{
            justifyContent: 'center',
            position: 'sticky',
            bottom: 0,
            left: 0,
          }}
          variant="div"
          aria-label="Sivutus"
        >
          <Pagination
            leftButtonLabel="Edellinen"
            rightButtonLabel="Seuraava"
            pageCount={pageCount}
            activePageIndex={activePageIndex}
            getAriaLabelForButton={(index) => `Sivu ${String(index + 1)} / ${String(pageCount)}`}
            onPageChange={(newPage) => {
              updateArgs({ activePageIndex: newPage });
            }}
          />
        </TableFooter>
      </Stack>
    );
  },
};

const people = [
  { name: 'Matti Meikäläinen', unit: 'Kirjastopalvelut' },
  { name: 'Maija Mallikas', unit: 'Liikuntapalvelut' },
  { name: 'Teppo Testaaja', unit: 'Museopalvelut' },
];

function SelectableTable({
  renderAction,
  onRowClick,
}: {
  renderAction?: (name: string) => ReactNode;
  onRowClick?: () => void;
}) {
  const [selectedNames, setSelectedNames] = useState<string[]>([]);

  return (
    <Table>
      <TableHeader title="Henkilöstö">
        <TableRow>
          <TableHeaderCell scope="col">Valinta</TableHeaderCell>
          <TableHeaderCell scope="col">Nimi</TableHeaderCell>
          <TableHeaderCell scope="col">Yksikkö</TableHeaderCell>
          {renderAction && <TableHeaderCell scope="col">Toiminnot</TableHeaderCell>}
        </TableRow>
      </TableHeader>
      <TableBody>
        {people.map(({ name, unit }) => {
          const selected = selectedNames.includes(name);
          const setSelected = (next: boolean) =>
            setSelectedNames((names) =>
              next ? [...names, name] : names.filter((other) => other !== name)
            );

          return (
            <TableRow
              key={name}
              selected={selected}
              onSelectedChange={(next) => {
                onRowClick?.();
                setSelected(next);
              }}
            >
              <TableCell>
                <Checkbox
                  label={`Valitse ${name}`}
                  checked={selected}
                  onChange={(event) => setSelected(event.currentTarget.checked)}
                />
              </TableCell>
              <TableCell>{name}</TableCell>
              <TableCell>{unit}</TableCell>
              {renderAction && <TableCell>{renderAction(name)}</TableCell>}
            </TableRow>
          );
        })}
      </TableBody>
    </Table>
  );
}

export const SelectableRows: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Every selectable row needs a control of its own, such as a checkbox named after the row. Clicking elsewhere on the row is only a shortcut for mouse users.',
      },
    },
  },
  render: () => <SelectableTable />,
};

const expectSelected = async (checkbox: HTMLElement, selected: boolean) => {
  const row = checkbox.closest('tr');
  await waitFor(() => expect(row).toHaveAttribute('aria-selected', String(selected)));
  await expect((checkbox as HTMLInputElement).checked).toBe(selected);
  if (selected) await expect(row).toHaveClass('selected');
  else await expect(row).not.toHaveClass('selected');
};

export const SelectableRowsKeyboard: Story = {
  tags: testOnly,
  render: () => <SelectableTable />,
  play: async ({ canvas, userEvent }) => {
    for (const { name } of people) {
      const checkbox = canvas.getByRole('checkbox', { name: `Valitse ${name}` });
      await userEvent.tab();
      await expect(checkbox).toHaveFocus();
      await userEvent.keyboard(' ');
      await expectSelected(checkbox, true);
      await userEvent.keyboard(' ');
      await expectSelected(checkbox, false);
    }
  },
};

const onRowClick = fn();

export const SelectableRowsClick: Story = {
  tags: testOnly,
  render: () => <SelectableTable onRowClick={onRowClick} />,
  play: async ({ canvas, userEvent }) => {
    const checkbox = canvas.getByRole('checkbox', { name: 'Valitse Matti Meikäläinen' });
    const targets = [
      // The row must stay out of these: the checkbox already changes the selection.
      { target: checkbox, rowClicks: 0 },
      { target: canvas.getByText('Valitse Matti Meikäläinen'), rowClicks: 0 },
      { target: canvas.getByRole('cell', { name: 'Matti Meikäläinen' }), rowClicks: 1 },
      { target: checkbox.closest('td')!, rowClicks: 1 },
    ];

    for (const { target, rowClicks } of targets) {
      for (const selected of [true, false]) {
        onRowClick.mockClear();
        await userEvent.click(target);
        await expectSelected(checkbox, selected);
        await expect(onRowClick).toHaveBeenCalledTimes(rowClicks);
      }
    }
  },
};

export const SelectableRowsWithActions: Story = {
  tags: testOnly,
  render: () => (
    <SelectableTable
      renderAction={(name) => (
        <>
          <Button aria-label={`Muokkaa: ${name}`}>Muokkaa</Button>
          <a href="#avaa" aria-label={`Avaa: ${name}`} onClick={(event) => event.preventDefault()}>
            Avaa
          </a>
          <span role="button" tabIndex={0} aria-label={`Poista: ${name}`}>
            Poista
          </span>
          {/* React bubbles a portal's clicks to the row even though the DOM doesn't. */}
          <Portal>
            <p>Ikkuna: {name}</p>
          </Portal>
        </>
      )}
    />
  ),
  play: async ({ canvas, userEvent }) => {
    const checkbox = canvas.getByRole('checkbox', { name: 'Valitse Matti Meikäläinen' });

    for (const target of [
      canvas.getByRole('button', { name: 'Muokkaa: Matti Meikäläinen' }),
      canvas.getByRole('link', { name: 'Avaa: Matti Meikäläinen' }),
      canvas.getByRole('button', { name: 'Poista: Matti Meikäläinen' }),
      await screen.findByText('Ikkuna: Matti Meikäläinen'),
    ]) {
      await userEvent.click(target);
      await expectSelected(checkbox, false);
    }
  },
};

export const SelectableRowWithTabIndex: Story = {
  tags: testOnly,
  render: () => {
    const [selected, setSelected] = useState(false);
    return (
      <Table>
        <TableBody>
          <TableRow tabIndex={-1} selected={selected} onSelectedChange={setSelected}>
            <TableCell>
              <Checkbox
                label="Valitse rivi"
                checked={selected}
                onChange={(event) => setSelected(event.currentTarget.checked)}
              />
            </TableCell>
            <TableCell tabIndex={-1}>Solu</TableCell>
          </TableRow>
        </TableBody>
      </Table>
    );
  },
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('cell', { name: 'Solu' }));
    await expectSelected(canvas.getByRole('checkbox'), true);
  },
};
