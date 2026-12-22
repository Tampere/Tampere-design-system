import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect } from 'storybook/test';

import { Accordion, AccordionItem } from './Accordion';
import { item as accordionItem } from './Accordion.css.ts';

const meta: Meta<typeof Accordion> = {
  argTypes: {
    spacing: { control: 'text' },
    children: { control: 'text' },
  },
  args: {
    spacing: 'default',
  },
  component: Accordion,
};
export default meta;
type Story = StoryObj<typeof Accordion>;

export const Primary: Story = {
  args: {
    spacing: 'default',
  },
  render: (args) => (
    <Accordion {...args}>
      <AccordionItem openLabel="Avaa" closeLabel="Sulje" label={'Eka'} value={'Eka'}>
        <div>Kirjasto on avoinna arkisin klo 9–20.</div>
      </AccordionItem>
      <AccordionItem disabled openLabel="Avaa" closeLabel="Sulje" label={'Toka'} value={'Toka'}>
        <div>Kirjasto on avoinna arkisin klo 9–20.</div>
      </AccordionItem>
      <AccordionItem openLabel="Avaa" closeLabel="Sulje" label={'Kolmas'} value={'Kolmas'}>
        <div>
          Kirjastokortin saat mistä tahansa kirjastosta, kun esität voimassa olevan
          henkilöllisyystodistuksen. Alle 15-vuotias tarvitsee huoltajan suostumuksen. Kortti on
          maksuton, mutta kadonneen kortin tilalle annettavasta uudesta kortista peritään maksu.
          Kortilla voit lainata, varata ja uusia aineistoa kaikissa alueen kirjastoissa. Laina-aika
          on yleensä neljä viikkoa, ja voit uusia lainan, jos aineistosta ei ole varauksia. Palauta
          aineisto viimeistään eräpäivänä. Ilmoita kortin katoamisesta heti kirjastoon, sillä
          vastaat kortillasi lainatusta aineistosta.
        </div>
      </AccordionItem>
    </Accordion>
  ),
  play: async ({ canvasElement }) => {
    // Test: Verify that Accordion item uses the corrected dropshadow token (semi-transparent black)
    const items = canvasElement.querySelectorAll(`.${accordionItem}`);
    await expect(items.length).toBeGreaterThan(0);
    for (const el of items) {
      // Assert that the shadow includes rgba(0, 0, 0, 0.5) (semi-transparent black at 50% opacity)
      await expect(getComputedStyle(el).boxShadow).toMatch(/rgba\(0,\s*0,\s*0,\s*0\.5\)/);
    }
  },
};
