export class badRequestError extends Error {
    public errorCode = 400;
    constructor(message: string) {
        super(message);
    }
}

export class unauthorizedError extends Error {
    public errorCode = 401;
    constructor(message: string) {
        super(message);
    }
}
export class paymentRequiredError extends Error {
    public errorCode = 402;
    constructor(message: string) {
        super(message);
    }
}
export class forbiddenError extends Error {
    public errorCode = 403;
    constructor(message: string) {
        super(message);
    }
}
export class notFoundError extends Error {
    public errorCode = 404;
    constructor(message: string) {
        super(message);
    }
}