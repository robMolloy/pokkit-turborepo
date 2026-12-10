import PocketBase from "pocketbase";

export const pb = new PocketBase("http://127.0.0.1:12200");
pb.autoCancellation(false);

export { PocketBase };
