import React from 'react';
import TargetFormSection from '../src/annotationForm/templates/templateComponents/TargetFormSection';
import { MEDIA_TYPES } from '../src/annotationForm/AnnotationFormUtils';
import { render } from './test-utils';

/** Fake video player at a given playhead */
const videoPlayer = (currentTime, duration) => ({
  getCurrentTime: () => currentTime,
  getMediaDuration: () => duration,
  getMediaTrueHeight: () => 1080,
  getMediaTrueWidth: () => 1920,
  getMediaType: () => MEDIA_TYPES.VIDEO,
});

/** The target a new annotation gets on a video of the given duration */
const defaultTarget = (duration, currentTime = 3.25) => {
  const onChangeTarget = vi.fn();
  render(
    <TargetFormSection
      onChangeTarget={onChangeTarget}
      playerReferences={videoPlayer(currentTime, duration)}
      spatialTarget={false}
      timeTarget={false}
      windowId="w1"
    />,
  );
  return onChangeTarget.mock.calls[0][0];
};

describe('TargetFormSection default video target', () => {
  it('ends at the exact media duration, to the millisecond', () => {
    expect(defaultTarget(125.4567)).toMatchObject({ tend: 125.457, tstart: 3.25 });
  });

  it('ends at 0 while the duration is unknown', () => {
    expect(defaultTarget(undefined).tend).toBe(0);
    expect(defaultTarget(NaN).tend).toBe(0);
  });
});
