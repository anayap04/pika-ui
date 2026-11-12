import { describe, it, expect, vi } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { RadioGroup } from './RadioGroup';

const options = [
  { value: 'r', label: 'Red' },
  { value: 'g', label: 'Green' },
  { value: 'b', label: 'Blue', disabled: true },
];

describe('RadioGroup', () => {
  it('renders one radio per option sharing the group name', () => {
    render(<RadioGroup name="color" options={options} legend="Color" />);
    const radios = screen.getAllByRole('radio');
    expect(radios).toHaveLength(3);
    expect(radios.every((r) => r.getAttribute('name') === 'color')).toBe(true);
  });

  it('marks the option matching value as checked', () => {
    render(<RadioGroup name="color" options={options} value="g" legend="Color" />);
    expect(screen.getByLabelText('Green')).toBeChecked();
    expect(screen.getByLabelText('Red')).not.toBeChecked();
  });

  it('calls onChange with the selected value', async () => {
    const onChange = vi.fn();
    render(<RadioGroup name="color" options={options} onChange={onChange} legend="Color" />);
    await userEvent.click(screen.getByLabelText('Red'));
    expect(onChange).toHaveBeenCalledWith('r');
  });

  it('renders a disabled option that cannot be selected', async () => {
    const onChange = vi.fn();
    render(<RadioGroup name="color" options={options} onChange={onChange} legend="Color" />);
    const blue = screen.getByLabelText('Blue');
    expect(blue).toBeDisabled();
    await userEvent.click(blue);
    expect(onChange).not.toHaveBeenCalled();
  });

  it('does not throw when onChange is omitted', async () => {
    render(<RadioGroup name="color" options={options} legend="Color" />);
    await userEvent.click(screen.getByLabelText('Red'));
    expect(screen.getByLabelText('Red')).toBeInTheDocument();
  });

  it('uses a fieldset with a legend for accessible grouping', () => {
    render(<RadioGroup name="color" options={options} legend="Color" />);
    expect(screen.getByRole('group', { name: 'Color' })).toBeInTheDocument();
  });

  it('creates unique labelled controls when repeated groups share option values', () => {
    render(
      <>
        <RadioGroup name="first" options={options} legend="First color" />
        <RadioGroup name="second" options={options} legend="Second color" />
      </>,
    );

    const radios = screen.getAllByRole('radio');
    expect(new Set(radios.map((radio) => radio.id)).size).toBe(radios.length);
    expect(
      within(screen.getByRole('group', { name: 'First color' })).getByRole('radio', { name: 'Red' }),
    ).toBeInTheDocument();
    expect(
      within(screen.getByRole('group', { name: 'Second color' })).getByRole('radio', { name: 'Red' }),
    ).toBeInTheDocument();
  });

  it.each(['vertical', 'horizontal'] as const)('lays out %s', (orientation) => {
    render(<RadioGroup name="color" options={options} orientation={orientation} legend="Color" />);
    expect(screen.getByRole('group')).toHaveStyle({
      flexDirection: orientation === 'vertical' ? 'column' : 'row',
    });
  });

  it.each([
    ['sm', '8px'],
    ['md', '16px'],
    ['lg', '24px'],
  ] as const)('uses %s size for the group gap', (size, gap) => {
    render(<RadioGroup name="color" options={options} size={size} legend="Color" />);
    expect(screen.getByRole('group')).toHaveStyle({ gap });
    expect(screen.getByLabelText('Red')).toHaveStyle({ width: '', height: '' });
  });
});
