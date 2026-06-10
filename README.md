# robin-stocks-ts

> A TypeScript port of the popular Python [robin_stocks](https://github.com/jmfernandes/robin_stocks) library by Josh Fernandes. Interact with the **Robinhood API** using fully typed, async TypeScript — fetch stock quotes, manage orders, trade crypto, access options chains, and more.

> **⚠️ Disclaimer:** This library uses Robinhood's **unofficial, reverse-engineered private API**. It is not affiliated with or endorsed by Robinhood Markets, Inc. Usage may violate Robinhood's Terms of Service. Use at your own risk. API endpoints may change without notice.

---

## Features

- 🔐 **Session persistence** — Caches your auth token to `~/.tokens/robinhood.json` so you don't need to log in on every run (mirrors Python's `.pickle` approach)
- 📈 **Stocks** — Quotes, fundamentals, historicals, earnings, news, ratings, splits
- 📊 **Options** — Chains, positions, orders, aggregate positions, market data
- 🪙 **Crypto** — Quotes, holdings, orders, historical data
- 📋 **Account** — Positions, portfolio, dividends, documents, watchlists, transfers
- 🏛️ **Markets** — Market hours, movers, categories, currency pairs
- 👤 **Profiles** — Account, investment, security, and portfolio profiles
- 🛒 **Orders** — Buy/sell stocks, options, crypto; cancel orders; trailing stops

---

## Installation

```bash
git clone https://github.com/YOUR_USERNAME/robin-stocks-ts.git
cd robin-stocks-ts
npm install
npm run build     # compiles TypeScript → dist/
```

Or, once published to npm:

```bash
npm install robin-stocks-ts
```

---

## Quick Start

```typescript
import * as r from './src';

async function main() {
    // Login — on first run, provide credentials.
    // On subsequent runs the cached session is reused automatically.
    await r.login('your@email.com', 'your_password');

    // Get a stock quote
    const quotes = await r.getQuotes(['AAPL', 'TSLA', 'NVDA']);
    console.log(quotes);

    // Get the latest price
    const prices = await r.getLatestPrice('AAPL');
    console.log(prices);

    // Get stock fundamentals
    const fundamentals = await r.getFundamentals('AAPL');
    console.log(fundamentals);

    // Get historical data
    const history = await r.getStockHistoricals('AAPL', 'hour', 'week');
    console.log(history);
}

main();
```

---

## Authentication & Session Persistence

The `login()` function works identically to the Python version's `.pickle` session caching — but uses a plain JSON file instead.

```typescript
// First login — authenticates with Robinhood and saves session to disk
await r.login('your@email.com', 'your_password');

// Subsequent logins — reuses the cached token (no password needed if valid)
await r.login();

// With MFA/TOTP code
await r.login('your@email.com', 'your_password', 86400, 'internal', true, '123456');

// Custom session file location
await r.login('your@email.com', 'your_password', 86400, 'internal', true, undefined, './tokens', '_myaccount');
// → saves to ./tokens/robinhood_myaccount.json

// Logout — clears in-memory state and deletes the session file
r.logout();

// Logout without deleting the session file
r.logout(false);
```

**Session file location:** `~/.tokens/robinhood.json`

---

## API Reference

### Stocks
```typescript
r.getQuotes(symbols, info?)                   // Real-time quotes
r.getFundamentals(symbols, info?)             // Fundamental data
r.getInstrumentsBySymbols(symbols, info?)     // Instrument details
r.getLatestPrice(symbols, priceType?, extendedHours?)
r.getStockHistoricals(symbols, interval, span, bounds, info?)
r.getNews(symbol, info?)
r.getEarnings(symbol, info?)
r.getRatings(symbol, info?)
r.getSplits(symbol, info?)
r.getNameBySymbol(symbol)
r.findInstrumentData(query)
r.getStockQuoteBySymbol(symbol, info?)
r.getPricebookBySymbol(symbol, info?)
```

### Account
```typescript
r.loadAccountProfile(info?)
r.getPositions(info?)
r.getOpenStockPositions(info?)
r.buildPortfolio()
r.buildHoldings()
r.getTotalDividends()
r.getDividendsByInstrument(instrument, dividendData)
r.getNotifications(info?)
r.getWatchlists(info?)
r.postSymbolsToWatchlist(symbols, name?)
r.deleteSymbolsFromWatchlist(symbols, name?)
r.downloadAllDocuments(doctype?, dirpath?)
r.getBankTransfers(direction?)
r.getDayTrades(info?)
```

