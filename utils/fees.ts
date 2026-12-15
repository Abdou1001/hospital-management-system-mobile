type DoctorFeeSource = {
    consultation_fee?: number | null;
    discount_amount?: number | null;
};

const toAmount = (value: number | null | undefined): number =>
    Number(value) || 0;

/** Calculates the amount payable for a new booking from the doctor's current fees. */
export function getDoctorFees({
    consultation_fee,
    discount_amount,
}: DoctorFeeSource) {
    const consultationFee = toAmount(consultation_fee);
    const discountAmount = toAmount(discount_amount);

    return {
        consultationFee,
        discountAmount,
        totalAmount: consultationFee - discountAmount,
    };
}
