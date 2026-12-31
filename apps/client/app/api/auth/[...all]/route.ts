import { auth } from "auth";
import { toNextJsHandler } from "auth";

export const { GET, POST } = toNextJsHandler(auth);