### Orders
```typescript
r.orderBuyMarket(symbol, quantity, account_number?, timeInForce?, extendedHours?, jsonify?)
r.orderSellMarket(symbol, quantity, account_number?, timeInForce?, extendedHours?, jsonify?)
r.orderBuyLimit(symbol, quantity, limitPrice, account_number?, timeInForce?, extendedHours?, jsonify?)
r.orderSellLimit(symbol, quantity, limitPrice, account_number?, timeInForce?, extendedHours?, jsonify?)
r.orderBuyStopLoss(symbol, quantity, stopPrice, ...)
r.orderSellStopLoss(symbol, quantity, stopPrice, ...)
r.orderTrailingStop(symbol, quantity, side, trailAmount, trailType, ...)
r.cancelStockOrder(orderId)
r.cancelAllStockOrders()
r.getAllOrders(info?)
r.findStockOrders(...filters)
```

### Options
```typescript
r.getChains(symbol, info?)
r.findOptions(symbol, expirationDate?, strikePrice?, optionType?, info?)
r.getOptionMarketData(symbol, expirationDate, strikePrice, optionType, info?)
r.getOptionHistoricals(symbol, expirationDate, strikePrice, optionType, interval, span, info?)
r.getOpenOptionPositions(info?)
r.getAggregateOptionPositions(info?)
r.orderBuyOption(positionEffect, creditOrDebit, price, symbol, quantity, expirationDate, strike, optionType, ...)
r.cancelOptionOrder(orderId)
r.cancelAllOptionOrders()
```

### Crypto
```typescript
r.getCryptoCurrencyPairs(info?)
r.getCryptoQuote(symbol, info?)
r.getCryptoHistoricals(symbol, interval, span, bounds, info?)
r.getCryptoHoldings(info?)
r.orderBuyCrypto(symbol, quantity, ...)
r.orderSellCrypto(symbol, quantity, ...)
r.cancelCryptoOrder(orderId)
r.cancelAllCryptoOrders()
```

### Markets
```typescript
r.getMarkets(info?)
r.getMarketHours(market, date)
r.getMoversSp500(direction, info?)
r.get100MostPopular(info?)
r.getTopMovers(info?)
r.getMarketByCategory(category, info?)
```

### Profiles
```typescript
r.loadBasicProfile(info?)
r.loadInvestmentProfile(info?)
r.loadPortfolioProfile(info?)
r.loadSecurityProfile(info?)
r.loadUserProfile(info?)
```

---

## Project Structure

```
src/
├── index.ts          # Main entry point — re-exports everything
├── globals.ts        # Axios session instance and login state
├── helper.ts         # HTTP request helpers (requestGet, requestPost, etc.)
├── helper_stubs.ts   # Utility functions (filterData, inputsToSet, etc.)
├── urls.ts           # All Robinhood API endpoint URL builders
├── authentication.ts # Login/logout with JSON session persistence
├── stocks.ts         # Stock quotes, fundamentals, historicals
├── account.ts        # Positions, holdings, watchlists, documents
├── orders.ts         # Stock, option, and crypto order management
├── options.ts        # Options chains, positions, market data
├── crypto.ts         # Crypto quotes, holdings, orders
├── markets.ts        # Market data, movers, categories
└── profiles.ts       # User and account profile data
```

---

## Known Limitations

- **MFA / Sheriff Challenge verification** — The interactive multi-factor verification flow (app push, SMS, email) from the Python original is not fully implemented. TOTP codes via `mfaCode` parameter work fine.
- **Gemini / TD Ameritrade** — Only the Robinhood API is ported. The Gemini and TD Ameritrade modules from `robin_stocks` are not included.
- **Unofficial API** — Robinhood does not publish a public API. Endpoints may change or break without notice.

---

## Credits

This project is a TypeScript port of [robin_stocks](https://github.com/jmfernandes/robin_stocks) by **Josh Fernandes**. All original logic, API endpoint mappings, and functionality credit goes to the original author and contributors.

---

## License

MIT License — see [LICENSE](./LICENSE) for details.
