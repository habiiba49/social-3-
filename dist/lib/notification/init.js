"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.firebaseProvider = exports.nodemailerProvider = exports.mailjetProvider = void 0;
const firebase_1 = require("../../pkg/notification/firebase");
const mailjit_1 = require("../../pkg/notification/mailjit");
const nodemailer_1 = require("../../pkg/notification/nodemailer");
const env_1 = require("../config/env");
const node_fs_1 = __importDefault(require("node:fs"));
exports.mailjetProvider = new mailjit_1.MailjetProvider({
    apiKey: env_1.env.mailjet.apiKey,
    apiSecret: env_1.env.mailjet.apiSecret,
    fromEmail: env_1.env.mailjet.fromEmail,
    fromName: env_1.env.mailjet.fromName
});
exports.nodemailerProvider = new nodemailer_1.NodemailerProvider({
    host: 'smtp.gmail.com',
    port: 587,
    user: env_1.env.nodemailer.user,
    password: env_1.env.nodemailer.password,
    fromEmail: env_1.env.nodemailer.fromEmail,
    fromName: env_1.env.nodemailer.fromName,
});
const firebasePath = process.env.FIREBASE_SERVICE_ACCOUNT_PATH;
exports.firebaseProvider = firebasePath
    ? new firebase_1.FirebaseProvider(JSON.parse(node_fs_1.default.readFileSync(firebasePath, { encoding: 'utf-8' })))
    : null;
