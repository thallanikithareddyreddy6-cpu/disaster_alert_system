import "./Alertbox.css";

function AlertBox({ message }) {
  const isWarning = message.includes("⚠️") || message.includes("Disaster");

  return (
    <div className={`alert-box ${isWarning ? "warning" : "safe"}`}>
      <div className="alert-header">
        <span className="status-badge">
          {isWarning ? "LIVE THREAT" : "STATUS OK"}
        </span>
      </div>
      <div className="alert-content" dangerouslySetInnerHTML={{ __html: message }} />
    </div>
  );
}

export default AlertBox;