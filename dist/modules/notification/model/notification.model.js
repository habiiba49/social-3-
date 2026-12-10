"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Notification = void 0;
const mongoose_1 = require("mongoose");
const enum_1 = require("../../../lib/enum");
const schema = new mongoose_1.Schema({
    recipient_id: { type: mongoose_1.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    sender_id: { type: mongoose_1.Schema.Types.ObjectId, ref: 'User', required: true },
    type: { type: Number, enum: enum_1.NotificationType, required: true },
    target_id: { type: mongoose_1.Schema.Types.ObjectId, required: true },
    is_read: { type: Boolean, default: false },
}, {
    timestamps: { createdAt: 'created_at', updatedAt: false },
    toJSON: { virtuals: true },
});
schema.virtual('notification_id').get(function () {
    return this._id;
});
schema.index({ recipient_id: 1, created_at: -1 });
schema.index({ recipient_id: 1, is_read: 1 });
exports.Notification = (0, mongoose_1.model)('Notification', schema);
