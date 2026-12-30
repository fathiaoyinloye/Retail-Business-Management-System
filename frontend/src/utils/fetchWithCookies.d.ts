export declare class ApiError extends Error {
    status: number;
    code?: string;
    constructor(message: string, status: number, code?: string);
}
export declare const fetchWithCookies: (input: RequestInfo, init?: RequestInit & {
    body?: BodyInit;
}) => Promise<Response>;
/** Perform an API request and parse the JSON response.
 *  Centralised error handling: any non-2xx response throws an ApiError with
 *  the backend's human-readable `message` (ApiError contract) when available.
 *  401 responses are tagged so the UI can direct the user to sign in again.
 */
export declare const apiRequest: <T>(input: RequestInfo, init?: RequestInit & {
    body?: BodyInit;
}) => Promise<T>;
//# sourceMappingURL=fetchWithCookies.d.ts.map