import {useNetworkStore} from "@/store/network.store";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useCallback, useMemo } from "react";
import {
    getPendingAppointments,
    updateAppointmentStatus,
    UpdateAppointmentStatusPayload,
} from "@/api/appointments.api";
import { toast } from "@/lib/toast";
import { Appointment } from "@/validation/appointments/schemas/appointment.schema";
import {useAuthStore} from "@/store/auth.store";
import {useSuccessSound} from "@/hooks/shared/useSuccessSound";

export const getPendingAppointmentsQueryKey = (
    userId?: number,
    role?: string,
    canAccessAll = false,
) => ["appointments", "pending", userId, role, canAccessAll] as const;

const replaceAppointmentInCache = (cache: any, appointment: Appointment) => {
    if (!cache) return cache;

    if (Array.isArray(cache.pages)) {
        return {
            ...cache,
            pages: cache.pages.map((page: any) => replaceAppointmentInCache(page, appointment)),
        };
    }

    if (Array.isArray(cache.results)) {
        return {
            ...cache,
            results: cache.results.map((item: Appointment) =>
                item.appointment_id === appointment.appointment_id
                    ? {...item, ...appointment}
                    : item,
            ),
        };
    }

    if (cache.results?.appointment_id === appointment.appointment_id) {
        return {...cache, results: {...cache.results, ...appointment}};
    }

    return cache;
};

const removePendingAppointmentFromCache = (cache: any, appointmentId: number) => {
    if (!cache || !Array.isArray(cache.results)) return cache;

    const results = cache.results.filter(
        (item: Appointment) => item.appointment_id !== appointmentId,
    );
    const removed = results.length !== cache.results.length;

    return {
        ...cache,
        results,
        count:
            typeof cache.count === "number" && removed
                ? Math.max(0, cache.count - 1)
                : cache.count,
    };
};

export function useUpdateAppointmentStatus() {
    const queryClient = useQueryClient();
    const playSuccessSound = useSuccessSound();

    return useMutation({
        mutationFn: ({
            id,
            payload,
        }: {
            id: number;
            payload: UpdateAppointmentStatusPayload;
        }) => updateAppointmentStatus(id, payload),

        onSuccess: (data, variables) => {
            const isApproved = variables.payload.status === "approved";
            const appointment = data?.results as Appointment | undefined;

            if (appointment) {
                queryClient.setQueriesData(
                    {queryKey: ["appointments", "pending"]},
                    (cache) => removePendingAppointmentFromCache(cache, appointment.appointment_id),
                );
                queryClient.setQueriesData(
                    {queryKey: ["appointments", "list"]},
                    (cache) => replaceAppointmentInCache(cache, appointment),
                );
                queryClient.setQueriesData(
                    {queryKey: ["appointments", "detail"]},
                    (cache) => replaceAppointmentInCache(cache, appointment),
                );
                queryClient.setQueriesData(
                    {queryKey: ["my-appointments"]},
                    (cache) => replaceAppointmentInCache(cache, appointment),
                );
            }

            toast.success(
                isApproved
                    ? "تم قبول الحجز وتأكيده بنجاح"
                    : "تم رفض الحجز وتحديث الحالة بنجاح"
            );

            if (isApproved) {
                playSuccessSound();
            }

            queryClient.invalidateQueries({
                queryKey: ["appointments", "pending"],
            });
            queryClient.invalidateQueries({
                queryKey: ["appointments", "list"],
            });
            queryClient.invalidateQueries({
                queryKey: ["appointments", "detail"],
            });
            queryClient.invalidateQueries({
                queryKey: ["my-appointments"],
            });
        },

        onError: (error: any) => {
            if (error?.isOfflineBlocked) {
                return;
            }
            const serverMsg =
                error?.response?.data?.message ||
                "تعذر تحديث حالة الحجز، يرجى المحاولة مرة أخرى";
            toast.error(serverMsg);
        },
    });
}

export function usePendingAppointments(searchQuery?: string) {
    const user = useAuthStore((state) => state.user);
    const canViewAppointments =
        user?.role === "admin" || user?.role === "reception";
    const query = useQuery({
        queryKey: [
            ...getPendingAppointmentsQueryKey(
                user?.user_id,
                user?.role,
                Boolean(user?.can_access_all_appointments),
            ),
            searchQuery?.trim() ?? "",
        ],
        queryFn: () => getPendingAppointments(searchQuery?.trim() || undefined),
        enabled: Boolean(user?.user_id && canViewAppointments),
        networkMode: "online",
        staleTime: 0,
        refetchOnMount: "always",
    });

    const updateStatusMutation = useUpdateAppointmentStatus();

    const rawList: Appointment[] = useMemo(() => {
        return Array.isArray(query.data?.results) ? query.data.results : [];
    }, [query.data]);

    const online = useNetworkStore((state) => state.isOnline);
    const totalCount = online ? query.data?.count ?? rawList.length : 0;

    const acceptAppointment = useCallback(
        (id: number, adminNotes?: string, onSuccess?: () => void) => {
            updateStatusMutation.mutate(
                {
                    id,
                    payload: {
                        status: "approved",
                        admin_notes: adminNotes,
                    },
                },
                { onSuccess }
            );
        },
        [updateStatusMutation]
    );

    const rejectAppointment = useCallback(
        (id: number, adminNotes: string, onSuccess?: () => void) => {
            updateStatusMutation.mutate(
                {
                    id,
                    payload: {
                        status: "rejected",
                        admin_notes: adminNotes || undefined,
                    },
                },
                { onSuccess }
            );
        },
        [updateStatusMutation]
    );

    return {
        ...query,
        data: query.data,
        pendingAppointments: rawList,
        rawAppointments: rawList,
        count: totalCount,
        acceptAppointment,
        rejectAppointment,
        isSubmitting: updateStatusMutation.isPending,
    };
}
