import React, { useState } from 'react';
import PropTypes from 'prop-types';
import { Input, styled } from '@mui/material';
import { useTranslation } from 'react-i18next';
import {
  NUDGE_LARGE,
  NUDGE_SMALL,
  parseTimeField,
  partsToSeconds,
  roundToMs,
  secondsToParts,
} from './timeRangeUtils';

const StyledInput = styled(Input)(() => ({
  height: 'fit-content',
}));

const StyledHMSLabel = styled('span')({
  color: 'grey',
  margin: '2px',
});

const StyledRoot = styled('div')({
  alignItems: 'center',
  display: 'flex',
});

const UNITS = {
  hours: 'h', milliseconds: 'ms', minutes: 'm', seconds: 's',
};

/**
 * Exact value of each field. In simple mode the seconds field holds the
 * fraction too (12.345), in precise mode it is split into seconds + ms.
 */
function exactFields(value, precise) {
  const parts = secondsToParts(value);
  if (precise) return parts;
  return {
    hours: parts.hours,
    milliseconds: 0,
    minutes: parts.minutes,
    seconds: parts.seconds + parts.milliseconds / 1000,
  };
}

/** Text shown in a field that is not being edited */
function displayField(name, fields, precise) {
  if (name === 'milliseconds') return String(fields.milliseconds).padStart(3, '0');
  if (name === 'seconds' && !precise) {
    // Simple mode: whole seconds, or tenths when the time has a fraction.
    return String(Math.round(fields.seconds * 10) / 10);
  }
  return String(fields[name]);
}

/**
 * Hours / minutes / seconds inputs, plus milliseconds in precise mode.
 * Typed values are committed on blur or Enter, so an unfinished number never
 * reaches the form. ArrowUp / ArrowDown nudge the time by 0.1 s (Shift: 1 s).
 */
function HMSInput({
  label = undefined, onChange, precise = false, seconds,
}) {
  const { t } = useTranslation();
  // Text typed in fields and not committed yet, by field name.
  const [drafts, setDrafts] = useState({});
  const value = Number(seconds) || 0;
  const fields = exactFields(value, precise);

  /** Seconds currently in the fields, or null if a typed value is invalid */
  const typedSeconds = () => {
    const parsed = { ...fields };
    const invalid = Object.entries(drafts).some(([name, text]) => {
      parsed[name] = parseTimeField(text);
      return parsed[name] === null;
    });
    return invalid ? null : partsToSeconds(parsed);
  };

  /** Send typed values to the form, or drop them if invalid */
  const commit = () => {
    if (Object.keys(drafts).length === 0) return;
    const total = typedSeconds();
    setDrafts({});
    if (total !== null && total !== value) onChange(total);
  };

  /** Arrow keys nudge the time, Enter commits it */
  const onKeyDown = (ev) => {
    if (ev.key === 'Enter') {
      ev.preventDefault();
      commit();
      return;
    }
    if (ev.key !== 'ArrowUp' && ev.key !== 'ArrowDown') return;
    ev.preventDefault();
    const step = ev.shiftKey ? NUDGE_LARGE : NUDGE_SMALL;
    const base = typedSeconds() ?? value;
    setDrafts({});
    onChange(roundToMs(base + (ev.key === 'ArrowUp' ? step : -step)));
  };

  /** Keep what is typed until it is committed */
  const onFieldChange = (ev) => {
    const { name, value: text } = ev.target;
    setDrafts((previous) => ({ ...previous, [name]: text }));
  };

  const names = precise
    ? ['hours', 'minutes', 'seconds', 'milliseconds']
    : ['hours', 'minutes', 'seconds'];

  return (
    <StyledRoot role="group" aria-label={label} title={t('time_field_hint')}>
      {names.map((name) => (
        <React.Fragment key={name}>
          <StyledInput
            name={name}
            value={drafts[name] ?? displayField(name, fields, precise)}
            onChange={onFieldChange}
            onBlur={commit}
            onKeyDown={onKeyDown}
            inputProps={{
              'aria-label': label ? `${label}, ${t(`time_${name}`)}` : t(`time_${name}`),
              inputMode: 'decimal',
              style: { textAlign: 'right', width: name === 'milliseconds' ? '40px' : '35px' },
            }}
          />
          <StyledHMSLabel>{UNITS[name]}</StyledHMSLabel>
        </React.Fragment>
      ))}
    </StyledRoot>
  );
}

HMSInput.propTypes = {
  // eslint-disable-next-line react/require-default-props -- defaulted in the signature
  label: PropTypes.string,
  onChange: PropTypes.func.isRequired,
  // eslint-disable-next-line react/require-default-props -- defaulted in the signature
  precise: PropTypes.bool,
  seconds: PropTypes.number.isRequired,
};

export default HMSInput;
