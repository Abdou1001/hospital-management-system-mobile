export type DoctorBookingSource = {
    /** Preferred API field when supplied by the backend. */
    is_active?: boolean | number | "active" | "inactive" | null;
    /** Current backend field for whether online booking is offered. */
    status?: string | null;
    is_booking_open?: boolean | null;
};

const isActiveValue = (value: DoctorBookingSource["is_active"]) =>
    value === true || value === 1 || value === "active";

/**
 * Keeps the doctor's service availability separate from a temporary booking
 * suspension. `status` is retained as a compatibility fallback for the
 * current API, which does not yet return doctor.is_active.
 */
export const getDoctorBookingState = (doctor: DoctorBookingSource) => {
    const supportsOnlineBooking =
        doctor.is_active === undefined || doctor.is_active === null
            ? doctor.status === "active"
            : isActiveValue(doctor.is_active);
    const isBookingOpen = doctor.is_booking_open !== false;

    return {
        supportsOnlineBooking,
        isBookingOpen,
        canBook: supportsOnlineBooking && isBookingOpen,
        isPaused: supportsOnlineBooking && !isBookingOpen,
    };
};
