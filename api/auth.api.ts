import api, { postSubmission } from "@/lib/axios";
import type { LoginSchema } from "@/validation/auth/schemas/login.schema";
import type { RegisterSchema } from "@/validation/auth/schemas/register.schema";
import type {
    VerifyChangePhoneResponse,
    VerifyChangePhoneSchema,
} from "@/validation/auth/schemas/verify-change-phone.schema";

export const getDeletionEligibility = async (signal?: AbortSignal): Promise<boolean> => {
    const {data} = await api.get("/auth/account/eligibility", {signal, timeout: 10000});
    if (typeof data?.eligible !== "boolean") throw new Error("Invalid deletion eligibility response");
    return data.eligible;
};

export const deleteAccount = async (phone_number: string, current_password: string) => {
    // Account deletion must also work after the app has cleared the active
    // session. The backend's public re-authentication route verifies the
    // submitted phone and password before deleting the account.
    const {data} = await api.post("/auth/account/delete-with-credentials", {
        phone_number,
        current_password,
    }, {
        headers: {"Content-Type": "application/json", "X-Confirm-Deletion": "1"},
        timeout: 30000,
    });
    if (data?.success !== true) throw new Error("Unconfirmed deletion");
};

// login
export const login = async (values: LoginSchema) => {
    const { data } = await api.post("/auth/login", values);
    return data;
};

// register
export const register = async (values: RegisterSchema) => {
    const { data } = await postSubmission("/auth/register", values);
    return data;
};

// verify phone
export const verifyPhone = async (values: { phone_number: string; otp: string }) => {
    const { data } = await api.post("/auth/verify-phone", values);
    return data;
};

// forget password
export const forgetPassword = async (values: { phone_number: string }) => {
    const { data } = await api.post("/auth/forget-password", values);
    return data;
};

// verify reset code
export const verifyResetCode = async (values: { phone_number: string; resetCode: string }) => {
    const { data } = await api.post("/auth/verify-reset-code", values);
    return data;
};

// resend otp
export const resendOtp = async (values: { phone_number: string }) => {
    const { data } = await api.post("/auth/resend-otp", values);
    return data;
};

// reset password
export const resetPassword = async (values: {
    phone_number: string;
    resetCode?: string;
    newPassword: string;
    confirmPassword: string;
}) => {
    const { data } = await api.post("/auth/reset-password", values);
    return data;
};

// logout
export const logout = async () => {
    const { data } = await api.post("/auth/logout");
    return data;
};

// change phone
export const changePhone = async (values: { phone_number: string }) => {
    const { data } = await api.post("/auth/change-phone", values);
    return data;
};

// verify change phone
export async function verifyChangePhone(
    value: VerifyChangePhoneSchema,
): Promise<VerifyChangePhoneResponse> {
    const { data } = await api.post("/auth/verify-change-phone", value);
    return data;
}

// resend change phone otp
export const resendChangePhoneOtp = async () => {
    const { data } = await api.post("/auth/resend-change-phone-otp");
    return data;
};
