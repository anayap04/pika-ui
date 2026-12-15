import { describe, expect, it, vi } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Tabs, type TabItem } from './Tabs';

const items: TabItem[] = [
  { id: 'one', label: 'One', content: 'First panel' },
  { id: 'disabled', label: 'Unavailable', content: 'Disabled panel', disabled: true },
  { id: 'two', label: 'Two', content: 'Second panel' },
  { id: 'three', label: 'Three', content: 'Third panel' },
];

describe('Tabs', () => {
  it('links each tab and panel and exposes only the selected panel', () => {
    render(<Tabs aria-label="Sections" items={items} defaultValue="two" />);
    const list = screen.getByRole('tablist', { name: 'Sections' });
    const tab = within(list).getByRole('tab', { name: 'Two', selected: true });
    const panel = screen.getByRole('tabpanel', { name: 'Two' });
    expect(tab).toHaveAttribute('aria-controls', panel.id);
    expect(panel).toHaveAttribute('aria-labelledby', tab.id);
    expect(panel).toHaveTextContent('Second panel');
    expect(screen.getByText('First panel')).not.toBeVisible();
    expect(tab).toHaveAttribute('tabindex', '0');
    expect(within(list).getByRole('tab', { name: 'One' })).toHaveAttribute('tabindex', '-1');
  });

  it('supports automatic keyboard selection, wrapping and disabled tabs', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(<Tabs aria-label="Sections" items={items} onValueChange={onValueChange} />);
    await user.tab();
    expect(screen.getByRole('tab', { name: 'One' })).toHaveFocus();
    await user.keyboard('{ArrowRight}');
    expect(screen.getByRole('tab', { name: 'Two', selected: true })).toHaveFocus();
    await user.keyboard('{End}');
    expect(screen.getByRole('tab', { name: 'Three', selected: true })).toHaveFocus();
    await user.keyboard('{ArrowRight}');
    expect(screen.getByRole('tab', { name: 'One', selected: true })).toHaveFocus();
    await user.keyboard('{ArrowLeft}');
    expect(screen.getByRole('tab', { name: 'Three', selected: true })).toHaveFocus();
    await user.keyboard('{Home}');
    expect(screen.getByRole('tab', { name: 'One', selected: true })).toHaveFocus();
    expect(onValueChange.mock.calls.map(([value]) => value)).toEqual(['two', 'three', 'one', 'three', 'one']);
    await user.tab();
    expect(screen.getByRole('tabpanel', { name: 'One' })).toHaveFocus();
  });

  it('selects by click and falls back when a selected tab becomes disabled', async () => {
    const onValueChange = vi.fn();
    const { rerender } = render(<Tabs aria-label="Sections" items={items} onValueChange={onValueChange} />);
    await userEvent.click(screen.getByRole('tab', { name: 'Two' }));
    expect(screen.getByRole('tabpanel', { name: 'Two' })).toBeVisible();
    expect(onValueChange).toHaveBeenCalledWith('two');
    rerender(<Tabs aria-label="Sections" items={items.map((item) => item.id === 'two' ? { ...item, disabled: true } : item)} />);
    expect(screen.getByRole('tab', { name: 'One', selected: true })).toBeInTheDocument();
  });

  it('handles an empty or entirely disabled list without a selected tab', () => {
    const { rerender } = render(<Tabs aria-label="Sections" items={[]} />);
    expect(screen.queryByRole('tab')).not.toBeInTheDocument();
    rerender(<Tabs aria-label="Sections" items={[items[1]]} />);
    expect(screen.getByRole('tab', { name: 'Unavailable' })).toBeDisabled();
    expect(screen.queryByRole('tabpanel')).not.toBeInTheDocument();
  });
});
