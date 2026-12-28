import { DeleteForm } from "./delete-form";

export default function Page() {
  return <DeleteForm captchaKey={process.env.CAPTCHA_PUBLIC_KEY!} />;
}
