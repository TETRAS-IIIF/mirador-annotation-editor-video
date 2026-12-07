import React, { useState } from 'react';
import PropTypes from 'prop-types';
import { fireEvent, screen } from '@testing-library/react';
import TargetTimeInput from '../src/annotationForm/TargetTimeInput';
import HMSInput from '../src/annotationForm/HMSInput';
import { render } from './test-utils';

/** Fake video player at a given playhead */
const videoPlayer = (currentTime = 0, duration = 120) => ({
  getCurrentTime: vi.fn(() => currentTime),
  getMediaDuration: () => duration,
  getMediaType: () => 'Video',
  setCurrentTime: vi.fn((time) => ({ currentTime: time, type: 'TEST_SET_CURRENT_TIME' })),
  setSeekTo: vi.fn((time) => ({ seekToTime: time, type: 'TEST_SEEK_TO' })),
});

/** TargetTimeInput holding its range in state, as TargetFormSection does */
function Harness({
  initial, onChange, player,
}) {
  const [range, setRange] = useState(initial);
  return (
    <TargetTimeInput
      onChange={(next) => { onChange(next); setRange((r) => ({ ...r, ...next })); }}
      playerReferences={player}
      tstart={range.tstart}
      tend={range.tend}
      windowId="w1"
    />
  );
}

Harness.propTypes = {
  initial: PropTypes.shape({ tend: PropTypes.number, tstart: PropTypes.number }).isRequired,
  onChange: PropTypes.func.isRequired,
  // eslint-disable-next-line react/forbid-prop-types
  player: PropTypes.object.isRequired,
};

/** Render the harness */
const setup = ({ currentTime = 0, duration = 120, initial = { tend: 30, tstart: 5 } } = {}) => {
  const player = videoPlayer(currentTime, duration);
  const onChange = vi.fn();
  render(<Harness initial={initial} onChange={onChange} player={player} />);
  return { onChange, player };
};

