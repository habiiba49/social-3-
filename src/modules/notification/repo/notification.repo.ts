import { injectable } from "tsyringe";
import { AbstractRepository } from "../../../db/models/apstracted.repository";
import { INotification } from "../interface/notification.interface";
import { Notification } from "../model/notification.model";

@injectable()
export class NotificationRepository extends AbstractRepository<INotification> {
    constructor() {
        super(Notification);
    }
}
