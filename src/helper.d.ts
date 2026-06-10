import axios from 'axios';
export declare function checkLoggedIn(): void;
export declare function requestGet(url: string, dataType?: 'regular' | 'results' | 'pagination' | 'indexzero', payload?: any, jsonifyData?: boolean): Promise<any>;
export declare function requestPost(url: string, payload?: any, isJson?: boolean, jsonifyData?: boolean): Promise<any>;
export declare function requestDelete(url: string): Promise<axios.AxiosResponse<any, any, {}> | null>;
export declare function idForStock(symbol: string): Promise<string | null>;
export declare function idForChain(symbol: string): Promise<string | null>;
//# sourceMappingURL=helper.d.ts.map