interface ErrorAlertProps {
  title?: string;
  message: string;
}

const ErrorAlert = ({ title = "Something went wrong", message }: ErrorAlertProps) => (
  <div
    role="alert"
    className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-100"
  >
    <p className="font-medium">{title}</p>
    <p className="text-red-200/80 mt-1">{message}</p>
  </div>
);

export default ErrorAlert;
