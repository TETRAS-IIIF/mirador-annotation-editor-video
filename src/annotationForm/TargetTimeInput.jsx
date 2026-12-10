import {
  Button, FormControlLabel, Grid, Switch, Tooltip,
} from '@mui/material';
import Typography from '@mui/material/Typography';
import Slider from '@mui/material/Slider';
import { FirstPage, LastPage } from '@mui/icons-material';
import React, { useEffect, useRef, useState } from 'react';
import PropTypes from 'prop-types';
import { useDispatch, useStore } from 'react-redux';
import { useTranslation } from 'react-i18next';
import { getFocusedWindowId } from 'mirador';
import HMSInput from './HMSInput';
import { MEDIA_TYPES } from './AnnotationFormUtils';
import { isEditableTarget } from '../hotkeys/hotkeysEvents';
import { formatTime, moveEnd, moveStart } from './timeRangeUtils';

/** Keys setting the start / end of the range at the playhead */
export const SET_START_KEY = 'i';
export const SET_END_KEY = 'o';

const kbdSx = {
  border: '1px solid rgba(255,255,255,0.3)',
  borderRadius: '4px',
  ml: 1,
  px: 0.5,
};

/** Tooltip text: label followed by its key */
function KeyTooltipTitle({ label, shortcut }) {
  return (
    <span>
      {label}
      <Typography component="kbd" variant="caption" sx={kbdSx}>{shortcut.toUpperCase()}</Typography>
    </span>
  );
}

KeyTooltipTitle.propTypes = {
  label: PropTypes.string.isRequired,
  shortcut: PropTypes.string.isRequired,
};

/**
 * Form part for the time range of a video/audio annotation: "Set start here" /
 * "Set end here" buttons (keys I / O), a range slider and two time fields.
 * The range is kept inside the media and never inverted: moving the start past
 * the end pushes the end, moving the end before the start pulls the start.
 */
