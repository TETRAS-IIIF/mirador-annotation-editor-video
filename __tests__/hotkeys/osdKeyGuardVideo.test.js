import React from 'react';
import HotkeysListener from '../../src/hotkeys/HotkeysListener';
import { findHotkeyAction } from '../../src/hotkeys/hotkeysDefinitions';
import { MAE_SELECT_TOOL_EVENT } from '../../src/hotkeys/hotkeysEvents';
import { SET_END_KEY, SET_START_KEY } from '../../src/annotationForm/TargetTimeInput';
import { act, render } from '../test-utils';

// A video window has no OpenSeadragon viewer: mirador-video's VideoViewer registers no
// OSDReferences entry, so the OpenSeadragon key guard must leave it alone.
const refs = {};
vi.mock('mirador', async (importOriginal) => ({
  ...(await importOriginal()),
  getConfig: () => ({ annotation: {} }),
  getFocusedWindowId: () => 'video-window',
  getSelectedAnnotationId: () => null,
  OSDReferences: { get: (windowId) => refs[windowId] },
}));

/** Redux state of a video window with an open editor */
const state = {
  companionWindows: { cw: { content: 'annotationCreation', id: 'cw' } },
  windows: { 'video-window': { companionWindowIds: ['cw'], id: 'video-window' } },
};

/** A focusable video element, as in a video window */
const videoElement = () => {
  const video = document.createElement('video');
  video.tabIndex = 0;
  document.body.appendChild(video);
  return video;
};

/** Press a key on an element; it bubbles to the document. Returns the event */
const press = (target, key) => {
  const event = new KeyboardEvent('keydown', { bubbles: true, cancelable: true, key });
  act(() => { target.dispatchEvent(event); });
  return event;
};

describe('OpenSeadragon key guard in a video window', () => {
  let toolEvents;
  /** Count select-tool events */
  const onTool = () => { toolEvents += 1; };

  beforeEach(() => {
    toolEvents = 0;
    document.addEventListener(MAE_SELECT_TOOL_EVENT, onTool);
  });
  afterEach(() => document.removeEventListener(MAE_SELECT_TOOL_EVENT, onTool));

  it.each([
    ['no OSD reference', undefined],
    ['an empty OSD reference', { current: null }],
  ])('is a no-op with %s: keys still reach MAE once', (label, ref) => {
    refs['video-window'] = ref;
    render(<HotkeysListener />, { preloadedState: state });
    const video = videoElement();
    act(() => video.focus());

    const r = press(video, 'r');
    expect(toolEvents).toBe(1);
    expect(r.defaultPrevented).toBe(true);
  });

  it('leaves the time inputs\' I / O keys alone', () => {
    refs['video-window'] = undefined;
    render(<HotkeysListener />, { preloadedState: state });
    const video = videoElement();
    expect(press(video, SET_START_KEY).defaultPrevented).toBe(false);
    expect(press(video, SET_END_KEY).defaultPrevented).toBe(false);
    expect(toolEvents).toBe(0);
  });
});

describe('MAE hotkeys and the time inputs\' keys', () => {
  it('no MAE hotkey uses I or O', () => {
    [SET_START_KEY, SET_END_KEY].forEach((key) => {
      expect(findHotkeyAction(new KeyboardEvent('keydown', { key }))).toBeUndefined();
      expect(findHotkeyAction(new KeyboardEvent('keydown', { key: key.toUpperCase(), shiftKey: true })))
        .toBeUndefined();
    });
  });
});
