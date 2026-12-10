import { FirebaseProvider } from "../../pkg/notification/firebase";
import {MailjetProvider}  from "../../pkg/notification/mailjit";
import { NodemailerProvider } from "../../pkg/notification/nodemailer";
import { env } from "../config/env";
import fs from 'node:fs'

export const mailjetProvider = new MailjetProvider ({
    apiKey: env.mailjet.apiKey,
    apiSecret: env.mailjet.apiSecret,
    fromEmail: env.mailjet.fromEmail,
    fromName: env.mailjet.fromName
})

export const nodemailerProvider = new NodemailerProvider ({
    host: 'smtp.gmail.com',
    port : 587,
    user :env.nodemailer.user, 
    password: env.nodemailer.password,
    fromEmail: env.nodemailer.fromEmail,
    fromName: env.nodemailer.fromName,
}
   );
const firebasePath = process.env.FIREBASE_SERVICE_ACCOUNT_PATH;
export const firebaseProvider = firebasePath
    ? new FirebaseProvider(JSON.parse(fs.readFileSync(firebasePath, { encoding: 'utf-8' })))
    : (null as unknown as FirebaseProvider);