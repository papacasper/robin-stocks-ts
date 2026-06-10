import { v4 as uuidv4 } from 'uuid';
import { checkLoggedIn, requestGet, requestPost, filter_data, get_output, round_price, id_for_option, get_instruments_by_symbols, load_account_profile, get_latest_price, get_crypto_id, get_crypto_quote_from_id, load_crypto_profile, error_argument_not_key_in_dictionary } from './helper';
import * as urls from './urls';
import * as globals from './globals';

let url: any, data: any, payload: any, legs: any = [], stopPrice: any, price: any, quantity: any, orderType: any, trigger: any, priceType: any, margin: any, percentage: any, fractional_shares: any, stop: any, list_of_orders: any = [], crypto_id: any, attempts: any, optionID: any, symbol: any, amountInDollars: any, limitPrice: any, timeInForce: any, account_number: any, info: any, start_date: any, side: any, trailAmount: any, trailType: any, spread: any, positionEffect: any, creditOrDebit: any, expirationDate: any, strike: any, optionType_val: any, amountIn: any;
'Contains all functions for placing orders for stocks, options, and crypto.';

export const get_all_stock_orders = async (info: any = null, account_number: any = null, start_date: any = null): Promise<any> => {
    await checkLoggedIn();
    /*
    Returns a list of all the orders that have been processed for the account.
    
    :param info: Will filter the results to get a specific value.
    :type info: Optional[str]
    :param start_date: Sets the date of when to start returning orders, returns all orders up to current date and time.
    :type date: Optional[str] format, should this be sent as a DT object? I believe it's safer to require it to be handed to the function as a string.
    :returns: Returns a list of dictionaries of key/value pairs for each order. If info parameter is provided,     a list of strings is returned where the strings are the value of the key that matches info.
    */
    url = urls.ordersUrl(undefined, account_number, start_date);
    data = await requestGet(url, 'pagination');
    return filter_data(data, info);
}


export const get_all_option_orders = async (info: any = null, account_number: any = null, start_date: any = null): Promise<any> => {
    await checkLoggedIn();
    /*
    Returns a list of all the option orders that have been processed for the account.
    
    :param info: Will filter the results to get a specific value.
    :type info: Optional[str]
    :param start_date: Sets the date of when to start returning orders, returns all orders up to current date and time.
    :type date: Optional[str] format, should this be sent as a DT object? I believe it's safer to require it to be handed to the function as a string.
    :returns: Returns a list of dictionaries of key/value pairs for each option order. If info parameter is provided,     a list of strings is returned where the strings are the value of the key that matches info.
    */
    url = urls.optionOrdersUrl(undefined, account_number, start_date);
    data = await requestGet(url, 'pagination');
    return filter_data(data, info);
}


export const get_all_crypto_orders = async (info: any = null): Promise<any> => {
    await checkLoggedIn();
    /*
    Returns a list of all the crypto orders that have been processed for the account.
    
    :param info: Will filter the results to get a specific value.
    :type info: Optional[str]
    :returns: Returns a list of dictionaries of key/value pairs for each option order. If info parameter is provided,     a list of strings is returned where the strings are the value of the key that matches info.
    */
    url = urls.cryptoOrdersUrl();
    data = await requestGet(url, 'pagination');
    return filter_data(data, info);
}


export const get_all_open_stock_orders = async (info: any = null, account_number: any = null): Promise<any> => {
    await checkLoggedIn();
    /*
    Returns a list of all the orders that are currently open.
    
    :param info: Will filter the results to get a specific value.
    :type info: Optional[str]
    :returns: Returns a list of dictionaries of key/value pairs for each order. If info parameter is provided,     a list of strings is returned where the strings are the value of the key that matches info.
    */
    url = urls.ordersUrl(null, account_number);
    data = await requestGet(url, 'pagination');
    data = data.filter((item: any) => item['cancel'] !== null).map((item: any) => item);
    return filter_data(data, info);
}


export const get_all_open_option_orders = async (info: any = null, account_number: any = null): Promise<any> => {
    await checkLoggedIn();
    /*
    Returns a list of all the orders that are currently open.
    
    :param info: Will filter the results to get a specific value.
    :type info: Optional[str]
    :returns: Returns a list of dictionaries of key/value pairs for each order. If info parameter is provided,     a list of strings is returned where the strings are the value of the key that matches info.
    */
    url = urls.optionOrdersUrl(null, account_number);
    data = await requestGet(url, 'pagination');
    data = data.filter((item: any) => item['cancel_url'] !== null).map((item: any) => item);
    return filter_data(data, info);
}


export const get_all_open_crypto_orders = async (info: any = null): Promise<any> => {
    await checkLoggedIn();
    /*
    Returns a list of all the crypto orders that have been processed for the account.
    
    :param info: Will filter the results to get a specific value.
    :type info: Optional[str]
    :returns: Returns a list of dictionaries of key/value pairs for each option order. If info parameter is provided,     a list of strings is returned where the strings are the value of the key that matches info.
    */
    url = urls.cryptoOrdersUrl();
    data = await requestGet(url, 'pagination');
    data = data.filter((item: any) => item['cancel_url'] !== null).map((item: any) => item);
    return filter_data(data, info);
}


export const get_stock_order_info = async (orderID: any): Promise<any> => {
    await checkLoggedIn();
    /*
    Returns the information for a single order.
    
    :param orderID: The ID associated with the order. Can be found using get_all_orders(info=None) or get_all_orders(info=None).
    :type orderID: str
    :returns: Returns a list of dictionaries of key/value pairs for the order.
    */
    url = urls.ordersUrl(orderID);
    data = await requestGet(url);
    return data;
}


export const get_option_order_info = async (order_id: any): Promise<any> => {
    await checkLoggedIn();
    /*
    Returns the information for a single option order.
    
    :param order_id: The ID associated with the option order.
    :type order_id: str
    :returns: Returns a list of dictionaries of key/value pairs for the order.
    */
    url = urls.optionOrdersUrl(order_id);
    data = await requestGet(url);
    return data;
}


export const get_crypto_order_info = async (order_id: any): Promise<any> => {
    await checkLoggedIn();
    /*
    Returns the information for a single crypto order.
    
    :param order_id: The ID associated with the option order.
    :type order_id: str
    :returns: Returns a list of dictionaries of key/value pairs for the order.
    */
    url = urls.cryptoOrdersUrl(order_id);
    data = await requestGet(url);
    return data;
}


export const find_stock_orders = async (...args: any[]): Promise<any> => {
    await checkLoggedIn();
    /*
    Returns a list of orders that match the keyword parameters.
    
    :param arguments: Variable length of keyword arguments. EX. find_orders(symbol='FB',cancel=None,quantity=1)
    :type arguments: str
    :returns: Returns a list of orders.
    */
    url = urls.ordersUrl();
    data = await requestGet(url, 'pagination');
    if (args.length === 0) {
        return data;
    }
    for (let item of data) {
        item['quantity'] = String(Number(item['quantity']));
        item['cumulative_quantity'] = String(Number(item['cumulative_quantity']));
    }
    if (Object.keys(args).includes('symbol')) {
        args['instrument'] = get_instruments_by_symbols(args['symbol'], {info: 'url'})[0];
        delete args['symbol'];
    }
    if (Object.keys(args).includes('quantity')) {
        args['quantity'] = String(args['quantity']);
    }
    stop = (Object.keys(args).length - 1);
    list_of_orders = [];
    for (let item of data) {
        for (let [i, [key, value]] of Object.entries(args).entries()) {
            if (!(item.includes(key))) {
                console.log(error_argument_not_key_in_dictionary(key));
                return [null];
            }
            if (value !== item[key]) {
                break;
            }
            if (i === stop) {
                list_of_orders.push(item);
            }
        }
    }
    return list_of_orders;
}


export const cancel_stock_order = async (orderID: any): Promise<any> => {
    await checkLoggedIn();
    /*
    Cancels a specific order.
    
    :param orderID: The ID associated with the order. Can be found using get_all_stock_orders(info=None).
    :type orderID: str
    :returns: Returns the order information for the order that was cancelled.
    */
    url = urls.cancelUrl(orderID);
    data = await requestPost(url);
    if (data) {
        console.log((('Order ' + String(orderID)) + ' cancelled'));
    }
    return data;
}


