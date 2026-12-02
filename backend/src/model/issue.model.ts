import mongoose, { Schema } from "mongoose";
import {
  ISSUE_PRIORITY,
  ISSUE_PRIORITY_DEFAULT,
  ISSUE_STATUS,
  ISSUE_STATUS_DEFAULT,
} from "../dto/issue/issue.dto.js";

const issueSchema = new Schema(
  {
    reporter: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    organization: {
      type: Schema.Types.ObjectId,
      ref: "Organization",
      required: true,
    },

    issueNumber: {
      type: String,
    },

    issueStatus: {
      type: String,
      enum: ISSUE_STATUS,
      default: ISSUE_STATUS_DEFAULT,
      required: true,
    },

    issueCategory: {
      type: Schema.Types.ObjectId,
      ref: "IssueCategory",
    },

    priority: {
      type: String,
      enum: ISSUE_PRIORITY,
      default: ISSUE_PRIORITY_DEFAULT,
      required: true,
    },

    title: {
      type: String,
    },

    description: {
      type: String,
    },

    location: {
      building: {
        type: String,
      },
      floor: {
        type: String,
      },
      room: {
        type: String,
      },
      description: {
        type: String,
      },
    },

    attachments: [
      {
        url: {
          type: String,
        },
        publicId: {
          type: String,
        },
        type: {
          type: String,
          enum: ["image", "video"],
        },
      },
    ],

    progressHistory: [
      {
        setBy: {
          type: Schema.Types.ObjectId,
          ref: "User",
        },
        status: {
          type: String,
          enum: [
            "OPEN",
            "TRIAGED",
            "ASSIGNED",
            "IN_PROGRESS",
            "BLOCKED",
            "RESOLVED",
            "CLOSED",
            "REOPENED",
            "CANCELLED",
          ],
        },
        description: {
          type: String,
        },
        commitedAt: {
          type: Date,
        },
      },
    ],
  },
  {
    timestamps: true,
    versionKey: false,
  },
);

const Issue = mongoose.model("Issue", issueSchema);

export { Issue };
