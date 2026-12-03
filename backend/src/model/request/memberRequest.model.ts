import mongoose, { Schema } from "mongoose";

const MemberRequestSchema = new Schema(
  {
    organization: {
      type: Schema.Types.ObjectId,
      ref: "Organization",
      required: [true, "Organization is required"],
      index: true,
    },

    visitor: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: [true, "Visitor is required"],
      index: true,
    },

    requestedBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: [true, "Request creator is required"],
      immutable: true,
    },

    type: {
      type: String,
      enum: ["invitation", "application"],
      required: [true, "Request type is required"],
    },

    status: {
      type: String,
      enum: ["pending", "accepted", "rejected", "cancelled"],
      default: "pending",
      required: true,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  },
);

const MemberRequestModel = mongoose.model("MemberRequest", MemberRequestSchema);

export { MemberRequestModel };
