import type { Meta, StoryObj } from '@storybook/react-vite';
import { Tabs } from './Tabs';

const meta = {
  title: 'Molecules/Tabs',
  component: Tabs,
  tags: ['autodocs'],
  args: {
    'aria-label': 'Game information',
    items: [
      { id: 'overview', label: 'Overview', content: 'Welcome to the arcade.' },
      { id: 'rules', label: 'Rules', content: 'Choose a team to play.' },
      { id: 'locked', label: 'Locked', content: 'Coming soon.', disabled: true },
    ],
  },
} satisfies Meta<typeof Tabs>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Dark: Story = { parameters: { globals: { theme: 'dark' } } };