export const cancel_option_order = async (orderID: any): Promise<any> => {
    await checkLoggedIn();
    /*
    Cancels a specific option order.
    
    :param orderID: The ID associated with the option order. Can be found using get_all_option_orders(info=None).
    :type orderID: str
    :returns: Returns the order information for the order that was cancelled.
    */
    url = urls.optionCancelUrl(orderID);
    data = await requestPost(url);
    if (data) {
        console.log((('Order ' + String(orderID)) + ' cancelled'));
    }
    return data;
}


export const cancel_crypto_order = async (orderID: any): Promise<any> => {
    await checkLoggedIn();
    /*
    Cancels a specific crypto order.
    
    :param orderID: The ID associated with the crypto order. Can be found using get_all_crypto_orders(info=None).
    :type orderID: str
    :returns: Returns the order information for the order that was cancelled.
    */
    url = urls.cryptoCancelUrl(orderID);
    data = await requestPost(url);
    if (data) {
        console.log((('Order ' + String(orderID)) + ' cancelled'));
    }
    return data;
}


export const cancel_all_stock_orders = async (account_number: any = null): Promise<any> => {
    await checkLoggedIn();
    /*
    Cancels all stock orders.
    
    :returns: The list of orders that were cancelled.
    */
    url = urls.ordersUrl(null, account_number);
    data = await requestGet(url, 'pagination');
    data = data.filter((item: any) => item['cancel'] !== null).map((item: any) => item);
    for (let item of data) {
        await requestPost(item['cancel']);
    }
    console.log('All Stock Orders Cancelled');
    return data;
}


export const cancel_all_option_orders = async (account_number: any = null): Promise<any> => {
    await checkLoggedIn();
    /*
    Cancels all option orders.
    
    :returns: Returns the order information for the orders that were cancelled.
    */
    url = urls.optionOrdersUrl(null, account_number);
    data = await requestGet(url, 'pagination');
    data = data.filter((item: any) => item['cancel_url'] !== null).map((item: any) => item);
    for (let item of data) {
        await requestPost(item['cancel_url']);
    }
    console.log('All Option Orders Cancelled');
    return data;
}


export const cancel_all_crypto_orders = async (): Promise<any> => {
    await checkLoggedIn();
    /*
    Cancels all crypto orders.
    
    :returns: Returns the order information for the orders that were cancelled.
    */
    url = urls.cryptoOrdersUrl();
    data = await requestGet(url, 'pagination');
    data = data.filter((item: any) => item['cancel_url'] !== null).map((item: any) => item);
    for (let item of data) {
        await requestPost(item['cancel_url']);
    }
    console.log('All Crypto Orders Cancelled');
    return data;
}


export const order_buy_market = async (symbol: any, quantity: any, account_number: any = null, timeInForce: string = 'gtc', extendedHours: boolean = false, jsonify: boolean = true): Promise<any> => {
    await checkLoggedIn();
    /*
    Submits a market order to be executed immediately.
    
    :param symbol: The stock ticker of the stock to purchase.
    :type symbol: str
    :param quantity: The number of stocks to buy.
    :type quantity: int
    :param account_number: the robinhood account number.
    :type account_number: Optional[str]
    :param timeInForce: Changes how long the order will be in effect for. 'gtc' = good until cancelled.     'gfd' = good for the day.
    :type timeInForce: Optional[str]
    :param extendedHours: Premium users only. Allows trading during extended hours. Should be true or false.
    :type extendedHours: Optional[str]
    :param jsonify: If set to False, function will return the request object which contains status code and headers.
    :type jsonify: Optional[str]
    :returns: Dictionary that contains information regarding the purchase of stocks,     such as the order id, the state of order (queued, confired, filled, failed, canceled, etc.),     the price, and the quantity.
    */
    return order(symbol, quantity, 'buy', null, null, account_number, timeInForce, extendedHours, jsonify);
}


export const order_buy_fractional_by_quantity = async (symbol: any, quantity: any, account_number: any = null, timeInForce: string = 'gfd', extendedHours: boolean = false, jsonify: boolean = true): Promise<any> => {
    await checkLoggedIn();
    /*
    Submits a market order to be executed immediately for fractional shares by specifying the amount that you want to trade.
    Good for share fractions up to 6 decimal places. Robinhood does not currently support placing limit, stop, or stop loss orders
    for fractional trades.
    
    :param symbol: The stock ticker of the stock to purchase.
    :type symbol: str
    :param quantity: The amount of the fractional shares you want to buy.
    :type quantity: float
    :param account_number: the robinhood account number.
    :type account_number: Optional[str]
    :param timeInForce: Changes how long the order will be in effect for. 'gfd' = good for the day.
    :type timeInForce: Optional[str]
    :param extendedHours: Premium users only. Allows trading during extended hours. Should be true or false.
    :type extendedHours: Optional[str]
    :param jsonify: If set to False, function will return the request object which contains status code and headers.
    :type jsonify: Optional[str]
    :returns: Dictionary that contains information regarding the purchase of stocks,     such as the order id, the state of order (queued, confired, filled, failed, canceled, etc.),     the price, and the quantity.
    */
    return order(symbol, quantity, 'buy', null, null, account_number, timeInForce, extendedHours, jsonify);
}


export const order_buy_fractional_by_price = async (symbol: any, amountInDollars: any, account_number: any = null, timeInForce: string = 'gfd', extendedHours: boolean = false, jsonify: boolean = true, market_hours: string = 'regular_hours'): Promise<any> => {
    await checkLoggedIn();
    /*
    Submits a market order to be executed immediately for fractional shares by specifying the amount in dollars that you want to trade.
    Good for share fractions up to 6 decimal places. Robinhood does not currently support placing limit, stop, or stop loss orders
    for fractional trades.
    
    :param symbol: The stock ticker of the stock to purchase.
    :type symbol: str
    :param amountInDollars: The amount in dollars of the fractional shares you want to buy.
    :type amountInDollars: float
    :param account_number: the robinhood account number.
    :type account_number: Optional[str]
    :param timeInForce: Changes how long the order will be in effect for. 'gfd' = good for the day.
    :type timeInForce: Optional[str]
    :param extendedHours: Premium users only. Allows trading during extended hours. Should be true or false.
    :type extendedHours: Optional[str]
    :param jsonify: If set to False, function will return the request object which contains status code and headers.
    :type jsonify: Optional[str]
    :returns: Dictionary that contains information regarding the purchase of stocks,     such as the order id, the state of order (queued, confired, filled, failed, canceled, etc.),     the price, and the quantity.
    */
    if (amountInDollars < 1) {
        console.log('ERROR: Fractional share price should meet minimum 1.00.');
        return null;
    }
    price = await get_latest_price(symbol, 'ask_price', extendedHours)[0];
    fractional_shares = (price === 0.00) ? 0 : round_price(amountInDollars / Number(price));
    return order(symbol, fractional_shares, 'buy', null, null, account_number, timeInForce, extendedHours, jsonify, market_hours);
}


export const order_buy_limit = async (symbol: any, quantity: any, limitPrice: any, account_number: any = null, timeInForce: string = 'gtc', extendedHours: boolean = false, jsonify: boolean = true): Promise<any> => {
    await checkLoggedIn();
    /*
    Submits a limit order to be executed once a certain price is reached.
    
    :param symbol: The stock ticker of the stock to purchase.
    :type symbol: str
    :param quantity: The number of stocks to buy.
    :type quantity: int
    :param limitPrice: The price to trigger the buy order.
    :type limitPrice: float
    :param account_number: the robinhood account number.
    :type account_number: Optional[str]
    :param timeInForce: Changes how long the order will be in effect for. 'gtc' = good until cancelled.     'gfd' = good for the day.
    :type timeInForce: Optional[str]
    :param extendedHours: Premium users only. Allows trading during extended hours. Should be true or false.
    :type extendedHours: Optional[str]
    :param jsonify: If set to False, function will return the request object which contains status code and headers.
    :type jsonify: Optional[str]
    :returns: Dictionary that contains information regarding the purchase of stocks,     such as the order id, the state of order (queued, confired, filled, failed, canceled, etc.),     the price, and the quantity.
    */
    return order(symbol, quantity, 'buy', limitPrice, null, account_number, timeInForce, extendedHours, jsonify);
}


