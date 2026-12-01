import { Brand } from "@/components/brand";

type AuthLoadingProps = {
  label: string;
};

export function AuthLoading({ label }: AuthLoadingProps) {
  return (
    <main aria-busy="true" className="auth-loading" role="status">
      <div className="auth-loading-card">
        <Brand />
        <span aria-hidden="true" className="auth-loading-spinner" />
        <p className="auth-loading-label">{label}</p>
      </div>
    </main>
  );
}
