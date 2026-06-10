import {
    checkLoggedIn,
    requestGet,
    filterData,
    inputsToSet
} from './helper';

import {
    cryptoAccountUrl,
    cryptoHoldingsUrl,
    cryptoCurrencyPairsUrl,
    cryptoQuoteUrl,
    cryptoHistoricalUrl
} from './urls';

/**
 * Gets the information associated with the crypto account.
 *
 * @param info The name of the key whose value is to be returned from the function.
 */
export async function loadCryptoProfile(info: string | null = null): Promise<any> {
    checkLoggedIn();
    const url = cryptoAccountUrl();
    const data = await requestGet(url, 'indexzero');
    return filterData(data, info);
}

/**
 * Returns crypto positions for the account.
 *
 * @param info Will filter the results to get a specific value.
 */
export async function getCryptoPositions(info: string | null = null): Promise<any> {
    checkLoggedIn();
    const url = cryptoHoldingsUrl();
    const data = await requestGet(url, 'pagination');
    return filterData(data, info);
}

/**
 * Gets a list of all the cypto currencies that you can trade.
 *
 * @param info Will filter the results to have a list of the values that correspond to key that matches info.
 */
export async function getCryptoCurrencyPairs(info: string | null = null): Promise<any> {
    const url = cryptoCurrencyPairsUrl();
    const data = await requestGet(url, 'results');
    return filterData(data, info);
}

/**
 * Gets information about a crpyto currency.
 *
 * @param symbol The crypto ticker.
 * @param info Will filter the results to have a list of the values that correspond to key that matches info.
 */
export async function getCryptoInfo(symbol: string, info: string | null = null): Promise<any> {
    const url = cryptoCurrencyPairsUrl();
    let data = await requestGet(url, 'results');
    data = data.filter((x: any) => x.asset_currency && x.asset_currency.code === symbol);
    if (data.length > 0) {
        data = data[0];
    } else {
        data = null;
    }
    return filterData(data, info);
}

const SYMBOL_TO_ID_CACHE: Record<string, string> = {};

/**
 * Gets the Robinhood ID of the given cryptocurrency used to make trades.
 * This function uses an in-memory cache of the IDs to save a network round-trip when possible.
 *
 * @param symbol The crypto ticker.
 */
export async function getCryptoId(symbol: string): Promise<string | null> {
    if (symbol in SYMBOL_TO_ID_CACHE) {
        return SYMBOL_TO_ID_CACHE[symbol];
    }

    const id = await getCryptoInfo(symbol, 'id');
    if (id) {
        SYMBOL_TO_ID_CACHE[symbol] = id;
    }
    return id;
}

/**
 * Gets information about a crypto including low price, high price, and open price
 *
 * @param symbol The crypto ticker.
 * @param info Will filter the results to have a list of the values that correspond to key that matches info.
 */
export async function getCryptoQuote(symbol: string, info: string | null = null): Promise<any> {
    checkLoggedIn();
    const id = await getCryptoInfo(symbol, 'id');
    const url = cryptoQuoteUrl(id);
    const data = await requestGet(url);
    return filterData(data, info);
}

/**
 * Gets information about a crypto including low price, high price, and open price. Uses the id instead of crypto ticker.
 *
 * @param id The id of a crypto.
 * @param info Will filter the results to have a list of the values that correspond to key that matches info.
 */
export async function getCryptoQuoteFromId(id: string, info: string | null = null): Promise<any> {
    checkLoggedIn();
    const url = cryptoQuoteUrl(id);
    const data = await requestGet(url);
    return filterData(data, info);
}

/**
 * Gets historical information about a crypto including open price, close price, high price, and low price.
 *
 * @param symbol The crypto ticker.
 * @param interval The time between data points. Can be '15second', '5minute', '10minute', 'hour', 'day', or 'week'. Default is 'hour'.
 * @param span The entire time frame to collect data points. Can be 'hour', 'day', 'week', 'month', '3month', 'year', or '5year'. Default is 'week'
 * @param bounds The times of day to collect data points. 'Regular' is 6 hours a day, 'trading' is 9 hours a day, 'extended' is 16 hours a day, '24_7' is 24 hours a day. Default is '24_7'
 * @param info Will filter the results to have a list of the values that correspond to key that matches info.
 */
export async function getCryptoHistoricals(
    symbol: string,
    interval: string = 'hour',
    span: string = 'week',
    bounds: string = '24_7',
    info: string | null = null
): Promise<any> {
    checkLoggedIn();
    const intervalCheck = ['15second', '5minute', '10minute', 'hour', 'day', 'week'];
    const spanCheck = ['hour', 'day', 'week', 'month', '3month', 'year', '5year'];
    const boundsCheck = ['24_7', 'extended', 'regular', 'trading'];

    if (!intervalCheck.includes(interval)) {
        console.error('ERROR: Interval must be "15second","5minute","10minute","hour","day",or "week"');
        return [null];
    }
    if (!spanCheck.includes(span)) {
        console.error('ERROR: Span must be "hour","day","week","month","3month","year",or "5year"');
        return [null];
    }
    if (!boundsCheck.includes(bounds)) {
        console.error('ERROR: Bounds must be "24_7","extended","regular",or "trading"');
        return [null];
    }
    if ((bounds === 'extended' || bounds === 'trading') && span !== 'day') {
        console.error('ERROR: extended and trading bounds can only be used with a span of "day"');
        return [null];
    }

    const symbolSet = inputsToSet(symbol);
    const id = await getCryptoInfo(symbolSet[0], 'id');
    const url = cryptoHistoricalUrl(id);
    const payload = { interval, span, bounds };
    const data = await requestGet(url, 'regular', payload);

    const histData: any[] = [];
    const cryptoSymbol = data.symbol;
    if (data.data_points) {
        for (const subitem of data.data_points) {
            subitem.symbol = cryptoSymbol;
            histData.push(subitem);
        }
    }

    return filterData(histData, info);
}
