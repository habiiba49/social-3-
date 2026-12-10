import { s3CloudProvider } from "../../../lib/cloud/init";
import { ICloudProvider } from "../../../pkg/cloud/cloud.interface"; 
import  container  from "../../../lib/di/container"
import {AppError} from "../../../lib/error/error"
import { inject, injectable } from "tsyringe";
import { TOKENS } from "../../../lib/di/tokens"; 
import { UserRepo } from "../repo/user.repo";
import { BlockList } from "../repo/block-list.repo";
import { FriendRequestRepository } from "../repo/freind-request.repo";
import { FriendList } from "../repo/freind-list.repo"; 
import { ICasheProvider } from "../../../pkg/cashe/cashe.interface";



@injectable()

export class UserService {

    constructor( @inject(TOKENS.UserRepo) private readonly userRepo: UserRepo ,
            @inject(TOKENS.S3CloudProvider) private readonly cloudProvider: ICloudProvider,
            @inject(TOKENS.BlockListRepository) private readonly blockListRepository: BlockList,
            @inject(TOKENS.FriendRequestRepository) private readonly friendRequestRepository: FriendRequestRepository,
            @inject(TOKENS.FriendListRepository) private readonly friendListRepository: FriendList,
            @inject(TOKENS.CacheProvider) private readonly cacheProvider: ICasheProvider
            )
            {
            }
            
    

    uploadProfilePicture = async (file: Express.Multer.File, userId : string ) => {
       const key = await this.cloudProvider.uploadFile(file, `users/${userId}`); 
       await this.userRepo.update(
        {_id: userId}, 
        {profilePicturePath: key}
    );
            
    }


    generatPresignedUrl = async(file: Partial<Express.Multer.File>, userId: string ) => {
      return await this.cloudProvider.generatePresignedUrl(file, `users/${userId}`)
    }


    deleteProfilePicture = async (userId: string): Promise<void> => {
    const user = await this.userRepo.getOne({ _id: userId });
    if (!user?.profilePicturePath) {
      throw new AppError('Profile Pic not found', 404);
    }
    await this.cloudProvider.deleteFile(user?.profilePicturePath);
    await this.userRepo.update({ _id: userId }, { $unset: { profilePicturePath: 1 } });
  };


 createFriendRequest = async(userId: string, receiverId: string): Promise<void> => {
  
    const key = `friends:${userId}`;
    const isFriend = await this.cacheProvider.sIsMember(key, receiverId);
    if (isFriend) throw new AppError('Already friends', 400);

    const isBlocked = await this.blockListRepository.getOne({
        $or: [
            {userId: userId, blockedUserId: receiverId},
            {userId: receiverId, blockedUserId: userId}
        ]
    });
    if (isBlocked) throw new AppError('User is blocked', 403);
    const requestExist = await this.friendRequestRepository.getOne({
        $or: [
            {senderId: userId, receiverId: receiverId},
            {senderId: receiverId, receiverId: userId}
        ]
    });
    if (requestExist) throw new AppError('Friend request already sent', 400);
     
    await this.friendRequestRepository.create({
        senderId: userId,
        receiverId: receiverId
    });

};

  async acceptRequest (userId: string, requestId: string) {
    
    const friendRequest = await this.friendRequestRepository.getOne({_id: requestId});
    if (!friendRequest) throw new AppError('Friend request not found', 404);

    if (friendRequest.receiverId.toString() !== userId) throw new AppError('not allowed to accept this request', 403);
   
    await this.friendRequestRepository.delete({_id: requestId});
   
    await this.friendListRepository.create({userId: userId, friendId: friendRequest.senderId});
   
    const key1 = `friends:${userId}`;
    const key2 =`friends:${friendRequest.senderId.toString()}`;
 
    await this.cacheProvider.sAdd(key1, friendRequest.senderId.toString());
    await this.cacheProvider.sAdd(key2, userId);
}


async declineRequest(userId: string, requestId: string){
    const friendRequest = await this.friendRequestRepository.getOne({_id: requestId});
    if (!friendRequest) throw new AppError('Friend request not found', 404);
   
    if (friendRequest.receiverId.toString() !== userId) throw new AppError('not allowed to decline this request', 403);
    
    await this.friendRequestRepository.delete({_id: requestId});
}

async blockUser(userId: string, blockedUserId: string) {
    await this.blockListRepository.create({userId: userId, blockedUserId: blockedUserId});
    await this.friendListRepository.delete({
        $or: [
            {userId: userId, friendId: blockedUserId},
            {userId: blockedUserId, friendId: userId}
        ]
        
    });
    const key1 = `friends:${userId}`;
    const key2 = `friends:${blockedUserId}`;
    await this.cacheProvider.sRem(key1, blockedUserId);
    await this.cacheProvider.sRem(key2, userId);
}
}

