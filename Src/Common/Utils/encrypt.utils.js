import crypto from "node:crypto";
import {
  encryption_sk,
  encryption_alg,
} from "../../../Config/config.service.js";
import { errorThrow } from "./index.js";

export function encryption(plainTexts = []) {
  if (!Array.isArray(plainTexts)) {
    errorThrow(500, "Failed to encrypt plain text: Input must be an array");
  }

  if (plainTexts.length === 0) {
    return [];
  }

  try {
    const encryptedItems = plainTexts.map((text) => {
      const iv = crypto.randomBytes(16);

      const cipher = crypto.createCipheriv(
        encryption_alg,
        Buffer.from(encryption_sk, "hex"),
        iv,
      );

      let encrypted = cipher.update(text, "utf8", "hex");
      encrypted += cipher.final("hex");

      return {
        iv: iv.toString("hex"),
        data: encrypted,
      };
    });

    return encryptedItems;
  } catch (error) {
    errorThrow(500, `Encryption failed: ${error.message}`);
  }
}