export const order_buy_stop_loss = async (symbol: any, quantity: any, stopPrice: any, account_number: any = null, timeInForce: string = 'gtc', extendedHours: boolean = false, jsonify: boolean = true): Promise<any> => {
    await checkLoggedIn();
    /*
    Submits a stop order to be turned into a market order once a certain stop price is reached.
    
    :param symbol: The stock ticker of the stock to purchase.
    :type symbol: str
    :param quantity: The number of stocks to buy.
    :type quantity: int
    :param stopPrice: The price to trigger the market order.
    :type stopPrice: float
    :param account_number: the robinhood account number.
    :type account_number: Optional[str]
    :param timeInForce: Changes how long the order will be in effect for. 'gtc' = good until cancelled.     'gfd' = good for the day.
    :type timeInForce: Optional[str]
    :param extendedHours: Premium users only. Allows trading during extended hours. Should be true or false.
    :type extendedHours: Optional[str]
    :param jsonify: If set to False, function will return the request object which contains status code and headers.
    :type jsonify: Optional[str]
    :returns: Dictionary that contains information regarding the purchase of stocks,     such as the order id, the state of order (queued, confired, filled, failed, canceled, etc.),     the price, and the quantity.
    */
    return order(symbol, quantity, 'buy', null, stopPrice, account_number, timeInForce, extendedHours, jsonify);
}


export const order_buy_stop_limit = async (symbol: any, quantity: any, limitPrice: any, stopPrice: any, account_number: any = null, timeInForce: string = 'gtc', extendedHours: boolean = false, jsonify: boolean = true): Promise<any> => {
    await checkLoggedIn();
    /*
    Submits a stop order to be turned into a limit order once a certain stop price is reached.
    
    :param symbol: The stock ticker of the stock to purchase.
    :type symbol: str
    :param quantity: The number of stocks to buy.
    :type quantity: int
    :param limitPrice: The price to trigger the market order.
    :type limitPrice: float
    :param stopPrice: The price to trigger the limit order.
    :type stopPrice: float
    :param account_number: the robinhood account number.
    :type account_number: Optional[str]
    :param timeInForce: Changes how long the order will be in effect for. 'gtc' = good until cancelled.     'gfd' = good for the day.
    :type timeInForce: Optional[str]
    :param extendedHours: Premium users only. Allows trading during extended hours. Should be true or false.
    :type extendedHours: Optional[str]
    :param jsonify: If set to False, function will return the request object which contains status code and headers.
    :type jsonify: Optional[str]
    :returns: Dictionary that contains information regarding the purchase of stocks,     such as the order id, the state of order (queued, confired, filled, failed, canceled, etc.),     the price, and the quantity.
    */
    return order(symbol, quantity, 'buy', limitPrice, stopPrice, account_number, timeInForce, extendedHours, jsonify);
}


export const order_buy_trailing_stop = async (symbol: any, quantity: any, trailAmount: any, trailType: string = 'percentage', timeInForce: string = 'gtc', extendedHours: boolean = false, jsonify: boolean = true): Promise<any> => {
    await checkLoggedIn();
    /*
    Submits a trailing stop buy order to be turned into a market order when traling stop price reached.
    
    :param symbol: The stock ticker of the stock to buy.
    :type symbol: str
    :param quantity: The number of stocks to buy.
    :type quantity: int
    :param trailAmount: how much to trail by; could be percentage or dollar value depending on trailType
    :type trailAmount: float
    :param trailType: could be "amount" or "percentage"
    :type trailType: str
    :param timeInForce: Changes how long the order will be in effect for. 'gtc' = good until cancelled.     'gfd' = good for the day.
    :type timeInForce: Optional[str]
    :param extendedHours: Premium users only. Allows trading during extended hours. Should be true or false.
    :type extendedHours: Optional[str]
    :param jsonify: If set to False, function will return the request object which contains status code and headers.
    :type jsonify: Optional[str]
    :returns: Dictionary that contains information regarding the selling of stocks,     such as the order id, the state of order (queued, confired, filled, failed, canceled, etc.),     the price, and the quantity.
    
    :returns: Dictionary that contains information regarding the purchase of stocks,     such as the order id, the state of order (queued, confired, filled, failed, canceled, etc.),     the price, and the quantity.
    */
    return order_trailing_stop(symbol, quantity, 'buy', trailAmount, trailType, null, timeInForce, extendedHours, jsonify);
}


export const order_sell_market = async (symbol: any, quantity: any, account_number: any = null, timeInForce: string = 'gtc', extendedHours: boolean = false, jsonify: boolean = true): Promise<any> => {
    await checkLoggedIn();
    /*
    Submits a market order to be executed immediately.
    
    :param symbol: The stock ticker of the stock to sell.
    :type symbol: str
    :param quantity: The number of stocks to sell.
    :type quantity: int
    :param account_number: the robinhood account number.
    :type account_number: Optional[str]
    :param timeInForce: Changes how long the order will be in effect for. 'gtc' = good until cancelled.     'gfd' = good for the day.
    :type timeInForce: Optional[str]
    :param extendedHours: Premium users only. Allows trading during extended hours. Should be true or false.
    :type extendedHours: Optional[str]
    :param jsonify: If set to False, function will return the request object which contains status code and headers.
    :type jsonify: Optional[str]
    :returns: Dictionary that contains information regarding the selling of stocks,     such as the order id, the state of order (queued, confired, filled, failed, canceled, etc.),     the price, and the quantity.
    */
    return order(symbol, quantity, 'sell', null, null, account_number, timeInForce, extendedHours, jsonify);
}


export const order_sell_fractional_by_quantity = async (symbol: any, quantity: any, account_number: any = null, timeInForce: string = 'gfd', priceType: string = 'bid_price', extendedHours: boolean = false, jsonify: boolean = true, market_hours: string = 'regular_hours'): Promise<any> => {
    await checkLoggedIn();
    /*
    Submits a market order to be executed immediately for fractional shares by specifying the amount that you want to trade.
    Good for share fractions up to 6 decimal places. Robinhood does not currently support placing limit, stop, or stop loss orders
    for fractional trades.
    
    :param symbol: The stock ticker of the stock to purchase.
    :type symbol: str
    :param quantity: The amount of the fractional shares you want to buy.
    :type quantity: float
    :param account_number: the robinhood account number.
    :type account_number: Optional[str]
    :param timeInForce: Changes how long the order will be in effect for. 'gfd' = good for the day.
    :type timeInForce: Optional[str]
    :param extendedHours: Premium users only. Allows trading during extended hours. Should be true or false.
    :type extendedHours: Optional[str]
    :param jsonify: If set to False, function will return the request object which contains status code and headers.
    :type jsonify: Optional[str]
    :returns: Dictionary that contains information regarding the purchase of stocks,     such as the order id, the state of order (queued, confired, filled, failed, canceled, etc.),     the price, and the quantity.
    */
    return order(symbol, quantity, 'sell', null, null, account_number, timeInForce, extendedHours, jsonify, market_hours);
}


