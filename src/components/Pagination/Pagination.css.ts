import { globalStyle, style, styleVariants } from '@vanilla-extract/css';
import { vars } from '../../theme';

const {
  theme: {
    states,
    contrast,
    background: { disabled: backgroundDisabled },
    components: { iconButton, pagination },
    focusRing,
  },
  primitives: { spacing },
} = vars;

export const list = style({
  display: 'flex',
  listStyleType: 'none',
  margin: 0,
  paddingInlineStart: 0,
  gap: spacing[1],
});

export const itemRoot = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  width: pagination.itemWidth,
  height: pagination.itemHeight,
};

const itemActive = {
  color: contrast,
  background: states.default,
  selectors: {
    '&:hover': {
      background: states.hover,
    },
    '&:focus-visible': {
      background: states.focus,
      ...focusRing,
    },
    '&:active': {
      background: states.active,
    },
    '&:disabled': {
      color: states.disabled,
      background: backgroundDisabled,
    },
  },
};

const item = {
  color: states.default,
  selectors: {
    '&:hover': {
      color: states.hover,
    },
    '&:focus-visible': {
      ...focusRing,
    },
    '&:active': {
      color: states.active,
    },
    '&:disabled': {
      color: states.disabled,
    },
  },
};

export const listItem = styleVariants({
  root: itemRoot,
  default: [itemRoot, item],
  active: [itemRoot, itemActive],
});

// IconButton only styles `:disabled`. The `button` type selector makes these
// outrank its hover, focus and active styles whatever the stylesheet order.
export const chevronButton = style({
  width: pagination.itemWidth,
  height: pagination.itemHeight,
  selectors: {
    'button&[aria-disabled="true"]': { background: 'none', cursor: 'default' },
  },
});

globalStyle(`button${chevronButton}[aria-disabled="true"] svg path`, {
  fill: iconButton.states.disabled,
});
