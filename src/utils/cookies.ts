// Shared with the app at my.redcheckapp.com (spec specs/landing-prefs-persist.md).
// Writing one first clears any cookie of the same name on the page's own host
// (no domain), which an older landing or the app may have left: the browser
// sends both, and the older one could be read first and win.
export const setSharedCookie = (name, value) => {
    document.cookie = `${name}=; path=/; max-age=0; SameSite=Lax`;
    document.cookie = `${name}=${value}; domain=.redcheckapp.com; path=/; max-age=31536000; SameSite=Lax`;
};

export const getSharedCookie = (name) => {
    const match = document.cookie.match(new RegExp('(^| )' + name + '=([^;]+)'));
    return match ? match[2] : null;
};