export const order_sell_fractional_by_price = async (symbol: any, amountInDollars: any, account_number: any = null, timeInForce: string = 'gfd', extendedHours: boolean = false, jsonify: boolean = true): Promise<any> => {
    await checkLoggedIn();
    /*
    Submits a market order to be executed immediately for fractional shares by specifying the amount in dollars that you want to trade.
    Good for share fractions up to 6 decimal places. Robinhood does not currently support placing limit, stop, or stop loss orders
    for fractional trades.
    
    :param symbol: The stock ticker of the stock to purchase.
    :type symbol: str
    :param amountInDollars: The amount in dollars of the fractional shares you want to buy.
    :type amountInDollars: float
    :param account_number: the robinhood account number.
    :type account_number: Optional[str]
    :param timeInForce: Changes how long the order will be in effect for. 'gfd' = good for the day.
    :type timeInForce: Optional[str]
    :param extendedHours: Premium users only. Allows trading during extended hours. Should be true or false.
    :type extendedHours: Optional[str]
    :param jsonify: If set to False, function will return the request object which contains status code and headers.
    :type jsonify: Optional[str]
    :returns: Dictionary that contains information regarding the purchase of stocks,     such as the order id, the state of order (queued, confired, filled, failed, canceled, etc.),     the price, and the quantity.
    */
    if (amountInDollars < 1) {
        console.log('ERROR: Fractional share price should meet minimum 1.00.');
        return null;
    }
    price = await get_latest_price(symbol, 'bid_price', extendedHours)[0];
    fractional_shares = (price === 0.00) ? 0 : round_price(amountInDollars / Number(price));
    return order(symbol, fractional_shares, 'sell', null, null, account_number, timeInForce, extendedHours, jsonify);
}


export const order_sell_limit = async (symbol: any, quantity: any, limitPrice: any, account_number: any = null, timeInForce: string = 'gtc', extendedHours: boolean = false, jsonify: boolean = true): Promise<any> => {
    await checkLoggedIn();
    /*
    Submits a limit order to be executed once a certain price is reached.
    
    :param symbol: The stock ticker of the stock to sell.
    :type symbol: str
    :param quantity: The number of stocks to sell.
    :type quantity: int
    :param limitPrice: The price to trigger the sell order.
    :type limitPrice: float
    :param account_number: the robinhood account number.
    :type account_number: Optional[str]
    :param timeInForce: Changes how long the order will be in effect for. 'gtc' = good until cancelled.     'gfd' = good for the day.
    :type timeInForce: Optional[str]
    :param extendedHours: Premium users only. Allows trading during extended hours. Should be true or false.
    :type extendedHours: Optional[str]
    :param jsonify: If set to False, function will return the request object which contains status code and headers.
    :type jsonify: Optional[str]
    :returns: Dictionary that contains information regarding the selling of stocks,     such as the order id, the state of order (queued, confired, filled, failed, canceled, etc.),     the price, and the quantity.
    */
    return order(symbol, quantity, 'sell', limitPrice, null, account_number, timeInForce, extendedHours, jsonify);
}


export const order_sell_stop_loss = async (symbol: any, quantity: any, stopPrice: any, account_number: any = null, timeInForce: string = 'gtc', extendedHours: boolean = false, jsonify: boolean = true): Promise<any> => {
    await checkLoggedIn();
    /*
    Submits a stop order to be turned into a market order once a certain stop price is reached.
    
    :param symbol: The stock ticker of the stock to sell.
    :type symbol: str
    :param quantity: The number of stocks to sell.
    :type quantity: int
    :param stopPrice: The price to trigger the market order.
    :type stopPrice: float
    :param account_number: the robinhood account number.
    :type account_number: Optional[str]
    :param timeInForce: Changes how long the order will be in effect for. 'gtc' = good until cancelled.     'gfd' = good for the day.
    :type timeInForce: Optional[str]
    :param extendedHours: Premium users only. Allows trading during extended hours. Should be true or false.
    :type extendedHours: Optional[str]
    :param jsonify: If set to False, function will return the request object which contains status code and headers.
    :type jsonify: Optional[str]
    :returns: Dictionary that contains information regarding the selling of stocks,     such as the order id, the state of order (queued, confired, filled, failed, canceled, etc.),     the price, and the quantity.
    */
    return order(symbol, quantity, 'sell', null, stopPrice, account_number, timeInForce, extendedHours, jsonify);
}


export const order_sell_stop_limit = async (symbol: any, quantity: any, limitPrice: any, stopPrice: any, account_number: any = null, timeInForce: string = 'gtc', extendedHours: boolean = false, jsonify: boolean = true): Promise<any> => {
    await checkLoggedIn();
    /*
    Submits a stop order to be turned into a limit order once a certain stop price is reached.
    
    :param symbol: The stock ticker of the stock to sell.
    :type symbol: str
    :param quantity: The number of stocks to sell.
    :type quantity: int
    :param limitPrice: The price to trigger the market order.
    :type limitPrice: float
    :param stopPrice: The price to trigger the limit order.
    :type stopPrice: float
    :param account_number: the robinhood account number.
    :type account_number: Optional[str]
    :param timeInForce: Changes how long the order will be in effect for. 'gtc' = good until cancelled.     'gfd' = good for the day.
    :type timeInForce: Optional[str]
    :param extendedHours: Premium users only. Allows trading during extended hours. Should be true or false.
    :type extendedHours: Optional[str]
    :param jsonify: If set to False, function will return the request object which contains status code and headers.
    :type jsonify: Optional[str]
    :returns: Dictionary that contains information regarding the selling of stocks,     such as the order id, the state of order (queued, confired, filled, failed, canceled, etc.),     the price, and the quantity.
    */
    return order(symbol, quantity, 'sell', limitPrice, stopPrice, account_number, timeInForce, extendedHours, jsonify);
}


export const order_sell_trailing_stop = async (symbol: any, quantity: any, trailAmount: any, trailType: string = 'percentage', timeInForce: string = 'gtc', extendedHours: boolean = false, jsonify: boolean = true): Promise<any> => {
    await checkLoggedIn();
    /*
    Submits a trailing stop sell order to be turned into a market order when traling stop price reached.
    
    :param symbol: The stock ticker of the stock to sell.
    :type symbol: str
    :param quantity: The number of stocks to sell.
    :type quantity: int
    :param trailAmount: how much to trail by; could be percentage or dollar value depending on trailType
    :type trailAmount: float
    :param trailType: could be "amount" or "percentage"
    :type trailType: str
    :param timeInForce: Changes how long the order will be in effect for. 'gtc' = good until cancelled.     'gfd' = good for the day.
    :type timeInForce: Optional[str]
    :param extendedHours: Premium users only. Allows trading during extended hours. Should be true or false.
    :type extendedHours: Optional[str]
    :param jsonify: If set to False, function will return the request object which contains status code and headers.
    :type jsonify: Optional[str]
    :returns: Dictionary that contains information regarding the selling of stocks,     such as the order id, the state of order (queued, confired, filled, failed, canceled, etc.),     the price, and the quantity.
    
    :returns: Dictionary that contains information regarding the purchase of stocks,     such as the order id, the state of order (queued, confired, filled, failed, canceled, etc.),     the price, and the quantity.
    */
    return order_trailing_stop(symbol, quantity, 'sell', trailAmount, trailType, null, timeInForce, extendedHours, jsonify);
}


export const order_trailing_stop = async (symbol: any, quantity: any, side: any, trailAmount: any, trailType: string = 'percentage', account_number: any = null, timeInForce: string = 'gtc', extendedHours: boolean = false, jsonify: boolean = true): Promise<any> => {
    await checkLoggedIn();
    /*
    Submits a trailing stop order to be turned into a market order when traling stop price reached.
    
    :param symbol: The stock ticker of the stock to trade.
    :type symbol: str
    :param quantity: The number of stocks to trade.
    :type quantity: int
    :param side: buy or sell
    :type side: str
    :param trailAmount: how much to trail by; could be percentage or dollar value depending on trailType
    :type trailAmount: float
    :param trailType: could be "amount" or "percentage"
    :type trailType: str
    :param account_number: the robinhood account number.
    :type account_number: Optional[str]
    :param timeInForce: Changes how long the order will be in effect for. 'gtc' = good until cancelled.     'gfd' = good for the day.
    :type timeInForce: Optional[str]
    :param extendedHours: Premium users only. Allows trading during extended hours. Should be true or false.
    :type extendedHours: Optional[str]
    :param jsonify: If set to False, function will return the request object which contains status code and headers.
    :type jsonify: Optional[str]
    :returns: Dictionary that contains information regarding the purchase of stocks,     such as the order id, the state of order (queued, confired, filled, failed, canceled, etc.),     the price, and the quantity.
    */
    try {
        symbol = symbol.toUpperCase().trim();
        var trailAmountNum = Number(trailAmount);
        trailAmount = String(round_price(trailAmountNum));
    }
    catch (message) {
        console.log(message);
        return null;
    }
    let stock_price = round_price(await get_latest_price(symbol, extendedHours)[0]);
    percentage = 0;
    try {
        if (trailType === 'amount') {
            margin = trailAmount;
        }
        else {
            margin = ((Number(stock_price) * trailAmountNum) * 0.01);
            percentage = trailAmount;
        }
    }
    catch (e) {
        console.log('ERROR: ' + String(e));
        return null;
    }
    stopPrice = (side === "buy") ? (Number(stock_price) + margin) : (Number(stock_price) - margin);
    stopPrice = round_price(stopPrice);
    payload = {
    'account': load_account_profile({account_number: account_number, info: 'url'}),
    'instrument': get_instruments_by_symbols(symbol, {info: 'url'})[0],
    'symbol': symbol,
    'quantity': quantity,
    'ref_id': String(uuidv4()),
    'type': 'market',
    'stop_price': stopPrice,
    'time_in_force': timeInForce,
    'trigger': 'stop',
    'side': side,
    'extended_hours': extendedHours
};
    if (side === 'buy') {
        payload['price'] = round_price((stopPrice * 1.05));
    }
    if (trailType === 'amount') {
        payload['trailing_peg'] = {
    'type': 'price',
    'price': {
    'amount': trailAmount,
    'currency_code': 'USD'
}
};
    }
    else {
        payload['trailing_peg'] = {
    'type': 'percentage',
    'percentage': String(percentage)
};
    }
    url = urls.ordersUrl(null, account_number);
    data = await requestPost(url, payload, jsonify);
    return data;
}


