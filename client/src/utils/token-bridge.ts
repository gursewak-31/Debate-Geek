
export let getToken: () => string | null = () => null;
export let updateToken: (token: string | null) => void = () => {};

export function setTokenHandlers(getter: () => string | null, setter: (token: string | null) => void ){
    getToken = getter;
    updateToken = setter;
}
