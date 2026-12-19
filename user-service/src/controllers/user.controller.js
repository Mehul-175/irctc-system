const express = require("express");
const { BadRequestError } = require("../utils/error");
const userService = require("../services/user.service");
const { updateProfileSchema } = require("../validators/user.validator");
const { clearAuthCookies } = require("../utils/cookies");
const getDeviceFingerprint = require("../utils/fingerPrint");

const getUserProfile = async (req, res) => {
  const userId = req.user.id;

  if (!userId) {
    throw new BadRequestError("Missing User Id");
  }

  const user = await userService.getUserProfile(userId);

  return res.status(200).json({
    success: true,
    message: "Fetched user details",
    user,
  });
};

const updateUserProfile = async (req, res) => {
  const userId = req.user.id;

  if (!userId) {
    throw new BadRequestError("Missing User Id");
  }

  const validation = updateProfileSchema.safeParse(req.body);

  if (!validation.success) {
    throw new BadRequestError("Invalid Input");
  }

  const updatedUser = await userService.updateUserProfile(userId, validation);

  return res.status(200).json({
    success: true,
    message: "User Updated Successfully",
    updatedUser,
  });
};

const deleteUserProfile = async (req, res) => {
  const userId = req.user.id;

  if (!userId) {
    throw new BadRequestError("Missing User Id");
  }

  const deviceId = getDeviceFingerprint(req);
  
  await userService.deleteUserProfile(userId, deviceId)

  clearAuthCookies(res);

  res
    .status(200)
    .json({
      success: true,
      message: "User Deleted",
    });
};

module.exports = { getUserProfile, updateUserProfile, deleteUserProfile };
