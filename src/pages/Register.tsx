import Logo from "@/assets/icons/Logo";
import registerImage from "@/assets/images/register.jpg";
import { RegisterForm } from "@/components/modules/authentication/RegisterForm";
import { Link } from "react-router";

export default function Register() {
  return (
    <div className="grid min-h-svh lg:grid-cols-2">
      <div className="order-2 lg:order-first min-w-0 flex items-center justify-center bg-muted p-4 sm:p-6 lg:p-10">
        <img
          src={registerImage}
          alt=""
          decoding="async"
          className="block h-auto w-full max-w-3xl max-h-[34vh] lg:max-h-[80svh] object-contain rounded-2xl"
        />
      </div>
      <div className="order-1 min-w-0 flex flex-col gap-4 p-4 sm:p-6 md:p-10">
        <div className="flex justify-center gap-2 md:justify-start">
          <Link to="/" className="flex items-center gap-2 font-medium">
            <Logo />
            <span className="text-xl font-medium text-primary">
              Nimble Wallet
            </span>
          </Link>
        </div>
        <div className="flex flex-1 items-center justify-center">
          <div className="w-full max-w-xs">
            <RegisterForm />
          </div>
        </div>
      </div>
    </div>
  );
}
