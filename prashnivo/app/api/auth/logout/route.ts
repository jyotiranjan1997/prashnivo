import { signOut } from "@/lib/auth";
import { api } from "@/lib/http";

export const POST = api(signOut);
