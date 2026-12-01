import { logoutAction } from "@/lib/auth/actions";

type LogoutButtonProps = {
  className?: string;
};

export default function LogoutButton({
  className = "",
}: LogoutButtonProps) {
  return (
    <form action={logoutAction}>
      <button
        type="submit"
        className={`rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-100 ${className}`}
      >
        Sign out
      </button>
    </form>
  );
}