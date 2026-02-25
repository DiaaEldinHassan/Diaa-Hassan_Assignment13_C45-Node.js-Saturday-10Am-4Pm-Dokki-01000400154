import { usersModel } from "./index.js";

export async function findOne(filter = {}, select = {}) {
  const foundData = await usersModel.findOne(filter, select);
  return foundData;
}

export async function createNewOne(data = {}) {
  return await usersModel.create(data);
}

export async function findAndUpdate(filter={},data="",options={
new:true,runValidators:true}) {
  return await usersModel.findOneAndUpdate(filter,data,options)
}