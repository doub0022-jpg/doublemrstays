import { randomBytes } from "crypto";
export const newReference = () => "DMR-" + randomBytes(12).toString("hex").toUpperCase();
