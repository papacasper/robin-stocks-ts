import {
    checkLoggedIn,
    requestGet,
    filterData,
    inputsToSet,
    idForChain,
    idForOption
} from './helper';

import {
    aggregateUrl,
    optionOrdersUrl,
    optionPositionsUrl,
    chainsUrl,
    optionInstrumentsUrl,
    marketdataOptionsUrl,
    optionHistoricalsUrl
} from './urls';

export function* spinningCursor() {
    while (true) {
        for (const cursor of '|/-\\') {
            yield cursor;
        }
    }
}

const spinner = spinningCursor();

export function writeSpinner() {
    if (process && process.stdout) {
        const marketString = 'Loading Market Data ';
        process.stdout.write(marketString);
        process.stdout.write(spinner.next().value as string);
        process.stdout.write('\b'.repeat(marketString.length + 1));
    }
}

export async function getAggregatePositions(info: string | null = null, accountNumber: string | null = null) {
    checkLoggedIn();
    const url = aggregateUrl(accountNumber);
    const data = await requestGet(url, 'pagination');
    return filterData(data, info);
}

export async function getAggregateOpenPositions(info: string | null = null, accountNumber: string | null = null) {
    checkLoggedIn();
    const url = aggregateUrl(accountNumber);
    const payload = { nonzero: 'True' };
    const data = await requestGet(url, 'pagination', payload);
    return filterData(data, info);
}

export async function getMarketOptions(info: string | null = null) {
    checkLoggedIn();
    const url = optionOrdersUrl();
    const data = await requestGet(url, 'pagination');
    return filterData(data, info);
}

export async function getAllOptionPositions(info: string | null = null, accountNumber: string | null = null) {
    checkLoggedIn();
    const url = optionPositionsUrl(accountNumber);
    const data = await requestGet(url, 'pagination');
    return filterData(data, info);
}

export async function getOpenOptionPositions(accountNumber: string | null = null, info: string | null = null) {
    checkLoggedIn();
    const url = optionPositionsUrl(accountNumber);
    const payload = { nonzero: 'True' };
    const data = await requestGet(url, 'pagination', payload);
    return filterData(data, info);
}

export async function getChains(symbol: string, info: string | null = null) {
    try {
        symbol = symbol.toUpperCase().trim();
    } catch (message) {
        console.error(message);
        return null;
    }

    const url = chainsUrl(symbol);
    const data = await requestGet(await url);
    return filterData(data, info);
}

export async function findTradableOptions(symbol: string, expirationDate: string | null = null, strikePrice: string | null = null, optionType: string | null = null, info: string | null = null) {
    checkLoggedIn();
    try {
        symbol = symbol.toUpperCase().trim();
    } catch (message) {
        console.error(message);
        return [null];
    }

    const url = optionInstrumentsUrl();
    const chainId = await idForChain(symbol);
    if (!chainId) {
        console.error(`Symbol ${symbol} is not valid for finding options.`);
        return [null];
    }

    const payload: any = {
        chain_id: chainId,
        chain_symbol: symbol,
        state: 'active'
    };

    if (expirationDate) {
        payload.expiration_dates = expirationDate;
    }
    if (strikePrice) {
        payload.strike_price = strikePrice;
    }
    if (optionType) {
        payload.type = optionType;
    }

    const data = await requestGet(url, 'pagination', payload);
    return filterData(data, info);
}

export async function findOptionsByExpiration(inputSymbols: any, expirationDate: string, optionType: string | null = null, info: string | null = null) {
    checkLoggedIn();
    let symbols: string[];
    try {
        symbols = Array.from(inputsToSet(inputSymbols)) as any;
        if (optionType) {
            optionType = optionType.toLowerCase().trim();
        }
    } catch (message) {
        console.error(message);
        return [null];
    }

    const data: any[] = [];
    for (const symbol of symbols) {
        const allOptions = await findTradableOptions(symbol, expirationDate, null, optionType, null);
        const filteredOptions = allOptions.filter((item: any) => item && item.expiration_date === expirationDate);

        for (const item of filteredOptions) {
            const marketData = await getOptionMarketDataById(item.id);
            if (marketData && marketData.length > 0) {
                Object.assign(item, marketData[0]);
            }
            writeSpinner();
        }

        data.push(...filteredOptions);
    }

    return filterData(data, info);
}

export async function findOptionsByStrike(inputSymbols: any, strikePrice: string, optionType: string | null = null, info: string | null = null) {
    checkLoggedIn();
    let symbols: string[];
    try {
        symbols = Array.from(inputsToSet(inputSymbols)) as any;
        if (optionType) {
            optionType = optionType.toLowerCase().trim();
        }
    } catch (message) {
        console.error(message);
        return [null];
    }

    const data: any[] = [];
    for (const symbol of symbols) {
        const filteredOptions = await findTradableOptions(symbol, null, strikePrice, optionType, null);

        for (const item of filteredOptions) {
            const marketData = await getOptionMarketDataById(item.id);
            if (marketData && marketData.length > 0) {
                Object.assign(item, marketData[0]);
            }
            writeSpinner();
        }

        data.push(...filteredOptions);
    }

    return filterData(data, info);
}

