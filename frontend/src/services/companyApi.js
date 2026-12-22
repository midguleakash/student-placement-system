
import { logout } from "../utils/auth";

const API_BASE_URL =
    import.meta.env.VITE_API_BASE_URL ?? "http://localhost:8080";

async function request(path, options = {}) {
    const token = sessionStorage.getItem("token");

    const response = await fetch(`${API_BASE_URL}${path}`, {
        ...options,
        headers: {
            ...(options.body
                ? { "Content-Type": "application/json" }
                : {}),
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
            ...options.headers,
        },
    });

    // Handle expired or invalid token
    if (response.status === 401) {
        logout();
        throw new Error("Session expired. Please log in again.");
    }

    if (response.status === 204) return null;

    const text = await response.text();
    let data = {};

    try {
        data = text ? JSON.parse(text) : {};
    } catch {
        data = { message: text };
    }

    if (!response.ok) {
        throw new Error(
            data.message || `Request failed with status ${response.status}`
        );
    }

    return data;
}


async function requestBlob(path, options = {}) {
    const token = sessionStorage.getItem("token");

    const response = await fetch(`${API_BASE_URL}${path}`, {
        ...options,
        headers: {
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
            ...options.headers,
        },
    });

    if (response.status === 401) {
        logout();
        throw new Error("Session expired. Please log in again.");
    }

    if (!response.ok) {
        const text = await response.text();
        let data = {};

        try {
            data = text ? JSON.parse(text) : {};
        } catch {
            data = { message: text };
        }

        throw new Error(
            data.message || `Request failed with status ${response.status}`
        );
    }

    return response.blob();
}

function buildQueryParams(filters = {}) {
    const params = new URLSearchParams();

    Object.entries(filters).forEach(([key, value]) => {
        if (value !== "" && value !== null && value !== undefined) {
            params.set(key, value);
        }
    });

    return params.toString();
}



export const companyApi = {
    getMyProfile() {
        return request("/api/company/profile/me");
    },

    saveProfile(profile) {
        return request("/api/company/profile/me", {
            method: "PUT",
            body: JSON.stringify(profile),
        });
    },

    submitProfile() {
        return request("/api/company/profile/submit", {
            method: "POST",
        });
    },

    // Job management
    getMyJobs() {
        return request("/api/company/jobs");
    },

    getMyJob(jobId) {
        return request(`/api/company/jobs/${jobId}`);
    },

    createJob(job) {
        return request("/api/company/jobs", {
            method: "POST",
            body: JSON.stringify(job),
        });
    },

    updateJob(jobId, job) {
        return request(`/api/company/jobs/${jobId}`, {
            method: "PUT",
            body: JSON.stringify(job),
        });
    },

    publishJob(jobId) {
        return request(`/api/company/jobs/${jobId}/publish`, {
            method: "PATCH",
        });
    },

    closeJob(jobId) {
        return request(`/api/company/jobs/${jobId}/close`, {
            method: "PATCH",
        });
    },

    // Company sees applications for its own jobs

    getMyApplications(filters = {}) {
        const query = buildQueryParams(filters);

        return request(
            `/api/company/applications${query ? `?${query}` : ""}`
        );
    },

    getJobApplications(jobId, filters = {}) {
        if (!jobId) {
            throw new Error("Job ID is required.");
        }

        const query = buildQueryParams(filters);

        return request(
            `/api/company/jobs/${encodeURIComponent(jobId)}/applications${query ? `?${query}` : ""
            }`
        );
    },

    // Company-wide statistics
    getApplicationStats() {
        return request("/api/company/applications/stats");
    },

    // Statistics for one job
    getJobApplicationStats(jobId) {
        if (!jobId) {
            throw new Error("Job ID is required.");
        }

        return request(
            `/api/company/jobs/${encodeURIComponent(jobId)}/applications/stats`
        );
    },



    // ---------------- RECRUITMENT ROUNDS ----------------

    // Fetch round history and current status
    getApplicationRounds(applicationId) {
        return request(
            `/api/company/applications/${encodeURIComponent(applicationId)}/rounds`
        );
    },

    // Round 1 — Resume Screening
    getApplicationScreening(applicationId) {
        return request(
            `/api/company/applications/${encodeURIComponent(applicationId)}/screening`
        );
    },

    createRoundOne(applicationId) {
        return request(
            `/api/company/applications/${encodeURIComponent(applicationId)}/rounds/1`,
            { method: "POST" }
        );
    },

    decideRoundOne(applicationId, decision) {
        return request(
            `/api/company/applications/${encodeURIComponent(applicationId)}/rounds/1/decision`,
            {
                method: "PUT",
                body: JSON.stringify(decision),
            }
        );
    },

    // Round 2 — Technical Interview
    createRoundTwo(applicationId) {
        return request(
            `/api/company/applications/${encodeURIComponent(applicationId)}/rounds/2`,
            { method: "POST" }
        );
    },

    decideRoundTwo(applicationId, decision) {
        return request(
            `/api/company/applications/${encodeURIComponent(applicationId)}/rounds/2/decision`,
            {
                method: "PUT",
                body: JSON.stringify(decision),
            }
        );
    },

    // Round 3 — HR Interview
    createRoundThree(applicationId) {
        return request(
            `/api/company/applications/${encodeURIComponent(applicationId)}/rounds/3`,
            { method: "POST" }
        );
    },

    decideRoundThree(applicationId, decision) {
        return request(
            `/api/company/applications/${encodeURIComponent(applicationId)}/rounds/3/decision`,
            {
                method: "PUT",
                body: JSON.stringify(decision),
            }
        );
    },


    // View applicant resume
    getApplicationResume(applicationId) {
        if (!applicationId) {
            throw new Error("Application ID is required.");
        }

        return requestBlob(
            `/api/company/applications/${encodeURIComponent(applicationId)}/resume`,
            {
                method: "GET",
                headers: {
                    Accept: "application/pdf",
                },
            }
        );
    },

};
