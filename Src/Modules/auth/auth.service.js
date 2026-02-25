import crypto from "node:crypto";
import {
  AlreadyExist,
  createNewOne,
  encryption,
  findOne,
  generateToken,
  googleAuth,
  hashCompare,
  NotFoundError,
  successThrow,
  UnauthorizedError,
  ValidationError,
} from "../../index.js";

export async function signIn(data) {

   if (data.token) {
    const userData = await googleAuth(data.token);

    let user = await findOne({ email: userData.email });

    if (!user) {

      const randomPassword = crypto.randomUUID();

      user = await createNewOne({
        firstName: userData.firstName,
        lastName:  userData.lastName,
        email:     userData.email,
        picture:   userData.picture,
        password:  randomPassword,
        gender:    "Male",   
        phone:     [],
      });
    }

    const plainUser = user.toObject();
    delete plainUser.password;

    const accessToken  = generateToken(plainUser, "access");
    const refreshToken = generateToken(plainUser, "refresh");

    return successThrow(200, {
      ...plainUser,
      token: { accessToken, refreshToken },
    });
  }

  if (!data.email || !data.password) throw new UnauthorizedError();

  const userEmail = await findOne({ email: data.email });
  if (!userEmail) throw new NotFoundError("User Not Found");

  const passwordCompare = await hashCompare(data.password, userEmail.password);
  if (!passwordCompare) throw new UnauthorizedError();

  const user = userEmail.toObject();
  delete user.password;

  const accessToken  = generateToken(user, "access");
  const refreshToken = generateToken(user, "refresh");

  return successThrow(200, { ...user, token: { accessToken, refreshToken } });
}

export async function signUp(data) {
  const emailCheck = await findOne({ email: data.email });
  if (emailCheck) {
    throw new AlreadyExist();
  }
  data.phone = encryption(data.phone);
  const newUser = await createNewOne(data);
  return successThrow(201, newUser);
}

