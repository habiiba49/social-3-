import { model, Schema } from "mongoose";
import { INotification } from "../interface/notification.interface";
import { NotificationType } from "../../../lib/enum";

const schema = new Schema<INotification>(
    {
        recipient_id: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
        sender_id: { type: Schema.Types.ObjectId, ref: 'User', required: true },
        type: { type: Number, enum: NotificationType, required: true },
        target_id: { type: Schema.Types.ObjectId, required: true },
        is_read: { type: Boolean, default: false },
    },
    {
      
        timestamps: { createdAt: 'created_at', updatedAt: false },
        toJSON: { virtuals: true },
    }
);


schema.virtual('notification_id').get(function (this: any) {
    return this._id;
});

schema.index({ recipient_id: 1, created_at: -1 });
schema.index({ recipient_id: 1, is_read: 1 });

export const Notification = model<INotification>('Notification', schema);
