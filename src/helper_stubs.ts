export function errorTickerDoesNotExist(ticker: string) {
    return `Warning: "${ticker}" is not a valid stock ticker. It is being ignored`;
}

export function filterData(data: any, info: string | null) {
    if (data === null) return data;
    if (Array.isArray(data) && data.length === 0) return [];
    
    if (info) {
        if (Array.isArray(data)) {
            return data.map(x => x[info]);
        } else {
            return data[info];
        }
    }
    return data;
}

export function inputsToSet(inputSymbols: string | string[]): Set<string> {
    const set = new Set<string>();
    if (typeof inputSymbols === 'string') {
        set.add(inputSymbols.toUpperCase().trim());
    } else if (Array.isArray(inputSymbols)) {
        for (const item of inputSymbols) {
            set.add(item.toUpperCase().trim());
        }
    }
    return set;
}

export function filter_data(data: any, info: string | null) { return filterData(data, info); }
export function error_argument_not_key_in_dictionary(keyword: string) { return `Error: The keyword "${keyword}" is not a key in the dictionary.`; }
export function get_output() { return console.log; }
export function round_price(price: any) { return Number(price).toFixed(4); }
export async function id_for_option(...args: any[]) { return null; }
export async function get_instruments_by_symbols(...args: any[]) { return []; }
export async function load_account_profile(...args: any[]) { return {}; }
export async function get_latest_price(...args: any[]) { return []; }
export async function get_crypto_id(...args: any[]) { return ""; }
export async function get_crypto_quote_from_id(...args: any[]) { return {}; }
export async function load_crypto_profile(...args: any[]) { return {}; }

export function requestDocument(...args: any[]) { return null; }
export function getOutput() { return console.log; }
export async function idForOption(...args: any[]) { return null; }
