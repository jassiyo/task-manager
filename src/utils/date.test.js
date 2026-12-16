import { isIsoDate, isOverdue, toIsoDate } from './date';

describe('isIsoDate', () => {
  it.each(['2026-01-31', '2028-02-29', '2100-12-31'])('accepts %s', (d) => {
    expect(isIsoDate(d)).toBe(true);
  });

  it.each(['2026-02-31', '2027-02-29', '2026-13-01', '2026-1-1', '01/02/2026', '', null, 20260101])(
    'rejects %s',
    (d) => expect(isIsoDate(d)).toBe(false)
  );
});

describe('toIsoDate', () => {
  it('uses local calendar date with zero padding', () => {
    expect(toIsoDate(new Date(2026, 0, 5, 23, 59))).toBe('2026-01-05');
  });
});

describe('isOverdue', () => {
  const now = '2026-06-15';
  it('is true for an active task due before today', () => {
    expect(isOverdue({ completed: false, dueDate: '2026-06-14' }, now)).toBe(true);
  });
  it('is false when due today, completed, or no due date', () => {
    expect(isOverdue({ completed: false, dueDate: now }, now)).toBe(false);
    expect(isOverdue({ completed: true, dueDate: '2026-01-01' }, now)).toBe(false);
    expect(isOverdue({ completed: false, dueDate: '' }, now)).toBe(false);
  });
});
