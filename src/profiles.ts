import { checkLoggedIn, requestGet, requestPost } from './helper';
import { filterData } from './helper_stubs';
import {
    accountProfileUrl,
    basicProfileUrl,
    investmentProfileUrl,
    portfolioProfileUrl,
    securityProfileUrl,
    userProfileUrl
} from './urls';

/**
 * Gets the information associated with the accounts profile,including day
 * trading information and cash being held by Robinhood.
 *
 * @param accountNumber The robinhood account number.
 * @param info The name of the key whose value is to be returned from the function.
 * @param dataType Determines how to filter the data. 'regular' returns the unfiltered data.
 * 'results' will return data['results']. 'pagination' will return data['results'] and append it with any
 * data that is in data['next']. 'indexzero' will return data['results'][0].
 * @returns The function returns a dictionary of key/value pairs.
 * If a string is passed in to the info parameter, then the function will return
 * a string corresponding to the value of the key whose name matches the info parameter.
 */
export async function loadAccountProfile(accountNumber: string | null = null, info: string | null = null, dataType: string = "indexzero") {
    checkLoggedIn();
    const url = accountProfileUrl(accountNumber);
    let data;
    if (accountNumber !== null) {
        data = await requestGet(url);
    } else {
        data = await requestGet(url, dataType as any);
    }
    return filterData(data, info);
}

/**
 * Gets the information associated with the personal profile,
 * such as phone number, city, marital status, and date of birth.
 *
 * @param info The name of the key whose value is to be returned from the function.
 * @returns The function returns a dictionary of key/value pairs. If a string
 * is passed in to the info parameter, then the function will return a string
 * corresponding to the value of the key whose name matches the info parameter.
 */
export async function loadBasicProfile(info: string | null = null) {
    checkLoggedIn();
    const url = basicProfileUrl();
    const data = await requestGet(url);
    return filterData(data, info);
}

/**
 * Gets the information associated with the investment profile.
 * These are the answers to the questionaire you filled out when you made your profile.
 *
 * @param info The name of the key whose value is to be returned from the function.
 * @returns The function returns a dictionary of key/value pairs.
 * If a string is passed in to the info parameter, then the function will return
 * a string corresponding to the value of the key whose name matches the info parameter.
 */
export async function loadInvestmentProfile(info: string | null = null) {
    checkLoggedIn();
    const url = investmentProfileUrl();
    const data = await requestGet(url);
    return filterData(data, info);
}

/**
 * Gets the information associated with the portfolios profile,
 * such as withdrawable amount, market value of account, and excess margin.
 *
 * @param accountNumber The robinhood account number.
 * @param info The name of the key whose value is to be returned from the function.
 * @returns The function returns a dictionary of key/value pairs.
 * If a string is passed in to the info parameter, then the function will return
 * a string corresponding to the value of the key whose name matches the info parameter.
 */
export async function loadPortfolioProfile(accountNumber: string | null = null, info: string | null = null) {
    checkLoggedIn();
    const url = portfolioProfileUrl(accountNumber);
    let data;
    if (accountNumber !== null) {
        data = await requestGet(url);
    } else {
        data = await requestGet(url, 'indexzero');
    }
    return filterData(data, info);
}

/**
 * Gets the information associated with the security profile.
 *
 * @param info The name of the key whose value is to be returned from the function.
 * @returns The function returns a dictionary of key/value pairs.
 * If a string is passed in to the info parameter, then the function will return
 * a string corresponding to the value of the key whose name matches the info parameter.
 */
export async function loadSecurityProfile(info: string | null = null) {
    checkLoggedIn();
    const url = securityProfileUrl();
    const data = await requestGet(url);
    return filterData(data, info);
}

/**
 * Gets the information associated with the user profile,
 * such as username, email, and links to the urls for other profiles.
 *
 * @param info The name of the key whose value is to be returned from the function.
 * @returns The function returns a dictionary of key/value pairs.
 * If a string is passed in to the info parameter, then the function will return
 * a string corresponding to the value of the key whose name matches the info parameter.
 */
export async function loadUserProfile(info: string | null = null) {
    checkLoggedIn();
    const url = userProfileUrl();
    const data = await requestGet(url);
    return filterData(data, info);
}
