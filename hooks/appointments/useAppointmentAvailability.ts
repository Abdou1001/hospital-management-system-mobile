import { useQuery } from "@tanstack/react-query";
import { getAppointmentAvailability } from "@/api/appointments.api";

export const getAppointmentAvailabilityQueryKey = (
    scheduleId?: number,
    appointmentDate?: string,
) =>
    [
        "appointments",
        "availability",
        scheduleId ?? null,
        appointmentDate ?? "",
    ] as const;

export function useAppointmentAvailability(
    scheduleId?: number,
    appointmentDate?: string,
) {
    const isEnabled = Boolean(
        scheduleId &&
            scheduleId > 0 &&
            appointmentDate &&
            appointmentDate.trim().length > 0,
    );

    return useQuery({
        queryKey: getAppointmentAvailabilityQueryKey(scheduleId, appointmentDate),
        queryFn: () => getAppointmentAvailability(scheduleId!, appointmentDate!),
        enabled: isEnabled,
        networkMode: "online",
        staleTime: 0,
        gcTime: 0,
        retry: false,
    });
}
