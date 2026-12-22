import { globalStyle, style, styleVariants } from '@vanilla-extract/css';
import { vars } from '../../theme';

const {
  theme: {
    states,
    font,
    components: { input: inputVars, textField, typography },
    text,
    focusRing,
    cornerRadius: { sharp: cornerRadius },
    background,
    inputStates,
  },
} = vars;

export const root = style({
  display: 'flex',
  flexDirection: 'column',
  gap: inputVars.spacing.verticalSpacing,
});

export const wrapper = style({
  display: 'flex',
  alignSelf: 'stretch',
  alignItems: 'center',
  flex: 1,
});

export const inputRoot = style({
  flex: 1,
  borderRadius: cornerRadius,
  fontSize: inputVars.font.text.fontSize,
  lineHeight: inputVars.font.text.lineHeight,
  letterSpacing: font.letterSpacing,
  minHeight: textField.minHeight,
  padding: `${inputVars.padding.vertical} ${inputVars.padding.horizontal}`,
  alignItems: 'flex-start',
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

globalStyle(`${inputRoot}[data-error="true"]`, {
  border: `${inputVars.stroke.weight.default} solid ${states.error}`,
  boxShadow: 'none',
});

export const labelRoot = style({
  margin: textField.labelMargin,
  color: text.primary,
  fontSize: inputVars.font.label.fontSize,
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
