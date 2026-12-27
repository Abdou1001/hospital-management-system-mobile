import React from "react";
import {Text, TextStyle} from "react-native";

const formatTime = (time: string): string => {
    const [rawHour, rawMinute] = time.split(":");
    const hour = Number(rawHour);
    const minute = Number(rawMinute);

    if (!Number.isFinite(hour) || !Number.isFinite(minute)) {
        return time.slice(0, 5);
    }

    const hour12 = hour % 12 || 12;

    return `${String(hour12).padStart(2, "0")}:${String(minute).padStart(2, "0")}`;
};

interface TimeRangeTextProps {
    startTime: string;
    endTime: string;
    className?: string;
    style?: TextStyle;
}

const TimeRangeText: React.FC<TimeRangeTextProps> = ({
    startTime,
    endTime,
    className = "",
    style,
}) => {
    const start = formatTime(startTime);
    const end = formatTime(endTime);

    return (
        <Text className={className} style={style}>
            {start} - {end}
        </Text>
    );
};

export default TimeRangeText;
