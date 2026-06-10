import {
    errorTickerDoesNotExist,
    filterData,
    idForStock,
    inputsToSet,
    requestGet
} from './helper';

import {
    earningsUrl,
    eventsUrl,
    fundamentalsUrl,
    historicalsUrl,
    instrumentsUrl,
    marketdataPricebookUrl,
    marketdataQuotesUrl,
    newsUrl,
    quotesUrl,
    ratingsUrl,
    splitsUrl
} from './urls';

export async function getQuotes(inputSymbols: string | string[], info: string | null = null): Promise<any> {
    const symbols = inputsToSet(inputSymbols);
    const url = quotesUrl();
    const payload = { symbols: Array.from(symbols).join(',') };
    const data = await requestGet(url, 'results', payload);

    if (data === null || (Array.isArray(data) && data.length === 1 && data[0] === null)) {
        return data;
    }

    const symbolsArray = Array.from(symbols);
    for (let i = 0; i < data.length; i++) {
        if (data[i] === null) {
            console.error(errorTickerDoesNotExist(symbolsArray[i]));
        }
    }

    const filteredData = data.filter((item: any) => item !== null);
    return filterData(filteredData, info);
}

export async function getFundamentals(inputSymbols: string | string[], info: string | null = null): Promise<any> {
    const symbols = inputsToSet(inputSymbols);
    const url = fundamentalsUrl();
    const payload = { symbols: Array.from(symbols).join(',') };
    const data = await requestGet(url, 'results', payload);

    if (data === null || (Array.isArray(data) && data.length === 1 && data[0] === null)) {
        return data;
    }

    const symbolsArray = Array.from(symbols);
    for (let i = 0; i < data.length; i++) {
        if (data[i] === null) {
            console.error(errorTickerDoesNotExist(symbolsArray[i]));
        } else {
            data[i].symbol = symbolsArray[i];
        }
    }

    const filteredData = data.filter((item: any) => item !== null);
    return filterData(filteredData, info);
}

export async function getInstrumentsBySymbols(inputSymbols: string | string[], info: string | null = null): Promise<any> {
    const symbols = inputsToSet(inputSymbols);
    const url = instrumentsUrl();
    const data: any[] = [];

    for (const item of Array.from(symbols)) {
        const payload = { symbol: item as string };
        const itemData = await requestGet(url, 'indexzero', payload);
        if (itemData) {
            data.push(itemData);
        } else {
            console.error(errorTickerDoesNotExist(item as string));
        }
    }

    return filterData(data, info);
}

export async function getInstrumentByUrl(url: string, info: string | null = null): Promise<any> {
    const data = await requestGet(url, 'regular');
    return filterData(data, info);
}

export async function getLatestPrice(inputSymbols: string | string[], priceType: string | null = null, includeExtendedHours: boolean = true): Promise<any[]> {
    const symbols = inputsToSet(inputSymbols);
    const quote = await getQuotes(Array.from(symbols));

    const prices: any[] = [];
    for (const item of quote) {
        if (item) {
            if (priceType === 'ask_price') {
                prices.push(item.ask_price);
            } else if (priceType === 'bid_price') {
                prices.push(item.bid_price);
            } else {
                if (priceType) {
                    console.warn(`WARNING: priceType should be "ask_price" or "bid_price". You entered "${priceType}"`);
                }
                if (item.last_extended_hours_trade_price === null || !includeExtendedHours) {
                    prices.push(item.last_trade_price);
                } else {
                    prices.push(item.last_extended_hours_trade_price);
                }
            }
        } else {
            prices.push(null);
        }
    }
    return prices;
}

export async function getNameBySymbol(symbol: string): Promise<string | null> {
    try {
        symbol = symbol.toUpperCase().trim();
    } catch (e: any) {
        console.error(e.message);
        return null;
    }

    const url = instrumentsUrl();
    const payload = { symbol };
    const data = await requestGet(url, 'indexzero', payload);
    if (!data) {
        return null;
    }

    let filter = filterData(data, 'simple_name');
    if (!filter || filter === "") {
        filter = filterData(data, 'name');
    }
    return filter === null ? null : String(filter);
}

export async function getNameByUrl(url: string): Promise<string | null> {
    const data = await requestGet(url);
    if (!data) {
        return null;
    }

    let filter = filterData(data, 'simple_name');
    if (!filter || filter === "") {
        filter = filterData(data, 'name');
    }
    return filter === null ? null : String(filter);
}

export async function getSymbolByUrl(url: string): Promise<string | null> {
    const data = await requestGet(url);
    const filter = filterData(data, 'symbol');
    return filter === null ? null : String(filter);
}

