import AccountForm from "../_ui/AccountForm";
export const metadata = { title: "Join LiveCast" };
export default async function SignupPage({ searchParams }: { searchParams: Promise<{ next?: string | string[] }> }) {
  return <AccountForm signup returnTo={(await searchParams).next} />;
}
