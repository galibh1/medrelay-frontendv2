import Account from "@/components/account";
export const metadata = { title: "Request reset code" };
export default function Page() {
  return <Account mode="forgot-password" />;
}