export const order = async (symbol: any, quantity: any, side: any, limitPrice: any = null, stopPrice: any = null, account_number: any = null, timeInForce: string = 'gtc', extendedHours: boolean = false, jsonify: boolean = true, market_hours: string = 'regular_hours'): Promise<any> => {
    await checkLoggedIn();
    /*
    A generic order function.
    
    :param symbol: The stock ticker of the stock to sell.
    :type symbol: str
    :param quantity: The number of stocks to sell.
    :type quantity: int
    :param side: Either 'buy' or 'sell'
    :type side: str
    :param limitPrice: The price to trigger the market order.
    :type limitPrice: float
    :param stopPrice: The price to trigger the limit or market order.
    :type stopPrice: float
    :param account_number: the robinhood account number.
    :type account_number: Optional[str]
    :param timeInForce: Changes how long the order will be in effect for. 'gtc' = good until cancelled.     'gfd' = good for the day.
    :type timeInForce: str
    :param extendedHours: Premium users only. Allows trading during extended hours. Should be true or false.
    :type extendedHours: Optional[str]
    :param jsonify: If set to False, function will return the request object which contains status code and headers.
    :type jsonify: Optional[str]
    :returns: Dictionary that contains information regarding the purchase or selling of stocks,     such as the order id, the state of order (queued, confired, filled, failed, canceled, etc.),     the price, and the quantity.
    */
    try {
        symbol = symbol.toUpperCase().trim();
    }
    catch (message) {
        console.log(message);
        return null;
    }
    orderType = 'market';
    trigger = 'immediate';
    if (side === 'buy') {
        priceType = 'ask_price';
    }
    else {
        priceType = 'bid_price';
    }
    if ((limitPrice && stopPrice)) {
        price = round_price(limitPrice);
        stopPrice = round_price(stopPrice);
        orderType = 'limit';
        trigger = 'stop';
    }
    else if (limitPrice) {
        price = round_price(limitPrice);
        orderType = 'limit';
    }
    else if (stopPrice) {
        stopPrice = round_price(stopPrice);
        if (side === 'buy') {
            price = stopPrice;
        }
        else {
            price = null;
        }
        trigger = 'stop';
    }
    else {
        price = round_price(await get_latest_price(symbol, priceType, extendedHours)[0]);
    }
    payload = {
    'account': load_account_profile({account_number: account_number, info: 'url'}),
    'instrument': get_instruments_by_symbols(symbol, {info: 'url'})[0],
    'symbol': symbol,
    'price': price,
    'ask_price': round_price(await get_latest_price(symbol, 'ask_price', extendedHours)[0]),
    'bid_ask_timestamp': new Date().toISOString(),
    'bid_price': round_price(await get_latest_price(symbol, 'bid_price', extendedHours)[0]),
    'quantity': quantity,
    'ref_id': String(uuidv4()),
    'type': orderType,
    'stop_price': stopPrice,
    'time_in_force': timeInForce,
    'trigger': trigger,
    'side': side,
    'market_hours': market_hours,
    'extended_hours': extendedHours,
    'order_form_version': 4
};
    if (orderType === 'market') {
        if (trigger !== 'stop') {
            delete payload['stop_price'];
        }
    }
    if (market_hours === 'regular_hours') {
        if (side === 'buy') {
            payload['preset_percent_limit'] = '0.05';
            payload['type'] = 'limit';
        }
        else if ((orderType === 'market' && side === 'sell')) {
            delete payload['price'];
        }
    }
    else if (['extended_hours', 'all_day_hours'].includes(market_hours)) {
        payload['type'] = 'limit';
        payload['quantity'] = parseInt(payload['quantity']);
    }
    url = urls.ordersUrl(null, account_number);
    data = await requestPost(url, payload, jsonify);
    return data;
}


export const order_option_credit_spread = async (price: any, symbol: any, quantity: any, spread: any, timeInForce: string = 'gtc', account_number: any = null, jsonify: boolean = true): Promise<any> => {
    await checkLoggedIn();
    /*
    Submits a limit order for an option credit spread.
    
    :param price: The limit price to trigger a sell of the option.
    :type price: float
    :param symbol: The stock ticker of the stock to trade.
    :type symbol: str
    :param quantity: The number of options to sell.
    :type quantity: int
    :param spread: A dictionary of spread options with the following keys: 
    
        - expirationDate: The expiration date of the option in 'YYYY-MM-DD' format.
    
        - strike: The strike price of the option.
    
        - optionType: This should be 'call' or 'put'.
    
        - effect: This should be 'open' or 'close'.
    
        - action: This should be 'buy' or 'sell'.
    :type spread: dict
    :param timeInForce: Changes how long the order will be in effect for.      'gtc' = good until cancelled.      'gfd' = good for the day. 'ioc' = immediate or cancel. 'opg' = execute at opening.
    :type timeInForce: Optional[str]
    :param account_number: the robinhood account number.
    :type account_number: Optional[str]
    :param jsonify: If set to False, function will return the request object which contains status code and headers.
    :type jsonify: Optional[str]
    :returns: Dictionary that contains information regarding the trading of options,     such as the order id, the state of order (queued, confired, filled, failed, canceled, etc.),     the price, and the quantity.
    */
    return order_option_spread('credit', price, symbol, quantity, spread, timeInForce, account_number, jsonify);
}


export const order_option_debit_spread = async (price: any, symbol: any, quantity: any, spread: any, timeInForce: string = 'gtc', account_number: any = null, jsonify: boolean = true): Promise<any> => {
    await checkLoggedIn();
    /*
    Submits a limit order for an option debit spread.
    
    :param price: The limit price to trigger a sell of the option.
    :type price: float
    :param symbol: The stock ticker of the stock to trade.
    :type symbol: str
    :param quantity: The number of options to sell.
    :type quantity: int
    :param spread: A dictionary of spread options with the following keys: 
    
        - expirationDate: The expiration date of the option in 'YYYY-MM-DD' format.
    
        - strike: The strike price of the option.
    
        - optionType: This should be 'call' or 'put'.
    
        - effect: This should be 'open' or 'close'.
    
        - action: This should be 'buy' or 'sell'.
    :type spread: dict
    :param timeInForce: Changes how long the order will be in effect for.
     'gtc' = good until cancelled.      'gfd' = good for the day. 'ioc' = immediate or cancel. 'opg' execute at opening.
    :type timeInForce: Optional[str]
    :param account_number: the robinhood account number.
    :type account_number: Optional[str]
    :param jsonify: If set to False, function will return the request object which contains status code and headers.
    :type jsonify: Optional[str]
    :returns: Dictionary that contains information regarding the trading of options,     such as the order id, the state of order (queued, confired, filled, failed, canceled, etc.),     the price, and the quantity.
    */
    return order_option_spread('debit', price, symbol, quantity, spread, timeInForce, account_number, jsonify);
}


