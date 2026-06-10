/**
 * Contains functions for getting market level data.
 */
import { requestGet, filterData, getOutput } from './helper';
import {
    moversSp500Url,
    get100MostPopularUrl,
    moversTopUrl,
    marketCategoryUrl,
    marketsUrl,
    marketHoursUrl,
    currencyUrl
} from './urls';
import { getSymbolByUrl, getQuotes } from './stocks';

export async function getTopMoversSp500(direction: string, info: string | null = null): Promise<any> {
    try {
        direction = direction.toLowerCase().trim();
    } catch (error: any) {
        console.error(error.message);
        return null;
    }

    if (direction !== 'up' && direction !== 'down') {
        console.error('Error: direction must be "up" or "down"');
        return [null];
    }

    const url = moversSp500Url();
    const payload = { direction };
    const data = await requestGet(url, 'pagination', payload);

    return filterData(data, info);
}

export async function getTop100(info: string | null = null): Promise<any> {
    const url = get100MostPopularUrl();
    let data = await requestGet(url, 'regular');
    data = filterData(data, 'instruments');

    const symbols = await Promise.all(data.map((x: string) => getSymbolByUrl(x)));
    const quotes = await getQuotes(symbols);

    return filterData(quotes, info);
}

export async function getTopMovers(info: string | null = null): Promise<any> {
    const url = moversTopUrl();
    let data = await requestGet(url, 'regular');
    data = filterData(data, 'instruments');

    const symbols = await Promise.all(data.map((x: string) => getSymbolByUrl(x)));
    const quotes = await getQuotes(symbols);

    return filterData(quotes, info);
}

export async function getAllStocksFromMarketTag(tag: string, info: string | null = null): Promise<any> {
    const url = marketCategoryUrl(tag);
    let data = await requestGet(url, 'regular');
    data = filterData(data, 'instruments');

    if (!data) {
        console.error(`ERROR: "${tag}" is not a valid tag`);
        return [null];
    }

    const symbols = await Promise.all(data.map((x: string) => getSymbolByUrl(x)));
    const quotes = await getQuotes(symbols);

    return filterData(quotes, info);
}

export async function getMarkets(info: string | null = null): Promise<any> {
    const url = marketsUrl();
    const data = await requestGet(url, 'pagination');
    return filterData(data, info);
}

export async function getMarketTodayHours(market: string, info: string | null = null): Promise<any> {
    const markets = await getMarkets();
    const result = markets.find((x: any) => x.mic === market);
    if (!result) {
        throw new Error('Not a valid market name. Check getMarkets() for a list of market information.');
    }

    const url = result.todays_hours;
    const data = await requestGet(url, 'regular');
    return filterData(data, info);
}

export async function getMarketNextOpenHours(market: string, info: string | null = null): Promise<any> {
    const url = await getMarketTodayHours(market, 'next_open_hours');
    const data = await requestGet(url, 'regular');
    return filterData(data, info);
}

export async function getMarketNextOpenHoursAfterDate(market: string, date: string, info: string | null = null): Promise<any> {
    const url = await getMarketHours(market, date, 'next_open_hours');
    const data = await requestGet(url, 'regular');
    return filterData(data, info);
}

export async function getMarketHours(market: string, date: string, info: string | null = null): Promise<any> {
    const url = marketHoursUrl(market, date);
    const data = await requestGet(url, 'regular');
    return filterData(data, info);
}

export async function getCurrencyPairs(info: string | null = null): Promise<any> {
    const url = currencyUrl();
    const data = await requestGet(url, 'results');
    return filterData(data, info);
}
