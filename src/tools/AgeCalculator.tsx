import { useEffect, useMemo, useState } from 'react';

function toInputDateString(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function parseLocalDate(str: string): Date | null {
  if (!str) return null;
  const [y, m, d] = str.split('-').map(Number);
  if (!y || !m || !d) return null;
  const date = new Date(y, m - 1, d);
  if (date.getFullYear() !== y || date.getMonth() !== m - 1 || date.getDate() !== d) {
    return null;
  }
  return date;
}

export function AgeCalculator() {
  const [birthDateStr, setBirthDateStr] = useState('1996-05-15');
  const [targetDateStr, setTargetDateStr] = useState(() => toInputDateString(new Date()));
  const [liveTick, setLiveTick] = useState(true);
  const [nowMs, setNowMs] = useState(() => Date.now());

  useEffect(() => {
    if (!liveTick) return;
    const id = window.setInterval(() => setNowMs(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, [liveTick]);

  const birthDate = useMemo(() => parseLocalDate(birthDateStr), [birthDateStr]);
  const targetDate = useMemo(() => parseLocalDate(targetDateStr), [targetDateStr]);

  const analysis = useMemo(() => {
    if (!birthDate || !targetDate) {
      return { valid: false as const, error: 'Enter valid calendar dates.' };
    }
    if (birthDate > targetDate) {
      return {
        valid: false as const,
        error: 'Birth date must be on or before the target date.',
      };
    }

    // Exact Y / M / D
    let years = targetDate.getFullYear() - birthDate.getFullYear();
    let months = targetDate.getMonth() - birthDate.getMonth();
    let days = targetDate.getDate() - birthDate.getDate();

    if (days < 0) {
      const prevMonthLastDay = new Date(
        targetDate.getFullYear(),
        targetDate.getMonth(),
        0
      ).getDate();
      days += prevMonthLastDay;
      months -= 1;
    }

    if (months < 0) {
      months += 12;
      years -= 1;
    }

    const diffMs = targetDate.getTime() - birthDate.getTime();
    const totalDays = Math.floor(diffMs / 86_400_000);
    const totalWeeks = Math.floor(totalDays / 7);
    const remainingDaysInWeek = totalDays % 7;
    const totalMonths = years * 12 + months;

    const isUsingToday = targetDateStr === toInputDateString(new Date(nowMs));
    const exactSeconds = isUsingToday
      ? Math.max(0, Math.floor((nowMs - birthDate.getTime()) / 1000))
      : Math.floor(diffMs / 1000);
    const totalHours = Math.floor(exactSeconds / 3600);
    const totalMinutes = Math.floor(exactSeconds / 60);

    // Next birthday relative to targetDate
    let nextBday = new Date(
      targetDate.getFullYear(),
      birthDate.getMonth(),
      birthDate.getDate()
    );
    if (nextBday <= targetDate) {
      nextBday = new Date(
        targetDate.getFullYear() + 1,
        birthDate.getMonth(),
        birthDate.getDate()
      );
    }
    const daysToNextBirthday = Math.round(
      (nextBday.getTime() - targetDate.getTime()) / 86_400_000
    );

    const birthDayName = birthDate.toLocaleDateString(undefined, { weekday: 'long' });
    const nextBirthdayDayName = nextBday.toLocaleDateString(undefined, {
      weekday: 'long',
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });

    // Milestones
    const tenThousandDaysDate = new Date(birthDate.getTime() + 10_000 * 86_400_000);
    const twentyThousandDaysDate = new Date(birthDate.getTime() + 20_000 * 86_400_000);

    return {
      valid: true as const,
      years,
      months,
      days,
      totalMonths,
      totalWeeks,
      remainingDaysInWeek,
      totalDays,
      totalHours,
      totalMinutes,
      exactSeconds,
      daysToNextBirthday,
      birthDayName,
      nextBirthdayDayName,
      tenThousandDaysDate: tenThousandDaysDate.toLocaleDateString(undefined, {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      }),
      twentyThousandDaysDate: twentyThousandDaysDate.toLocaleDateString(undefined, {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      }),
    };
  }, [birthDate, targetDate, targetDateStr, nowMs]);

  return (
    <div className="space-y-6">
      {/* Date Inputs */}
      <div className="border border-neutral-200 dark:border-neutral-800 rounded-xl bg-white dark:bg-[#111111] p-5 grid grid-cols-1 md:grid-cols-3 gap-5 items-end">
        <div>
          <label htmlFor="birth-date" className="block text-xs font-medium text-neutral-600 dark:text-neutral-400 mb-1.5">
            Date of Birth
          </label>
          <input
            id="birth-date"
            type="date"
            value={birthDateStr}
            onChange={(e) => setBirthDateStr(e.target.value)}
            className="w-full px-3.5 py-2.5 font-mono text-sm rounded-lg border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-900 text-neutral-950 dark:text-white"
          />
        </div>

        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label htmlFor="target-date" className="text-xs font-medium text-neutral-600 dark:text-neutral-400">
              Calculate Age At
            </label>
            <button
              type="button"
              onClick={() => setTargetDateStr(toInputDateString(new Date()))}
              className="text-xs font-medium text-neutral-700 dark:text-neutral-300 hover:underline cursor-pointer"
            >
              Today
            </button>
          </div>
          <input
            id="target-date"
            type="date"
            value={targetDateStr}
            onChange={(e) => setTargetDateStr(e.target.value)}
            className="w-full px-3.5 py-2.5 font-mono text-sm rounded-lg border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-900 text-neutral-950 dark:text-white"
          />
        </div>

        <label className="flex items-center gap-2.5 text-sm text-neutral-700 dark:text-neutral-300 pb-2 cursor-pointer">
          <input
            type="checkbox"
            checked={liveTick}
            onChange={(e) => setLiveTick(e.target.checked)}
            className="w-4 h-4 accent-neutral-950 dark:accent-white"
          />
          <span>Live seconds counter</span>
        </label>
      </div>

      {!analysis.valid ? (
        <div className="border border-neutral-200 dark:border-neutral-800 rounded-xl bg-white dark:bg-[#111111] p-8 text-center text-sm text-neutral-600 dark:text-neutral-400">
          {analysis.error}
        </div>
      ) : (
        <>
          {/* Primary Chronological Age Banner */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-px bg-neutral-200 dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-800 rounded-xl overflow-hidden">
            <div className="bg-white dark:bg-[#111111] p-6">
              <div className="text-xs text-neutral-500">Years</div>
              <div className="font-mono text-4xl sm:text-5xl font-semibold tabular-nums text-neutral-950 dark:text-white mt-1">
                {analysis.years}
              </div>
            </div>
            <div className="bg-white dark:bg-[#111111] p-6">
              <div className="text-xs text-neutral-500">Months</div>
              <div className="font-mono text-4xl sm:text-5xl font-semibold tabular-nums text-neutral-950 dark:text-white mt-1">
                {analysis.months}
              </div>
            </div>
            <div className="bg-white dark:bg-[#111111] p-6">
              <div className="text-xs text-neutral-500">Days</div>
              <div className="font-mono text-4xl sm:text-5xl font-semibold tabular-nums text-neutral-950 dark:text-white mt-1">
                {analysis.days}
              </div>
            </div>
          </div>

          {/* Detailed Breakdown Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="border border-neutral-200 dark:border-neutral-800 rounded-xl bg-white dark:bg-[#111111] p-5 space-y-3">
              <h3 className="text-sm font-semibold text-neutral-950 dark:text-white pb-2 border-b border-neutral-100 dark:border-neutral-800">
                Cumulative Time Lived
              </h3>
              <div className="space-y-2.5 text-sm">
                {[
                  { label: 'Total Months', val: analysis.totalMonths.toLocaleString() },
                  {
                    label: 'Total Weeks',
                    val: `${analysis.totalWeeks.toLocaleString()} wk · ${analysis.remainingDaysInWeek} d`,
                  },
                  { label: 'Total Days', val: analysis.totalDays.toLocaleString() },
                  { label: 'Total Hours', val: analysis.totalHours.toLocaleString() },
                  { label: 'Total Minutes', val: analysis.totalMinutes.toLocaleString() },
                  { label: 'Total Seconds', val: analysis.exactSeconds.toLocaleString() },
                ].map((row) => (
                  <div key={row.label} className="flex items-center justify-between">
                    <span className="text-neutral-600 dark:text-neutral-400">{row.label}</span>
                    <span className="font-mono font-medium tabular-nums text-neutral-950 dark:text-white">
                      {row.val}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="border border-neutral-200 dark:border-neutral-800 rounded-xl bg-white dark:bg-[#111111] p-5 space-y-3">
              <h3 className="text-sm font-semibold text-neutral-950 dark:text-white pb-2 border-b border-neutral-100 dark:border-neutral-800">
                Calendar Milestones
              </h3>
              <div className="space-y-2.5 text-sm">
                <div className="flex items-center justify-between">
                  <span className="text-neutral-600 dark:text-neutral-400">Born On</span>
                  <span className="font-medium text-neutral-950 dark:text-white">
                    {analysis.birthDayName}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-neutral-600 dark:text-neutral-400">Next Birthday In</span>
                  <span className="font-mono font-medium tabular-nums text-neutral-950 dark:text-white">
                    {analysis.daysToNextBirthday} days
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-neutral-600 dark:text-neutral-400">Next Birthday Date</span>
                  <span className="font-medium text-neutral-950 dark:text-white">
                    {analysis.nextBirthdayDayName}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-neutral-600 dark:text-neutral-400">10,000 Days Milestone</span>
                  <span className="font-mono text-neutral-950 dark:text-white">
                    {analysis.tenThousandDaysDate}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-neutral-600 dark:text-neutral-400">20,000 Days Milestone</span>
                  <span className="font-mono text-neutral-950 dark:text-white">
                    {analysis.twentyThousandDaysDate}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
