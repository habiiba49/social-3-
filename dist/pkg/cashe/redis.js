"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.redisCasheProvider = void 0;
const ioredis_1 = __importDefault(require("ioredis"));
class redisCasheProvider {
    client;
    constructor(config) {
        this.client = new ioredis_1.default({
            host: config.host,
            port: config.port,
            password: config.password,
            lazyConnect: true,
            maxLoadingRetryTime: 3
        });
        this.client.on('error', (err) => console.log('redisserver error', err.message));
        this.client.connect().catch((err) => console.log('fail to connect to redis', err.message));
    }
    async set(key, value, ttl) {
        return this.client.set(key, value, 'EX', ttl);
    }
    async get(key) {
        return this.client.get(key);
    }
    async del(key) {
        return this.client.del(key);
    }
    async ttl(key) {
        return this.client.ttl(key);
    }
    async sAdd(key, value, ttl) {
        await this.client.sadd(key, value);
    }
    async sMembers(key) {
        return this.client.smembers(key);
    }
    async sRem(key, value) {
        return this.client.srem(key, value);
    }
    async sIsMember(key, value) {
        return this.client.sismember(key, value);
    }
}
exports.redisCasheProvider = redisCasheProvider;
