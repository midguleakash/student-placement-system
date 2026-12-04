
import { useEffect, useState } from "react";
import { adminApi } from "../../services/adminApi";

export default function RecentApplications() {
    const [applications, setApplications] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        let cancelled = false;

        async function loadApplications() {
            try {
                const data = await adminApi.getRecentApplications();

                if (!cancelled) {
                    setApplications(data);
                }
            } catch (err) {
                if (!cancelled) {
                    setError(
                        err.message || "Unable to load recent applications."
                    );
                }
            } finally {
                if (!cancelled) {
                    setLoading(false);
                }
            }
        }

        loadApplications();

        return () => {
            cancelled = true;
        };
    }, []);

    return (
        <section className="admin-panel">
            <div className="admin-panel-header">
                <div>
                    <h2>Recent Applications</h2>
                    <p>Latest student application activity.</p>
                </div>
            </div>

            {loading ? (
                <div className="admin-empty-state">
                    <p>Loading recent applications...</p>
                </div>
            ) : error ? (
                <div className="admin-empty-state" role="alert">
                    <strong>Unable to load applications</strong>
                    <p>{error}</p>
                </div>
            ) : applications.length === 0 ? (
                <div className="admin-empty-state">
                    <div>📄</div>
                    <strong>No applications available</strong>
                    <p>New student applications will appear here.</p>
                </div>
            ) : (
                <div className="admin-recent-list">
                    {applications.map((application) => (
                        <article
                            className="admin-recent-item"
                            key={application.id}
                        >
                            <div className="admin-recent-info">
                                <strong>
                                    {application.jobTitle || "Job unavailable"}
                                </strong>

                                <span>
                                    {application.companyName ||
                                        "Company unavailable"}
                                </span>

                                <small>
                                    Student ID: {application.studentUserId}
                                </small>
                            </div>

                            <div className="admin-recent-meta">
                                <span className="admin-status">
                                    {application.status}
                                </span>

                                <small>
                                    {application.appliedAt
                                        ? new Date(application.appliedAt)
                                            .toLocaleDateString()
                                        : "Date unavailable"}
                                </small>
                            </div>
                        </article>
                    ))}
                </div>
            )}
        </section>
    );
}
