export const RESOURCE_STALE_TIME = {
    hospital: 24 * 60 * 60 * 1000,
    departments: 30 * 60 * 1000,
    doctors: 5 * 60 * 1000,
    doctorDetails: 2 * 60 * 1000,
    doctorSchedules: 60 * 1000,
    bankAccounts: 5 * 60 * 1000,
    advertisements: 15 * 60 * 1000,
    appointments: 30 * 1000,
    notifications: 30 * 1000,
} as const;
