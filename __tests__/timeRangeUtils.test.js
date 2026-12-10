import {
  clampTime,
  formatTime,
  moveEnd,
  moveStart,
  parseTimeField,
  partsToSeconds,
  roundToMs,
  secondsToParts,
} from '../src/annotationForm/timeRangeUtils';

describe('time range rules', () => {
  it('clamps a time to [0, duration], to the millisecond', () => {
    expect(clampTime(-3, 60)).toBe(0);
    expect(clampTime(75, 60)).toBe(60);
    expect(clampTime(12.34567, 60)).toBe(12.346);
    expect(clampTime(Number.NaN, 60)).toBe(0);
  });

  it('only applies the lower bound when the duration is unknown', () => {
    expect(clampTime(500, undefined)).toBe(500);
    expect(clampTime(500, Number.NaN)).toBe(500);
    expect(clampTime(500, 0)).toBe(500);
  });

  it('moving the start past the end pushes the end', () => {
    expect(moveStart(40, { duration: 60, tend: 30 })).toEqual({ tend: 40, tstart: 40 });
    expect(moveStart(10, { duration: 60, tend: 30 })).toEqual({ tend: 30, tstart: 10 });
    expect(moveStart(90, { duration: 60, tend: 30 })).toEqual({ tend: 60, tstart: 60 });
  });

  it('moving the end before the start pulls the start', () => {
    expect(moveEnd(5, { duration: 60, tstart: 10 })).toEqual({ tend: 5, tstart: 5 });
    expect(moveEnd(20, { duration: 60, tstart: 10 })).toEqual({ tend: 20, tstart: 10 });
    expect(moveEnd(90, { duration: 60, tstart: 10 })).toEqual({ tend: 60, tstart: 10 });
    expect(moveEnd(-1, { duration: 60, tstart: 10 })).toEqual({ tend: 0, tstart: 0 });
  });

  it('keeps whole-second values as they are', () => {
    expect(moveStart(5, { duration: 120, tend: 30 })).toEqual({ tend: 30, tstart: 5 });
    expect(Number.isInteger(moveEnd(30, { duration: 120.5, tstart: 5 }).tend)).toBe(true);
  });
});

describe('millisecond parsing and formatting', () => {
  it('splits seconds into parts without floating point drift', () => {
    expect(secondsToParts(12.345)).toEqual({
      hours: 0, milliseconds: 345, minutes: 0, seconds: 12,
    });
    expect(secondsToParts(3723.007)).toEqual({
      hours: 1, milliseconds: 7, minutes: 2, seconds: 3,
    });
  });

  it.each([0, 1, 59.999, 61.5, 3599.001, 3723.456, 7200, 12.345, 0.1 + 0.2])(
    'round-trips %s through parts',
    (value) => {
      expect(partsToSeconds(secondsToParts(value))).toBe(roundToMs(value));
    },
  );

  it('carries over parts above their range', () => {
    expect(partsToSeconds({ minutes: 1, seconds: 90 })).toBe(150);
    expect(partsToSeconds({ milliseconds: 1500, seconds: 1 })).toBe(2.5);
  });

  it('parses typed fields', () => {
    expect(parseTimeField('12')).toBe(12);
    expect(parseTimeField('12.5')).toBe(12.5);
    expect(parseTimeField('12,5')).toBe(12.5);
    expect(parseTimeField('')).toBe(0);
    expect(parseTimeField('abc')).toBeNull();
    expect(parseTimeField('-3')).toBeNull();
    expect(parseTimeField('.')).toBeNull();
  });

  it('formats times', () => {
    expect(formatTime(0)).toBe('0:00');
    expect(formatTime(75)).toBe('1:15');
    expect(formatTime(3723.456)).toBe('1:02:03');
    expect(formatTime(3723.456, true)).toBe('1:02:03.456');
    expect(formatTime(12.3, true)).toBe('0:12.300');
  });
});
