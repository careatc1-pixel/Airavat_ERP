import { cookies } from "next/headers";
import { verify } from "./session";
export const currentRole = () => verify(cookies().get("airavat_session")?.value);
