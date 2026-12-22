import { useState, useRef } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import {
  within,
  userEvent,
  waitFor,
  waitForElementToBeRemoved,
  screen,
} from '@storybook/testing-library';
import { expect, fn } from 'storybook/test';

import { SearchField, SearchFieldData } from './SearchField';

const meta: Meta<typeof SearchField> = {
  argTypes: {
    data: { control: 'object' },
    onSearch: { action: 'searched' },
    onChange: { action: 'changed' },

    inputLabel: { control: 'text', description: 'Input label (visible)' },
    placeholder: { control: 'text', description: 'Placeholder text' },
    helperText: { control: 'text', description: 'Helper/description text' },
    error: { control: 'text', description: 'Error text (shows error state)' },
    disabled: { control: 'boolean' },
    required: { control: 'boolean' },
    showSearchIcon: { control: 'boolean', description: 'Show left search icon' },
    showClearButton: { control: 'boolean', description: 'Show clear button when non-empty' },
    clearButtonLabel: { control: 'text', description: 'aria-label for clear button' },
    searchButtonLabel: { control: 'text', description: 'aria-label for search trigger button' },
  },
  args: {
    data: [],
    inputLabel: 'Hae',
    placeholder: '',
    helperText: '',
    error: '',
    disabled: false,
    required: false,
    showSearchIcon: false,
    showClearButton: false,
    clearButtonLabel: 'Tyhjennä',
    searchButtonLabel: 'Hae',
  },
  component: SearchField,
};

export default meta;
type Story = StoryObj<typeof meta>;

/**
 * A basic story demonstrating the SearchField component with static data.
 */
export const Primary: Story = {
  args: {
    inputLabel: 'Osoite, kiinteistö-, lupa- tai rakennustunnus',
    data: [
      { value: 'pellavatehtaankatu', label: 'Pellavatehtaankatu' },
      { value: 'pirkankatu', label: 'Pirkankatu' },
      { value: 'pispalan-valtatie', label: 'Pispalan valtatie' },
      { value: 'paatie', label: 'Päätie' },
      { value: 'pohjolankatu', label: 'Pohjolankatu' },
      { value: 'puuvillatehtaankatu', label: 'Puuvillatehtaankatu' },
      { value: 'puutarhakatu', label: 'Puutarhakatu' },
      { value: 'pellervonkatu', label: 'Pellervonkatu' },
      { value: 'pappilankatu', label: 'Pappilankatu' },
      { value: 'peltokatu', label: 'Peltokatu' },
    ],
    clearButtonLabel: 'Tyhjennä',
    onSearch: () => {},
    onChange: () => {},
  },
  render: (args) => <SearchField {...args} />,
};

/**
 * Types for GitHub API responses
 */
interface GithubUser {
  login: string;
  id: number;
  avatar_url: string;
  html_url: string;
}

interface GithubRepo {
  id: number;
  full_name: string;
  html_url: string;
  owner: {
    login: string;
  };
}

interface GithubUserSearchResponse {
  total_count: number;
  incomplete_results: boolean;
  items: GithubUser[];
}

interface GithubRepoSearchResponse {
  total_count: number;
  incomplete_results: boolean;
  items: GithubRepo[];
}

interface SearchResult extends SearchFieldData {
  type: 'user' | 'repo' | 'error' | 'noResults';
  data: GithubUser | GithubRepo;
}

type GithubFetch = (url: string) => Promise<Response>;

const jsonResponse = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });

const stubUser: GithubUser = {
  login: 'tampere',
  id: 1,
  avatar_url: '',
  html_url: 'https://github.com/tampere',
};

const stubRepo: GithubRepo = {
  id: 2,
  full_name: 'Tampere/Tampere-design-system',
  html_url: 'https://github.com/Tampere/Tampere-design-system',
  owner: { login: 'Tampere' },
};

const stubGithubSearch: GithubFetch = async (url) =>
  jsonResponse({
    total_count: 1,
    incomplete_results: false,
    items: url.includes('/search/users') ? [stubUser] : [stubRepo],
  });

// GitHub's search API allows 10 unauthenticated requests a minute, so stories with a `play`
// function stub it via this parameter; otherwise full-suite runs fail at random (#149).
const stubbedGithubSearch = () => ({ parameters: { githubFetch: fn(stubGithubSearch) } });

/**
 * A story demonstrating searching GitHub users and repositories.
 */
