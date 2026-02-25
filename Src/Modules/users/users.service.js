import mongoose from "mongoose";
import {
  errorThrow,
  findOne,
  NotFoundError,
  successThrow,
  findAndUpdate,
} from "../../index.js";
import { incrementProfileView } from "../../Common/Services/redis.service.js";

export async function updateProfilePicture(userId, pictureUrl) {
  const user = await findOne({ _id: new mongoose.Types.ObjectId(userId) });
  if (!user) throw new NotFoundError("User Not Found");
  user.picture = pictureUrl;
  await user.save({ validateModifiedOnly: true });

  const plain = user.toObject();
  delete plain.password;
  return plain;
}

export async function addVisitor(profileUserId, visitorUserId) {
  const user = await findOne({
    _id: new mongoose.Types.ObjectId(profileUserId),
  });
  if (!user) throw new NotFoundError("User Not Found");

  const visitorId = new mongoose.Types.ObjectId(visitorUserId);
  const alreadyVisited = user.visitors.some((v) => v.equals(visitorId));

  if (!alreadyVisited) {
    if (user.visitors.length >= 2) {
      user.visitors.shift();
    }
    user.visitors.push(visitorId);
    await user.save();
    incrementProfileView(profileUserId).catch(console.error);
  }

  return user.visitors;
}

export async function updateUserData(user, data) {
  try {
    const updateData = await findAndUpdate(
      { _id: new mongoose.Types.ObjectId(user._id) },
      { $set: data },
      { new: true },
    );
    successThrow(201, updateData);
  } catch (error) {
    errorThrow(error.status, error.message);
  }
}
