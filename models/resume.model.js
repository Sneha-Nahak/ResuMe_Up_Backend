const mongoose = require("mongoose");

const resumeSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
    },
    templateId: {
      type: String,
      enum: ["", "modern", "classic", "minimal"],
      default: "",
    },
    accentColor: {
      type: String,
      default: "#188b7f",
      match: /^#[0-9a-fA-F]{6}$/,
    },
    personalInfo: {
      name: String,
      email: String,
      phone: String,
      linkedinLink: String,
      githubLink: String,
      address: String,
      summary: String,
    },
    education: [
      {
        school: String,
        degree: String,
        startYear: String,
        endYear: String,
      },
    ],
    experience: [
      {
        company: String,
        position: String,
        duration: String,
        startMonthYear: String,
        endMonthYear: String,
        currentlyWorking: Boolean,
        description: String,
      },
    ],
    skills: [String],
    projects: [
      {
        title: String,
        description: String,
        githubLink: { type: String, default: "" },
        liveLink: { type: String, default: "" },
        otherLink: { type: String, default: "" },
      },
    ],
  },
  { timestamps: true }
);

module.exports = mongoose.model("Resume", resumeSchema);