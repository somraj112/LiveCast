import AccountForm from "../_ui/AccountForm";
export const metadata = { title: "Log in" };
export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string | string[] }> }) {
  return <AccountForm returnTo={(await searchParams).next} />;
}
