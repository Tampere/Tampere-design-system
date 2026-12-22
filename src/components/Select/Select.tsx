import { Combobox, useCombobox } from '@mantine/core';
import cx from 'clsx';
import { useState } from 'react';
import { ChevronDownIcon } from '../../icons/ChevronDownIcon.tsx';
import { CloseIcon } from '../../icons/CloseIcon.tsx';
import { visuallyHidden } from '../../theme';

import { IconButton } from '../IconButton';
import { TextField } from '../TextField';
import { rightSectionPadding } from '../TextField/TextField.css.ts';
import {
  chevronOpen,
  dropDown,
  dropDownGroupLabel,
  dropDownOption,
  emptyMessage,
} from './Select.css.ts';
export interface SelectOptionGroup {
  /** Header shown above the group's options. */
  group: string;
  items: string[];
}

/** SelectOptions are either list of items or list of grouped items with headers */
export type SelectOptions = string[] | SelectOptionGroup[];

export interface SelectProps extends React.AriaAttributes {
  /**
   * Label for the input field. If not set, you must provide an aria-label for accessibility.
   */
  inputLabel?: string;
  helperText?: string;
  placeholder?: string;
  /** Accessible name for the clear (✕) button shown when a value is selected. Default: Finnish. */
  clearButtonLabel?: string;
  /** Accessible name for the chevron button while the list is closed. Default: Finnish. */
  expandButtonLabel?: string;
  /** Accessible name for the chevron button while the list is open. Default: Finnish. */
  collapseButtonLabel?: string;
  /**
   * Message shown in the dropdown when no options match the search. If not set, nothing is shown.
   */
  noResultsMessage?: string;
  required?: boolean;
  error?: string;
  disabled?: boolean;
  options: SelectOptions;
  showSearchIcon?: boolean;
  value?: string;
  onChange?: (value: string) => void;
  classNames?: {
    root?: string;
    wrapper?: string;
    input?: string;
  };
}

// Checking options type based on the first option in the options array
function isGroupedOptions(options: SelectOptions): options is SelectOptionGroup[] {
  return options.length > 0 && typeof options[0] === 'object';
}

// Unique per group, so a duplicate label across groups doesn't collide.
function getOptionKey(group: string | undefined, item: string): string {
  return group !== undefined ? `${group}::${item}` : item;
}

