import { describe, expect, it } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import { Breadcrumb } from './Breadcrumb';

describe('Breadcrumb', () => {
  it('renders a named navigation list with links and the current page', () => {
    render(<Breadcrumb items={[{ label: 'Home', href: '/' }, { label: 'Docs', href: '/docs' }]} current="Components" />);
    const nav = screen.getByRole('navigation', { name: 'Breadcrumb' });
    expect(within(nav).getByRole('link', { name: 'Home' })).toHaveAttribute('href', '/');
    expect(within(nav).getByRole('link', { name: 'Docs' })).toHaveAttribute('href', '/docs');
    expect(within(nav).getByText('Components')).toHaveAttribute('aria-current', 'page');
    expect(within(nav).getAllByRole('listitem')).toHaveLength(3);
  });

  it('supports an alternative landmark name and a root page', () => {
    render(<Breadcrumb aria-label="Location" items={[]} current="Home" />);
    expect(screen.getByRole('navigation', { name: 'Location' })).toHaveTextContent('Home');
    expect(screen.queryByRole('link')).not.toBeInTheDocument();
  });
});
