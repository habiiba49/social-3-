import { Router } from "express"; 
import { userRouter } from "./modules/user/route/route";
import { authRouter } from "./modules/auth/route/route"; 
import { commentRouter} from "./modules/comment/route/route";
import { postRouter } from "./modules/post/route/route"; 
import { authGuard } from "./lib/auth/guard";
 
export const router = Router();

router.use('/auth', authRouter);
router.use('/user', authGuard ,userRouter);
router.use('/post', authGuard, postRouter); 
router.use ('/comments', authGuard, commentRouter);





