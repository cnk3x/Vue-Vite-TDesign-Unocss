export const baseUrl = import.meta.env.VITE_BASE_URL;

export type HTTPMethod = 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH';
export type Options = {
    params?: any;
    method?: HTTPMethod;
    headers?: [name: string, value?: string][];
    paramsTransform?: (params: any) => [body: string, contentType: string];
    resultTransform?: <R = void>(rawText: string) => Promise<R>;
};

export type Option = (opts: Options) => void;

const baseOptions: Option[] = [];

function setBaseOptions(...options: Option[]) {
    baseOptions.push(...options);
}

function methodSet(method: HTTPMethod): Option {
    return (opts) => (opts.method = method);
}

function headerSet(name: string, value?: string): Option {
    return (opts) => {
        opts.headers ??= [];
        opts.headers.push([name, value]);
    };
}

function paramSet<P>(params: P): Option {
    return (opts) => (opts.params = params);
}

function resultTransformSet(trans: <R = void>(rawText: string) => Promise<R>): Option {
    return (opts) => (opts.resultTransform = trans);
}

function paramsTransformSet(trans: (params: any) => [body: string, contentType: string]): Option {
    return (opts) => (opts.paramsTransform = trans);
}

function useApi<R = void>(name: string) {
    let abortFunc: (() => void) | undefined;
    const abort = () => {
        abortFunc?.();
        abortFunc = undefined;
    };

    const raw = ref('');

    const rState = useAsyncState<R, Option[]>(
        async (...options: Option[]) => {
            const abort = new AbortController();
            abortFunc = abort.abort;

            const aOpts: Options = {
                method: 'POST',
                headers: [],
                paramsTransform: (params) => [JSON.stringify(params), 'application/json'],
                resultTransform: async (rawText) => JSON.parse(rawText),
            };

            baseOptions.forEach((option) => option(aOpts));
            options.forEach((option) => option(aOpts));

            const rInit: RequestInit = {
                method: aOpts.method || 'POST',
                signal: abort.signal,
            };

            const headers: Headers = new Headers();
            if (aOpts.headers?.length) {
                for (const [name, value] of aOpts.headers) {
                    switch (true) {
                        case name[0] === '+':
                            headers.append(name.slice(1), value ?? '');
                            break;
                        case name[0] === '-':
                            if (name === '-') {
                                value && headers.delete(value);
                            } else {
                                headers.delete(name.slice(1));
                            }
                            break;
                        default:
                            headers.set(name, value ?? '');
                            break;
                    }
                }
            }
            rInit.headers = headers;

            if (aOpts.params && aOpts.paramsTransform) {
                const [body, contentType] = aOpts.paramsTransform(aOpts.params);
                body && (rInit.body = body);
                contentType && rInit.headers.set('Content-Type', contentType);
            }

            const resp = await fetch(`${baseUrl}/${name}`, rInit);
            raw.value = await resp.text();
            if (resp.ok) {
                if (aOpts.resultTransform) {
                    return await aOpts.resultTransform(raw.value);
                }
                return JSON.parse(raw.value) as R;
            }
            throw new Error(raw.value);
        },
        undefined as R,
        { immediate: false, throwError: true },
    );

    return {
        abort,
        send: rState.executeImmediate,
        isReady: rState.isReady,
        loading: rState.isLoading,
        data: rState.state,
        error: rState.error,
        raw,
    };
}

export const api = {
    setBaseOptions,
    methodSet,
    headerSet,
    paramSet,
    resultTransformSet,
    paramsTransformSet,
    useApi,
};
