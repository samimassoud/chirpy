import { describe, it, expect, beforeAll } from "vitest";
import { hashPassword, makeJWT, validateJWT, verifyPassword } from "./auth";
describe("Password Hashing", () => {
    const password1 = "correctPassword123!";
    const password2 = "anotherPassword456!";
    let hash1: string;
    let hash2: string;

    beforeAll(async () => {
        hash1 = await hashPassword(password1);
        hash2 = await hashPassword(password2);
    });

    it("should return true for the correct password", async () => {
        const result = await verifyPassword(password1, hash1);
        expect(result).toBe(true);
    });

    it("should return true for the correct password", async () => {
        const result = await verifyPassword(password2, hash2);
        expect(result).toBe(true);
    });

    it("should return false for the wrong password", async () => {
        const result = await verifyPassword(password1, hash2);
        expect(result).toBe(false);
    });

    it("should return false for the wrong password", async () => {
        const result = await verifyPassword(password2, hash1);
        expect(result).toBe(false);
    });
});

type UserReq = {
    userID: string,
    expiresIn: number,
    secret: string
}
import { getBearerToken } from "./auth";
import { Request } from "express";

describe("getBearerToken", () => {
    it("returns the Authorization header when present", () => {
        // Simulate a real request with headers
        const mockReq = {
            headers: {
                authorization: "Bearer some-token",
            },
            get: function (headerName: string) {
                if (this.headers[headerName.toLowerCase()]) {
                    return this.headers[headerName.toLowerCase()];
                }
                throw new Error("Header was not found!");
            },
        } as Request;

        const token = getBearerToken(mockReq);
        expect(token).toBe("Bearer some-token");
    });

    it("throws an error when Authorization header is missing", () => {
        const mockReq = {
            headers: {},
            get: function (headerName: string) {
                if (this.headers[headerName.toLowerCase()]) {
                    return this.headers[headerName.toLowerCase()];
                }
                throw new Error("Header was not found!");
            },
        } as Request;

        expect(() => getBearerToken(mockReq)).toThrow();
    });
});