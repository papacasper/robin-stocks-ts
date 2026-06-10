import { idForChain, idForStock } from './helper';

// Login
export const loginUrl = () => 'https://api.robinhood.com/oauth2/token/';
export const challengeUrl = (challengeId: string) => `https://api.robinhood.com/challenge/${challengeId}/respond/`;

// Profiles
export const accountProfileUrl = (accountNumber?: string) => 
    accountNumber ? `https://api.robinhood.com/accounts/${accountNumber}` : 'https://api.robinhood.com/accounts/?default_to_all_accounts=true';
export const basicProfileUrl = () => 'https://api.robinhood.com/user/basic_info/';
export const investmentProfileUrl = () => 'https://api.robinhood.com/user/investment_profile/';
export const portfolioProfileUrl = (accountNumber?: string) => 
    accountNumber ? `https://api.robinhood.com/portfolios/${accountNumber}` : 'https://api.robinhood.com/portfolios/';
export const securityProfileUrl = () => 'https://api.robinhood.com/user/additional_info/';
export const userProfileUrl = () => 'https://api.robinhood.com/user/';
export const portfolisHistoricalsUrl = (accountNumber: string) => `https://api.robinhood.com/portfolios/historicals/${accountNumber}/`;

// Stocks
export const earningsUrl = () => 'https://api.robinhood.com/marketdata/earnings/';
export const eventsUrl = () => 'https://api.robinhood.com/options/events/';
export const fundamentalsUrl = () => 'https://api.robinhood.com/fundamentals/';
export const historicalsUrl = () => 'https://api.robinhood.com/quotes/historicals/';
export const instrumentsUrl = () => 'https://api.robinhood.com/instruments/';
export const newsUrl = (symbol: string) => `https://api.robinhood.com/midlands/news/${symbol}/?`;
export const popularityUrl = async (symbol: string) => `https://api.robinhood.com/instruments/${await idForStock(symbol)}/popularity/`;
export const quotesUrl = () => 'https://api.robinhood.com/quotes/';
export const ratingsUrl = async (symbol: string) => `https://api.robinhood.com/midlands/ratings/${await idForStock(symbol)}/`;
export const splitsUrl = async (symbol: string) => `https://api.robinhood.com/instruments/${await idForStock(symbol)}/splits/`;

// Account
export const phoenixUrl = () => 'https://phoenix.robinhood.com/accounts/unified';
export const positionsUrl = (accountNumber?: string) => 
    accountNumber ? `https://api.robinhood.com/positions/?account_number=${accountNumber}` : 'https://api.robinhood.com/positions/';
export const banktransfersUrl = (direction?: string) => 
    direction === 'received' ? 'https://api.robinhood.com/ach/received/transfers/' : 'https://api.robinhood.com/ach/transfers/';
export const cardtransactionsUrl = () => 'https://minerva.robinhood.com/history/transactions/';
export const unifiedtransfersUrl = () => 'https://bonfire.robinhood.com/paymenthub/unified_transfers/';
export const daytradesUrl = (account: string) => `https://api.robinhood.com/accounts/${account}/recent_day_trades/`;
export const dividendsUrl = () => 'https://api.robinhood.com/dividends/';
export const documentsUrl = () => 'https://api.robinhood.com/documents/';
export const withdrawlUrl = (bankId: string) => `https://api.robinhood.com/ach/relationships/${bankId}/`;

export const linkedUrl = (id?: string, unlink = false) => {
    if (unlink) return `https://api.robinhood.com/ach/relationships/${id}/unlink/`;
    if (id) return `https://api.robinhood.com/ach/relationships/${id}/`;
    return 'https://api.robinhood.com/ach/relationships/';
};

export const marginUrl = () => 'https://api.robinhood.com/margin/calls/';
export const margininterestUrl = () => 'https://api.robinhood.com/cash_journal/margin_interest_charges/';
export const notificationsUrl = (tracker = false) => 
    tracker ? 'https://api.robinhood.com/midlands/notifications/notification_tracker/' : 'https://api.robinhood.com/notifications/devices/';
export const referralUrl = () => 'https://api.robinhood.com/midlands/referral/';
export const stockloanUrl = () => 'https://api.robinhood.com/accounts/stock_loan_payments/';
export const interestUrl = () => 'https://api.robinhood.com/accounts/sweeps/';
export const subscriptionUrl = () => 'https://api.robinhood.com/subscription/subscription_fees/';
export const wiretransfersUrl = () => 'https://api.robinhood.com/wire/transfers';
export const watchlistsUrl = (name?: string, add = false) => 
    name ? 'https://api.robinhood.com/midlands/lists/items/' : 'https://api.robinhood.com/midlands/lists/default/';

