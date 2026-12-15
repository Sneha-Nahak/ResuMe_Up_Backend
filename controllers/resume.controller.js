const Resume = require("../models/resume.model");
const { DB_OPERATION_TIMEOUT_MS } = require("../config/db");

const PROTECTED_RESUME_FIELDS = new Set([
  "_id",
  "user",
  "createdAt",
  "updatedAt",
]);

const getAutoSaveUpdates = (body) => {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return {};
  }

  return Object.fromEntries(
    Object.entries(body).filter(([field]) => {
      if (field.startsWith("$")) return false;

      return ![...PROTECTED_RESUME_FIELDS].some(
        (protectedField) =>
          field === protectedField || field.startsWith(protectedField + ".")
      );
    })
  );
};

const saveResume = async (req, res) => {
  try {
    const userId = req.user._id;
    const resumeData = { ...req.body, user: userId };

    let savedResume;
    let wasCreated = false;

    try {
      const result = await Resume.findOneAndUpdate(
        { user: userId },
        { $set: resumeData },
        {
          new: true,
          upsert: true,
          runValidators: true,
          setDefaultsOnInsert: true,
          includeResultMetadata: true,
        }
      ).maxTimeMS(DB_OPERATION_TIMEOUT_MS);

      savedResume = result.value;
      wasCreated = !result.lastErrorObject?.updatedExisting;
    } catch (error) {
      // A concurrent first save can win the unique-index race. Retry as an update.
      if (error.code !== 11000) throw error;

      savedResume = await Resume.findOneAndUpdate(
        { user: userId },
        { $set: resumeData },
        { new: true, runValidators: true }
      ).maxTimeMS(DB_OPERATION_TIMEOUT_MS);
    }

    res.status(wasCreated ? 201 : 200).json({
      message: wasCreated
        ? "Resume data created successfully"
        : "Resume data updated successfully",
      updatedAt: savedResume.updatedAt,
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to save or update resume data",
      error: error.message,
    });
  }
};

const autoSaveResume = async (req, res) => {
  const userId = req.user._id;
  const sanitizedUpdates = getAutoSaveUpdates(req.body);

  if (Object.keys(sanitizedUpdates).length === 0) {
    return res.status(200).json({ message: "No changes to save" });
  }

  try {
    const result = await Resume.findOneAndUpdate(
      { user: userId },
      {
        $set: sanitizedUpdates,
        $setOnInsert: { user: userId },
      },
      {
        new: true,
        upsert: true,
        runValidators: true,
        setDefaultsOnInsert: true,
      }
    )
      .select("updatedAt")
      .maxTimeMS(DB_OPERATION_TIMEOUT_MS);

    return res.status(200).json({
      message: "Auto-saved",
      updatedAt: result.updatedAt,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Failed to auto-save resume data",
      error: error.message,
    });
  }
};

const getResume = async (req, res) => {
  try {
    const resume = await Resume.findOne({ user: req.user._id }).maxTimeMS(
      DB_OPERATION_TIMEOUT_MS
    );

    if (!resume) {
      return res
        .status(404)
        .json({ message: "No previous data recorded from this user" });
    }

    res.json({
      message: "Resume data fetched successfully",
      resumeData: resume,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const deleteResume = async (req, res) => {
  try {
    const result = await Resume.findOneAndDelete({
      user: req.user._id,
    }).maxTimeMS(DB_OPERATION_TIMEOUT_MS);

    if (!result) {
      return res.status(404).json({ message: "Resume not found for this user" });
    }

    res.json({ message: "Resume deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { saveResume, autoSaveResume, getResume, deleteResume };
