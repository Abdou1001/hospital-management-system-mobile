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

export const getPendingAppointmentsQueryKey = (
    userId?: number,
    role?: string,
    canAccessAll = false,
) => ["appointments", "pending", userId, role, canAccessAll] as const;

export function useUpdateAppointmentStatus() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: ({
            id,
            payload,
        }: {
            id: number;
            payload: UpdateAppointmentStatusPayload;
        }) => updateAppointmentStatus(id, payload),

        onSuccess: (_, variables) => {
            const isApproved = variables.payload.status === "approved";
            toast.success(
                isApproved
                    ? "تم قبول الحجز وتأكيده بنجاح"
                    : "تم رفض الحجز وتحديث الحالة بنجاح"
            );

            queryClient.invalidateQueries({
            queryKey: ["appointments", "pending"],
            });
            queryClient.invalidateQueries({
                queryKey: ["appointments"],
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

    const totalCount = query.data?.count ?? rawList.length;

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