export const Select = ({
  inputLabel,
  helperText,
  placeholder,
  required,
  error,
  disabled,
  options,
  showSearchIcon,
  clearButtonLabel = 'Tyhjennä valinta',
  expandButtonLabel = 'Näytä vaihtoehdot',
  collapseButtonLabel = 'Piilota vaihtoehdot',
  noResultsMessage,
  classNames,
  value: controlledValue,
  onChange,
  'aria-label': ariaLabel,
  'aria-labelledby': ariaLabelledby,
  ...ariaProps
}: SelectProps) => {
  const [search, setSearch] = useState('');
  const [value, setValue] = useState('');
  const currentValue = controlledValue ?? value;
  // Disambiguates a duplicate label across groups — `value` alone can't.
  const [selectedKey, setSelectedKey] = useState<string | null>(null);
  const combobox = useCombobox({
    // Reset the search filter whenever the dropdown opens so a previous
    // selection doesn't keep the list filtered down next time it's opened
    // — only actively typing should filter.
    onDropdownOpen: () => setSearch(''),
  });
  const { dropdownOpened, toggleDropdown, closeDropdown, openDropdown } = combobox;

  // Only without a visible label, so it can't override the label's accessible name (as in DateField).
  const nameProps = inputLabel
    ? {}
    : { 'aria-label': ariaLabel, 'aria-labelledby': ariaLabelledby };

  // Normalize both option shapes into a single list of groups so the filtering
  // and rendering below doesn't need to branch on which shape was passed.
  const groups: { group?: string; items: string[] }[] = isGroupedOptions(options)
    ? options
    : [{ items: options }];

  // Uses unfiltered `groups` so a key selected before a search still resolves.
  const optionKeyToLabel = new Map<string, string>();
  groups.forEach((group) => {
    group.items.forEach((item) => {
      optionKeyToLabel.set(getOptionKey(group.group, item), item);
    });
  });

  // Ignored once the app has changed the value to something else than the picked option (#289).
  const currentKey =
    selectedKey !== null && optionKeyToLabel.get(selectedKey) === currentValue ? selectedKey : null;

  const searchQuery = search.toLowerCase().trim();

  const filteredGroups = groups
    .map((group) => {
      const groupHeaderMatches = !!group.group && group.group.toLowerCase().includes(searchQuery);

      return {
        group: group.group,
        items: groupHeaderMatches
          ? group.items
          : group.items.filter((item) => item.toLowerCase().includes(searchQuery)),
      };
    })
    .filter((group) => group.items.length > 0);

  // Accessible position count across groups
  const totalVisibleOptions = filteredGroups.reduce((sum, group) => sum + group.items.length, 0);

  const groupOffsets = filteredGroups.reduce<number[]>((offsets, _, groupIdx) => {
    offsets.push(
      groupIdx === 0 ? 0 : offsets[groupIdx - 1] + filteredGroups[groupIdx - 1].items.length
    );
    return offsets;
  }, []);

  const selectOptions = filteredGroups.flatMap((group, groupIdx) => {
    const currentGroupOffset = groupOffsets[groupIdx];

    const renderedOptions = group.items.map((item, itemIdx) => {
      const optionKey = getOptionKey(group.group, item);

      return (
        <Combobox.Option
          aria-description={`${currentGroupOffset + itemIdx + 1} / ${totalVisibleOptions}`}
          component={'div'}
          className={dropDownOption}
          value={optionKey}
          key={`${groupIdx}-${itemIdx}`}
          selected={currentKey !== null ? optionKey === currentKey : item === currentValue}
        >
          {item}
        </Combobox.Option>
      );
    });

    if (!group.group) {
      return renderedOptions;
    }

    return (
      <Combobox.Group
        label={group.group}
        key={`${groupIdx}-${group.group}`}
        classNames={{ groupLabel: dropDownGroupLabel }}
      >
        {renderedOptions}
      </Combobox.Group>
    );
  });

  const rightSectionIcons = [
    !!currentValue && (
      <IconButton
        key="clear"
        aria-label={clearButtonLabel}
        variant="default"
        disabled={disabled}
        onClick={() => {
          // Focus first: clearing unmounts this button, and focus would fall to <body> (#191).
          combobox.targetRef.current?.focus();
          onChange?.('');
          setValue('');
          setSelectedKey(null);
          closeDropdown();
        }}
        size={'sm'}
      >
        <CloseIcon />
      </IconButton>
    ),
    // Out of the tab order (APG combobox pattern): keyboard users open the list from the input
    // with Arrow Down; focus goes to the input so the arrow keys browse the options (#270).
    <IconButton
      key="chevron"
      aria-label={dropdownOpened ? collapseButtonLabel : expandButtonLabel}
      variant="default"
      disabled={disabled}
      tabIndex={-1}
      onMouseDown={(e) => {
        // preventDefault keeps focus in the input instead of a blur/refocus round trip.
        e.preventDefault();
        e.nativeEvent.stopPropagation();
      }}
      onClick={() => {
        combobox.targetRef.current?.focus();
        toggleDropdown();
      }}
      size={'sm'}
    >
      <ChevronDownIcon className={dropdownOpened ? chevronOpen : undefined} />
    </IconButton>,
  ].filter(Boolean);

  const showNoResults = dropdownOpened && selectOptions.length === 0 && !!noResultsMessage;

  return (
    <Combobox
      offset={0}
      store={combobox}
      onOptionSubmit={(optionKey) => {
        const label = optionKeyToLabel.get(optionKey) ?? optionKey;
        onChange?.(label);
        setValue(label);
        setSelectedKey(optionKey);
        closeDropdown();
      }}
      disabled={disabled}
    >
      <Combobox.Target withExpandedAttribute>
        <TextField
          {...ariaProps}
          {...nameProps}
          role="combobox"
          aria-autocomplete="list"
          unstyled
          tabIndex={0}
          required={required}
          disabled={disabled}
          value={currentValue}
          classNames={{
            ...classNames,
            // Room for both icons also while the clear button is hidden, so the width doesn't jump (#292).
            input: cx(rightSectionPadding.double, classNames?.input),
          }}
          helperText={helperText}
          inputLabel={inputLabel}
          placeholder={placeholder}
          clearButtonLabel={clearButtonLabel}
          error={error}
          onChange={(e) => {
            onChange?.(e.currentTarget.value);
            setValue(e.currentTarget.value);
            setSelectedKey(null);
            openDropdown();
            // Set after openDropdown: opening can reset search to '' via
            // onDropdownOpen, and the typed value should win over that.
            setSearch(e.currentTarget.value);
            combobox.updateSelectedOptionIndex();
          }}
          onClick={() => {
            toggleDropdown();
          }}
          onBlur={() => closeDropdown()}
          showSearchIcon={showSearchIcon}
          rightSection={rightSectionIcons}
        />
      </Combobox.Target>
      <Combobox.Dropdown
        className={dropDown}
        // Keeps focus in the input, so dragging the list's scrollbar doesn't blur it and close the list.
        onMouseDown={(e) => e.preventDefault()}
      >
        <Combobox.Options component={'div'}>
          {selectOptions.length > 0
            ? selectOptions
            : noResultsMessage && (
                // Hidden from AT: the live region below announces it, so it isn't read twice.
                <Combobox.Empty className={emptyMessage} aria-hidden="true">
                  {noResultsMessage}
                </Combobox.Empty>
              )}
        </Combobox.Options>
      </Combobox.Dropdown>
      {/* Outside the listbox and always mounted, so a change of its text is announced (#270). */}
      <span role="status" className={visuallyHidden}>
        {showNoResults ? noResultsMessage : ''}
      </span>
    </Combobox>
  );
};
