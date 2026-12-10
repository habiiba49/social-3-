import { z } from "zod";

const content = z.string().trim().min(1).max(200);

export const createPostSchema = z.strictObject({
    content,
    allowComments: z.boolean().optional()
});

export const updatePostSchema = z.strictObject({
    content: content.optional(), 
     allowComments: z.boolean().optional()
}).refine(
    (data) => {
        return data.content !== undefined || data.allowComments !== undefined
    }, {
        message: 'At least one field (content , allowComments ) is required '
    }
)

;