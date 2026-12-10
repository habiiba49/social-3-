import { injectable } from "tsyringe";
import { AbstractRepository } from "../../../db/models/apstracted.repository";
import { IFriendList } from "../interface/freind-list.interface";
import { FriendList as FriendListModel } from "../model/freind-list.model";

@injectable()
export class FriendList extends AbstractRepository<IFriendList> {
    constructor() {
        super(FriendListModel);
    }
}