function TargetTimeInput({
  onChange,
  playerReferences,
  tend,
  tstart,
  windowId,
}) {
  const { t } = useTranslation();
  const dispatch = useDispatch();
  const store = useStore();
  const [precise, setPrecise] = useState(false);
  // Slider thumb being dragged: 0 for start, 1 for end.
  const activeThumb = useRef(0);

  const mediaType = playerReferences.getMediaType();
  let duration;
  if (mediaType === MEDIA_TYPES.VIDEO || mediaType === MEDIA_TYPES.AUDIO) {
    duration = Number(playerReferences.getMediaDuration());
  }
  const audioElement = mediaType === MEDIA_TYPES.AUDIO
    ? playerReferences.getAudioElement()
    : undefined;

  /** Move the player to a time */
  const seek = (time) => {
    if (audioElement) {
      audioElement.currentTime = time;
    }
    if (mediaType === MEDIA_TYPES.VIDEO) {
      dispatch(playerReferences.setSeekTo(time));
      dispatch(playerReferences.setCurrentTime(time));
    }
  };

  /** Update the start, keeping the range valid; returns the new range */
  const updateTstart = (value) => {
    const range = moveStart(value, { duration, tend });
    onChange(range);
    return range;
  };

  /** Update the end, keeping the range valid; returns the new range */
  const updateTend = (value) => {
    const range = moveEnd(value, { duration, tstart });
    onChange(range);
    return range;
  };

  /** Start typed in a time field: update it and show that frame */
  const commitTstart = (value) => seek(updateTstart(value).tstart);
  /** End typed in a time field: update it and show that frame */
  const commitTend = (value) => seek(updateTend(value).tend);

  /** Start at the playhead: no seek, the player is already there */
  const setTstartHere = () => updateTstart(playerReferences.getCurrentTime());
  /** End at the playhead */
  const setTendHere = () => updateTend(playerReferences.getCurrentTime());

  /** Slider moved: update the range only, seeking waits for the release */
  const handleSliderChange = (event, value, thumb) => {
    activeThumb.current = thumb;
    if (thumb === 0) {
      updateTstart(value[0]);
    } else {
      updateTend(value[1]);
    }
  };

  /** Slider released: show the frame under the thumb that was moved */
  const handleSliderCommitted = (event, value) => {
    const range = activeThumb.current === 0
      ? moveStart(value[0], { duration, tend })
      : moveEnd(value[1], { duration, tstart });
    seek(activeThumb.current === 0 ? range.tstart : range.tend);
  };

  // I / O set the start / end at the playhead, unless the user is typing
  // or another window has the focus.
  const keyHandlers = useRef();
  keyHandlers.current = { setTendHere, setTstartHere };
  useEffect(() => {
    /** Keydown listener for I / O */
    const onKeyDown = (event) => {
      if (event.ctrlKey || event.metaKey || event.altKey || event.repeat) return;
      if (isEditableTarget(event.target)) return;
      const key = event.key?.toLowerCase();
      if (key !== SET_START_KEY && key !== SET_END_KEY) return;
      const focused = getFocusedWindowId(store.getState());
      if (focused && focused !== windowId) return;
      event.preventDefault();
      if (key === SET_START_KEY) keyHandlers.current.setTstartHere();
      else keyHandlers.current.setTendHere();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [store, windowId]);

  const sliderMax = Number.isFinite(duration) && duration > 0
    ? duration
    : Math.max(tend, tstart, 1);

  return (
    <Grid container direction="column" spacing={1}>
      <Grid>
        <Typography variant="subFormSectionTitle">{t('time')}</Typography>
      </Grid>
      <Grid container spacing={1} wrap="nowrap">
        <Tooltip title={<KeyTooltipTitle label={t('set_start_here_tooltip')} shortcut={SET_START_KEY} />}>
          <Button
            fullWidth
            variant="outlined"
            startIcon={<FirstPage />}
            onClick={setTstartHere}
          >
            {t('set_start_here')}
          </Button>
        </Tooltip>
        <Tooltip title={<KeyTooltipTitle label={t('set_end_here_tooltip')} shortcut={SET_END_KEY} />}>
          <Button
            fullWidth
            variant="outlined"
            endIcon={<LastPage />}
            onClick={setTendHere}
          >
            {t('set_end_here')}
          </Button>
        </Tooltip>
      </Grid>
      <Grid container>
        <Slider
          sx={{
            marginLeft: '5px',
            width: '90%',
          }}
          size="small"
          value={[tstart, tend]}
          onChange={handleSliderChange}
          onChangeCommitted={handleSliderCommitted}
          disableSwap
          valueLabelDisplay="auto"
          valueLabelFormat={(value) => formatTime(value, precise)}
          getAriaLabel={(index) => (index === 0 ? t('start') : t('end'))}
          getAriaValueText={(value) => formatTime(value, true)}
          min={0}
          max={sliderMax}
          step={0.1}
          color="primary"
        />
      </Grid>
      <Grid container spacing={2} direction="column">
        <Grid container direction="column" spacing={0}>
          <Typography variant="body2">{t('start')}</Typography>
          <HMSInput label={t('start')} seconds={tstart} onChange={commitTstart} precise={precise} />
        </Grid>
        <Grid container direction="column" spacing={0}>
          <Typography variant="body2">{t('end')}</Typography>
          <HMSInput label={t('end')} seconds={tend} onChange={commitTend} precise={precise} />
        </Grid>
        <Grid>
          <FormControlLabel
            control={(
              <Switch
                size="small"
                checked={precise}
                onChange={(event) => setPrecise(event.target.checked)}
              />
            )}
            label={t('precise_time')}
          />
        </Grid>
      </Grid>
    </Grid>
  );
}

TargetTimeInput.propTypes = {
  onChange: PropTypes.func.isRequired,
  // eslint-disable-next-line react/forbid-prop-types
  playerReferences: PropTypes.object.isRequired,
  tend: PropTypes.number.isRequired,
  tstart: PropTypes.number.isRequired,
  windowId: PropTypes.string.isRequired,
};

export default TargetTimeInput;