export async function getRatings(symbol: string, info: string | null = null): Promise<any> {
    try {
        symbol = symbol.toUpperCase().trim();
    } catch (e: any) {
        console.error(e.message);
        return null;
    }

    const url = await ratingsUrl(symbol);
    const data = await requestGet(url);
    if (!data) {
        return data;
    }

    if (data.ratings && data.ratings.length === 0) {
        return data;
    } else if (data.ratings) {
        for (const item of data.ratings) {
            // JS handles unicode strings implicitly, we do not need oldText.encode('UTF-8')
        }
    }

    return filterData(data, info);
}

export async function getEvents(symbol: string, info: string | null = null): Promise<any> {
    try {
        symbol = symbol.toUpperCase().trim();
    } catch (e: any) {
        console.error(e.message);
        return null;
    }

    const payload = { equity_instrument_id: await idForStock(symbol) };
    const url = eventsUrl();
    const data = await requestGet(url, 'results', payload);

    return filterData(data, info);
}

export async function getEarnings(symbol: string, info: string | null = null): Promise<any> {
    try {
        symbol = symbol.toUpperCase().trim();
    } catch (e: any) {
        console.error(e.message);
        return null;
    }

    const url = earningsUrl();
    const payload = { symbol };
    const data = await requestGet(url, 'results', payload);

    return filterData(data, info);
}

export async function getNews(symbol: string, info: string | null = null): Promise<any> {
    try {
        symbol = symbol.toUpperCase().trim();
    } catch (e: any) {
        console.error(e.message);
        return null;
    }

    const url = newsUrl(symbol);
    const data = await requestGet(url, 'results');

    return filterData(data, info);
}

export async function getSplits(symbol: string, info: string | null = null): Promise<any> {
    try {
        symbol = symbol.toUpperCase().trim();
    } catch (e: any) {
        console.error(e.message);
        return null;
    }

    const url = await splitsUrl(symbol);
    const data = await requestGet(url, 'results');
    return filterData(data, info);
}

export async function findInstrumentData(query: string): Promise<any> {
    const url = instrumentsUrl();
    const payload = { query };

    const data = await requestGet(url, 'pagination', payload);

    if (!data || data.length === 0) {
        console.log('No results found for that keyword');
        return [null];
    } else {
        console.log('Found ' + data.length + ' results');
        return data;
    }
}

export async function getStockHistoricals(inputSymbols: string | string[], interval: string = 'hour', span: string = 'week', bounds: string = 'regular', info: string | null = null): Promise<any> {
    const intervalCheck = ['5minute', '10minute', 'hour', 'day', 'week'];
    const spanCheck = ['day', 'week', 'month', '3month', 'year', '5year'];
    const boundsCheck = ['extended', 'regular', 'trading'];

    if (!intervalCheck.includes(interval)) {
        console.error('ERROR: Interval must be "5minute","10minute","hour","day",or "week"');
        return [null];
    }
    if (!spanCheck.includes(span)) {
        console.error('ERROR: Span must be "day","week","month","3month","year",or "5year"');
        return [null];
    }
    if (!boundsCheck.includes(bounds)) {
        console.error('ERROR: Bounds must be "extended","regular",or "trading"');
        return [null];
    }
    if ((bounds === 'extended' || bounds === 'trading') && span !== 'day') {
        console.error('ERROR: extended and trading bounds can only be used with a span of "day"');
        return [null];
    }

    const symbols = inputsToSet(inputSymbols);
    const url = historicalsUrl();
    const payload = {
        symbols: Array.from(symbols).join(','),
        interval,
        span,
        bounds
    };

    const data = await requestGet(url, 'results', payload);
    if (data === null || (Array.isArray(data) && data.length === 1 && data[0] === null)) {
        return data;
    }

    const histData: any[] = [];
    const symbolsArray = Array.from(symbols);
    for (let count = 0; count < data.length; count++) {
        const item = data[count];
        if (item.historicals && item.historicals.length === 0) {
            console.error(errorTickerDoesNotExist(symbolsArray[count]));
            continue;
        }
        const stockSymbol = item.symbol;
        if (item.historicals) {
            for (const subitem of item.historicals) {
                subitem.symbol = stockSymbol;
                histData.push(subitem);
            }
        }
    }

    return filterData(histData, info);
}

export async function getStockQuoteById(stockId: string, info: string | null = null): Promise<any> {
    const url = marketdataQuotesUrl(stockId);
    const data = await requestGet(url);

    return filterData(data, info);
}

export async function getStockQuoteBySymbol(symbol: string, info: string | null = null): Promise<any> {
    return getStockQuoteById((await idForStock(symbol)) || "", info);
}

export async function getPricebookById(stockId: string, info: string | null = null): Promise<any> {
    const url = marketdataPricebookUrl(stockId);
    const data = await requestGet(url);

    return filterData(data, info);
}

export async function getPricebookBySymbol(symbol: string, info: string | null = null): Promise<any> {
    return getPricebookById((await idForStock(symbol)) || "", info);
}
