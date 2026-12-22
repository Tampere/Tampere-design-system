import { globalStyle, style, styleVariants } from '@vanilla-extract/css';
import { vars } from '../../theme';

const {
  primitives: { spacing },
  theme: {
    states,
    strokeWeight,
    font,
    components: { input: inputVars, textField, controlHeight, typography, iconButton },
    text,
    focusRing,
    cornerRadius: { sharp: cornerRadius },
    background,
    inputStates,
  },
} = vars;

// Width of one IconButton as rendered: border-box, so its padding is already inside (#244).
const iconButtonWidth = iconButton.minTouchTarget;

// min-width: 0 down the chain to the input, so the field shrinks in a narrow parent (#187).
export const root = style({
  display: 'flex',
  flexDirection: 'column',
  gap: inputVars.spacing.verticalSpacing,
  minWidth: 0,
});

export const wrapper = style({
  display: 'flex',
  alignSelf: 'stretch',
  alignItems: 'center',
  position: 'relative', // For left and right sections positioning
  flex: 1,
  minWidth: 0,
});

// Container for input and endInstance
export const inputContainer = style({
  display: 'flex',
  minWidth: 0,
});

// An input can't get narrower than its padding, so in a very narrow field it spills over
// endInstance's button. Clip that edge, leaving room for the focus ring; clipping also lets
// the button take the clicks.
globalStyle(`${inputContainer} > ${wrapper}`, {
  clipPath: `inset(-100vmax calc(${strokeWeight} * -1.5) -100vmax -100vmax)`,
});

export const section = style({
  position: 'absolute',
  zIndex: 1,
  display: 'flex',
  alignItems: 'center',
  gap: spacing[1],
});

globalStyle(`${section}[data-position="left"]`, {
  left: inputVars.padding.horizontal,
});

globalStyle(`${section}[data-position="right"]`, {
  right: inputVars.padding.horizontal,
});

export const inputRoot = style({
  flex: 1,
  minWidth: 0,
  borderRadius: cornerRadius,
  fontSize: inputVars.font.text.fontSize,
  lineHeight: inputVars.font.text.lineHeight,
  letterSpacing: font.letterSpacing,
  // Fixed, responsive height shared with buttons; border-box absorbs the stroke-weight border
  // so the input matches button variants at every breakpoint (issue #79).
  height: controlHeight,
  boxSizing: 'border-box',
  padding: `${inputVars.padding.vertical} ${inputVars.padding.horizontal}`,
  alignItems: 'center',
  gap: inputVars.spacing.horizontalSpacing,
  border: `${inputVars.stroke.weight.default} solid ${inputStates.default}`,
  background: background.default,
  selectors: {
    '&::placeholder': {
      color: text.secondary,
    },
    '&:hover': {
      border: `${inputVars.stroke.weight.default} solid ${states.hover}`,
      background: background.default,
    },
    '&:focus-visible': {
      border: `${inputVars.stroke.weight.default} solid ${states.focus}`,
      // The rest of the focus weight is drawn inside: a thicker border would move the text (#292).
      boxShadow: `inset 0 0 0 calc(${inputVars.stroke.weight.focus} - ${inputVars.stroke.weight.default}) ${states.focus}`,
      background: background.default,
      ...focusRing,
    },
    '&:disabled': {
      border: `${inputVars.stroke.weight.default} solid ${states.disabled}`,
      background: background.disabled,
    },
    '&:disabled::placeholder': {
      color: text.disabled,
    },
  },
});

export const leftSectionPadding = style({
  paddingLeft: `calc(${inputVars.padding.horizontal} * 3)`,
});

export const rightSectionPadding = styleVariants({
  single: {
    paddingRight: `calc(${inputVars.padding.horizontal} * 3)`,
  },
  double: {
    // Minus the border: the section is offset from the outer edge, the padding from inside it.
    paddingRight: `calc(${inputVars.padding.horizontal} + ${iconButtonWidth} * 2 + ${spacing[1]} + ${inputVars.spacing.horizontalSpacing} - ${inputVars.stroke.weight.default})`,
  },
});

globalStyle(`${inputRoot}[data-error="true"]`, {
  border: `${inputVars.stroke.weight.default} solid ${states.error}`,
  boxShadow: 'none',
});

export const labelRoot = style({
  margin: textField.labelMargin,
  color: text.primary,
  fontSize: inputVars.font.label.fontSize,
  // Figma's Semi-Bold label style has no dedicated weight token of its own —
  // reuse typography.subheader.fontWeight, per project convention.
  fontWeight: typography.subheader.fontWeight,
  lineHeight: inputVars.font.label.lineHeight,
  letterSpacing: font.letterSpacing,
});

export const descriptionRoot = style({
  margin: textField.labelMargin,
  color: text.secondary,
  fontSize: inputVars.font.helperText.fontSize,
  lineHeight: inputVars.font.helperText.lineHeight,
  letterSpacing: font.letterSpacing,
  selectors: {
    '&:disabled': {
      color: text.disabled,
    },
  },
});

export const disabledText = style({
  color: text.disabled,
});

export const errorText = style({
  color: states.error,
});

export const errorRoot = style({
  fontSize: inputVars.font.helperText.fontSize,
  lineHeight: inputVars.font.helperText.lineHeight,
  color: states.error,
  margin: textField.labelMargin,
});

export const input = styleVariants({
  default: [inputRoot],
  disabled: [inputRoot, disabledText],
  error: [inputRoot],
});

export const label = styleVariants({
  default: [labelRoot],
  disabled: [labelRoot, disabledText],
  error: [labelRoot, errorText],
});

export const description = styleVariants({
  default: [descriptionRoot],
  disabled: [descriptionRoot, disabledText],
  error: [descriptionRoot, errorText],
});
