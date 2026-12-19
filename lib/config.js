export const APP_CONFIG = {
    currency: {
        code: 'THB',
        symbol: '฿',
        locale: 'th-TH',
        stripeFactor: 100, // Converts amount to satang (e.g. ฿25.50 -> 2550)
        // Stripe's minimum charge for THB. Orders below this can never be paid, so the
        // server refuses to create them (POST /api/orders) and the cart blocks checkout.
        minOrderTotal: 10,
    }
};

// Compare in satang (integers) to avoid float issues like 9.999999 vs 10.
export function isBelowMinOrder(total) {
    const { stripeFactor, minOrderTotal } = APP_CONFIG.currency;
    return Math.round(Number(total) * stripeFactor) < Math.round(minOrderTotal * stripeFactor);
}
