"use client";

import styles from "./SavedJobs.module.css";
import { Fragment, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import {
    deleteSavedJob,
    getSavedJobs,
    errorLog,
} from "@/app/services/users";
import moment from "moment";

interface SavedJobItem {
    id: number;
    title: string;
    city: string;
    state: string;
    saved_at?: string;
    user: {
        profile_picture?: string;
    };
}

export default function SavedJobs() {
    const router = useRouter();
    const { userId } = useParams<{ userId: string }>();
    const [savedJob, setSavedJob] = useState<SavedJobItem[]>([]);
    const [render, setRerender] = useState<boolean>(false);
    const [loading, setLoading] = useState<boolean>(true);

    useEffect(() => {
        const fetchSavedJobs = async () => {
            if (!userId) return;
            try {
                const resp = await getSavedJobs(userId);
                if (resp) {
                    setSavedJob([...resp].reverse());
                }
            } catch (error: unknown) {
                await errorLog({
                    error_message: `getSavedJobs SavedJobs.tsx: ${error instanceof Error ? error.message : "Unknown error"
                        }`,
                    user: userId ? userId : "",
                });
            } finally {
                setLoading(false);
            }
        };
        fetchSavedJobs();
    }, [userId, render]);

    const handleDelete = async (jobId: string) => {
        try {
            const resp = await deleteSavedJob(jobId);
            if (resp) {
                setRerender((prev) => !prev);
                window.dispatchEvent(new Event("auth-change"));
            }
        } catch (error: unknown) {
            await errorLog({
                error_message: `deleteSavedJob SavedJobs.tsx: ${error instanceof Error ? error.message : "Unknown error"
                    }`,
                user: userId ? userId : "",
            });
        }
    };

    const handleClick = (jobId: string) => {
        router.push(`/job/${jobId}`);
    };

    return (
        <div className={styles["main-div"]}>
            <p className={styles["p-saved-jobs"]}>Saved Jobs</p>
            {loading ? (
                <div
                    style={{
                        display: "flex",
                        justifyContent: "center",
                        alignItems: "center",
                        height: "20vh",
                    }}
                >
                    <div className={styles.loader}></div>
                </div>
            ) : !savedJob.length ? (
                <p className={styles["p-no-jobs"]}>No saved jobs currently</p>
            ) : (
                savedJob.map((job) => (
                    <Fragment key={job.id}>
                        <div className={styles["card-div"]}>
                            <div className={styles["saved-jobs-userpic"]}>
                                {job.user?.profile_picture ? (
                                    <img
                                        src={`${process.env.NEXT_PUBLIC_WS_PREFIX}/${job.user.profile_picture}`}
                                        alt="user-pic"
                                        className={styles["user-pic"]}
                                    />
                                ) : (
                                    <img
                                        src="https://cdn.pixabay.com/photo/2015/10/05/22/37/blank-profile-picture-973460_960_720.png"
                                        alt="user-pic"
                                        className={styles["user-pic"]}
                                    />
                                )}
                            </div>
                            <div
                                className={styles["saved-jobs-div"]}
                                onClick={() => handleClick(job.id.toString())}
                            >
                                <p className={styles["p-job-title"]}>{job.title}</p>
                                <p className={styles["p-job-city"]}>
                                    {job.city}, {job.state}
                                </p>
                                <p className={styles["p-job-date"]}>{`Saved on ${moment(
                                    job.saved_at
                                ).format("LL")}`}</p>
                            </div>
                            <div className={styles["trash-div"]}>
                                <i
                                    className="fa fa-trash-o"
                                    onClick={() => handleDelete(job.id.toString())}
                                ></i>
                            </div>
                        </div>
                        <hr className={styles["hr-jobs"]} style={{ width: "90%" }} />
                    </Fragment>
                ))
            )}
        </div>
    );
}
