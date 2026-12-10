"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.FriendRequestRepository = void 0;
const apstracted_repository_1 = require("../../../db/models/apstracted.repository");
const request_model_1 = require("../model/request.model");
class FriendRequestRepository extends apstracted_repository_1.AbstractRepository {
    constructor() {
        super(request_model_1.FriendRequest);
    }
}
exports.FriendRequestRepository = FriendRequestRepository;