export const GithubSearch: Story = {
  args: {
    inputLabel: 'Hae GitHubin käyttäjiä ja repositorioita',
    placeholder: 'Kirjoita vähintään 3 merkkiä…',
    clearButtonLabel: 'Tyhjennä',
    searchButtonLabel: 'Hae GitHubista',
  },
  render: (args, { parameters }) => {
    const githubFetch: GithubFetch =
      parameters.githubFetch ??
      ((url) => {
        console.warn(
          `SearchField story: no githubFetch stub, calling the live GitHub API (${url})`
        );
        return fetch(url);
      });
    const [searchData, setData] = useState<SearchResult[]>([]);
    const [isLoading, setLoading] = useState(false);
    const [error, setError] = useState<string | undefined>(undefined);

    const typingTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);

    const fetchGithubData = async (query: string) => {
      const userUrl = `https://api.github.com/search/users?q=${encodeURIComponent(query)}+in:login`;
      const repoUrl = `https://api.github.com/search/repositories?q=${encodeURIComponent(query)}+in:name`;

      const [userRes, repoRes] = await Promise.all([githubFetch(userUrl), githubFetch(repoUrl)]);

      if (!userRes.ok || !repoRes.ok) {
        const message =
          userRes.status === 403 || repoRes.status === 403
            ? 'GitHubin hakuraja ylittyi. Yritä uudelleen 30 sekunnin kuluttua.'
            : 'GitHub palautti virheen. Yritä uudelleen 30 sekunnin kuluttua.';
        // Set error state to display in TextField error message
        setError(message);

        // Return an error item to display in the dropdown
        return [
          {
            type: 'error',
            value: 'error',
            label: message,
            data: {},
          } as SearchResult,
        ];
      } else {
        // Clear any previous error
        setError(undefined);
      }

      const [usersData, reposData]: [GithubUserSearchResponse, GithubRepoSearchResponse] =
        await Promise.all([userRes.json(), repoRes.json()]);

      const userResults = usersData.items.map((item) => ({
        type: 'user',
        value: item.login,
        label: item.login,
        data: item,
      })) as SearchResult[];

      const repoResults = reposData.items.map((item) => ({
        type: 'repo',
        value: item.full_name,
        label: item.full_name,
        data: item,
      })) as SearchResult[];

      // Combine user and repo results
      const searhchResults: SearchResult[] = [...userResults, ...repoResults];

      // Sort results alphabetically and limit to 50 items
      // If no results, return a placeholder item
      return searhchResults.length > 0
        ? searhchResults.sort((a, b) => a.label.localeCompare(b.label)).slice(0, 50)
        : [
            {
              type: 'noResults',
              value: 'noResults',
              label: 'Ei hakutuloksia',
              data: {},
            } as SearchResult,
          ];
    };

    const handleChange = (event: React.ChangeEvent<HTMLInputElement> | undefined) => {
      if (typingTimeout.current) {
        clearTimeout(typingTimeout.current);
      }

      const value = event?.target?.value || '';

      if (value.length < 3) {
        setData([]);
        setLoading(false);
        return;
      }

      setLoading(true);

      typingTimeout.current = setTimeout(() => {
        fetchGithubData(value)
          .then(setData)
          .finally(() => setLoading(false));
      }, 300);
    };

    const onSearch = (value: SearchResult) => {
      // Open the selected GitHub user or repository in a new tab
      window.open(value.data.html_url, '_blank');
    };

    return (
      <SearchField
        {...args}
        searchOnItemSelect
        data={searchData}
        onChange={handleChange}
        onSearch={(value) => onSearch(value)}
        onClearClick={() => setData([])}
        isLoading={isLoading}
        error={error}
      />
    );
  },
};

export const ShowsLoadingAfterThreeChars: Story = {
  ...GithubSearch,
  ...stubbedGithubSearch(),
  play: async ({ canvasElement, parameters }) => {
    const canvas = within(canvasElement);
    const input = canvas.getByRole('combobox');

    await userEvent.type(input, 'Tam');
    await expect(screen.queryByRole('progressbar')).toBeInTheDocument();
    await waitForElementToBeRemoved(() => screen.queryByRole('progressbar'), { timeout: 4000 });
    await expect(parameters.githubFetch).toHaveBeenCalled();
  },
};