export const order_option_spread = async (direction: any, price: any, symbol: any, quantity: any, spread: any, account_number: any = null, timeInForce: string = 'gtc', jsonify: boolean = true): Promise<any> => {
    await checkLoggedIn();
    /*
    Submits a limit order for an option spread. i.e. place a debit / credit spread
    
    :param direction: Can be "credit" or "debit".
    :type direction: str
    :param price: The limit price to trigger a trade of the option.
    :type price: float
    :param symbol: The stock ticker of the stock to trade.
    :type symbol: str
    :param quantity: The number of options to trade.
    :type quantity: int
    :param spread: A dictionary of spread options with the following keys: 
    
        - expirationDate: The expiration date of the option in 'YYYY-MM-DD' format.
    
        - strike: The strike price of the option.
    
        - optionType: This should be 'call' or 'put'.
    
        - effect: This should be 'open' or 'close'.
    
        - action: This should be 'buy' or 'sell'.
    :type spread: dict
    :param account_number: the robinhood account number.
    :type account_number: Optional[str]
    :param timeInForce: Changes how long the order will be in effect for.
     'gtc' = good until cancelled.      'gfd' = good for the day. 'ioc' = immediate or cancel. 'opg' execute at opening.
    :type timeInForce: Optional[str]
    :param jsonify: If set to False, function will return the request object which contains status code and headers.
    :type jsonify: Optional[str]
    :returns: Dictionary that contains information regarding the trading of options,     such as the order id, the state of order (queued, confired, filled, failed, canceled, etc.),     the price, and the quantity.
    */
    try {
        symbol = symbol.toUpperCase().trim();
    }
    catch (message) {
        console.log(message);
        return null;
    }
    legs = [];
    for (let each of spread) {
        optionID = id_for_option(symbol, each['expirationDate'], each['strike'], each['optionType']);
        legs.push({
    'position_effect': each['effect'],
    'side': each['action'],
    'ratio_quantity': each['ratio_quantity'],
    'option': urls.optionInstrumentsUrl(optionID)
});
    }
    payload = {
    'account': load_account_profile({account_number: account_number, info: 'url'}),
    'direction': direction,
    'time_in_force': timeInForce,
    'legs': legs,
    'type': 'limit',
    'trigger': 'immediate',
    'price': price,
    'quantity': quantity,
    'override_day_trade_checks': false,
    'override_dtbp_checks': false,
    'ref_id': String(uuidv4())
};
    url = urls.optionOrdersUrl(null, account_number);
    data = await requestPost(url, payload, jsonify);
    return data;
}


export const order_buy_option_limit = async (positionEffect: any, creditOrDebit: any, price: any, symbol: any, quantity: any, expirationDate: any, strike: any, optionType: string = 'both', account_number: any = null, timeInForce: string = 'gtc', jsonify: boolean = true): Promise<any> => {
    await checkLoggedIn();
    /*
    Submits a limit order for an option. i.e. place a long call or a long put.
    
    :param positionEffect: Either 'open' for a buy to open effect or 'close' for a buy to close effect.
    :type positionEffect: str
    :param creditOrDebit: Either 'debit' or 'credit'.
    :type creditOrDebit: str
    :param price: The limit price to trigger a buy of the option.
    :type price: float
    :param symbol: The stock ticker of the stock to trade.
    :type symbol: str
    :param quantity: The number of options to buy.
    :type quantity: int
    :param expirationDate: The expiration date of the option in 'YYYY-MM-DD' format.
    :type expirationDate: str
    :param strike: The strike price of the option.
    :type strike: float
    :param optionType: This should be 'call' or 'put'
    :type optionType: str
    :param account_number: the robinhood account number.
    :type account_number: Optional[str]
    :param timeInForce: Changes how long the order will be in effect for. 'gtc' = good until cancelled.     'gfd' = good for the day. 'ioc' = immediate or cancel. 'opg' execute at opening.
    :type timeInForce: Optional[str]
    :param jsonify: If set to False, function will return the request object which contains status code and headers.
    :type jsonify: Optional[str]
    :returns: Dictionary that contains information regarding the buying of options,     such as the order id, the state of order (queued, confired, filled, failed, canceled, etc.),     the price, and the quantity.
    */
    try {
        symbol = symbol.toUpperCase().trim();
    }
    catch (message) {
        console.log(message);
        return null;
    }
    optionID = id_for_option(symbol, expirationDate, strike, optionType);
    payload = {
    'account': load_account_profile({account_number: account_number, info: 'url'}),
    'direction': creditOrDebit,
    'time_in_force': timeInForce,
    'legs': [{
    'position_effect': positionEffect,
    'side': 'buy',
    'ratio_quantity': 1,
    'option': urls.optionInstrumentsUrl(optionID)
}],
    'type': 'limit',
    'trigger': 'immediate',
    'price': price,
    'quantity': quantity,
    'override_day_trade_checks': false,
    'override_dtbp_checks': false,
    'ref_id': String(uuidv4())
};
    url = urls.optionOrdersUrl(null, account_number);
    data = await requestPost(url, payload, jsonify);
    return data;
}


export const order_buy_option_stop_limit = async (positionEffect: any, creditOrDebit: any, limitPrice: any, stopPrice: any, symbol: any, quantity: any, expirationDate: any, strike: any, optionType: string = 'both', account_number: any = null, timeInForce: string = 'gtc', jsonify: boolean = true): Promise<any> => {
    await checkLoggedIn();
    /*
    Submits a stop order to be turned into a limit order once a certain stop price is reached.
    
    :param positionEffect: Either 'open' for a buy to open effect or 'close' for a buy to close effect.
    :type positionEffect: str
    :param creditOrDebit: Either 'debit' or 'credit'.
    :type creditOrDebit: str
    :param limitPrice: The limit price to trigger a buy of the option.
    :type limitPrice: float
    :param stopPrice: The price to trigger the limit order.
    :type stopPrice: float
    :param symbol: The stock ticker of the stock to trade.
    :type symbol: str
    :param quantity: The number of options to buy.
    :type quantity: int
    :param expirationDate: The expiration date of the option in 'YYYY-MM-DD' format.
    :type expirationDate: str
    :param strike: The strike price of the option.
    :type strike: float
    :param optionType: This should be 'call' or 'put'
    :type optionType: str
    :param account_number: the robinhood account number.
    :type account_number: Optional[str]
    :param timeInForce: Changes how long the order will be in effect for. 'gtc' = good until cancelled.     'gfd' = good for the day. 'ioc' = immediate or cancel. 'opg' execute at opening.
    :type timeInForce: Optional[str]
    :param jsonify: If set to False, function will return the request object which contains status code and headers.
    :type jsonify: Optional[str]
    :returns: Dictionary that contains information regarding the buying of options,     such as the order id, the state of order (queued, confired, filled, failed, canceled, etc.),     the price, and the quantity.
    */
    try {
        symbol = symbol.toUpperCase().trim();
    }
    catch (message) {
        console.log(message);
        return null;
    }
    optionID = id_for_option(symbol, expirationDate, strike, optionType);
    payload = {
    'account': load_account_profile({account_number: account_number, info: 'url'}),
    'direction': creditOrDebit,
    'time_in_force': timeInForce,
    'legs': [{
    'position_effect': positionEffect,
    'side': 'buy',
    'ratio_quantity': 1,
    'option': urls.optionInstrumentsUrl(optionID)
}],
    'type': 'limit',
    'trigger': 'stop',
    'price': limitPrice,
    'stop_price': stopPrice,
    'quantity': quantity,
    'override_day_trade_checks': false,
    'override_dtbp_checks': false,
    'ref_id': String(uuidv4())
};
    url = urls.optionOrdersUrl(null, account_number);
    data = await requestPost(url, payload, jsonify);
    return data;
}