// Markets
export const currencyUrl = () => 'https://nummus.robinhood.com/currency_pairs/';
export const marketsUrl = () => 'https://api.robinhood.com/markets/';
export const marketHoursUrl = (market: string, date: string) => `https://api.robinhood.com/markets/${market}/hours/${date}/`;
export const moversSp500Url = () => 'https://api.robinhood.com/midlands/movers/sp500/';
export const get100MostPopularUrl = () => 'https://api.robinhood.com/midlands/tags/tag/100-most-popular/';
export const moversTopUrl = () => 'https://api.robinhood.com/midlands/tags/tag/top-movers/';
export const marketCategoryUrl = (category: string) => `https://api.robinhood.com/midlands/tags/tag/${category}/`;

// Options
export const aggregateUrl = (accountNumber?: string) => 
    accountNumber ? `https://api.robinhood.com/options/aggregate_positions/?account_numbers=${accountNumber}` : 'https://api.robinhood.com/options/aggregate_positions/';
export const chainsUrl = async (symbol: string) => `https://api.robinhood.com/options/chains/${await idForChain(symbol)}/`;
export const optionHistoricalsUrl = (id: string) => `https://api.robinhood.com/marketdata/options/historicals/${id}/`;
export const optionInstrumentsUrl = (id?: string) => 
    id ? `https://api.robinhood.com/options/instruments/${id}/` : 'https://api.robinhood.com/options/instruments/';
export const optionOrdersUrl = (orderID?: string, accountNumber?: string, startDate?: string) => {
    let url = 'https://api.robinhood.com/options/orders/';
    if (orderID) url += `${orderID}/`;
    const query = new URLSearchParams();
    if (accountNumber) query.append('account_numbers', accountNumber);
    if (startDate) query.append('updated_at[gte]', startDate);
    const queryString = query.toString();
    return queryString ? `${url}?${queryString}` : url;
};
export const optionPositionsUrl = (accountNumber?: string) => 
    accountNumber ? `https://api.robinhood.com/options/positions/?account_numbers=${accountNumber}` : 'https://api.robinhood.com/options/positions/';
export const marketdataOptionsUrl = () => 'https://api.robinhood.com/marketdata/options/';

// Pricebook
export const marketdataQuotesUrl = (id: string) => `https://api.robinhood.com/marketdata/quotes/${id}/`;
export const marketdataPricebookUrl = (id: string) => `https://api.robinhood.com/marketdata/pricebook/snapshots/${id}/`;

// Crypto
export const orderCryptoUrl = () => 'https://nummus.robinhood.com/orders/';
export const cryptoAccountUrl = () => 'https://nummus.robinhood.com/accounts/';
export const cryptoCurrencyPairsUrl = () => 'https://nummus.robinhood.com/currency_pairs/';
export const cryptoQuoteUrl = (id: string) => `https://api.robinhood.com/marketdata/forex/quotes/${id}/`;
export const cryptoHoldingsUrl = () => 'https://nummus.robinhood.com/holdings/';
export const cryptoHistoricalUrl = (id: string) => `https://api.robinhood.com/marketdata/forex/historicals/${id}/`;
export const cryptoOrdersUrl = (orderID?: string) => 
    orderID ? `https://nummus.robinhood.com/orders/${orderID}/` : 'https://nummus.robinhood.com/orders/';
export const cryptoCancelUrl = (id: string) => `https://nummus.robinhood.com/orders/${id}/cancel/`;

// Orders
export const cancelUrl = (url: string) => `https://api.robinhood.com/orders/${url}/cancel/`;
export const optionCancelUrl = (id: string) => `https://api.robinhood.com/options/orders/${id}/cancel/`;
export const ordersUrl = (orderID?: string, accountNumber?: string, startDate?: string) => {
    let url = 'https://api.robinhood.com/orders/';
    if (orderID) url += `${orderID}/`;
    const query = new URLSearchParams();
    if (accountNumber) query.append('account_numbers', accountNumber);
    if (startDate) query.append('updated_at[gte]', startDate);
    const queryString = query.toString();
    return queryString ? `${url}?${queryString}` : url;
};