export const NoLoadingWithTwoChars: Story = {
  ...GithubSearch,
  ...stubbedGithubSearch(),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const input = canvas.getByRole('combobox');

    await userEvent.type(input, 'Ta');
    await expect(screen.queryByRole('progressbar')).not.toBeInTheDocument();
  },
};

export const ShowsSearchResult: Story = {
  ...GithubSearch,
  ...stubbedGithubSearch(),

  play: async ({ canvasElement, parameters }) => {
    const canvas = within(canvasElement);
    const input = canvas.getByRole('combobox');

    await userEvent.type(input, 'Tampere/design');
    await waitFor(() => {
      expect(
        screen.getByRole('option', { name: 'Tampere/Tampere-design-system' })
      ).toBeInTheDocument();
    });
    await expect(parameters.githubFetch).toHaveBeenCalledWith(
      expect.stringContaining('api.github.com/search/repositories?q=Tampere%2Fdesign')
    );
  },
};

export const OpensItemOnSelect: Story = {
  ...GithubSearch,
  ...stubbedGithubSearch(),

  play: async ({ canvasElement }) => {
    window.open = fn();
    const canvas = within(canvasElement);
    const input = canvas.getByRole('combobox');

    await userEvent.type(input, 'Tampere/design');
    await waitFor(() => {
      expect(
        screen.getByRole('option', { name: 'Tampere/Tampere-design-system' })
      ).toBeInTheDocument();
    });
    await userEvent.click(screen.getByText('Tampere/Tampere-design-system'));

    expect(window.open).toHaveBeenCalledWith(stubRepo.html_url, '_blank');
  },
};

export const OpensItemOnEnter: Story = {
  ...GithubSearch,
  ...stubbedGithubSearch(),

  play: async ({ canvasElement }) => {
    window.open = fn();
    const canvas = within(canvasElement);
    const input = canvas.getByRole('combobox');

    await userEvent.type(input, 'Tampere/design');
    await waitFor(() => {
      expect(
        screen.getByRole('option', { name: 'Tampere/Tampere-design-system' })
      ).toBeInTheDocument();
    });

    await userEvent.keyboard('{ArrowDown}{Enter}');
    expect(window.open).toHaveBeenCalled();
  },
};

export const ShowsRateLimitError: Story = {
  ...GithubSearch,
  tags: ['!dev', '!autodocs'],
  parameters: { githubFetch: fn(async () => jsonResponse({ message: 'rate limited' }, 403)) },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const message = 'GitHubin hakuraja ylittyi. Yritä uudelleen 30 sekunnin kuluttua.';

    await userEvent.type(canvas.getByRole('combobox'), 'Tam');
    await waitFor(() => {
      expect(screen.getByRole('option', { name: message })).toBeInTheDocument();
    });
    await expect(canvas.getByText(message)).toBeInTheDocument();
  },
};

export const ClearInput: Story = {
  ...GithubSearch,
  ...stubbedGithubSearch(),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const input = canvas.getByRole('combobox');

    await userEvent.type(input, 'Ta');

    await expect(canvas.getByRole('button', { name: 'Tyhjennä' })).toBeInTheDocument();
    await userEvent.click(canvas.getByRole('button', { name: 'Tyhjennä' }));
    await expect(input).toHaveValue('');
  },
};

export const TriggerIconTracksControlSize: Story = {
  // Test-only: carries a `play` assertion, not documentation, so it's hidden
  // from the sidebar (`!dev`) and autodocs page (`!autodocs`).
  tags: ['!dev', '!autodocs'],
  // The search trigger icon must scale with the responsive control size (it is
  // sized to the button's line-height token), not stay a fixed 24px while the
  // field shrinks on small breakpoints. Mirrors DateField's identical fix.
  args: {
    inputLabel: 'Hae',
    data: [],
    clearButtonLabel: 'Tyhjennä',
    searchButtonLabel: 'Etsi',
    onSearch: () => {},
    onChange: () => {},
  },
  render: (args) => <SearchField {...args} />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const trigger = canvas.getByLabelText('Etsi');
    const icon = trigger.querySelector('svg') as SVGElement;
    await expect(icon).toBeTruthy();
    const lineHeightPx = parseFloat(getComputedStyle(trigger).lineHeight);
    const iconWidth = icon.getBoundingClientRect().width;
    await expect(iconWidth).toBeCloseTo(lineHeightPx, 0);

    // Icon-only trigger must render as a true square — width pinned
    // to the same fixed height token, not just uniform padding on an intrinsic
    // width (see Button.css.ts).
    const rect = trigger.getBoundingClientRect();
    await expect(rect.width).toBe(rect.height);
  },
};

