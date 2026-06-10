import axios, { AxiosInstance } from 'axios';

export let LOGGED_IN = false;

export function setLoggedIn(loggedIn: boolean) {
    LOGGED_IN = loggedIn;
}

export const SESSION: AxiosInstance = axios.create({
    headers: {
        "Accept": "*/*",
        "Accept-Encoding": "gzip,deflate,br",
        "Accept-Language": "en-US,en;q=1",
        "Content-Type": "application/x-www-form-urlencoded; charset=utf-8",
        "X-Robinhood-API-Version": "1.431.4",
        "Connection": "keep-alive",
        "User-Agent": "*"
    }
});

export function updateSessionHeader(key: string, value: string) {
    SESSION.defaults.headers.common[key] = value;
}
