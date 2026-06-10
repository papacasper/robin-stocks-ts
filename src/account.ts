import * as fs from 'fs';
import * as path from 'path';
import { v4 as uuidv4 } from 'uuid';

import {
    checkLoggedIn,
    requestGet,
    requestPost,
    requestDocument,
    filterData,
    getOutput,
    inputsToSet,
    idForStock
} from './helper';

import {
    loadAccountProfile,
    loadPortfolioProfile
} from './profiles';

import {
    getInstrumentsBySymbols,
    getInstrumentByUrl,
    getFundamentals,
    getLatestPrice,
    getNameBySymbol
} from './stocks';

import {
    phoenixUrl,
    portfolisHistoricalsUrl,
    positionsUrl,
    dividendsUrl,
    notificationsUrl,
    wiretransfersUrl,
    marginUrl,
    banktransfersUrl,
    linkedUrl,
    unifiedtransfersUrl,
    cardtransactionsUrl,
    stockloanUrl,
    interestUrl,
    margininterestUrl,
    subscriptionUrl,
    referralUrl,
    daytradesUrl,
    documentsUrl,
    watchlistsUrl
} from './urls';

export function loadPhoenixAccount(info: string | null = null): Promise<any> {
    checkLoggedIn();
    const url = phoenixUrl();
    const data = requestGet(url, 'regular');
    return filterData(data, info);
}