export const order_sell_option_stop_limit = async (positionEffect: any, creditOrDebit: any, limitPrice: any, stopPrice: any, symbol: any, quantity: any, expirationDate: any, strike: any, optionType: string = 'both', account_number: any = null, timeInForce: string = 'gtc', jsonify: boolean = true): Promise<any> => {
    /*
    Submits a stop order to be turned into a limit order once a certain stop price is reached.
    
    :param positionEffect: Either 'open' for a buy to open effect or 'close' for a buy to close effect.
    :type positionEffect: str
    :param creditOrDebit: Either 'debit' or 'credit'.
    :type creditOrDebit: str
    :param limitPrice: The limit price to trigger a buy of the option.
    :type limitPrice: float
    :param stopPrice: The price to trigger the limit order.
    :type stopPrice: float
    :param symbol: The stock ticker of the stock to trade.
    :type symbol: str
    :param quantity: The number of options to buy.
    :type quantity: int
    :param expirationDate: The expiration date of the option in 'YYYY-MM-DD' format.
    :type expirationDate: str
    :param strike: The strike price of the option.
    :type strike: float
    :param optionType: This should be 'call' or 'put'
    :type optionType: str
    :param account_number: the robinhood account number.
    :type account_number: Optional[str]
    :param timeInForce: Changes how long the order will be in effect for. 'gtc' = good until cancelled.     'gfd' = good for the day. 'ioc' = immediate or cancel. 'opg' execute at opening.
    :type timeInForce: Optional[str]
    :param jsonify: If set to False, function will return the request object which contains status code and headers.
    :type jsonify: Optional[str]
    :returns: Dictionary that contains information regarding the buying of options,     such as the order id, the state of order (queued, confired, filled, failed, canceled, etc.),     the price, and the quantity.
    */
    try {
        symbol = symbol.toUpperCase().trim();
    }
    catch (message) {
        console.log(message);
        return null;
    }
    optionID = id_for_option(symbol, expirationDate, strike, optionType);
    payload = {
    'account': load_account_profile({account_number: account_number, info: 'url'}),
    'direction': creditOrDebit,
    'time_in_force': timeInForce,
    'legs': [{
    'position_effect': positionEffect,
    'side': 'sell',
    'ratio_quantity': 1,
    'option': urls.optionInstrumentsUrl(optionID)
}],
    'type': 'limit',
    'trigger': 'stop',
    'price': limitPrice,
    'stop_price': stopPrice,
    'quantity': quantity,
    'override_day_trade_checks': false,
    'override_dtbp_checks': false,
    'ref_id': String(uuidv4())
};
    url = urls.optionOrdersUrl(null, account_number);
    data = await requestPost(url, payload, jsonify);
    return data;
}


export const order_sell_option_limit = async (positionEffect: any, creditOrDebit: any, price: any, symbol: any, quantity: any, expirationDate: any, strike: any, optionType: string = 'both', account_number: any = null, timeInForce: string = 'gtc', jsonify: boolean = true): Promise<any> => {
    await checkLoggedIn();
    /*
    Submits a limit order for an option. i.e. place a short call or a short put.
    
    :param positionEffect: Either 'open' for a sell to open effect or 'close' for a sell to close effect.
    :type positionEffect: str
    :param creditOrDebit: Either 'debit' or 'credit'.
    :type creditOrDebit: str
    :param price: The limit price to trigger a sell of the option.
    :type price: float
    :param symbol: The stock ticker of the stock to trade.
    :type symbol: str
    :param quantity: The number of options to sell.
    :type quantity: int
    :param expirationDate: The expiration date of the option in 'YYYY-MM-DD' format.
    :type expirationDate: str
    :param strike: The strike price of the option.
    :type strike: float
    :param optionType: This should be 'call' or 'put'
    :type optionType: str
    :param account_number: the robinhood account number.
    :type account_number: Optional[str]
    :param timeInForce: Changes how long the order will be in effect for. 'gtc' = good until cancelled.     'gfd' = good for the day. 'ioc' = immediate or cancel. 'opg' execute at opening.
    :type timeInForce: Optional[str]
    :param jsonify: If set to False, function will return the request object which contains status code and headers.
    :type jsonify: Optional[str]
    :returns: Dictionary that contains information regarding the selling of options,     such as the order id, the state of order (queued, confired, filled, failed, canceled, etc.),     the price, and the quantity.
    */
    try {
        symbol = symbol.toUpperCase().trim();
    }
    catch (message) {
        console.log(message);
        return null;
    }
    optionID = id_for_option(symbol, expirationDate, strike, optionType);
    payload = {
    'account': load_account_profile({account_number: account_number, info: 'url'}),
    'direction': creditOrDebit,
    'time_in_force': timeInForce,
    'legs': [{
    'position_effect': positionEffect,
    'side': 'sell',
    'ratio_quantity': 1,
    'option': urls.optionInstrumentsUrl(optionID)
}],
    'type': 'limit',
    'trigger': 'immediate',
    'price': price,
    'quantity': quantity,
    'override_day_trade_checks': false,
    'override_dtbp_checks': false,
    'ref_id': String(uuidv4())
};
    url = urls.optionOrdersUrl(null, account_number);
    data = await requestPost(url, payload, jsonify);
    return data;
}


export const order_buy_crypto_by_price = async (symbol: any, amountInDollars: any, timeInForce: string = 'gtc', jsonify: boolean = true): Promise<any> => {
    await checkLoggedIn();
    /*
    Submits a market order for a crypto by specifying the amount in dollars that you want to trade.
    Good for share fractions up to 8 decimal places.
    
    :param symbol: The crypto ticker of the crypto to trade.
    :type symbol: str
    :param amountInDollars: The amount in dollars of the crypto you want to buy.
    :type amountInDollars: float
    :param timeInForce: Changes how long the order will be in effect for. 'gtc' = good until cancelled.
    :type timeInForce: Optional[str]
    :param jsonify: If set to False, function will return the request object which contains status code and headers.
    :type jsonify: Optional[str]
    :returns: Dictionary that contains information regarding the buying of crypto,     such as the order id, the state of order (queued, confired, filled, failed, canceled, etc.),     the price, and the quantity.
    */
    return order_crypto(symbol, 'buy', amountInDollars, 'price', null, timeInForce, jsonify);
}


export const order_buy_crypto_by_quantity = async (symbol: any, quantity: any, timeInForce: string = 'gtc', jsonify: boolean = true): Promise<any> => {
    await checkLoggedIn();
    /*
    Submits a market order for a crypto by specifying the decimal amount of shares to buy.
    Good for share fractions up to 8 decimal places.
    
    :param symbol: The crypto ticker of the crypto to trade.
    :type symbol: str
    :param quantity: The decimal amount of shares to buy.
    :type quantity: float
    :param timeInForce: Changes how long the order will be in effect for. 'gtc' = good until cancelled.
    :type timeInForce: Optional[str]
    :param jsonify: If set to False, function will return the request object which contains status code and headers.
    :type jsonify: Optional[str]
    :returns: Dictionary that contains information regarding the buying of crypto,     such as the order id, the state of order (queued, confired, filled, failed, canceled, etc.),     the price, and the quantity.
    */
    return order_crypto(symbol, 'buy', quantity, 'quantity', null, timeInForce, jsonify);
}


export const order_buy_crypto_limit = async (symbol: any, quantity: any, limitPrice: any, timeInForce: string = 'gtc', jsonify: boolean = true): Promise<any> => {
    await checkLoggedIn();
    /*
    Submits a limit order for a crypto by specifying the decimal amount of shares to buy.
    Good for share fractions up to 8 decimal places.
    
    :param symbol: The crypto ticker of the crypto to trade.
    :type symbol: str
    :param quantity: The decimal amount of shares to buy.
    :type quantity: float
    :param limitPrice: The limit price to set for the crypto.
    :type limitPrice: float
    :param timeInForce: Changes how long the order will be in effect for. 'gtc' = good until cancelled.
    :type timeInForce: Optional[str]
    :param jsonify: If set to False, function will return the request object which contains status code and headers.
    :type jsonify: Optional[str]
    :returns: Dictionary that contains information regarding the buying of crypto,     such as the order id, the state of order (queued, confired, filled, failed, canceled, etc.),     the price, and the quantity.
    */
    return order_crypto(symbol, 'buy', quantity, 'quantity', limitPrice, timeInForce, jsonify);
}


