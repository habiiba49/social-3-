import {AbstractRepository} from "../../../db/models/apstracted.repository";
import {IFriendRequest} from "../interface/freindrequest.interface";
import {FriendRequest} from "../model/request.model";

export class FriendRequestRepository extends AbstractRepository<IFriendRequest> {
    constructor() {
        super(FriendRequest);
    }
}