export async function getHistoricalPortfolio(interval: string | null = null, span: string = 'week', bounds: string = 'regular', info: string | null = null): Promise<any> {
    checkLoggedIn();
    const intervalCheck = ['5minute', '10minute', 'hour', 'day', 'week'];
    const spanCheck = ['day', 'week', 'month', '3month', 'year', '5year', 'all'];
    const boundsCheck = ['extended', 'regular', 'trading'];

    if (interval && !intervalCheck.includes(interval)) {
        console.error('ERROR: Interval must be "5minute","10minute","hour","day",or "week"');
        return [null];
    }
    if (!interval && (bounds !== 'regular' && span !== 'all')) {
        console.error('ERROR: Interval must be None for "all" span "regular" bounds');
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

    const account = loadAccountProfile('account_number');
    const url = portfolisHistoricalsUrl(await account);
    const payload = {
        'interval': interval,
        'span': span,
        'bounds': bounds
    };
    const data = requestGet(url, 'regular', payload);
    return filterData(data, info);
}

export function getAllPositions(info: string | null = null): Promise<any> {
    checkLoggedIn();
    const url = positionsUrl();
    const data = requestGet(url, 'pagination');
    return filterData(data, info);
}

export function getOpenStockPositions(accountNumber: string | null = null, info: string | null = null): Promise<any> {
    checkLoggedIn();
    const url = positionsUrl(accountNumber);
    const payload = {'nonzero': 'true'};
    const data = requestGet(url, 'pagination', payload);
    return filterData(data, info);
}

export function getDividends(info: string | null = null): Promise<any> {
    checkLoggedIn();
    const url = dividendsUrl();
    const data = requestGet(url, 'pagination');
    return filterData(data, info);
}

export async function getTotalDividends(): Promise<any> {
    checkLoggedIn();
    const url = dividendsUrl();
    const data = requestGet(url, 'pagination');
    let dividendTotal = 0.0;
    for (const item of await data) {
        if (item['state'] === 'paid' || item['state'] === 'reinvested') {
            dividendTotal += parseFloat(item['amount']);
        }
    }
    return dividendTotal;
}

export async function getDividendsByInstrument(instrument: string, dividendData: any[]): Promise<any> {
    checkLoggedIn();
    try {
        const data = dividendData.filter((x: any) => x['instrument'] === instrument);
        if (data.length > 0) {
            const dividend = parseFloat(data[0]['rate']);
            const totalDividends = parseFloat(data[0]['amount']);
            const totalAmountPaid = data.reduce((acc: number, d: any) => acc + parseFloat(d['amount']), 0);

            return {
                'dividend_rate': dividend.toFixed(2),
                'total_dividend': totalDividends.toFixed(2),
                'amount_paid_to_date': totalAmountPaid.toFixed(2)
            };
        }
    } catch (e) {
        // pass
    }
    return undefined;
}

export function getNotifications(info: string | null = null): Promise<any> {
    checkLoggedIn();
    const url = notificationsUrl();
    const data = requestGet(url, 'pagination');
    return filterData(data, info);
}

export function getLatestNotification(): Promise<any> {
    checkLoggedIn();
    const url = notificationsUrl(true);
    const data = requestGet(url);
    return data;
}

export function getWireTransfers(info: string | null = null): Promise<any> {
    checkLoggedIn();
    const url = wiretransfersUrl();
    const data = requestGet(url, 'pagination');
    return filterData(data, info);
}

export function getMarginCalls(symbol: string | null = null): Promise<any> {
    checkLoggedIn();
    const url = marginUrl();
    let data;
    if (symbol) {
        try {
            symbol = symbol.toUpperCase().trim();
        } catch (message) {
            console.error(message);
            return null;
        }
        const payload = {'equity_instrument_id': idForStock(symbol)};
        data = requestGet(url, 'results', payload);
    } else {
        data = requestGet(url, 'results');
    }
    return data;
}

export function withdrawlFundsToBankAccount(achRelationship: string, amount: number, info: string | null = null): Promise<any> {
    checkLoggedIn();
    const url = banktransfersUrl();
    const payload = {
        "amount": amount,
        "direction": "withdraw",
        "ach_relationship": achRelationship,
        "ref_id": uuidv4()
    };
    const data = requestPost(url, payload);
    return filterData(data, info);
}

export function depositFundsToRobinhoodAccount(achRelationship: string, amount: number, info: string | null = null): Promise<any> {
    checkLoggedIn();
    const url = banktransfersUrl();
    const payload = {
        "amount": amount,
        "direction": "deposit",
        "ach_relationship": achRelationship,
        "ref_id": uuidv4()
    };
    const data = requestPost(url, payload);
    return filterData(data, info);
}

export function getLinkedBankAccounts(info: string | null = null): Promise<any> {
    checkLoggedIn();
    const url = linkedUrl();
    const data = requestGet(url, 'results');
    return filterData(data, info);
}

export function getBankAccountInfo(id: string, info: string | null = null): Promise<any> {
    checkLoggedIn();
    const url = linkedUrl(id);
    const data = requestGet(url);
    return filterData(data, info);
}

export function unlinkBankAccount(id: string): Promise<any> {
    checkLoggedIn();
    const url = linkedUrl(id, true);
    const data = requestPost(url);
    return data;
}

export function getBankTransfers(direction: string | null = null, info: string | null = null): Promise<any> {
    checkLoggedIn();
    const url = banktransfersUrl(direction);
    const data = requestGet(url, 'pagination');
    return filterData(data, info);
}

export function getUnifiedTransfers(info: string | null = null): Promise<any> {
    checkLoggedIn();
    const url = unifiedtransfersUrl();
    const data = requestGet(url, 'results');
    return filterData(data, info);
}

export function getCardTransactions(cardType: string | null = null, info: string | null = null): Promise<any> {
    checkLoggedIn();
    let payload: any = null;
    if (cardType) {
        payload = { 'type': cardType };
    }
    const url = cardtransactionsUrl();
    const data = requestGet(url, 'pagination', payload);
    return filterData(data, info);
}

export function getStockLoanPayments(info: string | null = null): Promise<any> {
    checkLoggedIn();
    const url = stockloanUrl();
    const data = requestGet(url, 'pagination');
    return filterData(data, info);
}

export function getInterestPayments(info: string | null = null): Promise<any> {
    checkLoggedIn();
    const url = interestUrl();
    const data = requestGet(url, 'pagination');
    return filterData(data, info);
}

export function getMarginInterest(info: string | null = null): Promise<any> {
    checkLoggedIn();
    const url = margininterestUrl();
    const data = requestGet(url, 'pagination');
    return filterData(data, info);
}

export function getSubscriptionFees(info: string | null = null): Promise<any> {
    checkLoggedIn();
    const url = subscriptionUrl();
    const data = requestGet(url, 'pagination');
    return filterData(data, info);
}

export function getReferrals(info: string | null = null): Promise<any> {
    checkLoggedIn();
    const url = referralUrl();
    const data = requestGet(url, 'pagination');
    return filterData(data, info);
}

export async function getDayTrades(info: string | null = null): Promise<any> {
    checkLoggedIn();
    const account = loadAccountProfile('account_number');
    const url = daytradesUrl(await account);
    const data = requestGet(url, 'regular');
    return filterData(data, info);
}

export function getDocuments(info: string | null = null): Promise<any> {
    checkLoggedIn();
    const url = documentsUrl();
    const data = requestGet(url, 'pagination');
    return filterData(data, info);
}

export function downloadDocument(url: string, name: string | null = null, dirpath: string | null = null): Promise<any> {
    checkLoggedIn();
    const data = requestDocument(url);

    console.log('Writing PDF...');
    if (!name) {
        name = url.substring(36).split('/')[0];
    }

    let directory = dirpath ? dirpath : 'robin_documents/';
    const filename = path.join(directory, name + '.pdf');

    fs.mkdirSync(path.dirname(filename), { recursive: true });
    fs.writeFileSync(filename, data);

    console.log(`Done - Wrote file ${name}.pdf to ${path.resolve(filename)}`);
    return data;
}

export async function downloadAllDocuments(doctype: string | null = null, dirpath: string | null = null): Promise<any> {
    checkLoggedIn();
    const documents = getDocuments();

    let downloadedFiles = false;
    let directory = dirpath ? dirpath : 'robin_documents/';

    let counter = 0;
    for (const item of await documents) {
        if (!doctype || item['type'] === doctype) {
            const data = requestDocument(item['download_url']);
            if (data) {
                const name = item['created_at'].substring(0, 10) + '-' + item['type'] + '-' + item['id'];
                const filename = path.join(directory, name + '.pdf');
                fs.mkdirSync(path.dirname(filename), { recursive: true });
                fs.writeFileSync(filename, data);
                downloadedFiles = true;
                counter += 1;
                console.log(`Writing PDF ${counter}...`);
            }
        }
    }

    if (!downloadedFiles) {
        console.log('WARNING: Could not find files of that doctype to download');
    } else {
        const fileWord = counter === 1 ? 'file' : 'files';
        console.log(`Done - wrote ${counter} ${fileWord} to ${path.resolve(directory)}`);
    }

    return documents;
}

export function getAllWatchlists(info: string | null = null): Promise<any> {
    checkLoggedIn();
    const url = watchlistsUrl();
    const data = requestGet(url, 'results');
    return filterData(data, info);
}

export function getWatchlistByName(name: string = "My First List", info: string | null = null): Promise<any> {
    checkLoggedIn();
    const allWatchlists = getAllWatchlists();
    let watchlistId = '';
    if (allWatchlists && allWatchlists['results']) {
        for (const wl of allWatchlists['results']) {
            if (wl['display_name'] === name) {
                watchlistId = wl['id'];
            }
        }
    }

    const url = watchlistsUrl(name);
    const data = requestGet(url, 'list_id' as any, { 'list_id': watchlistId });
    return filterData(data, info);
}

export async function postSymbolsToWatchlist(inputSymbols: string | string[], name: string = "My First List"): Promise<any> {
    checkLoggedIn();
    const symbols = inputsToSet(inputSymbols);
    const ids = await getInstrumentsBySymbols(Array.from(symbols), 'id');
    const data: any[] = [];
    
    const allWatchlists = getAllWatchlists();
    let watchlistId = '';
    if (allWatchlists && allWatchlists['results']) {
        for (const wl of allWatchlists['results']) {
            if (wl['display_name'] === name) {
                watchlistId = wl['id'];
            }
        }
    }

    for (const id of await ids) {
        const payload: any = {};
        payload[watchlistId] = [{
            "object_type": "instrument",
            "object_id": id,
            "operation": "create"
        }];
        const url = watchlistsUrl(name, true);
        data.push(requestPost(url, payload, true)); // Using true for json=True mapping
    }

    return data;
}

export async function deleteSymbolsFromWatchlist(inputSymbols: string | string[], name: string = "My First List"): Promise<any> {
    checkLoggedIn();
    const symbols = inputsToSet(inputSymbols);
    const ids = await getInstrumentsBySymbols(Array.from(symbols), 'id');
    const data: any[] = [];

    const allWatchlists = getAllWatchlists();
    let watchlistId = '';
    if (allWatchlists && allWatchlists['results']) {
        for (const wl of allWatchlists['results']) {
            if (wl['display_name'] === name) {
                watchlistId = wl['id'];
            }
        }
    }

    for (const id of await ids) {
        const payload: any = {};
        payload[watchlistId] = [{
            "object_type": "instrument",
            "object_id": id,
            "operation": "delete"
        }];
        const url = watchlistsUrl(name, true);
        data.push(requestPost(url, payload, true));
    }

    return data;
}

export async function buildHoldings(withDividends: boolean = false): Promise<any> {
    checkLoggedIn();
    const positionsData = getOpenStockPositions();
    const portfoliosData = loadPortfolioProfile();
    const accountsData = loadAccountProfile();

    let dividendData: any = null;
    if (withDividends) {
        dividendData = getDividends();
    }

    if (!positionsData || !portfoliosData || !accountsData) {
        return {};
    }

    let totalEquity: number;
    if (portfoliosData['extended_hours_equity'] !== null && portfoliosData['extended_hours_equity'] !== undefined) {
        totalEquity = Math.max(parseFloat(portfoliosData['equity']), parseFloat(portfoliosData['extended_hours_equity']));
    } else {
        totalEquity = parseFloat(portfoliosData['equity']);
    }

    const cashValue = parseFloat(accountsData['cash']) + parseFloat(accountsData['uncleared_deposits']);
    const cash = parseFloat(cashValue.toFixed(2));

    const holdings: any = {};
    for (const item of await positionsData) {
        if (!item) {
            continue;
        }

        try {
            const instrumentData = getInstrumentByUrl(item['instrument']);
            const symbol = instrumentData['symbol'];
            const fundamentalData = getFundamentals(symbol)[0];

            const price = parseFloat(getLatestPrice(instrumentData['symbol'])[0]);
            const quantity = parseFloat(item['quantity']);
            const equity = quantity * price;
            const avgBuyPrice = parseFloat(item['average_buy_price']);
            const intradayAvgBuyPrice = parseFloat(item['intraday_average_buy_price']);
            const equityChange = (quantity * price) - (quantity * avgBuyPrice);
            const percentage = (quantity * price * 100) / (totalEquity - cash);

            let percentChange = 0.0;
            if (avgBuyPrice !== 0.0) {
                percentChange = ((price - avgBuyPrice) * 100) / avgBuyPrice;
            }

            let intradayPercentChange = 0.0;
            if (intradayAvgBuyPrice !== 0.0) {
                intradayPercentChange = ((price - intradayAvgBuyPrice) * 100) / intradayAvgBuyPrice;
            }

            holdings[symbol] = {
                'price': price.toString(),
                'quantity': quantity.toString(),
                'average_buy_price': item['average_buy_price'],
                'equity': equity.toFixed(2),
                'percent_change': percentChange.toFixed(2),
                'intraday_percent_change': intradayPercentChange.toFixed(2),
                'equity_change': equityChange.toFixed(2),
                'type': instrumentData['type'],
                'name': getNameBySymbol(symbol),
                'id': instrumentData['id'],
                'pe_ratio': fundamentalData['pe_ratio'],
                'percentage': percentage.toFixed(2)
            };

            if (withDividends && dividendData) {
                const divInfo = getDividendsByInstrument(item['instrument'], dividendData);
                if (divInfo) {
                    Object.assign(holdings[symbol], divInfo);
                }
            }

        } catch (e) {
            // pass
        }
    }

    return holdings;
}

export function buildUserProfile(accountNumber: string | null = null): Promise<any> {
    checkLoggedIn();
    const user: any = {};

    const portfoliosData = loadPortfolioProfile(accountNumber);
    const accountsData = loadAccountProfile(accountNumber);

    if (portfoliosData) {
        user['equity'] = portfoliosData['equity'];
        user['extended_hours_equity'] = portfoliosData['extended_hours_equity'];
    }

    if (accountsData) {
        const cashValue = parseFloat(accountsData['portfolio_cash']);
        user['cash'] = cashValue.toFixed(2);
    }

    user['dividend_total'] = getTotalDividends();

    return user;
}
