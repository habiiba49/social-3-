"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.UserService = void 0;
const error_1 = require("../../../lib/error/error");
const tsyringe_1 = require("tsyringe");
const tokens_1 = require("../../../lib/di/tokens");
const user_repo_1 = require("../repo/user.repo");
const block_list_repo_1 = require("../repo/block-list.repo");
const freind_request_repo_1 = require("../repo/freind-request.repo");
const freind_list_repo_1 = require("../repo/freind-list.repo");
let UserService = class UserService {
    userRepo;
    cloudProvider;
    blockListRepository;
    friendRequestRepository;
    friendListRepository;
    cacheProvider;
    constructor(userRepo, cloudProvider, blockListRepository, friendRequestRepository, friendListRepository, cacheProvider) {
        this.userRepo = userRepo;
        this.cloudProvider = cloudProvider;
        this.blockListRepository = blockListRepository;
        this.friendRequestRepository = friendRequestRepository;
        this.friendListRepository = friendListRepository;
        this.cacheProvider = cacheProvider;
    }
    uploadProfilePicture = async (file, userId) => {
        const key = await this.cloudProvider.uploadFile(file, `users/${userId}`);
        await this.userRepo.update({ _id: userId }, { profilePicturePath: key });
    };
    generatPresignedUrl = async (file, userId) => {
        return await this.cloudProvider.generatePresignedUrl(file, `users/${userId}`);
    };
    deleteProfilePicture = async (userId) => {
        const user = await this.userRepo.getOne({ _id: userId });
        if (!user?.profilePicturePath) {
            throw new error_1.AppError('Profile Pic not found', 404);
        }
        await this.cloudProvider.deleteFile(user?.profilePicturePath);
        await this.userRepo.update({ _id: userId }, { $unset: { profilePicturePath: 1 } });
    };
    createFriendRequest = async (userId, receiverId) => {
        const key = `friends:${userId}`;
        const isFriend = await this.cacheProvider.sIsMember(key, receiverId);
        if (isFriend)
            throw new error_1.AppError('Already friends', 400);
        const isBlocked = await this.blockListRepository.getOne({
            $or: [
                { userId: userId, blockedUserId: receiverId },
                { userId: receiverId, blockedUserId: userId }
            ]
        });
        if (isBlocked)
            throw new error_1.AppError('User is blocked', 403);
        const requestExist = await this.friendRequestRepository.getOne({
            $or: [
                { senderId: userId, receiverId: receiverId },
                { senderId: receiverId, receiverId: userId }
            ]
        });
        if (requestExist)
            throw new error_1.AppError('Friend request already sent', 400);
        await this.friendRequestRepository.create({
            senderId: userId,
            receiverId: receiverId
        });
    };
    async acceptRequest(userId, requestId) {
        const friendRequest = await this.friendRequestRepository.getOne({ _id: requestId });
        if (!friendRequest)
            throw new error_1.AppError('Friend request not found', 404);
        if (friendRequest.receiverId.toString() !== userId)
            throw new error_1.AppError('not allowed to accept this request', 403);
        await this.friendRequestRepository.delete({ _id: requestId });
        await this.friendListRepository.create({ userId: userId, friendId: friendRequest.senderId });
        const key1 = `friends:${userId}`;
        const key2 = `friends:${friendRequest.senderId.toString()}`;
        await this.cacheProvider.sAdd(key1, friendRequest.senderId.toString());
        await this.cacheProvider.sAdd(key2, userId);
    }
    async declineRequest(userId, requestId) {
        const friendRequest = await this.friendRequestRepository.getOne({ _id: requestId });
        if (!friendRequest)
            throw new error_1.AppError('Friend request not found', 404);
        if (friendRequest.receiverId.toString() !== userId)
            throw new error_1.AppError('not allowed to decline this request', 403);
        await this.friendRequestRepository.delete({ _id: requestId });
    }
    async blockUser(userId, blockedUserId) {
        await this.blockListRepository.create({ userId: userId, blockedUserId: blockedUserId });
        await this.friendListRepository.delete({
            $or: [
                { userId: userId, friendId: blockedUserId },
                { userId: blockedUserId, friendId: userId }
            ]
        });
        const key1 = `friends:${userId}`;
        const key2 = `friends:${blockedUserId}`;
        await this.cacheProvider.sRem(key1, blockedUserId);
        await this.cacheProvider.sRem(key2, userId);
    }
};
exports.UserService = UserService;
exports.UserService = UserService = __decorate([
    (0, tsyringe_1.injectable)(),
    __param(0, (0, tsyringe_1.inject)(tokens_1.TOKENS.UserRepo)),
    __param(1, (0, tsyringe_1.inject)(tokens_1.TOKENS.S3CloudProvider)),
    __param(2, (0, tsyringe_1.inject)(tokens_1.TOKENS.BlockListRepository)),
    __param(3, (0, tsyringe_1.inject)(tokens_1.TOKENS.FriendRequestRepository)),
    __param(4, (0, tsyringe_1.inject)(tokens_1.TOKENS.FriendListRepository)),
    __param(5, (0, tsyringe_1.inject)(tokens_1.TOKENS.CacheProvider)),
    __metadata("design:paramtypes", [user_repo_1.UserRepo, Object, block_list_repo_1.BlockList, freind_request_repo_1.FriendRequestRepository, freind_list_repo_1.FriendList, Object])
], UserService);
