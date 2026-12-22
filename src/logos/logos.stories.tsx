import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, within } from 'storybook/test';
import { TampereLogo } from './TampereLogo';
import { TampereVaakuna } from './TampereVaakuna';
import { TampereVaakunaWhite } from './TampereVaakunaWhite';

const meta = {
  title: 'Logos',
} satisfies Meta<{}>;

export default meta;
type Story = StoryObj<typeof meta>;

const Logos: { name: string; Component: any; props?: Record<string, unknown> }[] = [
  { name: 'TampereLogo', Component: TampereLogo },
  { name: 'TampereVaakuna', Component: TampereVaakuna },
  { name: 'TampereVaakunaWhite', Component: TampereVaakunaWhite },
];

export const All: Story = {
  render: () => (
    <div style={{ padding: 16 }}>
      <h2>Logot</h2>
      <div
        style={{
          display: 'grid',
          gap: 16,
          alignItems: 'center',
        }}
      >
        {Logos.map(({ name, Component, props }) => (
          <div
            key={name}
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 8,
              padding: 8,
            }}
          >
            <div
              style={{
                height: 100,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Component {...(props || {})} />
            </div>
            <div style={{ fontSize: 12, textAlign: 'center', wordBreak: 'break-word' }}>{name}</div>
          </div>
        ))}
      </div>
    </div>
  ),
};

export const VaakunaAcceptsClassName: Story = {
  render: () => <TampereVaakuna className="probe-class" />,
  play: async ({ canvasElement }) => {
    // The header sizes the vaakuna from a per-breakpoint token, which needs a
    // class on the svg itself — the hardcoded width/height attributes can't
    // respond to the breakpoint.
    await expect(canvasElement.querySelector('svg.probe-class')).not.toBeNull();
  },
  tags: ['!dev', '!autodocs'],
};

export const TampereLogoViewBoxIsCroppedToInk: Story = {
  // A Figma re-export can silently reintroduce the original 0-origin viewBox
  // (see TampereLogo.tsx's own comment: it renders at 58% of any CSS height
  // if that happens) — pinning the cropped value so a regression is caught
  // immediately instead of by visual review.
  render: () => <TampereLogo />,
  play: async ({ canvasElement }) => {
    const svg = canvasElement.querySelector('svg') as SVGElement;
    await expect(svg.getAttribute('viewBox')).toBe('0.600098 11 131.4 30');
  },
  tags: ['!dev', '!autodocs'],
};

export const TampereLogoLightVariantIsAllWhite: Story = {
  render: () => <TampereLogo variant="light" />,
  play: async ({ canvasElement }) => {
    const fills = [...canvasElement.querySelectorAll('path')].map((path) =>
      path.getAttribute('fill')
    );
    await expect(fills).toHaveLength(15);
    await expect(new Set(fills)).toEqual(new Set(['white']));
  },
  tags: ['!dev', '!autodocs'],
};

export const TampereLogoDefaultsToColored: Story = {
  render: () => <TampereLogo />,
  play: async ({ canvasElement }) => {
    const fills = [...canvasElement.querySelectorAll('path')].map((path) =>
      path.getAttribute('fill')
    );
    await expect(new Set(fills)).toEqual(new Set(['#EB5E58', '#39A7D7']));
  },
  tags: ['!dev', '!autodocs'],
};

export const VaakunaWhiteAcceptsClassNameAndAria: Story = {
  render: () => <TampereVaakunaWhite className="probe-class" aria-hidden="true" />,
  play: async ({ canvasElement }) => {
    // The footer sizes the coat of arms from a per-breakpoint height token.
    const svg = canvasElement.querySelector('svg.probe-class');
    await expect(svg).not.toBeNull();
    await expect(svg).toHaveAttribute('aria-hidden', 'true');
  },
  tags: ['!dev', '!autodocs'],
};

export const TampereVaakunaWhiteViewBoxIsCroppedToInk: Story = {
  render: () => <TampereVaakunaWhite />,
  play: async ({ canvasElement }) => {
    const svg = canvasElement.querySelector('svg') as SVGElement;
    await expect(svg.getAttribute('viewBox')).toBe('0 0.34 158 40.53');
  },
  tags: ['!dev', '!autodocs'],
};

export const LogosHaveTextAlternatives: Story = {
  // #265: the default name is the text visible in the logo.
  render: () => (
    <>
      <TampereLogo />
      <TampereVaakuna />
      <TampereVaakunaWhite />
    </>
  ),
  play: async ({ canvasElement }) => {
    const names = within(canvasElement)
      .getAllByRole('img')
      .map((logo) => logo.getAttribute('aria-label'));
    await expect(names).toEqual(['Tampere Finland', 'Tampere', 'Tampere']);
  },
  tags: ['!dev', '!autodocs'],
};

export const LogoTextAlternativeCanBeChanged: Story = {
  render: () => (
    <>
      {[TampereLogo, TampereVaakuna, TampereVaakunaWhite].map((Logo) => (
        <div key={Logo.name}>
          <Logo aria-label="Tampereen kaupunki" />
          <Logo aria-hidden />
        </div>
      ))}
    </>
  ),
  play: async ({ canvasElement }) => {
    // `getAllByRole` skips the hidden ones.
    const logos = within(canvasElement).getAllByRole('img');
    await expect(logos).toHaveLength(3);
    for (const logo of logos) await expect(logo).toHaveAccessibleName('Tampereen kaupunki');
  },
  tags: ['!dev', '!autodocs'],
};
