"use client";

import styles from "./page.module.css";
import { useEffect, useState, useTransition } from "react";
import type { CSSProperties } from "react";
import { createSavedJob, verifyUser, errorLog } from "../app/services/users";
import { getJobs } from "../app/services/jobs";
import MessageModal from "@/app/components/MessageModal/MessageModal";
import moment from "moment";

interface Job {
  id: number;
  title: string;
  description: string;
  pay: string;
  city: string;
  state: string;
  created_at: string;
  user?: {
    id: number;
    email: string;
    profile_picture?: string;
  };
}

interface CurrentUser {
  id: number;
  email: string;
  saved_jobs?: Array<{ id: number }>;
}


export default function HomePage() {
  const [user, setUser] = useState<CurrentUser | null>(null);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedJob, setSelectedJob] = useState<Job | null>(null);
  const [isMobileModalOpen, setIsMobileModalOpen] = useState(false);
  const [isDisabled, setIsDisabled] = useState<CSSProperties>({});


  const refreshUser = async () => {
    const current = await verifyUser();
    setUser(current ?? null);
  };

  const refreshJobs = async () => {
    try {
      const jobsResp = await getJobs();
      if (jobsResp) {
        const sorted = [...jobsResp].sort(
          (a: Job, b: Job) =>
            new Date(b.created_at).getTime() -
            new Date(a.created_at).getTime()
        );
        setJobs(sorted);
        setSelectedJob(sorted[0] ?? null);
      }
    } catch (error) {
      await errorLog({
        error_message: `refreshJobs home: ${error instanceof Error ? error.message : "Unknown error"
          }`,
        user: "",
      });
    }
  };

  useEffect(() => {
    let isMounted = true;

    const loadInitialData = async () => {
      try {
        const [jobsResp, userResp] = await Promise.all([
          getJobs(),
          verifyUser().catch(() => null),
        ]);

        if (!isMounted) return;

        if (jobsResp) {
          const sorted = [...jobsResp].sort(
            (a: Job, b: Job) =>
              new Date(b.created_at).getTime() -
              new Date(a.created_at).getTime()
          );
          setJobs(sorted);
        }
        setUser(userResp ?? null);
      } catch (error) {
        await errorLog({
          error_message: `loadInitialData home: ${error instanceof Error ? error.message : "Unknown error"
            }`,
          user: "",
        });
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    loadInitialData();

    const handleAuthChange = () => {
      refreshUser();
    };

    const handleJobCreated = () => {
      refreshJobs();
    };

    const handleOpenLoginModal = () => {
      setIsMobileModalOpen(false);
    };

    const handleCloseMobileModal = () => {
      setIsMobileModalOpen(false);
    };



    window.addEventListener("auth-change", handleAuthChange);
    window.addEventListener("job-created", handleJobCreated);
    window.addEventListener("open-login-modal", handleOpenLoginModal);
    window.addEventListener("close-mobile-modal", handleCloseMobileModal);

    return () => {
      isMounted = false;
      window.removeEventListener("auth-change", handleAuthChange);
      window.removeEventListener("job-created", handleJobCreated);
      window.removeEventListener("open-login-modal", handleOpenLoginModal);
      window.removeEventListener("close-mobile-modal", handleCloseMobileModal);
    };
  }, []);



  const handleClick = (job: Job) => {
    setSelectedJob(job);
    setIsDisabled({});
    if (window.innerWidth <= 768) {
      setIsMobileModalOpen(true);
    } else {
      setIsMobileModalOpen(false);
    }
  };


  const [isSaving, startTransition] = useTransition();

  const handleSaveJob = (job: Job) => {
    startTransition(async () => {
      try {
        if (user) {
          const resp = await verifyUser();
          if (resp) {
            const saved = await createSavedJob({
              job_id: job.id.toString(),
            });
            if (saved) {
              await refreshUser();
            }
          }
        } else {
          window.dispatchEvent(new Event("open-login-modal"));
          setIsMobileModalOpen(false);
        }
      } catch (error) {
        await errorLog({
          error_message: `handleSaveJob home: ${error instanceof Error ? error.message : "Unknown error"
            }`,
          user: user ? user.id.toString() : "",
        });
      }
    });
  };



  if (loading) {
    return (
      <div
        style={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          height: "60vh",
          fontSize: "1.2rem",
          color: "#666",
        }}
      >
        <div className={styles.loader}></div>
      </div>
    );
  }

  if (jobs.length === 0) {
    return (
      <p style={{ textAlign: "center", marginTop: "3rem" }}>
        No jobs available.
      </p>
    );
  }

  const renderJobDetailsContent = (currentJob: Job) => {
    const isPostOwner = user && currentJob?.user
      ? user.id.toString() === currentJob.user.id.toString()
      : false;
    const isJobAlreadySaved = user?.saved_jobs?.some(
      (job) => job.id === currentJob.id
    );
    const avatarSrc = currentJob?.user?.profile_picture
      ? `${process.env.NEXT_PUBLIC_WS_PREFIX}/${currentJob.user.profile_picture}`
      : process.env.NEXT_PUBLIC_DEFAULT_AVATAR;

    return (
      <div className={styles["parent-details"]}>
        <div className={styles["div-details"]}>
          <p className={styles["p-title"]}>{currentJob.title}</p>
          <div className={styles["div-profile"]}>
            <div>
              <img
                src={avatarSrc}
                alt={
                  currentJob.user?.profile_picture
                    ? "User profile"
                    : "Default avatar"
                }
                className={styles["user-pic"]}
              />
            </div>
            <div className={styles["div-username"]}>
              <p className={styles["p-username"]}>{currentJob.user?.email}</p>
              <p className={styles["p-joineddate"]}>
                Joined {moment(currentJob.created_at).format("MMM D, YYYY")}
              </p>
            </div>
          </div>
          <p className={styles["p-pay"]}>pay: ${currentJob.pay}</p>
          <p>{`${currentJob.city}, ${currentJob.state}`}</p>
        </div>
        <hr />
        <div className={styles["description-div"]}>
          <p>{currentJob.description}</p>
        </div>

        {!isPostOwner && (
          <div className={styles["div-btn"]}>
            <MessageModal jobId={currentJob?.id?.toString() || ""} />
            {isJobAlreadySaved ? (
              <button
                className={styles["msg-btn"]}
                disabled
                style={{
                  backgroundColor: "#cccccc",
                  cursor: "not-allowed",
                  opacity: "0.7",
                  color: "#666666",
                  border: "none",
                }}>
                Saved <i className="fa fa-bookmark-o"></i>
              </button>
            ) : (
              <button
                type="button"
                className={styles["msg-btn"]}
                onClick={() => handleSaveJob(currentJob)}
                disabled={isSaving}
                style={isDisabled}
              >
                {isSaving ? (
                  "Saving..."
                ) : (
                  <>
                    Save <i className="fa fa-bookmark-o"></i>
                  </>
                )}
              </button>
            )}
          </div>
        )}
      </div>
    );
  };

  const directActiveJob = selectedJob ?? jobs[0];

  return (
    <div className={styles["home-flex-container"]}>
      <div className={styles["job-title"]}>
        {jobs.map((job) => (
          <div
            className={`${styles.card} ${directActiveJob?.id === job.id ? styles.active : ""}`}
            key={job.id}
            onClick={() => handleClick(job)}
          >
            <div className={styles.title}>{job.title}</div>
            <h4 className={styles.pay}>${job.pay}</h4>
            <div className={styles["location-div"]}>
              <p>
                {job.city}, {job.state}
              </p>
              <p className={styles.timestamp}>
                {moment(job.created_at).fromNow()}
              </p>
            </div>
            <hr style={{ width: "90%" }} />
          </div>
        ))}
      </div>

      <div className={styles["job-details-div"]}>
        {directActiveJob?.user
          ? renderJobDetailsContent(directActiveJob)
          : null}
      </div>

      {directActiveJob && (
        <div
          className={styles["mobile-detail-modal-overlay"]}
          style={{ display: isMobileModalOpen ? "flex" : "none" }}
          onClick={() => setIsMobileModalOpen(false)}
        >
          <div
            className={styles["mobile-detail-modal-content"]}
            onClick={(e) => e.stopPropagation()}
          >
            <button
              className={styles["mobile-close-btn"]}
              onClick={() => setIsMobileModalOpen(false)}
            >
              X Close
            </button>
            <div className={styles["mobile-modal-scroll-body"]}>
              {renderJobDetailsContent(directActiveJob)}
            </div>
          </div>
        </div>
      )}

    </div>
  );
}