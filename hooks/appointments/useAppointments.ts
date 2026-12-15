import { useInfiniteQuery, useQuery } from "@tanstack/react-query";

import {
    getAppointments,
    AppointmentFilters,
    getOneAppointment,
} from "@/api/appointments.api";
import {useAuthStore} from "@/store/auth.store";

export function useAppointments(params?: AppointmentFilters) {
    const user = useAuthStore((state) => state.user);
    const canViewAppointments =
        user?.role === "admin" || user?.role === "reception";

    return useInfiniteQuery({
        queryKey: [
            "appointments",
            "list",
            user?.user_id,
            user?.role,
            Boolean(user?.can_access_all_appointments),
            params,
        ],
        queryFn: ({ pageParam = 1 }) =>
            getAppointments({ ...params, page: pageParam as number }),
        initialPageParam: 1,
        getNextPageParam: (lastPage) =>
            lastPage?.pagination?.nextPage ?? undefined,
        enabled: Boolean(user?.user_id && canViewAppointments),
        networkMode: "online",
        staleTime: 0,
        refetchOnMount: "always",
    });
}

export function useOneAppointment(id: number) {
    const user = useAuthStore((state) => state.user);
    return useQuery({
        queryKey: [
            "appointments",
            "detail",
            user?.user_id,
            user?.role,
            Boolean(user?.can_access_all_appointments),
            id,
        ],
        queryFn: () => getOneAppointment(id),
        enabled: Boolean(
            id &&
                user?.user_id &&
                (user.role === "admin" || user.role === "reception"),
        ),
        networkMode: "online",
        staleTime: 0,
        refetchOnMount: "always",
    });
}
