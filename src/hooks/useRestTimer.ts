// The rest timer of a workout page: when the rest ends, plus the alarm notification for that moment
// (device/RestAlarm.ts). Starting or restarting the rest schedules the alarm; skipping it cancels the
// alarm; a rest that runs out is left alone so the alarm rings. Leaving the page cancels a pending alarm.
import { useEffect, useRef, useState } from 'react';
import { cancelRestAlarm, scheduleRestAlarm } from '../device/RestAlarm';
import { RestTimerSettings } from '../types/Models';

// nextName: the exercise to do after the rest, shown in the alarm.
export default function useRestTimer(settings: RestTimerSettings, nextName: string | null) {
  // when the rest ends (ms since 1970), or null when no rest is running
  const [restEndAt, setRestEndAt] = useState<number | null>(null);
  // the same value for the unmount cleanup, which cannot read state
  const endRef = useRef<number | null>(null);

  const changeRest = (next: number | null) => {
    if (next) {
      scheduleRestAlarm(next, nextName);
    } else if (endRef.current && Date.now() < endRef.current - 1000) {
      cancelRestAlarm();
    } else {
      // the rest ran out: the alarm is ringing, leave it
    }
    endRef.current = next;
    setRestEndAt(next);
  };

  const startRest = () => {
    if (settings.enabled) {
      changeRest(Date.now() + settings.defaultSeconds * 1000);
    } else {
      // the person switched the rest timer off
    }
  };

  useEffect(
    () => () => {
      if (endRef.current && Date.now() < endRef.current) {
        cancelRestAlarm();
      } else {
        // no rest pending
      }
    },
    [],
  );

  return { restEndAt: restEndAt, startRest: startRest, changeRest: changeRest };
}