/**
 * Clicking the search trigger button must fire `onSearch` for the currently
 * selected item, and its accessible name must resolve to `searchButtonLabel`
 * (not `inputLabel`, which SearchButton no longer falls back to) — both
 * asserted via a single `getByRole('button', { name: searchButtonLabel })`
 * lookup below.
 */
export const SearchButtonTriggersOnSearch: Story = {
  tags: ['!dev', '!autodocs'],
  args: {
    inputLabel: 'Hae',
    data: [{ value: 'hameenkatu', label: 'Hämeenkatu' }],
    clearButtonLabel: 'Tyhjennä',
    searchButtonLabel: 'Hae',
    onSearch: fn(),
    onChange: () => {},
  },
  render: (args) => <SearchField {...args} />,
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    const input = canvas.getByRole('combobox');

    await userEvent.type(input, 'Hämeenkatu');
    await waitFor(() => {
      expect(screen.getByRole('option', { name: 'Hämeenkatu' })).toBeInTheDocument();
    });
    await userEvent.click(screen.getByText('Hämeenkatu'));

    // Selecting the item alone must not fire onSearch (searchOnItemSelect is unset) —
    // only the button click below should.
    expect(args.onSearch).not.toHaveBeenCalled();

    await userEvent.click(canvas.getByRole('button', { name: 'Hae' }));
    expect(args.onSearch).toHaveBeenCalledWith(expect.objectContaining({ label: 'Hämeenkatu' }));
  },
};

/**
 * `searchButtonProps` can override defaults like `onClick` — only `iconOnly`/
 * `aria-label`/`aria-labelledby` are locked (see `SearchButtonProps` and the
 * `endInstance` prop order in SearchField.tsx).
 */
export const SearchButtonPropsOverridesDefaultOnClick: Story = {
  tags: ['!dev', '!autodocs'],
  args: {
    inputLabel: 'Hae',
    data: [{ value: 'hameenkatu', label: 'Hämeenkatu' }],
    clearButtonLabel: 'Tyhjennä',
    searchButtonLabel: 'Hae',
    onSearch: fn(),
    onChange: () => {},
    searchButtonProps: { onClick: fn() },
  },
  render: (args) => <SearchField {...args} />,
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);

    await userEvent.click(canvas.getByRole('button', { name: 'Hae' }));

    expect(args.searchButtonProps?.onClick).toHaveBeenCalled();
    expect(args.onSearch).not.toHaveBeenCalled();
  },
};

/**
 * `searchButtonProps` cannot smuggle in a different accessible name via either
 * `aria-label` or `aria-labelledby` — both are excluded from `SearchButtonProps`
 * at the type level and stripped again at runtime in `endInstance` (see
 * SearchField.tsx), so `searchButtonLabel` always wins. `as any` simulates a
 * caller bypassing the type-level exclusion, since a literal wouldn't compile.
 */
export const SearchButtonPropsCannotOverrideAccessibleName: Story = {
  tags: ['!dev', '!autodocs'],
  args: {
    inputLabel: 'Hae',
    data: [{ value: 'hameenkatu', label: 'Hämeenkatu' }],
    clearButtonLabel: 'Tyhjennä',
    searchButtonLabel: 'Hae',
    onSearch: fn(),
    onChange: () => {},
    searchButtonProps: {
      'aria-label': 'Ohitettu nimi',
      'aria-labelledby': 'smuggled-id',
    } as any,
  },
  render: (args) => <SearchField {...args} />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    await expect(canvas.getByRole('button', { name: 'Hae' })).toBeInTheDocument();
    await expect(canvas.queryByRole('button', { name: 'Ohitettu nimi' })).not.toBeInTheDocument();
  },
};

// #191: clearing unmounts the focused clear button; focus must land on the input, not <body>.
export const ClearReturnsFocus: Story = {
  tags: ['!dev', '!autodocs'],
  args: { ...Primary.args, inputLabel: 'Katuosoite' },
  render: (args) => <SearchField {...args} />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const input = canvas.getByRole('combobox', { name: 'Katuosoite' });

    await userEvent.type(input, 'Pi');
    await userEvent.tab();
    await expect(canvas.getByRole('button', { name: 'Tyhjennä' })).toHaveFocus();
    await userEvent.keyboard('{Enter}');

    await expect(input).toHaveValue('');
    await expect(input).toHaveFocus();
  },
};

