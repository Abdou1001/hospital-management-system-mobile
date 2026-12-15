import {useEffect, useState} from "react";

const ADEN_TIME_ZONE = "Asia/Aden";
const BOOKING_WINDOW_DAYS = 7;

type DateParts = {year: number; month: number; day: number; hour?: number; minute?: number; second?: number};

const adenDateFormatter = new Intl.DateTimeFormat("en-US", {
    timeZone: ADEN_TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
});

const toDateParts = (date: Date): DateParts => {
    const parts = adenDateFormatter.formatToParts(date);
    const get = (type: Intl.DateTimeFormatPartTypes) =>
        Number(parts.find((part) => part.type === type)?.value ?? 0);

    return {
        year: get("year"),
        month: get("month"),
        day: get("day"),
        hour: get("hour"),
        minute: get("minute"),
        second: get("second"),
    };
};

const toLocalDateString = ({year, month, day}: DateParts) =>
    `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;

const parseLocalDate = (date: string): DateParts | null => {
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date);
    if (!match) return null;

    const year = Number(match[1]);
    const month = Number(match[2]);
    const day = Number(match[3]);
    const localDate = new Date(year, month - 1, day);
    if (
        localDate.getFullYear() !== year ||
        localDate.getMonth() !== month - 1 ||
        localDate.getDate() !== day
    ) {
        return null;
    }
    return {year, month, day};
};

export const getAdenToday = (now = new Date()) => toLocalDateString(toDateParts(now));

export const addLocalDays = (date: string, days: number): string => {
    const parts = parseLocalDate(date);
    if (!parts) return "";
    const localDate = new Date(parts.year, parts.month - 1, parts.day + days);
    return toLocalDateString({
        year: localDate.getFullYear(),
        month: localDate.getMonth() + 1,
        day: localDate.getDate(),
    });
};

export const getBookingDateRange = (today = getAdenToday()) => ({
    startDate: today,
    endDate: addLocalDays(today, BOOKING_WINDOW_DAYS),
});

export const isDateInBookingRange = (date: string, today = getAdenToday()) => {
    if (!parseLocalDate(date)) return false;
    const {startDate, endDate} = getBookingDateRange(today);
    return date >= startDate && date <= endDate;
};

export const getLocalDayOfWeek = (date: string): number | null => {
    const parts = parseLocalDate(date);
    if (!parts) return null;
    return new Date(parts.year, parts.month - 1, parts.day).getDay();
};

const normalizeDayName = (dayName: string) =>
    dayName
        .trim()
        .replace(/[ًٌٍَُِّْ]/g, "")
        .replace(/[أإآ]/g, "ا")
        .replace(/ى/g, "ي");

const DAY_NAME_TO_NUM: Record<string, number> = {
    الاحد: 0,
    الاثنين: 1,
    الاتنين: 1,
    الثلاثاء: 2,
    الاربعاء: 3,
    الخميس: 4,
    الجمعة: 5,
    السبت: 6,
};

export const getDayOfWeekNumber = (dayName?: string | null) =>
    dayName ? (DAY_NAME_TO_NUM[normalizeDayName(dayName)] ?? null) : null;

export const isBookingDateAvailable = ({
    date,
    dayOfWeek,
    isScheduleActive,
    isDoctorAvailable,
    today,
}: {
    date: string;
    dayOfWeek?: string | null;
    isScheduleActive: boolean;
    isDoctorAvailable: boolean;
    today?: string;
}) => {
    const allowedDay = getDayOfWeekNumber(dayOfWeek);
    return (
        isScheduleActive &&
        isDoctorAvailable &&
        allowedDay !== null &&
        isDateInBookingRange(date, today) &&
        getLocalDayOfWeek(date) === allowedDay
    );
};

/** Refreshes at Yemen midnight so an open booking page never keeps yesterday's range. */
export const useAdenToday = () => {
    const [today, setToday] = useState(() => getAdenToday());

    useEffect(() => {
        const scheduleRefresh = () => {
            const now = new Date();
            const {hour = 0, minute = 0, second = 0} = toDateParts(now);
            const millisecondsUntilMidnight =
                ((23 - hour) * 60 * 60 + (59 - minute) * 60 + (60 - second)) *
                    1000 +
                50;
            return setTimeout(() => {
                setToday(getAdenToday());
                timeoutId = scheduleRefresh();
            }, millisecondsUntilMidnight);
        };

        let timeoutId = scheduleRefresh();
        return () => clearTimeout(timeoutId);
    }, []);

    return today;
};
