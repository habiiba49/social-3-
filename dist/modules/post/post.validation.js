"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.updatePostSchema = exports.createPostSchema = void 0;
const zod_1 = require("zod");
const content = zod_1.z.string().trim().min(1).max(200);
exports.createPostSchema = zod_1.z.strictObject({
    content,
    allowComments: zod_1.z.boolean().optional()
});
exports.updatePostSchema = zod_1.z.strictObject({
    content: content.optional(),
    allowComments: zod_1.z.boolean().optional()
}).refine((data) => {
    return data.content !== undefined || data.allowComments !== undefined;
}, {
    message: 'At least one field (content , allowComments ) is required '
});
