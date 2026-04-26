import config from "config";
import { Resend } from "resend";

const resend = new Resend(config.get("email.resend_key"));

export default resend;
