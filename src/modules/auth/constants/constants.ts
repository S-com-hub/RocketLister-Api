export const jwtConstants = {
    access_token_secret: 'zBndyrp8FTuWUuSfTd8fbHs4sBkaxNtK',
    access_token_expires: '1w',
    refresh_token_secret: '8CHUcGpUTdQqMsZhCED96rz663h29q4h',
    refresh_token_expires: '30d',
};

export const commonConstants = {
    token_cache_prefix: 'CUSTOMER_LOGIN',
    number_of_devices: 3,
    password_reset_cache_prefix: 'CUSTOMER_PASSWORD_RESET',
    admin_password_reset_cache_prefix: 'ADMIN_PASSWORD_RESET',
    affiliate_password_reset_cache_prefix: 'AFFILIATE_PASSWORD_RESET',
    customer_login_device:"CUSTOMER_LOGIN_DEVICE"
};

export const loginDevice = {
    1: 'WEB',
    2: 'MOBILE'
};