export async function findOptionsByExpirationAndStrike(inputSymbols: any, expirationDate: string, strikePrice: string, optionType: string | null = null, info: string | null = null) {
    checkLoggedIn();
    let symbols: string[];
    try {
        symbols = Array.from(inputsToSet(inputSymbols)) as any;
        if (optionType) {
            optionType = optionType.toLowerCase().trim();
        }
    } catch (message) {
        console.error(message);
        return [null];
    }

    const data: any[] = [];
    for (const symbol of symbols) {
        const allOptions = await findTradableOptions(symbol, expirationDate, strikePrice, optionType, null);
        const filteredOptions = allOptions.filter((item: any) => item && item.expiration_date === expirationDate);

        for (const item of filteredOptions) {
            const marketData = await getOptionMarketDataById(item.id);
            if (marketData && marketData.length > 0) {
                Object.assign(item, marketData[0]);
            }
            writeSpinner();
        }

        data.push(...filteredOptions);
    }

    return filterData(data, info);
}

export async function findOptionsBySpecificProfitability(inputSymbols: any, expirationDate: string | null = null, strikePrice: string | null = null, optionType: string | null = null, typeProfit: string = "chance_of_profit_short", profitFloor: number = 0.0, profitCeiling: number = 1.0, info: string | null = null) {
    checkLoggedIn();
    let symbols = Array.from(inputsToSet(inputSymbols)) as any;
    const data: any[] = [];

    if (typeProfit !== "chance_of_profit_short" && typeProfit !== "chance_of_profit_long") {
        console.error("Invalid string for 'typeProfit'. Defaulting to 'chance_of_profit_short'.");
        typeProfit = "chance_of_profit_short";
    }

    for (const symbol of symbols) {
        const tempData = await findTradableOptions(symbol, expirationDate, strikePrice, optionType, null);
        for (const option of tempData) {
            if (!option) continue;
            if (expirationDate && option.expiration_date !== expirationDate) {
                continue;
            }

            const market_data = await getOptionMarketDataById(option.id);
            
            if (market_data && market_data.length > 0) {
                Object.assign(option, market_data[0]);
                writeSpinner();

                try {
                    const floatValue = parseFloat(option[typeProfit]);
                    if (floatValue >= profitFloor && floatValue <= profitCeiling) {
                        data.push(option);
                    }
                } catch {
                    // pass
                }
            }
        }
    }

    return filterData(data, info);
}

export async function getOptionMarketDataById(id: string, info: string | null = null) {
    checkLoggedIn();
    const instrument = await getOptionInstrumentDataById(id);
    let data;
    if (instrument === null) {
        return null;
    } else {
        const payload = {
            instruments: instrument.url
        };
        const url = marketdataOptionsUrl();
        data = await requestGet(url, 'results', payload);
    }

    return filterData(data, info);
}

export async function getOptionMarketData(inputSymbols: any, expirationDate: string, strikePrice: string, optionType: string, info: string | null = null) {
    checkLoggedIn();
    let symbols: string[];
    try {
        symbols = Array.from(inputsToSet(inputSymbols)) as any;
        if (optionType) {
            optionType = optionType.toLowerCase().trim();
        }
    } catch (message) {
        console.error(message);
        return [null];
    }

    const data: any[] = [];
    for (const symbol of symbols) {
        const optionID = await idForOption(symbol, expirationDate, strikePrice, optionType);
        const marketData = await getOptionMarketDataById(optionID);
        data.push(marketData);
    }

    return filterData(data, info);
}

export async function getOptionInstrumentDataById(id: string, info: string | null = null) {
    const url = optionInstrumentsUrl(id);
    const data = await requestGet(await url);
    return filterData(data, info);
}

export async function getOptionInstrumentData(symbol: string, expirationDate: string, strikePrice: string, optionType: string, info: string | null = null) {
    try {
        symbol = symbol.toUpperCase().trim();
        optionType = optionType.toLowerCase().trim();
    } catch (message) {
        console.error(message);
        return [null];
    }

    const optionID = await idForOption(symbol, expirationDate, strikePrice, optionType);
    const url = optionInstrumentsUrl(optionID);
    const data = await requestGet(await url);

    return filterData(data, info);
}

export async function getOptionHistoricals(symbol: string, expirationDate: string, strikePrice: string, optionType: string, interval: string = 'hour', span: string = 'week', bounds: string = 'regular', info: string | null = null) {
    try {
        symbol = symbol.toUpperCase().trim();
        optionType = optionType.toLowerCase().trim();
    } catch (message) {
        console.error(message);
        return [null];
    }

    const intervalCheck = ['5minute', '10minute', 'hour', 'day', 'week'];
    const spanCheck = ['day', 'week', 'year', '5year'];
    const boundsCheck = ['extended', 'regular', 'trading'];

    if (!intervalCheck.includes(interval)) {
        console.error('ERROR: Interval must be "5minute","10minute","hour","day",or "week"');
        return [null];
    }
    if (!spanCheck.includes(span)) {
        console.error('ERROR: Span must be "day", "week", "year", or "5year"');
        return [null];
    }
    if (!boundsCheck.includes(bounds)) {
        console.error('ERROR: Bounds must be "extended","regular",or "trading"');
        return [null];
    }

    const optionID = await idForOption(symbol, expirationDate, strikePrice, optionType);

    const url = optionHistoricalsUrl(optionID);
    const payload = {
        span: span,
        interval: interval,
        bounds: bounds
    };
    const data = await requestGet(url, 'regular', payload);
    if (data === null || (Array.isArray(data) && data[0] === null)) {
        return data;
    }

    const histData: any[] = [];
    if (data && data.data_points) {
        for (const subitem of data.data_points) {
            subitem.symbol = symbol;
            histData.push(subitem);
        }
    }

    return filterData(histData, info);
}