// #194: the input follows the ARIA combobox pattern; aria-expanded tracks the visible list.
export const ComboboxAttributes: Story = {
  tags: ['!dev', '!autodocs'],
  args: { ...Primary.args, inputLabel: 'Katuosoite' },
  render: (args) => <SearchField {...args} />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const input = canvas.getByRole('combobox', { name: 'Katuosoite' });

    await expect(input).toHaveAttribute('aria-autocomplete', 'list');
    await expect(input).toHaveAttribute('aria-expanded', 'false');

    await userEvent.type(input, 'Pi');
    const listbox = screen.getByRole('listbox');
    await expect(input).toHaveAttribute('aria-expanded', 'true');
    await expect(input).toHaveAttribute('aria-controls', listbox.id);

    await userEvent.keyboard('{Escape}');
    await expect(input).toHaveAttribute('aria-expanded', 'false');
  },
};

// The dropdown stays "opened" but hidden when there's nothing to list; aria-expanded must say closed.
export const NoDataIsNotExpanded: Story = {
  tags: ['!dev', '!autodocs'],
  args: { ...Primary.args, data: [], inputLabel: 'Katuosoite' },
  render: (args) => <SearchField {...args} />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const input = canvas.getByRole('combobox', { name: 'Katuosoite' });

    await userEvent.type(input, 'Pi');
    await expect(input).toHaveAttribute('aria-expanded', 'false');
  },
};

// #187: next to a fixed-width sibling in a narrow row, the search button must stay inside
// the field's share of the row rather than slide under the sibling.
export const NarrowFlexRow: Story = {
  tags: ['!dev', '!autodocs'],
  args: { ...Primary.args, inputLabel: '', 'aria-label': 'Hae' },
  render: (args) => (
    <div style={{ display: 'flex', width: 288 }}>
      <div style={{ display: 'flex', flex: '1 0 0', minWidth: 0 }} data-testid="slot">
        <SearchField {...args} fillAvailableSpace />
      </div>
      <button type="button" style={{ width: 104, flexShrink: 0 }}>
        Valikko
      </button>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const slotRight = canvas.getByTestId('slot').getBoundingClientRect().right;
    const searchButton = canvas.getByRole('button', { name: 'Hae' });
    await expect(searchButton.getBoundingClientRect().right).toBeLessThanOrEqual(slotRight);
  },
};

// #292: an input can't get narrower than its padding. In a very narrow field it must not
// spill over the search button and take its clicks.
export const SearchButtonStaysClickableWhenVeryNarrow: Story = {
  tags: ['!dev', '!autodocs'],
  args: { ...Primary.args, inputLabel: '', 'aria-label': 'Hae' },
  render: (args) => (
    <div style={{ display: 'flex', width: 80 }}>
      <SearchField {...args} fillAvailableSpace />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const input = canvas.getByRole('combobox', { name: 'Hae' });
    const button = canvas.getByRole('button', { name: 'Hae' });
    const expectReachable = async () => {
      const { left, top, height } = button.getBoundingClientRect();
      // 4px in: the input's focus ring may reach 3px over the button's edge.
      const hit = document.elementFromPoint(left + 4, top + height / 2);
      await expect(button.contains(hit)).toBe(true);
    };

    await expectReachable();
    await userEvent.type(input, 'a');
    await expect(input).toHaveFocus();
    await expectReachable();
  },
};

// #292: in a flex row the field is as wide as its content, so space for the clear button
// must be reserved before it shows, or the field jumps.
export const WidthStaysWhenClearButtonAppears: Story = {
  tags: ['!dev', '!autodocs'],
  args: { inputLabel: 'Haku', clearButtonLabel: 'Tyhjennä haku', searchButtonLabel: 'Hae' },
  render: (args) => (
    <div style={{ display: 'flex' }}>
      <SearchField {...args} />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await document.fonts.ready;
    const input = canvas.getByRole('combobox', { name: 'Haku' });
    const emptyWidth = input.getBoundingClientRect().width;

    await userEvent.type(input, 'a');
    await expect(canvas.getByRole('button', { name: 'Tyhjennä haku' })).toBeInTheDocument();
    await expect(input.getBoundingClientRect().width).toBe(emptyWidth);
  },
};
