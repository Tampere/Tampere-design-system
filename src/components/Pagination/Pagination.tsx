import { Flex, List, UnstyledButton } from '@mantine/core';
import { IconButton } from '../IconButton/IconButton.tsx';
import { ChevronLeftIcon } from '../../icons/ChevronLeftIcon.tsx';
import { ChevronRightIcon } from '../../icons/ChevronRightIcon.tsx';
import { chevronButton, list, listItem } from './Pagination.css.ts';

export interface Props {
  /** Accessible name for the `nav` landmark. Give each one its own if a page has several. */
  'aria-label'?: string;
  pageCount: number;
  activePageIndex: number;
  onPageChange: (newPageIndex: number) => void;
  /** Function to assign an aria-label to each page button item */
  getAriaLabelForButton?: (pageIndex: number) => string;
  maxVisiblePages?: number;
  /** Accessible name for the previous-page chevron button. */
  leftButtonLabel: string;
  /** Accessible name for the next-page chevron button. */
  rightButtonLabel: string;
}

interface ListItemProps extends Pick<
  Props,
  'getAriaLabelForButton' | 'activePageIndex' | 'onPageChange'
> {
  index: number;
}

const ListItem = ({ index, ...props }: ListItemProps) => {
  return (
    <List.Item key={index}>
      <UnstyledButton
        {...(props.getAriaLabelForButton && {
          ['aria-label']: props.getAriaLabelForButton(index),
        })}
        {...(index === props.activePageIndex && { 'aria-current': 'page' })}
        onClick={() => {
          props.onPageChange(index);
        }}
        className={listItem[index === props.activePageIndex ? 'active' : 'default']}
      >
        {index + 1}
      </UnstyledButton>
    </List.Item>
  );
};

const EllipsisItem = () => {
  return (
    <List.Item aria-hidden="true">
      <span className={listItem.root}>...</span>
    </List.Item>
  );
};

export const Pagination = ({
  'aria-label': ariaLabel = 'Sivutus',
  pageCount,
  activePageIndex,
  onPageChange,
  getAriaLabelForButton,
  maxVisiblePages = 5,
  leftButtonLabel,
  rightButtonLabel,
}: Props) => {
  const visibleMiddlePages = maxVisiblePages - 2; // First and last pages are always shown
  const visibleLeftOfActive = Math.floor(visibleMiddlePages / 2);
  const visibleRightOfActive = Math.max(
    0,
    Math.min(Math.ceil(visibleMiddlePages / 2), pageCount - 1 - activePageIndex)
  );

  const startPage = Math.max(
    1,
    activePageIndex - Math.max(visibleLeftOfActive, visibleMiddlePages - visibleRightOfActive)
  );
  const endPage = Math.min(startPage + visibleMiddlePages - 1, pageCount - 1);
  const displayLeftEllipsis = startPage > 1;
  const displayRightEllipsis = endPage < pageCount - 2;

  const isFirstPage = activePageIndex === 0;
  const isLastPage = activePageIndex === pageCount - 1;

  // The chevrons use `aria-disabled` because `disabled` drops focus to <body> when the
  // pressed chevron reaches the first or last page (#218).
  return (
    <Flex component={'nav'} aria-label={ariaLabel}>
      <IconButton
        aria-label={leftButtonLabel}
        aria-disabled={isFirstPage || undefined}
        tabIndex={isFirstPage ? -1 : undefined}
        onClick={() => {
          if (!isFirstPage) onPageChange(activePageIndex - 1);
        }}
        className={chevronButton}
        size="lg"
        variant="default"
      >
        <ChevronLeftIcon />
      </IconButton>
      <List display="flex" className={list}>
        {Array.from({ length: pageCount }, (_, index) => {
          if (
            (index === 1 && displayLeftEllipsis) ||
            (index === pageCount - 2 && displayRightEllipsis)
          ) {
            return <EllipsisItem key={index} />;
          } else if (
            index === 0 ||
            index === pageCount - 1 ||
            (index >= (displayLeftEllipsis ? startPage + 1 : startPage) &&
              index <= (displayRightEllipsis ? endPage - 1 : endPage))
          ) {
            return (
              <ListItem
                key={index}
                index={index}
                getAriaLabelForButton={getAriaLabelForButton}
                activePageIndex={activePageIndex}
                onPageChange={(newPageIndex) => {
                  onPageChange(newPageIndex);
                }}
              />
            );
          }
        })}
      </List>
      <IconButton
        aria-label={rightButtonLabel}
        aria-disabled={isLastPage || undefined}
        tabIndex={isLastPage ? -1 : undefined}
        onClick={() => {
          if (!isLastPage) onPageChange(activePageIndex + 1);
        }}
        className={chevronButton}
        size="lg"
        variant="default"
      >
        <ChevronRightIcon />
      </IconButton>
    </Flex>
  );
};
