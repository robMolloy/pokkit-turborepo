import PocketBase from "pocketbase";

export const pb = new PocketBase("http://127.0.0.1:12000");
pb.autoCancellation(false);

export { PocketBase };
