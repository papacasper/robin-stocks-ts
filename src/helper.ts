import { SESSION, LOGGED_IN } from './globals';
import axios, { AxiosError } from 'axios';

export function checkLoggedIn() {
    if (!LOGGED_IN) {
        throw new Error('This method can only be called when logged in');
    }
}

export async function requestGet(url: string, dataType: 'regular' | 'results' | 'pagination' | 'indexzero' = 'regular', payload?: any, jsonifyData = true) {
    let data: any = null;
    if (jsonifyData) {
        try {
            const res = await SESSION.get(url, { params: payload });
            data = res.data;
        } catch (error) {
            console.error((error as AxiosError).message);
            return dataType === 'results' || dataType === 'pagination' ? [null] : null;
        }
    } else {
        return SESSION.get(url, { params: payload });
    }

    if (dataType === 'results') {
        data = data?.results || [null];
    } else if (dataType === 'pagination') {
        let results = data?.results || [null];
        let nextData = data;
        while (nextData?.next) {
            try {
                const res = await SESSION.get(nextData.next);
                nextData = res.data;
                if (nextData?.results) {
                    results = results.concat(nextData.results);
                }
            } catch (error) {
                break;
            }
        }
        data = results;
    } else if (dataType === 'indexzero') {
        data = data?.results?.[0] || null;
    }
    return data;
}

export async function requestPost(url: string, payload?: any, isJson = false, jsonifyData = true) {
    let data: any = null;
    try {
        const headers = isJson ? { 'Content-Type': 'application/json' } : { 'Content-Type': 'application/x-www-form-urlencoded; charset=utf-8' };
        const res = await SESSION.post(url, payload, { headers });
        data = res.data;
        if (jsonifyData) {
            return data;
        } else {
            return res;
        }
    } catch (error) {
        console.error("Error in requestPost: ", (error as AxiosError).message);
        return jsonifyData ? null : error;
    }
}

export async function requestDelete(url: string) {
    try {
        const res = await SESSION.delete(url);
        return res;
    } catch (error) {
        console.error("Error in requestDelete: ", (error as AxiosError).message);
        return null;
    }
}

export async function idForStock(symbol: string): Promise<string | null> {
    const url = 'https://api.robinhood.com/instruments/';
    const payload = { symbol: symbol.toUpperCase().trim() };
    const data = await requestGet(url, 'indexzero', payload);
    return data?.id || null;
}

export async function idForChain(symbol: string): Promise<string | null> {
    const url = 'https://api.robinhood.com/instruments/';
    const payload = { symbol: symbol.toUpperCase().trim() };
    const data = await requestGet(url, 'indexzero', payload);
    return data?.tradable_chain_id || null;
}

export * from './helper_stubs';