describe('TargetTimeInput', () => {
  it('sets the start at the playhead, to the millisecond, without seeking', () => {
    const { onChange, player } = setup({ currentTime: 12.3456 });
    fireEvent.click(screen.getByRole('button', { name: /set_start_here/ }));
    expect(onChange).toHaveBeenLastCalledWith({ tend: 30, tstart: 12.346 });
    expect(player.setSeekTo).not.toHaveBeenCalled();
  });

  it('setting the end before the start pulls the start', () => {
    const { onChange } = setup({ currentTime: 2 });
    fireEvent.click(screen.getByRole('button', { name: /set_end_here/ }));
    expect(onChange).toHaveBeenLastCalledWith({ tend: 2, tstart: 2 });
  });

  it('I and O set start and end at the playhead, but not while typing', () => {
    const { onChange } = setup({ currentTime: 40 });
    fireEvent.keyDown(document.body, { key: 'o' });
    expect(onChange).toHaveBeenLastCalledWith({ tend: 40, tstart: 5 });
    fireEvent.keyDown(document.body, { key: 'I' });
    expect(onChange).toHaveBeenLastCalledWith({ tend: 40, tstart: 40 });

    onChange.mockClear();
    const [hours] = screen.getAllByRole('textbox', { name: /start, time_hours/ });
    fireEvent.keyDown(hours, { key: 'i' });
    fireEvent.keyDown(document.body, { ctrlKey: true, key: 'o' });
    expect(onChange).not.toHaveBeenCalled();
  });

  it('does not seek while the slider is dragged, only on release', () => {
    const { onChange, player } = setup();
    const slider = document.querySelector('.MuiSlider-root');
    slider.getBoundingClientRect = () => ({
      bottom: 10, height: 10, left: 0, right: 120, top: 0, width: 120, x: 0, y: 0,
    });

    const pointer = { button: 0, pointerId: 1, pointerType: 'mouse' };
    // Press near the end thumb (30 s), then drag it to 50 s and 60 s.
    fireEvent.pointerDown(slider, { ...pointer, clientX: 50, clientY: 5 });
    const move = { ...pointer, buttons: 1, clientY: 5 };
    fireEvent.pointerMove(document, { ...move, clientX: 55 });
    fireEvent.pointerMove(document, { ...move, clientX: 60 });
    expect(onChange.mock.calls.length).toBeGreaterThanOrEqual(2);
    expect(onChange).toHaveBeenLastCalledWith({ tend: 60, tstart: 5 });
    expect(player.setSeekTo).not.toHaveBeenCalled();
    expect(player.setCurrentTime).not.toHaveBeenCalled();

    fireEvent.pointerUp(document, { ...pointer, clientX: 60, clientY: 5 });
    expect(player.setSeekTo).toHaveBeenCalledTimes(1);
    expect(player.setSeekTo).toHaveBeenCalledWith(60);
    expect(player.setCurrentTime).toHaveBeenCalledWith(60);
  });

  it('a typed time is applied on blur, clamped to the duration, then seeks once', () => {
    const { onChange, player } = setup({ duration: 100 });
    const minutes = screen.getByRole('textbox', { name: 'end, time_minutes' });
    fireEvent.change(minutes, { target: { value: '3' } });
    expect(onChange).not.toHaveBeenCalled();
    fireEvent.blur(minutes);
    expect(onChange).toHaveBeenLastCalledWith({ tend: 100, tstart: 5 });
    expect(player.setSeekTo).toHaveBeenCalledTimes(1);
    expect(player.setSeekTo).toHaveBeenCalledWith(100);
  });

  it('shows milliseconds only under "Precise time"', () => {
    setup({ initial: { tend: 30, tstart: 5.25 } });
    expect(screen.queryByRole('textbox', { name: 'start, time_milliseconds' })).toBeNull();
    expect(screen.getByRole('textbox', { name: 'start, time_seconds' })).toHaveValue('5.3');
    fireEvent.click(screen.getByRole('switch', { name: 'precise_time' }));
    expect(screen.getByRole('textbox', { name: 'start, time_milliseconds' })).toHaveValue('250');
    expect(screen.getByRole('textbox', { name: 'start, time_seconds' })).toHaveValue('5');
  });

  it('loads whole-second times unchanged and sends nothing until edited', () => {
    const { onChange } = setup({ initial: { tend: 30, tstart: 5 } });
    const seconds = screen.getByRole('textbox', { name: 'start, time_seconds' });
    expect(seconds).toHaveValue('5');
    fireEvent.focus(seconds);
    fireEvent.blur(seconds);
    expect(onChange).not.toHaveBeenCalled();
  });
});

describe('HMSInput', () => {
  /** Render one HMSInput */
  const renderInput = ({ precise = false } = {}) => {
    const onChange = vi.fn();
    render(<HMSInput label="start" seconds={10} onChange={onChange} precise={precise} />);
    return onChange;
  };

  it('nudges by 0.1 s with arrows and 1 s with Shift', () => {
    const onChange = renderInput();
    const field = screen.getByRole('textbox', { name: 'start, time_seconds' });
    fireEvent.keyDown(field, { key: 'ArrowUp' });
    expect(onChange).toHaveBeenLastCalledWith(10.1);
    fireEvent.keyDown(field, { key: 'ArrowDown' });
    expect(onChange).toHaveBeenLastCalledWith(9.9);
    fireEvent.keyDown(field, { key: 'ArrowUp', shiftKey: true });
    expect(onChange).toHaveBeenLastCalledWith(11);
  });

  it('applies typed milliseconds on Enter', () => {
    const onChange = renderInput({ precise: true });
    const ms = screen.getByRole('textbox', { name: 'start, time_milliseconds' });
    fireEvent.change(ms, { target: { value: '250' } });
    fireEvent.keyDown(ms, { key: 'Enter' });
    expect(onChange).toHaveBeenCalledWith(10.25);
  });

  it('drops an invalid typed value', () => {
    const onChange = renderInput();
    const field = screen.getByRole('textbox', { name: 'start, time_minutes' });
    fireEvent.change(field, { target: { value: 'abc' } });
    fireEvent.blur(field);
    expect(onChange).not.toHaveBeenCalled();
    expect(field).toHaveValue('0');
  });
});
