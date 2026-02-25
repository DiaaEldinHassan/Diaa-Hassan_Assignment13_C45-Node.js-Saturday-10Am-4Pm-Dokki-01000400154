import { client } from "../../index.js";
import { usersModel } from "../../index.js";

export async function incrementProfileView(userId) {
  await client.incr(`profile:views:${userId}`);

 await usersModel.findByIdAndUpdate(userId, { $inc: { views: 1 } }).catch(console.error);
}