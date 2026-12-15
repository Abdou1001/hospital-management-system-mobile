import {AppointmentFilters} from "@/api/appointments.api";
import {changeMyDoctorBooking, ChangeMyDoctorBookingPayload, getMyDoctorAppointments, getMyDoctorProfile} from "@/api/doctor.api";
import {useAuthStore} from "@/store/auth.store";
import {useInfiniteQuery, useMutation, useQuery, useQueryClient} from "@tanstack/react-query";

export function useDoctorProfile() {
    const userId = useAuthStore((state) => state.user?.user_id);
    return useQuery({
        queryKey: ["doctor-profile", userId],
        queryFn: getMyDoctorProfile,
    });
}

export function useDoctorAppointments(params: AppointmentFilters) {
    const userId = useAuthStore((state) => state.user?.user_id);
    return useInfiniteQuery({
        queryKey: ["doctor-appointments", userId, params],
        queryFn: ({pageParam = 1}) =>
            getMyDoctorAppointments({...params, page: pageParam as number}),
        initialPageParam: 1,
        getNextPageParam: (page) => page.pagination?.nextPage ?? undefined,
        enabled: !!userId,
    });
}

export function useChangeMyDoctorBooking() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: (payload: ChangeMyDoctorBookingPayload) => changeMyDoctorBooking(payload),
        retry: false,
        onSuccess: () => {
            queryClient.invalidateQueries({queryKey: ["doctor-profile"]});
            queryClient.invalidateQueries({queryKey: ["doctor-appointments"]});
            queryClient.invalidateQueries({queryKey: ["doctors"]});
            queryClient.invalidateQueries({queryKey: ["doctor"]});
            queryClient.invalidateQueries({queryKey: ["appointments"]});
        },
    });
}
