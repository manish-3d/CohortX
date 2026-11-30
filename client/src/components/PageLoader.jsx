export default function PageLoader({ text = "Loading..." }) {
  return (
    <div className="x-spinner" style={{ minHeight: "60vh" }}>
      <div className="x-spinner-circle" />
    </div>
  );
}
