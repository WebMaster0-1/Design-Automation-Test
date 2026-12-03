/// <reference types="vite/client" />
import { BrowserRouter } from 'react-router-dom';
import type { Preview } from '@storybook/react'
import '../src/tokens.css'
import { setColorMode } from '../src/foundations/theme'


const preview: Preview = {
  // Colour mode switch (toolbar). Sets data-theme on <html>, which tokens.css
  // reads: [data-theme="dark"] mirrors the Figma "Color" collection's Dark mode.
  globalTypes: {
    theme: {
      description: 'Colour mode',
      toolbar: {
        title: 'Theme',
        icon: 'mirror',
        items: [
          { value: 'light', title: 'Light', icon: 'sun' },
          { value: 'dark', title: 'Dark', icon: 'moon' },
        ],
        dynamicTitle: true,
      },
    },
  },
  initialGlobals: { theme: 'light' },
  decorators: [
    (Story, context) => {
      const dark = context.globals.theme === 'dark';
      // Crossfades when the toolbar changes the mode; instant on first load.
      // Light keeps Storybook's default canvas; dark paints the page background token.
      setColorMode(dark ? 'dark' : 'light', {
        animate: document.documentElement.hasAttribute('data-theme'),
        onUpdate: () => {
          document.body.style.backgroundColor = dark ? 'var(--color-neutral-50)' : '';
        },
      });
      return <Story />;
    },
    (Story) => (
      <BrowserRouter basename={import.meta.env.VITE_APP_URL}>
        <Story />
      </BrowserRouter>
    ),
  ],
  parameters: {
    options: {
      storySort: (a, b) => {
        const rootOrder = [
          'Welcome',
          'Getting Started',
          'Branding Todo',
          'MCP',
          'Playground',
          'Changelog',
          'Migration Guide',
          'Contributing',
          'Foundations',
          'Elements',
          'Components',
          'Layout',
          'Flows',
        ];

        const aRootRaw = a.title.split('/')[0];
        const bRootRaw = b.title.split('/')[0];
        const aRoot = aRootRaw.replace(/^[^a-zA-Z0-9]+/g, '').trim();
        const bRoot = bRootRaw.replace(/^[^a-zA-Z0-9]+/g, '').trim();

        if (aRoot !== bRoot) {
          const aIndex = rootOrder.indexOf(aRoot);
          const bIndex = rootOrder.indexOf(bRoot);

          if (aIndex !== -1 && bIndex !== -1) return aIndex - bIndex;
          if (aIndex !== -1) return -1;
          if (bIndex !== -1) return 1;
          return aRoot.localeCompare(bRoot);
        }

        const aTitleRaw = a.title.split('/').pop() || '';
        const bTitleRaw = b.title.split('/').pop() || '';
        const aTitle = aTitleRaw.replace(/^[^a-zA-Z0-9]+/g, '').trim();
        const bTitle = bTitleRaw.replace(/^[^a-zA-Z0-9]+/g, '').trim();

        if (aTitle === 'Start Here') return -1;
        if (bTitle === 'Start Here') return 1;
        if (aTitle.includes('Prototype') || aTitle.includes('Flow 1')) return -1;
        if (bTitle.includes('Prototype') || bTitle.includes('Flow 1')) return 1;

        return aTitle.localeCompare(bTitle);
      },
    },
    docs: {
      source: {
        type: 'dynamic',
        excludeDecorators: true,
      },
    },
    controls: {
      matchers: {
        date: /Date$/i,
      },
    },

    a11y: {
      // 'todo' - show a11y violations in the test UI only
      // 'error' - fail CI on a11y violations
      // 'off' - skip a11y checks entirely
      test: 'todo'
    }
  },
};

export default preview;