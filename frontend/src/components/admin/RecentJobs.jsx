
import { useEffect, useState } from "react";
import { adminApi } from "../../services/adminApi";

export default function RecentJobs() {
    const [jobs, setJobs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        let cancelled = false;

        async function loadJobs() {
            try {
                const data = await adminApi.getRecentJobs();

                if (!cancelled) {
                    setJobs(data);
                }
            } catch (err) {
                if (!cancelled) {
                    setError(err.message || "Unable to load recent jobs.");
                }
            } finally {
                if (!cancelled) {
                    setLoading(false);
                }
            }
        }

        loadJobs();

        return () => {
            cancelled = true;
        };
    }, []);

    return (
        <section className="admin-panel">
            <div className="admin-panel-header">
                <div>
                    <h2>Recent Job Openings</h2>
                    <p>Latest published jobs by companies.</p>
                </div>
            </div>

            {loading ? (
                <div className="admin-empty-state">
                    <p>Loading recent jobs...</p>
                </div>
            ) : error ? (
                <div className="admin-empty-state" role="alert">
                    <strong>Unable to load jobs</strong>
                    <p>{error}</p>
                </div>
            ) : jobs.length === 0 ? (
                <div className="admin-empty-state">
                    <div>💼</div>
                    <strong>No active jobs available</strong>
                    <p>Published job openings will appear here.</p>
                </div>
            ) : (
                <div className="admin-recent-list">
                    {jobs.map((job) => (
                        <article
                            className="admin-recent-item"
                            key={job.id}
                        >
                            <div className="admin-recent-info">
                                <strong>{job.title}</strong>

                                <span>
                                    {job.location || "Location not specified"}
                                </span>

                                <small>
                                    {job.vacancies ?? 1} vacancies
                                </small>
                            </div>

                            <div className="admin-recent-meta">
                                <span className="admin-status published">
                                    {job.status}
                                </span>

                                <small>
                                    {job.publishedAt
                                        ? new Date(job.publishedAt)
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