export const order_buy_crypto_limit_by_price = async (symbol: any, amountInDollars: any, limitPrice: any, timeInForce: string = 'gtc', jsonify: boolean = true): Promise<any> => {
    await checkLoggedIn();
    /*
    Submits a limit order for a crypto by specifying the decimal price to buy.
    Good for share fractions up to 8 decimal places.
    
    :param symbol: The crypto ticker of the crypto to trade.
    :type symbol: str
    :param amountInDollars: The amount in dollars of the crypto you want to buy.
    :type amountInDollars: float
    :param limitPrice: The limit price to set for the crypto.
    :type limitPrice: float
    :param timeInForce: Changes how long the order will be in effect for. 'gtc' = good until cancelled.
    :type timeInForce: Optional[str]
    :param jsonify: If set to False, function will return the request object which contains status code and headers.
    :type jsonify: Optional[str]
    :returns: Dictionary that contains information regarding the buying of crypto,     such as the order id, the state of order (queued, confired, filled, failed, canceled, etc.),     the price, and the quantity.
    */
    return order_crypto(symbol, 'buy', amountInDollars, 'price', limitPrice, timeInForce, jsonify);
}


export const order_sell_crypto_by_price = async (symbol: any, amountInDollars: any, timeInForce: string = 'gtc', jsonify: boolean = true): Promise<any> => {
    await checkLoggedIn();
    /*
    Submits a market order for a crypto by specifying the amount in dollars that you want to trade.
    Good for share fractions up to 8 decimal places.
    
    :param symbol: The crypto ticker of the crypto to trade.
    :type symbol: str
    :param amountInDollars: The amount in dollars of the crypto you want to sell.
    :type amountInDollars: float
    :param timeInForce: Changes how long the order will be in effect for. 'gtc' = good until cancelled.
    :type timeInForce: Optional[str]
    :param jsonify: If set to False, function will return the request object which contains status code and headers.
    :type jsonify: Optional[str]
    :returns: Dictionary that contains information regarding the selling of crypto,     such as the order id, the state of order (queued, confired, filled, failed, canceled, etc.),     the price, and the quantity.
    */
    return order_crypto(symbol, 'sell', amountInDollars, 'price', null, timeInForce, jsonify);
}


export const order_sell_crypto_by_quantity = async (symbol: any, quantity: any, timeInForce: string = 'gtc', jsonify: boolean = true): Promise<any> => {
    await checkLoggedIn();
    /*
    Submits a market order for a crypto by specifying the decimal amount of shares to buy.
    Good for share fractions up to 8 decimal places.
    
    :param symbol: The crypto ticker of the crypto to trade.
    :type symbol: str
    :param quantity: The decimal amount of shares to sell.
    :type quantity: float
    :param timeInForce: Changes how long the order will be in effect for. 'gtc' = good until cancelled.
    :type timeInForce: Optional[str]
    :param jsonify: If set to False, function will return the request object which contains status code and headers.
    :type jsonify: Optional[str]
    :returns: Dictionary that contains information regarding the selling of crypto,     such as the order id, the state of order (queued, confired, filled, failed, canceled, etc.),     the price, and the quantity.
    */
    return order_crypto(symbol, 'sell', quantity, 'quantity', null, timeInForce, jsonify);
}


export const order_sell_crypto_limit = async (symbol: any, quantity: any, limitPrice: any, timeInForce: string = 'gtc', jsonify: boolean = true): Promise<any> => {
    await checkLoggedIn();
    /*
    Submits a limit order for a crypto by specifying the decimal amount of shares to sell.
    Good for share fractions up to 8 decimal places.
    
    :param symbol: The crypto ticker of the crypto to trade.
    :type symbol: str
    :param quantity: The decimal amount of shares to sell.
    :type quantity: float
    :param limitPrice: The limit price to set for the crypto.
    :type limitPrice: float
    :param timeInForce: Changes how long the order will be in effect for. 'gtc' = good until cancelled.
    :type timeInForce: Optional[str]
    :param jsonify: If set to False, function will return the request object which contains status code and headers.
    :type jsonify: Optional[str]
    :returns: Dictionary that contains information regarding the selling of crypto,     such as the order id, the state of order (queued, confired, filled, failed, canceled, etc.),     the price, and the quantity.
    */
    return order_crypto(symbol, 'sell', quantity, 'quantity', limitPrice, timeInForce, jsonify);
}


export const order_sell_crypto_limit_by_price = async (symbol: any, amountInDollars: any, limitPrice: any, timeInForce: string = 'gtc', jsonify: boolean = true): Promise<any> => {
    await checkLoggedIn();
    /*
    Submits a limit order for a crypto by specifying the decimal price to sell.
    Good for share fractions up to 8 decimal places.
    
    :param symbol: The crypto ticker of the crypto to trade.
    :type symbol: str
    :param amountInDollars: The amount in dollars of the crypto you want to sell.
    :type amountInDollars: float
    :param limitPrice: The limit price to set for the crypto.
    :type limitPrice: float
    :param timeInForce: Changes how long the order will be in effect for. 'gtc' = good until cancelled.
    :type timeInForce: Optional[str]
    :param jsonify: If set to False, function will return the request object which contains status code and headers.
    :type jsonify: Optional[str]
    :returns: Dictionary that contains information regarding the buying of crypto,     such as the order id, the state of order (queued, confired, filled, failed, canceled, etc.),     the price, and the quantity.
    */
    return order_crypto(symbol, 'sell', amountInDollars, 'price', limitPrice, timeInForce, jsonify);
}


export const order_crypto = async (symbol: any, side: any, quantityOrPrice: any, amountIn: string = 'quantity', limitPrice: any = null, timeInForce: string = 'gtc', jsonify: boolean = true): Promise<any> => {
    await checkLoggedIn();
    /*
    Submits an order for a crypto.
    
    :param symbol: The crypto ticker of the crypto to trade.
    :type symbol: str
    :param side: Either 'buy' or 'sell'
    :type side: str
    :param quantityOrPrice: Either the decimal price of shares to trade or the decimal quantity of shares.
    :type quantityOrPrice: float
    :param amountIn: If left default value of 'quantity', order will attempt to trade cryptos by the amount of crypto         you want to trade. If changed to 'price', order will attempt to trade cryptos by the price you want to buy or sell.
    :type amountIn: Optional[str]
    :param limitPrice: The price to trigger the market order.
    :type limitPrice: Optional[float]
    :param timeInForce: Changes how long the order will be in effect for. 'gtc' = good until cancelled.
    :type timeInForce: Optional[str]
    :param jsonify: If set to False, function will return the request object which contains status code and headers.
    :type jsonify: Optional[str]
    :returns: Dictionary that contains information regarding the selling of crypto,     such as the order id, the state of order (queued, confired, filled, failed, canceled, etc.),     the price, and the quantity.
    */
    try {
        symbol = symbol.toUpperCase().trim();
    }
    catch (message) {
        console.log(message);
        return null;
    }
    crypto_id = get_crypto_id(symbol);
    orderType = 'market';
    if (side === 'buy') {
        priceType = 'ask_price';
    }
    else {
        priceType = 'bid_price';
    }
    if (limitPrice) {
        price = limitPrice;
        orderType = 'limit';
    }
    else {
        price = round_price(get_crypto_quote_from_id(crypto_id, {info: priceType}));
    }
    if (amountIn === 'quantity') {
        quantity = quantityOrPrice;
    }
    else {
        quantity = round_price((quantityOrPrice / price));
    }
    payload = {
    'account_id': load_crypto_profile({info: 'id'}),
    'currency_pair_id': crypto_id,
    'price': price,
    'quantity': quantity,
    'ref_id': String(uuidv4()),
    'side': side,
    'time_in_force': timeInForce,
    'type': orderType
};
    url = urls.orderCryptoUrl();
    attempts = 3;
    while (attempts > 0) {
        data = await requestPost(url, payload, jsonify);
        if (data !== null) {
            break;
        }
        /* TODO: unsupported AST node AugAssign */
    }
    return data;
}

