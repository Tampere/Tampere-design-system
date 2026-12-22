import { style, globalStyle } from '@vanilla-extract/css';
import { vars } from '../../theme';
import { typography } from '../Typography/Typography.css';
import {
  textBlock as cardTextBlock,
  root as cardRoot,
  media as cardMedia,
  content as cardContent,
  contentPaddingVariants,
  eyebrow as cardEyebrow,
  mediaLeftContainer as cardMediaLeftContainer,
} from '../Card/Card.css';

const {
  theme: {
    text,
    contrast,
    hover,
    focusRing,
    components: { icon: iconTokens },
  },
} = vars;

// Reuse Card's eyebrow/title/body gap (Figma's "Spacing/2-extra-small", 8px) —
// Linkbox's own eyebrow/title/description stack matches that exactly.
export const textBlock = cardTextBlock;
export const eyebrow = cardEyebrow;

// Card's own classes, including the `left` placement's container query, so the
// two components can't drift apart. Linkbox always has the inner `root` element
// (see Linkbox.tsx); `height: 100%` makes it fill a box stretched by its row.
export const root = style([cardRoot, { height: '100%' }]);
export const media = cardMedia;
export const content = cardContent;
export const mediaLeftContainer = cardMediaLeftContainer;
// Card exposes `sm`/`md`/`lg` padding via its own `size` prop; Linkbox has no
// equivalent size variant, so it always uses Card's `md` tier.
export const contentPadding = contentPaddingVariants.md;

// Figma's "Kuvaava teksti" (P1) is styled with text/secondary, not
// Typography's own p1 default (text/primary) — only the description needs
// this override; the eyebrow (P2) and title (H3) already default to
// text/secondary and text/header respectively. `!important` isn't required to
// beat Typography's own p1 class on specificity (this is a single class same
// as that one, but applied via `className` alongside it, so source order
// already decides) — same defensive reasoning as Card.css.ts's
// `invertibleSelectors`: it guards against a same-specificity rule declared
// later in source order (e.g. Typography's own stylesheet re-ordering, or a
// consumer `className` override) winning the cascade regardless of intent.
export const description = style({ color: `${text.secondary} !important` });

// Icon row sits below the text block, matching Figma's arrow position.
export const iconRow = style({ display: 'flex', alignItems: 'center', color: text.header });

export const icon = style({ width: iconTokens.size.large, height: iconTokens.size.large });

// Marker class toggled when `inverted` — no rule of its own (the background
// color itself comes from Paper's `background="turquoise"`), just a hook for
// the invertible text/icon selectors below and for the link hover/focus
// overlay tint further down. Same technique as Card.css.ts's `inverted`
// marker, applied on Paper (see Linkbox.tsx) for that second purpose.
export const inverted = style({});

// Same allowlist-driven inversion technique as Card.css.ts's
// `invertibleSelectors`, and — like Card — compounded with `content` (applied
// together on Linkbox.tsx's content `<div>`, alongside Paper) rather than
// matched bare: `media` is a sibling of `content`, not a descendant, so a
// bare `${inverted} .${className}` selector (matched from Paper, where
// `inverted` also lives for the link-hover rules below) would reach into
// `media` too and force-invert any Typography a consumer nests there. The
// `${content}${inverted}` compound keeps this scoped the same way Card's is.
const invertibleTextSelectors = Object.values(typography)
  .map((className) => `${content}${inverted} .${className}`)
  .join(', ');

globalStyle(invertibleTextSelectors, { color: `${contrast} !important` });
globalStyle(`${content}${inverted} .${iconRow}`, { color: contrast });

// The whole box is a real `<a>` — Paper's `component="a"`. The overlay tint
// is applied via `backgroundImage` (a same-color-stop linear-gradient), not
// `backgroundColor`: `link` is on the exact same element as Paper's own
// `background-color` (white or, when `inverted`, turquoise), so a translucent
// `backgroundColor` here would replace that opaque color outright rather than
// tint over it — e.g. `rgba(255,255,255,0.1)` on the turquoise surface drops
// it to ~10% opacity, nearly invisible against the page behind it.
// `backgroundImage` paints on top of `backgroundColor` (CSS's own layering
// order) without touching the color underneath.
export const link = style({
  textDecoration: 'none',
  selectors: {
    '&:hover': { backgroundImage: `linear-gradient(${hover.overlay}, ${hover.overlay})` },
    '&:focus-visible': {
      ...focusRing,
      backgroundImage: `linear-gradient(${hover.overlay}, ${hover.overlay})`,
    },
  },
});

// Only the tint differs when `inverted` — as of the "Card link content" Figma
// frame checked for this component, its Focus-visible/Outline variable is the
// same dark #1e1e22 for both the Default and Inverted focus cells, so the
// outline itself doesn't need an inverted override the way e.g. Card's
// nested TextLink focus ring does against its own (different) backgrounds.
// If that Figma variable is ever split per-background, this (and the
// `InvertedFocusVisibleUsesSameOutlineAsDefault` story asserting it) will
// need revisiting — nothing here re-derives it from a live source of truth.
globalStyle(`${inverted}.${link}:hover`, {
  backgroundImage: `linear-gradient(${hover.overlayContrast}, ${hover.overlayContrast})`,
});
globalStyle(`${inverted}.${link}:focus-visible`, {
  backgroundImage: `linear-gradient(${hover.overlayContrast}, ${hover.overlayContrast})`,
});
